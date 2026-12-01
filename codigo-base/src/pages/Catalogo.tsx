import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageLayout } from "../components/layout/PageLayout";
import { CursoModal } from "../components/catalogo/CursoModal";
import { Icone } from "../components/catalogo/Icone";
import { IconeCurso } from "../components/course-icon/IconeCurso";
import { CourseEditorModal, CourseManagerModal } from "./criar-curso/CourseEditorModal";
import {
  aulaRepository,
  cursoRepository,
  matriculaRepository,
  moduloRepository,
  usuarioRepository,
} from "../data/repositories";
import { supabase } from "../lib/supabase";
import type { Database } from "../types/database";
import "./Catalogo.css";

type Curso = Database["public"]["Tables"]["courses"]["Row"];
type StatusMatricula = Database["public"]["Enums"]["enrollment_status"];

const normalizar = (texto: string) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Paleta de "tons" dos cards (puramente decorativa, atribuída por índice —
// não representa nenhum dado do banco).
const TONS = ["coral", "azul", "violeta", "menta", "rosa", "laranja"] as const;
type Tom = (typeof TONS)[number];

// Curso + metadados reais calculados para o card (contagens, educador, nota).
type CursoComMeta = {
  curso: Curso;
  tom: Tom;
  modulos: number;
  aulas: number;
  educador: string;
  nota: number;
  avaliacoes: number;
  matriculado: boolean;
  // Métricas calculadas no servidor para os carrosséis (catalog_course_feed, migração 0047).
  notaPonderada: number;
  matriculas7d: number;
  pontuacaoRecomendacao: number | null;
  statusMatricula: StatusMatricula | null;
};

// Quantos cursos cada carrossel exibe.
const LIMITE_CARROSSEL = 12;

type ModoExibicao = "carrosseis" | "todos";

// ---------------------------------------------------------------------------
// Card de curso (usado na grade e nos carrosséis)
// ---------------------------------------------------------------------------
function CartaoCurso({ item, onAbrir }: { item: CursoComMeta; onAbrir: (item: CursoComMeta) => void }) {
  const { curso } = item;
  return (
    <button type="button" className={`catalogo__card catalogo__card--${item.tom}`} onClick={() => onAbrir(item)}>
      <div className={`catalogo__card-banner catalogo__card-banner--${item.tom}`}>
        {curso.cover_url && <img src={curso.cover_url} alt="" className="catalogo__card-img" />}
        {curso.category && <span className="catalogo__card-tag">{curso.category}</span>}
        <span className="catalogo__card-aulas" title="Aulas do curso">
          <Icone nome="play" tamanho={13} /> {item.aulas}
        </span>
      </div>
      <div className={`catalogo__card-icone catalogo__card-icone--${item.tom}`} aria-hidden="true"><IconeCurso titulo={curso.title} /></div>
      <div className="catalogo__card-corpo">
        <h3 className="catalogo__card-titulo">{curso.title}</h3>
        <p className="catalogo__card-educador">Educador: <strong>{item.educador}</strong></p>

        <div className="catalogo__card-dados">
          <p><strong>Conteúdo:</strong> {item.modulos} {item.modulos === 1 ? "módulo" : "módulos"} · {item.aulas} {item.aulas === 1 ? "aula" : "aulas"}</p>
          <p className="catalogo__card-selos">
            {curso.visibility === "private" && <span className="catalogo__selo">Privado</span>}
            {curso.status === "draft" && <span className="catalogo__selo">Rascunho</span>}
            {item.matriculado && <span className="catalogo__selo catalogo__selo--ativo">Matriculado</span>}
            {item.avaliacoes > 0
              ? <span className="catalogo__selo"><strong>{item.nota.toFixed(1)}</strong> ★ ({item.avaliacoes})</span>
              : <span className="catalogo__selo">Sem avaliações</span>}
          </p>
        </div>

        {curso.description && <p className="catalogo__card-desc">{curso.description}</p>}
        <span className="catalogo__card-mais">Ver curso <Icone nome="arrow" tamanho={16} /></span>
      </div>
    </button>
  );
}

// ---------------------------------------------------------------------------
// Carrossel horizontal (rolagem com snap + setas nas laterais)
// ---------------------------------------------------------------------------
type CarrosselProps = {
  titulo: string;
  descricao: string;
  itens: CursoComMeta[];
  onAbrir: (item: CursoComMeta) => void;
};

function Carrossel({ titulo, descricao, itens, onAbrir }: CarrosselProps) {
  const idTitulo = useId();
  const trilhaRef = useRef<HTMLDivElement>(null);
  const [limites, setLimites] = useState({ inicio: true, fim: true });

  const atualizarLimites = useCallback(() => {
    const trilha = trilhaRef.current;
    if (!trilha) return;
    setLimites({
      inicio: trilha.scrollLeft <= 4,
      fim: trilha.scrollLeft + trilha.clientWidth >= trilha.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    atualizarLimites();
    const trilha = trilhaRef.current;
    if (!trilha || typeof ResizeObserver === "undefined") return;
    const observador = new ResizeObserver(atualizarLimites);
    observador.observe(trilha);
    return () => observador.disconnect();
  }, [atualizarLimites, itens.length]);

  function rolar(direcao: 1 | -1) {
    const trilha = trilhaRef.current;
    if (!trilha) return;
    const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    trilha.scrollBy({ left: direcao * trilha.clientWidth * 0.85, behavior: reduzirMovimento ? "instant" : "smooth" });
  }

  return (
    <section className="catalogo__secao" aria-labelledby={idTitulo}>
      <div className="catalogo__secao-topo">
        <h2 className="catalogo__secao-titulo" id={idTitulo}>{titulo}</h2>
        <p className="catalogo__secao-desc">{descricao}</p>
      </div>

      <div className="catalogo__carrossel">
        {!limites.inicio && (
          <button type="button" className="catalogo__seta catalogo__seta--prev" aria-label={`Anterior: ${titulo}`} onClick={() => rolar(-1)}>
            <Icone nome="prev" tamanho={20} />
          </button>
        )}
        <div className="catalogo__trilha" ref={trilhaRef} onScroll={atualizarLimites} role="list">
          {itens.map((item) => (
            <div className="catalogo__trilha-item" role="listitem" key={item.curso.id}>
              <CartaoCurso item={item} onAbrir={onAbrir} />
            </div>
          ))}
        </div>
        {!limites.fim && (
          <button type="button" className="catalogo__seta catalogo__seta--next" aria-label={`Próximo: ${titulo}`} onClick={() => rolar(1)}>
            <Icone nome="next" tamanho={20} />
          </button>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Painel de filtros (botão + pop-over)
// ---------------------------------------------------------------------------
type FiltrosProps = {
  categorias: string[];
  /** Categorias marcadas; um curso aparece se tiver qualquer uma delas. Vazio = sem filtro. */
  selecionadas: string[];
  verTodos: boolean;
  // Com "Meus cursos" ativo a exibição é sempre em grade; a opção some do painel.
  mostrarExibicao: boolean;
  onAlternarCategoria: (categoria: string) => void;
  onVerTodos: (valor: boolean) => void;
  onLimpar: () => void;
};

function PainelFiltros({ categorias, selecionadas, verTodos, mostrarExibicao, onAlternarCategoria, onVerTodos, onLimpar }: FiltrosProps) {
  const [aberto, setAberto] = useState(false);
  const raizRef = useRef<HTMLDivElement>(null);
  const gatilhoRef = useRef<HTMLButtonElement>(null);
  const idPainel = useId();
  const ativos = selecionadas.length + (mostrarExibicao && verTodos ? 1 : 0);

  useEffect(() => {
    if (!aberto) return;
    const fora = (evento: MouseEvent) => {
      if (raizRef.current && !raizRef.current.contains(evento.target as Node)) setAberto(false);
    };
    const esc = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") {
        setAberto(false);
        gatilhoRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, [aberto]);

  return (
    <div className="catalogo__filtros" ref={raizRef}>
      <button
        type="button"
        className={`catalogo__botao-ferramenta${aberto || ativos > 0 ? " catalogo__botao-ferramenta--ativo" : ""}`}
        ref={gatilhoRef}
        aria-expanded={aberto}
        aria-controls={idPainel}
        onClick={() => setAberto((atual) => !atual)}
      >
        <Icone nome="sliders" tamanho={18} />
        Filtros
        {ativos > 0 && <span className="catalogo__filtros-contagem" aria-label={`${ativos} ${ativos === 1 ? "filtro ativo" : "filtros ativos"}`}>{ativos}</span>}
        <span className={`catalogo__filtros-seta${aberto ? " catalogo__filtros-seta--aberta" : ""}`}><Icone nome="chevron" tamanho={16} /></span>
      </button>

      {aberto && (
        <div className="catalogo__filtros-painel" id={idPainel} role="dialog" aria-label="Filtros do catálogo">
          <div className="catalogo__filtros-topo">
            <strong>Filtros</strong>
            <button type="button" className="catalogo__filtros-limpar" disabled={ativos === 0} onClick={onLimpar}>Limpar filtros</button>
          </div>

          <div className="catalogo__filtros-grupo">
            <p className="catalogo__rotulo">CATEGORIA</p>
            <div className="catalogo__chips" role="group" aria-label="Filtrar por categoria">
              {categorias.map((cat) => {
                const ativa = selecionadas.includes(cat);
                return (
                  <button type="button" key={cat} className={`catalogo__chip${ativa ? " catalogo__chip--ativo" : ""}`} aria-pressed={ativa} onClick={() => onAlternarCategoria(cat)}>
                    {cat}
                  </button>
                );
              })}
            </div>
            {categorias.length === 0 && <p className="catalogo__filtros-vazio">Nenhuma categoria disponível.</p>}
          </div>

          {mostrarExibicao && (
            <div className="catalogo__filtros-grupo">
              <p className="catalogo__rotulo">EXIBIÇÃO</p>
              <button type="button" className="catalogo__opcao" aria-pressed={verTodos} onClick={() => onVerTodos(!verTodos)}>
                <span>Ver todos os cursos</span>
                <span className={`catalogo__interruptor${verTodos ? " catalogo__interruptor--ativo" : ""}`} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Página
// ---------------------------------------------------------------------------
export default function Catalogo() {
  const navigate = useNavigate();
  const [itens, setItens] = useState<CursoComMeta[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [busca, setBusca] = useState("");
  const [categoriasSelecionadas, setCategoriasSelecionadas] = useState<string[]>([]);
  const [somenteMatriculados, setSomenteMatriculados] = useState(false);
  const [modo, setModo] = useState<ModoExibicao>("carrosseis");
  const [cursoAberto, setCursoAberto] = useState<CursoComMeta | null>(null);
  const [recarregarToken, setRecarregarToken] = useState(0);
  const [gerenciar, setGerenciar] = useState(false);
  const [cursoEditando, setCursoEditando] = useState<Curso | null>(null);
  const [permissaoEdicao, setPermissaoEdicao] = useState<{ usuarioId: string; admin: boolean } | null>(null);

  useEffect(() => {
    let cancelado = false;

    async function carregar() {
      setCarregando(true);
      setErro("");
      try {
        const { data: userData } = await supabase.auth.getUser();
        const meuId = userData.user?.id ?? null;
        const perfilAtual = meuId ? await usuarioRepository.obterPorId(meuId) : null;
        if (!cancelado) setPermissaoEdicao(meuId ? { usuarioId: meuId, admin: perfilAtual?.role === "admin" } : null);
        const [publicados, metricas, matriculados] = await Promise.all([
          cursoRepository.listarPublicados(),
          cursoRepository.listarMetricasCatalogo(),
          meuId ? cursoRepository.listarMatriculados(meuId) : Promise.resolve([]),
        ]);
        const lista = [...new Map([...publicados, ...matriculados].map((curso) => [curso.id, curso])).values()];
        const metricasPorCurso = new Map(metricas.map((m) => [m.course_id, m]));

        // Para cada curso, calcula os metadados reais exibidos no card.
        const comMeta = await Promise.all(
          lista.map(async (curso, indice): Promise<CursoComMeta> => {
            const [modulos, educador, matricula] = await Promise.all([
              moduloRepository.listarPorCurso(curso.id),
              usuarioRepository.obterPorId(curso.creator_id),
              meuId ? matriculaRepository.obter(curso.id, meuId) : Promise.resolve(null),
            ]);
            const metrica = metricasPorCurso.get(curso.id);
            const aulasPorModulo = await Promise.all(modulos.map((m) => aulaRepository.listarPorModulo(m.id)));
            const aulas = aulasPorModulo.reduce((soma, lista) => soma + lista.length, 0);

            return {
              curso,
              tom: TONS[indice % TONS.length],
              modulos: modulos.length,
              aulas,
              educador: educador?.display_name || "Educador",
              nota: Number(metrica?.rating_avg ?? 0),
              avaliacoes: metrica?.rating_count ?? 0,
              matriculado: matricula?.status === "active" || matricula?.status === "completed",
              notaPonderada: Number(metrica?.top_rated_score ?? 0),
              matriculas7d: metrica?.enrollments_7d ?? 0,
              pontuacaoRecomendacao: metrica?.recommended_score == null ? null : Number(metrica.recommended_score),
              statusMatricula: matricula?.status ?? null,
            };
          }),
        );

        if (!cancelado) {
          setItens(comMeta);
          // Mantém o modal aberto sincronizado com os dados recém-carregados.
          setCursoAberto((atual) => (atual ? comMeta.find((item) => item.curso.id === atual.curso.id) ?? atual : null));
        }
      } catch (error) {
        if (!cancelado) setErro(error instanceof Error ? error.message : "Não foi possível carregar os cursos.");
      } finally {
        if (!cancelado) setCarregando(false);
      }
    }

    void carregar();
    return () => { cancelado = true; };
  }, [recarregarToken]);

  const itensVisiveis = useMemo(
    () => itens.filter(({ curso, matriculado }) => somenteMatriculados
      ? matriculado
      : curso.status === "published" && curso.visibility === "public"),
    [itens, somenteMatriculados],
  );
  const categorias = useMemo(
    () => [...new Set(itensVisiveis.map((item) => item.curso.category).filter((c): c is string => Boolean(c)))].sort(),
    [itensVisiveis],
  );

  const termo = normalizar(busca.trim());
  const itensFiltrados = useMemo(
    () => itensVisiveis.filter(
      ({ curso }) =>
        (!termo || normalizar(curso.title).includes(termo) || normalizar(curso.category ?? "").includes(termo))
        && (categoriasSelecionadas.length === 0 || (curso.category !== null && categoriasSelecionadas.includes(curso.category))),
    ),
    [itensVisiveis, termo, categoriasSelecionadas],
  );

  // Regras dos carrosséis calculadas no servidor (migração 0047); aqui só ordenamos
  // e aplicamos a busca/categoria já feitas em itensFiltrados.
  const recomendados = useMemo(
    () => itensFiltrados
      .filter((item) => item.pontuacaoRecomendacao !== null)
      .sort((a, b) => (b.pontuacaoRecomendacao ?? 0) - (a.pontuacaoRecomendacao ?? 0))
      .slice(0, LIMITE_CARROSSEL),
    [itensFiltrados],
  );
  const emAlta = useMemo(
    () => itensFiltrados
      .filter((item) => item.matriculas7d > 0)
      .sort((a, b) => b.matriculas7d - a.matriculas7d)
      .slice(0, LIMITE_CARROSSEL),
    [itensFiltrados],
  );
  const melhorAvaliados = useMemo(
    () => itensFiltrados
      .filter((item) => item.avaliacoes > 0)
      .sort((a, b) => b.notaPonderada - a.notaPonderada || b.avaliacoes - a.avaliacoes)
      .slice(0, LIMITE_CARROSSEL),
    [itensFiltrados],
  );
  // Todos os cursos (já filtrados por busca/categoria), em ordem alfabética e sem
  // limite. É o último carrossel e garante que o filtro sempre mostre resultados,
  // mesmo quando nenhum curso da categoria entra nos carrosséis de destaque.
  const todosCursos = useMemo(
    () => [...itensFiltrados].sort((a, b) => a.curso.title.localeCompare(b.curso.title, "pt-BR")),
    [itensFiltrados],
  );

  // "Meus cursos" força a exibição em grade, sem carrosséis.
  const modoEfetivo: ModoExibicao = somenteMatriculados ? "todos" : modo;
  const alternarCategoria = (cat: string) =>
    setCategoriasSelecionadas((atuais) => (atuais.includes(cat) ? atuais.filter((c) => c !== cat) : [...atuais, cat]));
  const limparFiltros = () => {
    setCategoriasSelecionadas([]);
    setModo("carrosseis");
  };

  return (
    <PageLayout variant="bare" className="catalogo-layout">
      <div className="catalogo">
        <div className="catalogo__main">
          <div className="catalogo__brilho" />

          <header className="catalogo__cabecalho">
            <div>
              <p className="catalogo__caminho">PLATAFORMA / <span>CATÁLOGO</span></p>
              <h1 className="catalogo__titulo">Catálogo</h1>
              <p className="catalogo__subtitulo">Explore os cursos da comunidade e comece a aprender.</p>
            </div>
            <div className="catalogo__acoes-autor"><button type="button" className="catalogo__botao-ferramenta" onClick={() => setGerenciar(true)}>Gerenciar cursos</button><button className="catalogo__botao-primario" type="button" onClick={() => navigate("/criar-curso")}>
              <Icone nome="plus" tamanho={19} />
              Criar curso
            </button></div>
          </header>

          <section className="catalogo__ferramentas" aria-label="Busca e filtros">
            <label className="catalogo__busca">
              <Icone nome="search" tamanho={21} />
              <input
                aria-label="Buscar cursos"
                type="search"
                placeholder="Buscar por nome ou assunto..."
                value={busca}
                onChange={(evento) => setBusca(evento.target.value)}
              />
            </label>

            <PainelFiltros
              categorias={categorias}
              selecionadas={categoriasSelecionadas}
              verTodos={modo === "todos"}
              mostrarExibicao={!somenteMatriculados}
              onAlternarCategoria={alternarCategoria}
              onVerTodos={(valor) => setModo(valor ? "todos" : "carrosseis")}
              onLimpar={limparFiltros}
            />

            <button
              type="button"
              className={`catalogo__botao-ferramenta${somenteMatriculados ? " catalogo__botao-ferramenta--ativo" : ""}`}
              aria-pressed={somenteMatriculados}
              onClick={() => setSomenteMatriculados((atual) => !atual)}
            >
              <Icone nome="check" tamanho={18} />
              Meus cursos
            </button>
          </section>

          {categoriasSelecionadas.length > 0 && (
            <div className="catalogo__ativos" aria-label="Filtros aplicados">
              {categoriasSelecionadas.map((cat) => (
                <button type="button" key={cat} className="catalogo__chip-ativo" aria-label={`Remover filtro de categoria ${cat}`} onClick={() => alternarCategoria(cat)}>
                  {cat} <Icone nome="close" tamanho={13} />
                </button>
              ))}
            </div>
          )}

          <p className="catalogo__contador">
            Cursos disponíveis <span>{carregando ? "..." : itensFiltrados.length}</span>
          </p>

          {carregando ? (
            <p className="catalogo__estado">Carregando cursos...</p>
          ) : erro ? (
            <p className="catalogo__estado catalogo__estado--erro">{erro}</p>
          ) : !somenteMatriculados && itensVisiveis.length === 0 ? (
            <p className="catalogo__estado">Nenhum curso publicado ainda.</p>
          ) : itensFiltrados.length === 0 ? (
            <p className="catalogo__estado">
              {somenteMatriculados && !busca && categoriasSelecionadas.length === 0
                ? "Você ainda não está matriculado em nenhum curso."
                : "Nenhum curso encontrado para a busca."}
            </p>
          ) : modoEfetivo === "carrosseis" ? (
            <div className="catalogo__secoes">
              {recomendados.length > 0 && (
                <Carrossel titulo="Recomendados para você" descricao="Com base nas categorias e assuntos dos cursos em que você já se matriculou." itens={recomendados} onAbrir={setCursoAberto} />
              )}
              {emAlta.length > 0 && (
                <Carrossel titulo="Cursos em alta" descricao="Os que mais receberam matrículas nos últimos 7 dias." itens={emAlta} onAbrir={setCursoAberto} />
              )}
              {melhorAvaliados.length > 0 && (
                <Carrossel titulo="Melhor avaliados" descricao="As melhores notas dos estudantes, considerando também a quantidade de avaliações." itens={melhorAvaliados} onAbrir={setCursoAberto} />
              )}
              <Carrossel titulo="Todos os cursos" descricao="Todos os cursos publicados no catálogo." itens={todosCursos} onAbrir={setCursoAberto} />
            </div>
          ) : (
            <section className="catalogo__grade">
              {itensFiltrados.map((item) => <CartaoCurso key={item.curso.id} item={item} onAbrir={setCursoAberto} />)}
            </section>
          )}
        </div>
      </div>

      {cursoAberto && (
        <CursoModal
          curso={cursoAberto.curso}
          educador={cursoAberto.educador}
          nota={cursoAberto.nota}
          avaliacoes={cursoAberto.avaliacoes}
          statusMatriculaInicial={cursoAberto.statusMatricula}
          onFechar={() => setCursoAberto(null)}
          onEditar={permissaoEdicao && (permissaoEdicao.admin || permissaoEdicao.usuarioId === cursoAberto.curso.creator_id) ? () => setCursoEditando(cursoAberto.curso) : undefined}
          onAtualizar={() => setRecarregarToken((t) => t + 1)}
        />
      )}
      {gerenciar && <CourseManagerModal onFechar={() => setGerenciar(false)} onAtualizar={() => setRecarregarToken((t) => t + 1)} />}
      {cursoEditando && <CourseEditorModal curso={cursoEditando} onFechar={() => setCursoEditando(null)} onSalvo={() => { setCursoAberto(null); setRecarregarToken((t) => t + 1); }} />}
    </PageLayout>
  );
}
