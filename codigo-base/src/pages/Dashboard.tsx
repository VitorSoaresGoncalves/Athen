import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { CourseReviewCard } from "../components/course-review/CourseReviewCard";
import { LessonModal } from "../components/lesson/LessonModal";
import { CursoNotebook } from "../components/notebook/CursoNotebook";
import { IconeCurso } from "../components/course-icon/IconeCurso";
import { Icone } from "../components/catalogo/Icone";
import { PageLayout } from "../components/layout/PageLayout";
import { SidebarRight } from "../components/sidebar/SidebarRight";
import { Modal, ModalFechar } from "../components/modal/Modal";
import { aulaRepository, concluiRepository, cursoRepository, matriculaRepository, moduloRepository, participaRepository, salaRepository, tentativaRepository } from "../data/repositories";
import { supabase } from "../lib/supabase";
import type { Database } from "../types/database";
import "./Dashboard.css";

type Curso = Database["public"]["Tables"]["courses"]["Row"];
type Sala = Database["public"]["Tables"]["rooms"]["Row"];
type Modulo = Database["public"]["Tables"]["modules"]["Row"];
type Aula = Database["public"]["Tables"]["lessons"]["Row"];
type ModuleTheme = { primary: string; background: string; muted: string; shadow: string };
type DashboardModule = Modulo & { aulas: Aula[]; theme: ModuleTheme };
type LessonTrailItem = { type: "lesson"; module: DashboardModule; aula: Aula };
type TrailItem = { type: "module"; module: DashboardModule } | LessonTrailItem;
interface DashboardProps { courseId?: string }

const DEFAULT_MODULE_ICON = "📘";
const DEFAULT_SALA_ICON = "👨‍🏫";

// cor, tema do módulo e geometria da trilha.
const FALLBACK_COLORS = ["#06b6d4", "#22c55e", "#a855f7", "#f97316", "#eab308"];
function normalizeColor(color: string | null | undefined, index: number) {
  const candidate = color?.trim();
  return candidate && /^#[0-9a-fA-F]{3,8}$/.test(candidate) ? candidate : FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

function getModuleIcon(module: Pick<Modulo, "icon">) {
  return module.icon?.trim() || DEFAULT_MODULE_ICON;
}

function hexToRgba(hex: string, alpha: number) {
  const normalized = hex.replace("#", "");
  const value = normalized.length === 3
    ? normalized.split("").map((part) => `${part}${part}`).join("")
    : normalized;

  if (value.length !== 6) return `rgba(6, 182, 212, ${alpha})`;

  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

function createTheme(module: Pick<Modulo, "color">, index: number): ModuleTheme {
  const primary = normalizeColor(module.color, index);

  return {
    primary,
    // Fundo-base mais vivo: mantém a profundidade roxa, mas deixa a cor do
    // módulo participar mais da tela em monitores que escurecem os tons.
    background: `radial-gradient(ellipse at 50% 58%, ${hexToRgba(primary, 0.34)} 0%, #140a2b 72%, #100721 100%)`,
    muted: hexToRgba(primary, 0.42),
    shadow: hexToRgba(primary, 0.55),
  };
}

function getDesktopTrailStep(width: number) {
  if (width >= 1920) return 180;
  if (width >= 1440) return 165;
  if (width >= 1280) return 155;
  return 150;
}

function getTrailNodeOffset(type: TrailItem["type"], width: number) {
  if (width >= 1920) return type === "module" ? 50 : 38;
  if (width >= 1440) return type === "module" ? 44 : 35;
  return type === "module" ? 40 : 32;
}

function getTrailViewportWidth(width: number) {
  return Math.max(640, width - 320);
}

function getPosition(index: number, width: number, height: number) {
  const step = getDesktopTrailStep(width);
  const viewportWidth = getTrailViewportWidth(width);

  return {
    // Metade do espaço útil antes do primeiro nó permite centralizá-lo também.
    x: viewportWidth / 2 + index * step,
    y: Math.max(72, height * (height < 400 ? 0.36 : 0.43)) + Math.min(92, Math.max(12, (height - 280) / 2)) * Math.sin(index * 0.72),
  };
}

function createSmoothPath(points: { x: number; y: number }[]) {
  if (points.length < 2) return "";

  let path = `M ${points[0].x} ${points[0].y}`;

  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    const middleX = (previous.x + current.x) / 2;
    path += ` C ${middleX} ${previous.y}, ${middleX} ${current.y}, ${current.x} ${current.y}`;
  }

  return path;
}

// Aulas que o usuário logado já concluiu.
// - Sem sala: conclusões em contexto de curso.
// - Com sala: conclusões em contexto de sala cuja tentativa foi feita NESSA sala
//   (mesma regra da página Salas: a tentativa guarda o room_id).
// (Filtra pelo usuário: para administradores a policy também devolve as conclusões dos outros.)
async function loadCompletedLessonIds(salaId?: string): Promise<Set<string>> {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return new Set();

  const conclusions = await concluiRepository.listarPorUsuario(data.user.id);

  if (!salaId) {
    return new Set(conclusions.filter((conclusion) => conclusion.context === "course").map((conclusion) => conclusion.lesson_id));
  }

  const attempts = await tentativaRepository.listarPorUsuario(data.user.id);
  const roomByAttempt = new Map(attempts.map((attempt) => [attempt.id, attempt.room_id] as const));
  return new Set(
    conclusions
      .filter((conclusion) => conclusion.context === "room" && conclusion.attempt_id && roomByAttempt.get(conclusion.attempt_id) === salaId)
      .map((conclusion) => conclusion.lesson_id),
  );
}

// Quantas conclusões recentes são examinadas até achar uma que dê para abrir.
const MAX_COMPLETIONS_CHECKED = 10;

// Onde a pessoa estudou por último: a conclusão mais recente decide se abre um curso ou uma sala.
// - Conclusão em contexto de curso: sobe aula → módulo → curso (só vale se estiver matriculado).
// - Conclusão em contexto de sala: a tentativa guarda a sala (só vale se a sala for sua: educador ou membro ativo).
// Conclusões que não dá para abrir (curso abandonado, sala que não é mais sua, curso invisível) são puladas.
async function findLastActivity(
  userId: string,
  enrolledCourseIds: Set<string>,
  salas: Sala[],
  courses: Curso[],
): Promise<{ course: Curso; salaId?: string } | undefined> {
  const conclusions = (await concluiRepository.listarPorUsuario(userId)).slice(0, MAX_COMPLETIONS_CHECKED); // mais recente primeiro
  let attempts: Awaited<ReturnType<typeof tentativaRepository.listarPorUsuario>> | undefined;
  const courseIdByModule = new Map<string, string | null>();
  const moduleIdByLesson = new Map<string, string | null>();

  for (const conclusion of conclusions) {
    if (conclusion.context === "room") {
      if (!conclusion.attempt_id) continue;
      attempts ??= await tentativaRepository.listarPorUsuario(userId);
      const roomId = attempts.find((attempt) => attempt.id === conclusion.attempt_id)?.room_id;
      const sala = salas.find((item) => item.id === roomId);
      const course = sala ? courses.find((item) => item.id === sala.course_id) : undefined;
      if (sala && course) return { course, salaId: sala.id };
      continue;
    }

    if (!moduleIdByLesson.has(conclusion.lesson_id)) {
      moduleIdByLesson.set(conclusion.lesson_id, (await aulaRepository.obterPorId(conclusion.lesson_id))?.module_id ?? null);
    }
    const moduleId = moduleIdByLesson.get(conclusion.lesson_id);
    if (!moduleId) continue;

    if (!courseIdByModule.has(moduleId)) {
      courseIdByModule.set(moduleId, (await moduloRepository.obterPorId(moduleId))?.course_id ?? null);
    }
    const courseId = courseIdByModule.get(moduleId);
    const course = courseId && enrolledCourseIds.has(courseId) ? courses.find((item) => item.id === courseId) : undefined;
    if (course) return { course };
  }

  return undefined;
}

export default function Dashboard({ courseId }: DashboardProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const parametros = new URLSearchParams(location.search);
  const cursoFromState = (location.state as { courseId?: string } | null)?.courseId;
  const cursoUrl = cursoFromState ?? parametros.get("curso") ?? courseId;
  const salaUrl = parametros.get("sala") ?? undefined;
  const revisaoUrl = parametros.get("revisao");
  const pedidoUrl = parametros.get("pedido") ?? undefined;
  const sessaoUrl = parametros.get("sessao") ?? undefined;
  const temRevisao = revisaoUrl !== null;
  const uuidValido = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
  const linkRevisaoInvalido = temRevisao && (!cursoUrl || Boolean(salaUrl) || Boolean(pedidoUrl && sessaoUrl)
    || (revisaoUrl !== "normal" && !uuidValido(revisaoUrl ?? ""))
    || (pedidoUrl !== undefined && !uuidValido(pedidoUrl))
    || (sessaoUrl !== undefined && !uuidValido(sessaoUrl)));

  const [lousaAberta, setLousaAberta] = useState(false);
  const [viewport, setViewport] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const [trailHeight, setTrailHeight] = useState(window.innerHeight);
  const [courses, setCourses] = useState<Curso[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string | undefined>(cursoUrl);
  const [course, setCourse] = useState<Curso | null>(null);
  const [dashboardModules, setDashboardModules] = useState<DashboardModule[]>([]);
  const [completedLessonIds, setCompletedLessonIds] = useState<Set<string>>(new Set());
  const [activeIndex, setActiveIndex] = useState(0);
  const [openLesson, setOpenLesson] = useState<{ aula: Aula; module: DashboardModule } | null>(null);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [coursePickerOpen, setCoursePickerOpen] = useState(false);
  const [pickerTab, setPickerTab] = useState<"courses" | "rooms">("courses");
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<Set<string>>(new Set());
  const [salas, setSalas] = useState<Sala[]>([]);
  const [salasError, setSalasError] = useState("");
  const [activeSalaId, setActiveSalaId] = useState<string | undefined>(undefined);
  const trailRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({ dragging: false, startX: 0, scrollLeft: 0, moved: false });
  const noticeTimer = useRef<number | undefined>(undefined);
  const [reviewRefresh, setReviewRefresh] = useState(0);
  const reviewTriggerRef = useRef<HTMLButtonElement>(null);
  const reviewReturnRef = useRef<HTMLElement | null>(null);

  // Mostra um aviso rápido na tela e some sozinho.
  function showNotice(message: string) {
    window.clearTimeout(noticeTimer.current);
    setNotice(message);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 2800);
  }

  useEffect(() => () => window.clearTimeout(noticeTimer.current), []);

  // Carrega o que o usuário tem: cursos em que está matriculado e salas em que é membro ativo.
  // Curso inicial: o do link (?curso=), senão o matriculado mais recente. Sem curso e sem sala
  // mostra o aviso de matrícula com um link para o Catálogo, sem sair do dashboard.
  useEffect(() => {
    let cancelled = false;

    async function loadCourses() {
      let handedOffToTrail = false;
      setLoading(true);
      setErrorMessage("");
      setSalasError("");

      try {
        const requestedCourseId = cursoUrl;
        const { data: userData } = await supabase.auth.getUser();
        const user = userData.user;
        if (!user) throw new Error("Você precisa estar logado para ver sua trilha.");

        const [visibleCourses, enrollments] = await Promise.all([
          cursoRepository.listar(),
          matriculaRepository.listarPorUsuario(user.id),
        ]);

        const enrolledCourses = enrollments
          .filter((enrollment) => enrollment.status !== "dropped")
          .map((enrollment) => visibleCourses.find((item) => item.id === enrollment.course_id))
          .filter((item): item is Curso => item !== undefined);

        // Salas: mesma regra da página Salas (educador ou membro ativo), da mais recente para a mais antiga.
        let mySalas: Sala[] = [];
        let salasLoaded = false;
        let salasFailure = "";
        try {
          const [allSalas, memberships] = await Promise.all([salaRepository.listar(), participaRepository.listarPorUsuario(user.id)]);
          const joinedAt = new Map(memberships.filter((membership) => membership.status === "active").map((membership) => [membership.room_id, membership.joined_at]));
          const time = (value: string) => Date.parse(value) || 0;
          mySalas = allSalas
            .filter((sala) => sala.educator_id === user.id || joinedAt.has(sala.id))
            .sort((a, b) => time(joinedAt.get(b.id) ?? b.created_at) - time(joinedAt.get(a.id) ?? a.created_at));
          salasLoaded = true;
        } catch (error) {
          salasFailure = error instanceof Error ? error.message : "Não foi possível carregar as salas.";
        }

        const requestedCourse = requestedCourseId ? visibleCourses.find((item) => item.id === requestedCourseId) : undefined;
        if (requestedCourseId && !requestedCourse) throw new Error("Curso não encontrado.");
        if (salaUrl && !mySalas.some(item => item.id === salaUrl && item.course_id === requestedCourseId)) {
          throw new Error("Sala não encontrada para este curso.");
        }

        // O link (?curso=) manda. Sem link, abre onde a pessoa estudou por último (curso ou sala)
        // e, sem nenhuma conclusão aproveitável, o curso matriculado mais recente.
        let lastActivity: Awaited<ReturnType<typeof findLastActivity>>;
        if (!requestedCourse) {
          try {
            lastActivity = await findLastActivity(user.id, new Set(enrolledCourses.map((item) => item.id)), mySalas, visibleCourses);
          } catch {
            lastActivity = undefined; // sem essa informação, segue para o curso matriculado mais recente
          }
        }

        const firstRoomStart = mySalas
          .map((sala) => ({ course: visibleCourses.find((item) => item.id === sala.course_id), salaId: sala.id }))
          .find((start): start is { course: Curso; salaId: string } => start.course !== undefined);

        const start: { course?: Curso; salaId?: string } | undefined = requestedCourse
          ? { course: requestedCourse, salaId: salaUrl }
          : lastActivity ?? (enrolledCourses[0] ? { course: enrolledCourses[0] } : firstRoomStart);
        const initialCourse = start?.course;

        if (cancelled) return;

        if (!initialCourse && salasLoaded && mySalas.length === 0) {
          setErrorMessage("Você ainda não está matriculado em nenhum curso. Escolha um no Catálogo.");
          return;
        }

        // "courses" guarda todo curso que a tela pode abrir (matriculados, o do link e os das salas).
        // Quem decide o que o seletor lista é "enrolledCourseIds".
        const roomCourses = mySalas.flatMap((sala) => visibleCourses.filter((item) => item.id === sala.course_id));
        const knownCourses = [...new Map([...enrolledCourses, ...(requestedCourse ? [requestedCourse] : []), ...roomCourses].map((item) => [item.id, item])).values()];

        setCourses(knownCourses);
        setEnrolledCourseIds(new Set(enrolledCourses.map((item) => item.id)));
        setSalas(mySalas);
        setSalasError(salasFailure);
        setActiveSalaId(start?.salaId);
        setSelectedCourseId(initialCourse?.id);
        handedOffToTrail = Boolean(initialCourse);
      } catch (error) {
        if (cancelled) return;
        setErrorMessage(error instanceof Error ? error.message : "Não foi possível carregar a trilha.");
      } finally {
        if (!cancelled && !handedOffToTrail) setLoading(false);
      }
    }

    void loadCourses();
    return () => { cancelled = true; };
  }, [cursoUrl, salaUrl]);

  // Busca módulos, aulas e conclusões do curso escolhido.
  useEffect(() => {
    if (!selectedCourseId) return;

    let cancelled = false;

    async function loadCourseTrail() {
      setLoading(true);
      setErrorMessage("");

      try {
        const selectedCourse = courses.find((item) => item.id === selectedCourseId);
        if (!selectedCourse) throw new Error("Curso não encontrado.");

        const modules = await moduloRepository.listarPorCurso(selectedCourse.id);
        const modulesWithLessons = await Promise.all(
          modules.map(async (module, index) => ({
            ...module,
            aulas: await aulaRepository.listarPorModulo(module.id),
            theme: createTheme(module, index),
          })),
        );

        const lessonIds = await loadCompletedLessonIds(activeSalaId);

        // Começa a trilha na primeira aula ainda não concluída ("continuar de onde parou").
        let position = 0;
        let startIndex = 0;
        let foundStart = false;
        for (const module of modulesWithLessons) {
          position += 1;
          for (const aula of module.aulas) {
            if (!foundStart && !lessonIds.has(aula.id)) {
              startIndex = position;
              foundStart = true;
            }
            position += 1;
          }
        }

        if (cancelled) return;
        setCourse(selectedCourse);
        setDashboardModules(modulesWithLessons);
        setCompletedLessonIds(lessonIds);
        setActiveIndex(startIndex);
        setOpenLesson(null);
      } catch (error) {
        if (cancelled) return;
        setErrorMessage(error instanceof Error ? error.message : "Não foi possível carregar a trilha.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadCourseTrail();
    return () => { cancelled = true; };
  }, [courses, selectedCourseId, activeSalaId]);

  useEffect(() => {
    function resize() {
      dragState.current.dragging = false;
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    }
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  // Junta módulos e aulas numa sequência única para o SVG e os nós.
  const trail = useMemo<TrailItem[]>(() => dashboardModules.flatMap((module) => [
    { type: "module", module } as const,
    ...module.aulas.map((aula) => ({ type: "lesson", module, aula }) as const),
  ]), [dashboardModules]);

  // Uma aula só libera quando a aula anterior da trilha foi concluída.
  const lockedIndexes = useMemo(() => {
    const locked = new Set<number>();
    let previousDone = true;

    trail.forEach((item, index) => {
      if (item.type !== "lesson") return;
      const done = completedLessonIds.has(item.aula.id);
      if (!done && !previousDone) locked.add(index);
      previousDone = done;
    });

    return locked;
  }, [trail, completedLessonIds]);

  useEffect(() => {
    const element = trailRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setTrailHeight(entry.contentRect.height));
    observer.observe(element);
    return () => observer.disconnect();
  }, [loading, errorMessage, course?.id]);

  const positions = useMemo(() => trail.map((_, index) => getPosition(index, viewport.width, trailHeight)), [trail, viewport.width, trailHeight]);
  const trailStep = getDesktopTrailStep(viewport.width);
  const trailViewportWidth = getTrailViewportWidth(viewport.width);
  const trailWidth = trailViewportWidth + Math.max(0, trail.length - 1) * trailStep;
  const activeItem = trail[activeIndex];
  const activeModule = activeItem?.module ?? dashboardModules[0];
  const activeTheme = activeModule?.theme ?? createTheme({ color: "#06b6d4" }, 0);
  const activeLessons = activeModule?.aulas ?? [];
  const completedLessons = activeLessons.filter((lesson) => completedLessonIds.has(lesson.id)).length;
  const progressPercent = activeLessons.length > 0 ? Math.round((completedLessons / activeLessons.length) * 100) : 0;
  // Até 12 aulas, cada quadrado representa exatamente uma aula. Acima disso,
  // a barra mantém 12 quadrados e distribui o percentual proporcionalmente.
  const progressBlockCount = Math.min(Math.max(activeLessons.length, 1), 12);
  const completedBlocks = activeLessons.length <= 12
    ? completedLessons
    : Math.round((progressPercent / 100) * progressBlockCount);
  const { lastCompletedIndex: completedPathEndIndex } = trail.reduce((progress, item, index) => {
    if (!progress.canContinue || item.type === "module") return progress;
    if (!completedLessonIds.has(item.aula.id)) {
      return { ...progress, canContinue: false };
    }
    return { ...progress, lastCompletedIndex: index };
  }, { lastCompletedIndex: -1, canContinue: true });

  // A linha avança até a última aula concluída ou até o item selecionado.
  const pathEndIndex = Math.max(completedPathEndIndex, activeIndex);
  const activeModuleIndex = Math.max(0, dashboardModules.findIndex((module) => module.id === activeModule?.id));

  // Carrossel da referência: anterior, atual e próximo, sempre em três posições.
  const carouselItems = dashboardModules.length > 0
    ? [
        dashboardModules[(activeModuleIndex - 1 + dashboardModules.length) % dashboardModules.length],
        dashboardModules[activeModuleIndex],
        dashboardModules[(activeModuleIndex + 1) % dashboardModules.length],
      ].map((module, index) => ({ module, current: index === 1 }))
    : [];

  // O curso atual aparece primeiro; as cores seguem a ordem visual da referência.
  const orderedCourses = useMemo(() => [
    ...courses.filter((availableCourse) => availableCourse.id === selectedCourseId),
    ...courses.filter((availableCourse) => availableCourse.id !== selectedCourseId),
  ], [courses, selectedCourseId]);

  // Seletor: só os cursos em que o usuário está matriculado, mais o curso aberto agora quando veio
  // por link. Em modo sala, o curso da sala não entra na lista (a sala tem a própria aba).
  const pickerCourses = orderedCourses.filter((item) => enrolledCourseIds.has(item.id) || (item.id === selectedCourseId && !activeSalaId));

  const activeSala = activeSalaId ? salas.find((sala) => sala.id === activeSalaId) : undefined;

  // A trilha rola na horizontal. Converte o scroll vertical do mouse (deltaY) em rolagem
  // horizontal, para a roda do mouse também mover o caminho. O listener não é passivo para
  // poder chamar preventDefault e evitar rolar a página.
  useEffect(() => {
    const element = trailRef.current;
    if (!element) return;

    function handleWheel(event: WheelEvent) {
      if (!element || event.ctrlKey) return;
      // Gestos horizontais nativos (trackpad) seguem o comportamento do navegador.
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      if (element.scrollWidth - element.clientWidth <= 0) return;
      const target = Math.max(0, Math.min(element.scrollLeft + event.deltaY, element.scrollWidth - element.clientWidth));
      if (Math.abs(target - element.scrollLeft) < 1) return;
      event.preventDefault();
      element.scrollLeft = target;
    }

    element.addEventListener("wheel", handleWheel, { passive: false });
    return () => element.removeEventListener("wheel", handleWheel);
    // Reanexa quando a trilha (re)monta: durante o carregamento o <section> não existe.
  }, [loading, errorMessage, course, activeModule, trail.length]);

  // Centraliza o nó ativo após a troca de aula ou módulo.
  useEffect(() => {
    const element = trailRef.current;
    const selectedItem = element?.querySelector(`[data-trail-index="${activeIndex}"]`);
    if (!(element && selectedItem instanceof HTMLElement)) return;

    // Centraliza qualquer nó, inclusive o primeiro e o último, sem depender
    // do comportamento diferente de scrollIntoView em cada navegador.
    const targetScroll = selectedItem.offsetLeft + selectedItem.offsetWidth / 2 - element.clientWidth / 2;
    const maxScroll = element.scrollWidth - element.clientWidth;
    element.scrollTo({ left: Math.max(0, Math.min(targetScroll, maxScroll)),
      behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [activeIndex, trail.length, viewport]);

  function handlePointerDown(clientX: number) {
    const element = trailRef.current;
    if (!element) return;
    dragState.current = {
      dragging: true,
      startX: clientX - element.offsetLeft,
      scrollLeft: element.scrollLeft,
      moved: false,
    };
  }

  function handlePointerMove(clientX: number) {
    const element = trailRef.current;
    const drag = dragState.current;
    if (!element || !drag.dragging) return;
    const distance = clientX - element.offsetLeft - drag.startX;
    if (Math.abs(distance) > 4) drag.moved = true;
    element.scrollLeft = drag.scrollLeft - distance;
  }

  function selectModule(moduleId: string) {
    const moduleIndex = trail.findIndex((item) => item.type === "module" && item.module.id === moduleId);
    if (moduleIndex >= 0) setActiveIndex(moduleIndex);
  }

  // Escolher um curso sai do modo sala: as aulas voltam a contar como "do curso".
  function handleCourseChange(nextCourseId: string) {
    setActiveSalaId(undefined);
    setSelectedCourseId(nextCourseId);
    setCoursePickerOpen(false);
    const next = new URLSearchParams(location.search);
    next.delete("curso");
    next.delete("sala");
    for (const key of ["revisao", "pedido", "sessao"]) next.delete(key);
    navigate({ pathname: location.pathname, search: next.toString() }, { state: { courseId: nextCourseId } });
  }

  // Escolher uma sala abre o curso dela e passa a registrar as aulas como atividade da sala
  // (XP interno da sala, nunca o XP global — veja o LessonModal).
  function handleSalaClick(sala: Sala) {
    if (!sala.course_id) return;

    setActiveSalaId(sala.id);
    setSelectedCourseId(sala.course_id);
    setCoursePickerOpen(false);
    // Make the context explicit so back/reload cannot reopen a course review in a room.
    const next = new URLSearchParams(location.search);
    next.delete("curso");
    next.set("sala", sala.id);
    for (const key of ["revisao", "pedido", "sessao"]) next.delete(key);
    navigate({ pathname: location.pathname, search: next.toString() }, { state: { courseId: sala.course_id, salaId: sala.id } });
  }

  // 1º clique seleciona a aula; 2º clique (na aula já selecionada) abre o pop-up
  // com o conteúdo e as questões. Aulas bloqueadas só mostram um aviso.
  function handleTrailItemClick(index: number, item: TrailItem) {
    if (dragState.current.moved) return;

    if (item.type === "lesson" && index === activeIndex) {
      if (lockedIndexes.has(index)) {
        showNotice("Conclua a aula anterior para liberar esta.");
        return;
      }
      setOpenLesson({ aula: item.aula, module: item.module });
      return;
    }

    setActiveIndex(index);
  }

  // O servidor já gravou a conclusão em finalize_attempt: aqui só recarregamos
  // as conclusões e avançamos a seleção para a próxima aula.
  async function handleLessonCompleted(lessonId: string) {
    setReviewRefresh(value => value + 1);
    try {
      setCompletedLessonIds(await loadCompletedLessonIds(activeSalaId));
    } catch {
      showNotice("Aula concluída, mas não foi possível atualizar a trilha agora.");
    }

    const lessonIndex = trail.findIndex((item) => item.type === "lesson" && item.aula.id === lessonId);
    const nextLessonIndex = trail.findIndex((item, index) => index > lessonIndex && item.type === "lesson");
    if (lessonIndex === activeIndex && nextLessonIndex >= 0) setActiveIndex(nextLessonIndex);
  }

  function abrirRevisao(idCurso: string, occurrenceId?: string) {
    if (activeSalaId || salaUrl) return;
    reviewReturnRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setOpenLesson(null);
    setActiveSalaId(undefined);
    setSelectedCourseId(idCurso);
    const next = new URLSearchParams(location.search);
    next.delete("curso");
    next.delete("sala");
    next.set("revisao", occurrenceId ?? "normal");
    next.delete("pedido");
    next.delete("sessao");
    navigate({ pathname: location.pathname, search: next.toString() }, { state: { courseId: idCurso } });
  }

  function fecharRevisao() {
    setOpenLesson(null);
    const next = new URLSearchParams(location.search);
    for (const key of ["revisao", "pedido", "sessao"]) next.delete(key);
    navigate({ pathname: location.pathname, search: next.toString() }, { replace: true, state: location.state });
    // Deep links may have no original trigger; the course review CTA is a fallback.
    const trigger = reviewReturnRef.current;
    window.requestAnimationFrame(() => {
      if (trigger?.isConnected) trigger.focus();
      else (reviewTriggerRef.current ?? document.querySelector<HTMLButtonElement>(".dashboard-course-trigger"))?.focus();
    });
  }

  function registrarPedido(requestId: string) {
    const next = new URLSearchParams(location.search);
    next.set("pedido", requestId);
    next.delete("sessao");
    // Persist the intention before LessonModal's effect starts the RPC.
    navigate({ pathname: location.pathname, search: next.toString() }, { replace: true, state: location.state });
  }

  function registrarSessao(sessionId: string) {
    const next = new URLSearchParams(location.search);
    next.set("sessao", sessionId);
    next.delete("pedido");
    navigate({ pathname: location.pathname, search: next.toString() }, { replace: true, state: location.state });
  }

  const showReviewCard = !loading && !errorMessage && course?.id === selectedCourseId && !activeSalaId && !salaUrl;
  const courseLessons = dashboardModules.flatMap(module => module.aulas);
  const courseCompleted = courseLessons.length > 0 && courseLessons.every(lesson => completedLessonIds.has(lesson.id));
  const reviewCard = showReviewCard && course && courseCompleted && (
    <CourseReviewCard key={course.id} courseId={course.id} courseTitle={course.title}
      refreshKey={reviewRefresh} triggerRef={reviewTriggerRef}
      onReview={(occurrenceId) => abrirRevisao(course.id, occurrenceId)} />
  );

  // Move o carrossel para o módulo anterior ou para o próximo módulo.
  function moveCarousel(direction: -1 | 1) {
    if (dashboardModules.length < 2) return;

    const nextModuleIndex = (activeModuleIndex + direction + dashboardModules.length) % dashboardModules.length;
    selectModule(dashboardModules[nextModuleIndex].id);
  }

  // Seletor fixo na viewport, também disponível quando o curso não tem módulos.
  const courseTrigger = (
    <button
      type="button"
      className="dashboard-course-trigger z-20 inline-flex items-center justify-center rounded-lg border border-[rgba(193,150,255,0.34)] bg-[rgba(87,46,151,0.22)] p-0 text-[#ffcc00] transition-colors hover:border-[#A486D5] hover:bg-[rgba(87,46,151,0.42)] focus:outline-none focus:ring-2 focus:ring-[#A486D5]/60"
      onClick={() => setCoursePickerOpen(true)}
      aria-haspopup="dialog"
      aria-expanded={coursePickerOpen}
      aria-label="Abrir seletor de cursos e salas"
    >
      <svg aria-hidden="true" className="h-6 w-6 flex-none text-[#f4eeff]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    </button>
  );

  const coursePickerModal = coursePickerOpen && (
    <Modal className="dashboard-picker" ariaLabel="Selecionar curso ou sala" onFechar={() => setCoursePickerOpen(false)}>
        <ModalFechar variante="cabecalho" rotulo="Fechar seletor de cursos e salas" onFechar={() => setCoursePickerOpen(false)}>×</ModalFechar>
        <div className="mb-4 grid grid-cols-2 gap-2 border-b border-white/10 pb-4">
          <button
            type="button"
            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-[#A486D5]/60 ${pickerTab === "courses" ? "border-[#A486D5] bg-[#5a3b91]/55 text-ink" : "border-white/10 bg-white/[0.04] text-muted hover:border-[#A486D5]/70 hover:bg-white/[0.09]"}`}
            onClick={() => setPickerTab("courses")}
            aria-pressed={pickerTab === "courses"}
          >
            <Icone nome="grid" tamanho={20} />
            <span>Cursos</span>
          </button>
          <button
            type="button"
            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-[#A486D5]/60 ${pickerTab === "rooms" ? "border-[#A486D5] bg-[#5a3b91]/55 text-ink" : "border-white/10 bg-white/[0.04] text-muted hover:border-[#A486D5]/70 hover:bg-white/[0.09]"}`}
            onClick={() => setPickerTab("rooms")}
            aria-pressed={pickerTab === "rooms"}
          >
            <span aria-hidden="true" className="text-lg">👨‍🏫</span>
            <span>Salas</span>
          </button>
        </div>

            {/* Altura uniforme definida no CSS; a lista conserva rolagem própria. */}
            <div className="dashboard-picker__list">
          {pickerTab === "courses" ? (
            pickerCourses.length === 0 ? (
              <p className="col-span-3 px-2 py-6 text-center text-sm text-[#cfc2e8]">
                Você não está matriculado em nenhum curso. <Link className="text-[var(--amarelo-tangerina)] underline" to="/catalogo">Ver cursos</Link>
              </p>
            ) : pickerCourses.map((availableCourse, index) => {
              const isSelected = availableCourse.id === selectedCourseId && !activeSalaId;
              const cardColor = FALLBACK_COLORS[index % FALLBACK_COLORS.length];

              return (
                <button
                  key={availableCourse.id}
                  type="button"
                  className={`group relative flex h-[156px] w-full flex-col justify-between overflow-hidden rounded-xl p-3 text-left transition-transform duration-200 focus:outline-none focus:ring-2 focus:ring-[#A486D5]/60 ${isSelected ? "z-10 brightness-110 shadow-[0_8px_22px_rgba(0,0,0,0.42)]" : "shadow-[0_3px_8px_rgba(0,0,0,0.2)] hover:z-10 hover:shadow-none"}`}
                  style={{ background: `linear-gradient(145deg, ${hexToRgba(cardColor, isSelected ? 0.88 : 0.72)} 0%, #171027 65%, #120c22 100%)` }}
                  onClick={() => handleCourseChange(availableCourse.id)}
                  aria-pressed={isSelected}
                >
                  <span className="flex items-start justify-between gap-2">
                    <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#120c22]/70 font-display text-2xl text-[#f4eeff] shadow-[0_2px_8px_rgba(0,0,0,0.35)] ring-1 ring-white/15"><IconeCurso titulo={availableCourse.title} /></span>
                    {isSelected
                      ? <span className="rounded-full bg-[#A486D5] px-2 py-0.5 text-[10px] font-bold text-[#171027]">Atual</span>
                      : availableCourse.status !== "published" && <span className="rounded-full bg-[#120c22]/70 px-2 py-0.5 text-[10px] text-[#e2d8f2] ring-1 ring-white/10">Rascunho</span>}
                  </span>
                  <span className="mt-3 min-w-0">
                    <span className="block truncate text-sm font-bold text-[#f4eeff] drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">{availableCourse.title}</span>
                    <span className="mt-1 block truncate text-[11px] text-[#e2d8f2] drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">{availableCourse.category || availableCourse.slug}</span>
                  </span>
                </button>
              );
            })
          ) : salasError ? (
            <p className="col-span-3 px-2 py-6 text-center text-sm text-red-200">{salasError}</p>
          ) : salas.length === 0 ? (
            <p className="col-span-3 px-2 py-6 text-center text-sm text-[#cfc2e8]">
              Você não participa de nenhuma sala. <Link className="text-[var(--amarelo-tangerina)] underline" to="/salas">Ver salas</Link>
            </p>
          ) : (
            salas.map((sala) => {
              const salaCurso = courses.find((availableCourse) => availableCourse.id === sala.course_id);
              const cardColor = "#A486D5";
              const isSalaAtiva = sala.id === activeSalaId;

              return (
                <button
                  type="button"
                  key={sala.id}
                  disabled={!salaCurso}
                  title={salaCurso ? undefined : "Esta sala não tem um curso disponível para você."}
                  className={`flex h-[156px] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-xl p-3 text-left transition-transform focus:outline-none focus:ring-2 focus:ring-[#A486D5]/60 disabled:cursor-not-allowed disabled:opacity-45 ${isSalaAtiva ? "z-10 brightness-110 shadow-[0_8px_22px_rgba(0,0,0,0.42)]" : "shadow-[0_3px_8px_rgba(0,0,0,0.2)] enabled:hover:z-10 enabled:hover:shadow-none"}`}
                  style={{ background: `linear-gradient(145deg, ${hexToRgba(cardColor, isSalaAtiva ? 0.88 : 0.65)} 0%, #171027 65%, #120c22 100%)` }}
                  onClick={() => handleSalaClick(sala)}
                  aria-pressed={isSalaAtiva}
                  aria-label={`Abrir a sala ${sala.name}`}
                >
                  <span className="flex items-start justify-between gap-2">
                    <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#120c22]/70 text-2xl shadow-[0_2px_8px_rgba(0,0,0,0.35)] ring-1 ring-white/15">{DEFAULT_SALA_ICON}</span>
                    {isSalaAtiva
                      ? <span className="rounded-full bg-[#A486D5] px-2 py-0.5 text-[10px] font-bold text-[#171027]">Atual</span>
                      : <span className="rounded-full bg-[#120c22]/70 px-2 py-0.5 text-[10px] text-[#e2d8f2] ring-1 ring-white/10">Sala</span>}
                  </span>
                  <span className="mt-3 min-w-0">
                    <span className="block truncate text-sm font-bold text-[#f4eeff] drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">{sala.name}</span>
                    <span className="mt-1 block truncate text-[11px] text-[#e2d8f2] drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                       <strong className="text-[#f4eeff]">{sala.access_code}</strong>{salaCurso ? ` · ${salaCurso.title}` : " · Esta sala não tem um curso disponível para você."}
                    </span>
                  </span>
                </button>
              );
            })
          )}
        </div>
    </Modal>
  );

  return (
    <PageLayout
      variant="bare"
      className="tela"
      mainClassName="dashboard-main"
    >
      <div className="dashboard-controls">
        {courseTrigger}
        {reviewCard}
        {course && <CursoNotebook course={course} />}
        <SidebarRight
          aberta={lousaAberta}
          onFechar={() => setLousaAberta((aberta) => !aberta)}
          cor={activeTheme.primary}
          cursoId={course?.id}
        />
      </div>
      {coursePickerModal}
      {linkRevisaoInvalido && (
        <div className="dashboard-review-error" role="alert">
          Link de revisão inválido: confira o curso individual, a ocorrência e o pedido ou sessão.
          <button type="button" onClick={fecharRevisao}>Fechar revisão</button>
        </div>
      )}
      {loading ? (
        <div className="dashboard dashboard--state min-w-0">Carregando sua trilha...</div>
      ) : errorMessage || !course || !activeModule ? (
        <div className="dashboard dashboard--state relative min-w-0 flex-col gap-4">
          <p>{errorMessage || (course ? "Este curso ainda não tem módulos. Selecione outro curso." : "Escolha um curso ou uma sala no menu ≡.")}</p>
          <Link className="dashboard__link text-sm text-[var(--amarelo-tangerina)] underline" to="/catalogo">Ver todos os cursos</Link>
        </div>
      ) : (
        <div className="dashboard" style={{ background: activeTheme.background, color: "#f4eeff" }}>

          <header className="dashboard-header relative flex flex-none flex-col items-center px-6 pb-[14px] pt-[26px] text-center">
            <h1 className="dashboard-header__title m-[7px_0_0] text-[clamp(26px,4vw,38px)] font-normal tracking-[0.02em] text-[#f4eeff]">{activeItem?.type === "lesson" ? activeItem.aula.title : activeModule.title}</h1>
            {activeSala && <span className="sr-only">Sala: {activeSala.name}</span>}

          </header>


          <section
            ref={trailRef}
            className="trail-scroll min-h-0 w-full flex-1 cursor-grab overflow-x-auto overflow-y-hidden"
            aria-label="Trilha de aprendizagem"
            onMouseDown={(event) => handlePointerDown(event.pageX)}
            onMouseMove={(event) => handlePointerMove(event.pageX)}
            onMouseUp={() => { dragState.current.dragging = false; }}
            onMouseLeave={() => { dragState.current.dragging = false; }}
            onTouchStart={(event) => handlePointerDown(event.touches[0].pageX)}
            onTouchMove={(event) => handlePointerMove(event.touches[0].pageX)}
            onTouchEnd={() => { dragState.current.dragging = false; }}
          >
            <div className="trail relative max-w-none" style={{ width: trailWidth, height: trailHeight }}>
              <div className="trail__glow pointer-events-none absolute inset-0 transition-[background] duration-700" style={{ background: `radial-gradient(ellipse 50% 60% at 50% 50%, ${hexToRgba(activeTheme.primary, 0.12)} 0%, transparent 70%)` }} />
              <svg className="trail__path pointer-events-none absolute left-0 top-0 overflow-visible" width={trailWidth} height={trailHeight} aria-hidden="true">
                <path d={createSmoothPath(positions)} fill="none" stroke={activeTheme.muted} strokeWidth="5" strokeDasharray="10 8" strokeLinecap="round" />
                {Array.from({ length: pathEndIndex }).map((_, index) => (
                  <g key={`completed-segment-${index}`}>
                    {(() => {
                      const changesModule = trail[index].module.id !== trail[index + 1].module.id;
                      const transitionStart = changesModule ? 78 : 0;

                      return (
                        <defs>
                          <linearGradient
                            id={`trail-segment-gradient-${index}`}
                            gradientUnits="userSpaceOnUse"
                            x1={positions[index].x}
                            y1={positions[index].y}
                            x2={positions[index + 1].x}
                            y2={positions[index + 1].y}
                          >
                            <stop offset="0%" stopColor={trail[index].module.theme.primary} />
                            <stop offset={`${transitionStart}%`} stopColor={trail[index].module.theme.primary} />
                            <stop offset="100%" stopColor={trail[index + 1].module.theme.primary} />
                          </linearGradient>
                        </defs>
                      );
                    })()}
                    <path
                      d={createSmoothPath(positions.slice(index, index + 2))}
                      fill="none"
                      stroke={`url(#trail-segment-gradient-${index})`}
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  </g>
                ))}
              </svg>
              {trail.map((item, index) => {
                const isActive = index === activeIndex;
                const isPast = index <= pathEndIndex;
                const completed = item.type === "lesson" && completedLessonIds.has(item.aula.id);
                const locked = lockedIndexes.has(index);
                const theme = item.module.theme;
                const position = positions[index];
                const lit = isActive || isPast || completed;

                return (
                  <button
                    key={item.type === "module" ? item.module.id : item.aula.id}
                    className={`trail-node trail-node--${item.type} ${isActive ? "trail-node--active" : ""} ${locked ? "trail-node--locked" : ""}`}
                    data-trail-index={index}
                    style={{ left: position.x - getTrailNodeOffset(item.type, viewport.width), top: position.y - getTrailNodeOffset(item.type, viewport.width) }}
                    onClick={() => handleTrailItemClick(index, item)}
                    aria-label={item.type === "module" ? `Módulo ${item.module.title}` : `Aula ${item.aula.title}${locked ? " (bloqueada)" : completed ? " (concluída)" : ""}`}
                  >
                    <span
                      className="trail-node__face"
                      style={{
                        background: lit && !locked ? `linear-gradient(145deg, ${theme.primary}, ${theme.primary}aa)` : "#30244d",
                        borderColor: lit && !locked ? theme.primary : theme.muted,
                        boxShadow: isActive ? `0 0 28px ${theme.primary}99` : undefined,
                      }}
                    >
                      {item.type === "module" ? getModuleIcon(item.module) : completed ? "✓" : locked ? "🔒" : isActive ? "▶" : "○"}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {notice && <div className="dashboard-toast fixed bottom-[168px] left-[calc(50%+115px)] z-20 -translate-x-1/2 rounded-xl border border-white/20 bg-[rgba(20,10,43,0.94)] px-[18px] py-2.5 text-[13px] text-[#f4eeff] shadow-[0_10px_30px_rgba(5,2,16,0.5)]" role="status">{notice}</div>}

          {/* Rodapé: percentual do módulo ativo e atalhos para os módulos carregados. */}
          <footer className="dashboard-footer mx-auto flex w-full max-w-[960px] flex-none flex-col px-5 pb-5 pt-2">
            <div className="progress-row flex items-center justify-center gap-3" aria-label={`Progresso do módulo: ${progressPercent}%`}>
              <div className="progress-blocks flex min-h-6 items-center gap-1.5">
                {Array.from({ length: progressBlockCount }).map((_, index) => <span key={index} className={`progress-block block h-3 w-3 rounded-[3px] border-2 border-transparent transition-all duration-500 ${index < completedBlocks ? "progress-block--completed" : ""}`} style={{ borderColor: index < completedBlocks ? activeTheme.primary : activeTheme.muted, background: index < completedBlocks ? activeTheme.primary : "transparent" }} />)}
              </div>
              <span className="progress-separator text-base font-black" style={{ color: activeTheme.muted }}>|</span>
              <strong className="progress-percent text-xl tracking-[0.08em]" style={{ color: activeTheme.primary }}>{progressPercent}%</strong>
            </div>
            <div className="module-carousel mt-4 flex items-center justify-center gap-0.5" aria-label="Navegação entre módulos">
              <button className="module-carousel__arrow" type="button" onClick={() => moveCarousel(-1)} aria-label="Módulo anterior">‹</button>
              <div className="module-carousel__viewport w-[min(100%,330px)] overflow-hidden">
                <div className="module-carousel__track grid grid-cols-3 items-end gap-0">
                  {carouselItems.map(({ module, current }, index) => (
                    <div key={`${module.id}-${index}`} className={`module-carousel__item ${current ? "module-carousel__item--current" : ""}`}>
                      <span className="module-carousel__name" title={module.title} style={{ color: current ? module.theme.primary : module.theme.muted, borderColor: current ? module.theme.primary : module.theme.muted }}>{module.title}</span>
                      <button
                        className="module-carousel__button"
                        type="button"
                        style={{
                          background: current ? `linear-gradient(145deg, ${module.theme.primary}, ${module.theme.primary}bb)` : "transparent",
                          borderColor: module.theme.primary,
                          boxShadow: current ? `0 0 20px ${module.theme.primary}66` : "none",
                        }}
                        onClick={() => selectModule(module.id)}
                        aria-label={`Selecionar módulo ${module.title}`}
                        aria-current={current ? "true" : undefined}
                      >
                        <span className="module-carousel__icon">{getModuleIcon(module)}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <button className="module-carousel__arrow" type="button" onClick={() => moveCarousel(1)} aria-label="Próximo módulo">›</button>
            </div>
          </footer>
        </div>
      )}

      {course && openLesson && !temRevisao && (
        <LessonModal
          key={openLesson.aula.id}
          aula={openLesson.aula}
          moduloTitulo={openLesson.module.title}
          cursoId={course.id}
          salaId={activeSalaId}
          cor={openLesson.module.theme.primary}
          jaConcluida={completedLessonIds.has(openLesson.aula.id)}
          onFechar={() => setOpenLesson(null)}
          onConcluida={(lessonId) => void handleLessonCompleted(lessonId)}
        />
      )}
      {temRevisao && cursoUrl && !linkRevisaoInvalido
        && !loading && !errorMessage && !activeSalaId && course?.id === cursoUrl
        && selectedCourseId === cursoUrl && (
        <LessonModal
          key={`revisao:${cursoUrl}:${revisaoUrl}`}
          modo="revisao"
          cursoId={cursoUrl}
          ocorrenciaId={revisaoUrl === "normal" ? undefined : revisaoUrl ?? undefined}
          pedidoId={pedidoUrl}
          sessaoId={sessaoUrl}
          cor={activeTheme.primary}
          onFechar={fecharRevisao}
          onPedido={registrarPedido}
          onSessao={registrarSessao}
          onFinalizada={() => setReviewRefresh(value => value + 1)}
        />
      )}
    </PageLayout>
  );
}
