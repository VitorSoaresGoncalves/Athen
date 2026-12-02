import { useEffect, useId, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Modal, ModalFechar } from "../modal/Modal";
import { LessonModal } from "../lesson/LessonModal";
import { Icone } from "./Icone";
import { IconeCurso } from "../course-icon/IconeCurso";
import { ConfirmDialog } from "../dialogbox/ConfirmDialog";
import {
  aulaRepository,
  avaliacaoRepository,
  concluiRepository,
  matriculaRepository,
  moduloRepository,
  revisaoRepository,
  tentativaRepository,
  type DisponibilidadeRevisao,
  type OcorrenciaRevisao,
} from "../../data/repositories";
import { supabase } from "../../lib/supabase";
import type { Database } from "../../types/database";
import "./CursoModal.css";

type Curso = Database["public"]["Tables"]["courses"]["Row"];
type Modulo = Database["public"]["Tables"]["modules"]["Row"];
type Aula = Database["public"]["Tables"]["lessons"]["Row"];
type StatusMatricula = Database["public"]["Enums"]["enrollment_status"];
type AulaView = Aula & { concluida: boolean };
type ModuloComAulas = Modulo & { aulas: AulaView[] };

const CORES_MODULO = ["#a855f7", "#38bdf8", "#f59e0b", "#34d399", "#f472b6", "#f97316"];
function corDoModulo(cor: string | null, indice: number) {
  const candidata = cor?.trim();
  return candidata && /^#[0-9a-fA-F]{3,8}$/.test(candidata) ? candidata : CORES_MODULO[indice % CORES_MODULO.length];
}

const mensagemDoErro = (erro: unknown) => (erro instanceof Error ? erro.message : "Algo deu errado. Tente novamente.");
const descreverNota = (nota: number) => (nota >= 4.5 ? "Excelente" : nota >= 4 ? "Muito boa" : nota >= 3 ? "Boa" : "Regular");

// Seletor de estrelas (1 a 5) para a avaliação do próprio usuário.
function EstrelasNota({ valor, desabilitado, onEscolher }: { valor: number; desabilitado: boolean; onEscolher: (nota: number) => void }) {
  const [previa, setPrevia] = useState(0);
  const mostrado = previa || valor;
  return (
    <div className="catalogo__estrelas" role="radiogroup" aria-label="Sua nota para o curso" onMouseLeave={() => setPrevia(0)}>
      {[1, 2, 3, 4, 5].map((nota) => (
        <button
          key={nota}
          type="button"
          role="radio"
          aria-checked={valor === nota}
          aria-label={`${nota} de 5`}
          disabled={desabilitado}
          className={`catalogo__estrela${nota <= mostrado ? " catalogo__estrela--ativa" : ""}`}
          onMouseEnter={() => setPrevia(nota)}
          onClick={() => onEscolher(nota)}
        >
          ★
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Detalhe do curso, separado da listagem. A moldura é a mesma das salas;
// trilha de módulos/aulas, avaliação média, avaliação do próprio usuário,
// progresso e desempenho. Só campos que existem no banco são exibidos.
// ---------------------------------------------------------------------------
type CursoModalProps = {
  curso: Curso;
  educador: string;
  nota: number;
  avaliacoes: number;
  statusMatriculaInicial?: StatusMatricula | null;
  onFechar: () => void;
  onAtualizar: () => void;
  onEditar?: () => void;
};

export function CursoModal({ curso, educador, nota, avaliacoes, statusMatriculaInicial = null, onFechar, onAtualizar, onEditar }: CursoModalProps) {
  const navigate = useNavigate();
  const tituloId = useId();
  const comentarioId = useId();
  const [usuarioId, setUsuarioId] = useState<string | null>(null);
  const [modulos, setModulos] = useState<ModuloComAulas[]>([]);
  const [statusMatricula, setStatusMatricula] = useState<StatusMatricula | null>(statusMatriculaInicial);
  const [moduloAberto, setModuloAberto] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [entrando, setEntrando] = useState(false);
  const [confirmandoMatricula, setConfirmandoMatricula] = useState(false);
  const [conteudoPronto, setConteudoPronto] = useState(false);
  // Aula aberta por cima do pop-up do curso (roda como atividade do curso).
  const [aulaAberta, setAulaAberta] = useState<{ aula: AulaView; modulo: ModuloComAulas; indice: number } | null>(null);
  // Recarrega a trilha/desempenho sem piscar o "Carregando" (ex.: após concluir uma aula).
  const [recarregarToken, setRecarregarToken] = useState(0);

  // Revisão do curso aberta por cima do pop-up. A intenção (pedido) e a sessão
  // ficam em estado local: aqui não há URL para persisti-las como no Dashboard.
  const [revisao, setRevisao] = useState<{ ocorrenciaId?: string; pedidoId?: string; sessaoId?: string } | null>(null);
  const [disponibilidadeRevisao, setDisponibilidadeRevisao] = useState<DisponibilidadeRevisao | null>(null);
  const [ocorrenciaRevisao, setOcorrenciaRevisao] = useState<OcorrenciaRevisao | null>(null);
  const [revisaoErro, setRevisaoErro] = useState(false);
  const [revisaoCarregando, setRevisaoCarregando] = useState(true);
  const [agoraRevisao, setAgoraRevisao] = useState(Date.now);
  const [recarregarRevisao, setRecarregarRevisao] = useState(0);

  // Avaliação do próprio usuário (undefined = carregando, null = ainda não avaliou).
  const [minhaAvaliacao, setMinhaAvaliacao] = useState<{ rating: number; comment: string } | null | undefined>(undefined);
  const [notaEscolhida, setNotaEscolhida] = useState(0);
  const [comentario, setComentario] = useState("");
  const [salvandoNota, setSalvandoNota] = useState(false);
  const [mensagemNota, setMensagemNota] = useState("");
  // Desempenho (undefined = carregando, null = sem tentativas finalizadas).
  const [desempenho, setDesempenho] = useState<{ pac: number; respostas: number } | null | undefined>(undefined);

  const matriculado = statusMatricula === "active" || statusMatricula === "completed";
  const totalAulas = modulos.reduce((soma, modulo) => soma + modulo.aulas.length, 0);
  const aulasConcluidas = modulos.reduce((soma, modulo) => soma + modulo.aulas.filter((aula) => aula.concluida).length, 0);
  const progresso = totalAulas > 0 ? Math.round((aulasConcluidas / totalAulas) * 100) : 0;
  const aulasOrdenadas = modulos.flatMap((modulo) => modulo.aulas);
  const primeiraAulaId = aulasOrdenadas[0]?.id;
  // Mesma sequência do Dashboard, incluindo transições entre módulos:
  // a primeira, as concluídas e a próxima após uma conclusão ficam liberadas.
  const aulasLiberadas = new Set(aulasOrdenadas
    .filter((aula, indice) => matriculado && (aula.concluida || indice === 0 || aulasOrdenadas[indice - 1].concluida))
    .map((aula) => aula.id));

  // Carrega módulos/aulas (com conclusões), matrícula, avaliação própria e desempenho.
  useEffect(() => {
    let cancelado = false;

    async function carregar() {
      // Só mostra o "Carregando" na primeira vez; recargas (após concluir uma
      // aula) atualizam a trilha em silêncio.
      if (recarregarToken === 0) setCarregando(true);
      setConteudoPronto(false);
      setErro("");
      try {
        const { data: userData } = await supabase.auth.getUser();
        const idUsuario = userData.user?.id ?? null;
        if (!idUsuario) throw new Error("Você precisa estar conectado para acessar o curso.");

        const [listaModulos, matricula, conclusoes, minha, tentativas] = await Promise.all([
          moduloRepository.listarPorCurso(curso.id),
          idUsuario ? matriculaRepository.obter(curso.id, idUsuario) : Promise.resolve(null),
          idUsuario ? concluiRepository.listarPorContexto("course") : Promise.resolve([]),
          idUsuario ? avaliacaoRepository.obter(curso.id, idUsuario) : Promise.resolve(null),
          idUsuario ? tentativaRepository.listarPorUsuario(idUsuario) : Promise.resolve([]),
        ]);

        const idsConcluidas = new Set(conclusoes.filter((c) => c.user_id === idUsuario).map((c) => c.lesson_id));
        const comAulas = await Promise.all(
          listaModulos.map(async (modulo) => ({
            ...modulo,
            aulas: (await aulaRepository.listarPorModulo(modulo.id)).map((aula) => ({ ...aula, concluida: idsConcluidas.has(aula.id) })),
          })),
        );

        // Desempenho: só tentativas de curso (sem sala) já finalizadas.
        const doCurso = tentativas.filter((t) => t.course_id === curso.id && t.room_id === null && t.finished_at !== null);
        const acertos = doCurso.reduce((s, t) => s + t.correct_count, 0);
        const respostas = doCurso.reduce((s, t) => s + t.total_count, 0);

        if (cancelado) return;
        setUsuarioId(idUsuario);
        setModulos(comAulas);
        setStatusMatricula(matricula?.status ?? null);
        setMinhaAvaliacao(minha ? { rating: minha.rating, comment: minha.comment ?? "" } : null);
        setNotaEscolhida(minha?.rating ?? 0);
        setComentario(minha?.comment ?? "");
        setDesempenho(respostas > 0 ? { pac: Math.round((acertos / respostas) * 100), respostas } : null);
        setConteudoPronto(true);
      } catch (error) {
        if (!cancelado) setErro(mensagemDoErro(error));
      } finally {
        if (!cancelado) setCarregando(false);
      }
    }

    void carregar();
    return () => { cancelado = true; };
  }, [curso.id, recarregarToken]);

  // Disponibilidade da revisão e bônus semanal atual (o servidor decide; aqui só exibimos).
  // Recarrega após concluir uma aula, pois isso pode tornar o curso elegível.
  useEffect(() => {
    let cancelado = false;
    async function carregarRevisao() {
      setRevisaoCarregando(true);
      const [disponibilidade, atual] = await Promise.allSettled([
        revisaoRepository.obterDisponibilidade(curso.id),
        revisaoRepository.obterOcorrenciaAtual(),
      ]);
      if (cancelado) return;
      setDisponibilidadeRevisao(disponibilidade.status === "fulfilled" ? disponibilidade.value : null);
      setOcorrenciaRevisao(atual.status === "fulfilled" && atual.value?.course_id === curso.id ? atual.value : null);
      setRevisaoErro(disponibilidade.status === "rejected" || atual.status === "rejected");
      setAgoraRevisao(Date.now());
      setRevisaoCarregando(false);
    }
    void carregarRevisao();
    return () => { cancelado = true; };
  }, [curso.id, recarregarToken, recarregarRevisao]);

  const bonusRevisao = ocorrenciaRevisao?.state === "available"
    && Date.parse(ocorrenciaRevisao.expires_at) > agoraRevisao;
  const podeRevisar = !revisaoCarregando && !revisaoErro && Boolean(disponibilidadeRevisao?.can_review);
  const dicaRevisao = revisaoErro
    ? "Não foi possível consultar a revisão deste curso."
    : disponibilidadeRevisao?.reason === "REVIEW_EMPTY"
      ? "Este curso não tem questões para revisão."
      : !disponibilidadeRevisao?.can_review
        ? "Conclua todas as aulas para revisar este curso."
        : bonusRevisao ? "Bônus disponível: +10 XP com 70% de acerto." : "Prática normal, sem XP.";

  // Matricula (se preciso) e abre a trilha no Dashboard.
  async function entrar() {
    if (entrando || !conteudoPronto || !usuarioId) return;
    setEntrando(true);
    setErro("");
    try {
      const matriculaAtual = await matriculaRepository.obter(curso.id, usuarioId);
      if (matriculaAtual === null) {
        await matriculaRepository.matricular(curso.id);
      } else if (matriculaAtual.status === "dropped") {
        await matriculaRepository.atualizarStatus(curso.id, usuarioId, "active");
      }
      onAtualizar();
      navigate("/dashboard", { state: { courseId: curso.id } });
    } catch (error) {
      setErro(`Não foi possível entrar no curso: ${mensagemDoErro(error)}`);
      setEntrando(false);
    }
  }

  function abrirAula(aula: AulaView, modulo: ModuloComAulas, indice: number) {
    if (entrando || !conteudoPronto) return;
    if (!matriculado) {
      if (aula.id === primeiraAulaId) setConfirmandoMatricula(true);
      return;
    }
    if (!aulasLiberadas.has(aula.id)) return;
    setAulaAberta({ aula, modulo, indice });
  }

  async function salvarAvaliacao() {
    if (!usuarioId || notaEscolhida < 1) return;
    setSalvandoNota(true);
    setMensagemNota("");
    try {
      const texto = comentario.trim();
      await avaliacaoRepository.salvar({ user_id: usuarioId, course_id: curso.id, rating: notaEscolhida, comment: texto || null });
      setMinhaAvaliacao({ rating: notaEscolhida, comment: texto });
      setMensagemNota(minhaAvaliacao ? "Avaliação atualizada." : "Obrigado pela avaliação!");
      onAtualizar();
    } catch (error) {
      setMensagemNota(`Não foi possível salvar: ${mensagemDoErro(error)}`);
    } finally {
      setSalvandoNota(false);
    }
  }

  async function removerAvaliacao() {
    if (!usuarioId) return;
    setSalvandoNota(true);
    setMensagemNota("");
    try {
      await avaliacaoRepository.deletar(curso.id, usuarioId);
      setMinhaAvaliacao(null);
      setNotaEscolhida(0);
      setComentario("");
      setMensagemNota("Avaliação removida.");
      onAtualizar();
    } catch (error) {
      setMensagemNota(`Não foi possível remover: ${mensagemDoErro(error)}`);
    } finally {
      setSalvandoNota(false);
    }
  }

  return (
    <>
      <Modal
        onFechar={onFechar}
        rotuladoPor={tituloId}
        className="catalogo-modal"
        /* Com uma aula aberta por cima, o Esc fecha só a aula (o LessonModal cuida
           do fechamento); o pop-up do curso ignora o Esc nesse momento. */
        fecharComEsc={aulaAberta === null && revisao === null}
      >
        <div className="modal__rolagem">
          <div className="modal__banner">
            <span className="modal__categoria">{(curso.category || "Geral").toUpperCase()}</span>
            <div className="modal__forma modal__forma--a" aria-hidden="true" />
            <div className="modal__forma modal__forma--b" aria-hidden="true" />
            <div className="modal__brilho" aria-hidden="true">✦</div>
            <ModalFechar onFechar={onFechar} rotulo="Fechar informações do curso">
              <Icone nome="close" tamanho={22} />
            </ModalFechar>
          </div>

          <div className="modal__corpo">
            <header className="catalogo__identidade">
              <div className="catalogo__modal-icone"><IconeCurso titulo={curso.title} /></div>
              <div className="catalogo__identidade-texto">
                <p className="catalogo__rotulo">CURSO DE APRENDIZAGEM</p>
                <h2 className="catalogo__modal-titulo" id={tituloId}>{curso.title}</h2>
                <p className="catalogo__modal-educador">Educador: <strong>{educador}</strong></p>
              </div>
              {onEditar && <button type="button" className="catalogo__botao-secundario catalogo__editar" onClick={onEditar}>Editar curso</button>}
            </header>

            <div className="catalogo__detalhe-meta">
              <span className="catalogo__matricula-status">{matriculado ? "Matriculado" : "Matrículas abertas"}</span>
              <div className="catalogo__meta-tags">
                <span className="catalogo__meta-rotulo">Tags:</span>
                {curso.tags.length > 0
                  ? <ul className="catalogo__meta-chips" aria-label="Tags do curso">{curso.tags.map((tag) => <li className="catalogo__tag" key={tag}>{tag}</li>)}</ul>
                  : <span className="catalogo__meta-rotulo">Nenhuma tag</span>}
              </div>
            </div>

            <div className="catalogo__colunas">
              <div className="catalogo__conteudo-principal">
                <section className="catalogo__painel catalogo__sobre" aria-label="Sobre o curso">
                  <h3 className="catalogo__painel-titulo">Sobre o curso</h3>
                  <p className="catalogo__sobre-texto">{curso.description || "Este curso ainda não tem uma descrição."}</p>
                </section>

                {/* Trilha de aprendizagem */}
                <section className="catalogo__painel catalogo__modulos" aria-label="Trilha de aprendizagem">
                  <div className="catalogo__painel-cabecalho">
                    <div>
                      <p className="catalogo__rotulo">CONTEÚDO DO CURSO</p>
                      <h3 className="catalogo__painel-titulo">Trilha de aprendizagem</h3>
                    </div>
                    <span className="catalogo__painel-resumo">{carregando ? "..." : `${modulos.length} módulos · ${totalAulas} aulas`}</span>
                  </div>

                  {matriculado && !carregando && (
                    <div className="catalogo__progresso">
                      <div className="catalogo__progresso-resumo"><strong>Seu progresso · {progresso}%</strong><span>{aulasConcluidas} de {totalAulas} aulas concluídas</span></div>
                      <div className="catalogo__taxa-barra" role="progressbar" aria-label="Progresso no curso" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progresso}><span style={{ width: `${progresso}%` }} /></div>
                    </div>
                  )}

                  {carregando ? (
                    <p className="catalogo__vazio-modulos" role="status">Carregando conteúdo...</p>
                  ) : modulos.length === 0 ? (
                    <p className="catalogo__vazio-modulos">Este curso ainda não tem módulos.</p>
                  ) : (
                    <div className="catalogo__acordeao">
                      {modulos.map((modulo, indice) => (
                        <div className={`catalogo__modulo${moduloAberto === indice ? " catalogo__modulo--aberto" : ""}`} key={modulo.id}>
                          <button className="catalogo__modulo-botao" type="button" aria-expanded={moduloAberto === indice} onClick={() => setModuloAberto(moduloAberto === indice ? -1 : indice)}>
                            <span className="catalogo__modulo-numero">{String(indice + 1).padStart(2, "0")}</span>
                            <span>
                              <strong>{modulo.title}</strong>
                              {modulo.description && <small>{modulo.description}</small>}
                            </span>
                            <Icone nome="chevron" tamanho={19} />
                          </button>
                          {moduloAberto === indice && (
                            <div className="catalogo__aulas">
                              {modulo.aulas.length === 0 && <p className="catalogo__vazio-modulos">Nenhuma aula neste módulo.</p>}
                              {modulo.aulas.map((aula) => {
                                const bloqueada = !aulasLiberadas.has(aula.id) && (matriculado || aula.id !== primeiraAulaId);
                                return (
                                  <button
                                    type="button"
                                    className={`catalogo__aula catalogo__aula--botao${aula.concluida ? " catalogo__aula--concluida" : ""}`}
                                    key={aula.id}
                                    disabled={entrando || !conteudoPronto || bloqueada}
                                    onClick={() => abrirAula(aula, modulo, indice)}
                                  >
                                    <span className="catalogo__aula-play"><Icone nome={bloqueada ? "lock" : aula.concluida ? "check" : "play"} tamanho={13} /></span>
                                    <span>{aula.title}</span>
                                    <small>{bloqueada ? "Bloqueada" : aula.concluida ? "Concluída" : "Fazer aula"}</small>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>

              <aside className="catalogo__lateral" aria-label="Avaliações e desempenho">
                <section className="catalogo__painel catalogo__avaliacoes" aria-label="Avaliações do curso">
                  <h3 className="catalogo__painel-titulo">Avaliações do curso</h3>
                  {avaliacoes > 0 ? (
                    <>
                      <div className="catalogo__nota-resumo"><strong className="catalogo__nota-numero">{nota.toFixed(1)}</strong><span className="catalogo__nota-estrela" aria-hidden="true">★</span><span className="catalogo__nota-escala">de 5</span></div>
                      <p className="catalogo__nota-legenda">{descreverNota(nota)} · {avaliacoes} {avaliacoes === 1 ? "avaliação" : "avaliações"}</p>
                      <div className="catalogo__nota-barra"><span style={{ width: `${(nota / 5) * 100}%` }} /></div>
                    </>
                  ) : (
                    <p className="catalogo__nota-legenda">Este curso ainda não foi avaliado.</p>
                  )}

                  <div className="catalogo__avaliacao-pessoal">
                    <h4 className="catalogo__taxa-titulo">Sua avaliação</h4>
                    {matriculado ? (
                      <>
                        <p className="catalogo__taxa-legenda">{minhaAvaliacao ? "Você avaliou este curso" : "Que nota você dá?"}</p>
                        <EstrelasNota valor={notaEscolhida} desabilitado={salvandoNota || minhaAvaliacao === undefined} onEscolher={setNotaEscolhida} />
                        <label className="catalogo__comentario-rotulo" htmlFor={comentarioId}>Comentário (opcional)</label>
                        <textarea
                          id={comentarioId}
                          className="catalogo__comentario"
                          rows={3}
                          maxLength={500}
                          placeholder="Comentário (opcional)"
                          value={comentario}
                          disabled={salvandoNota || minhaAvaliacao === undefined}
                          onChange={(evento) => setComentario(evento.target.value)}
                        />
                        <div className="catalogo__avaliacao-acoes">
                          <button
                            className="catalogo__botao-primario catalogo__botao-avaliar"
                            type="button"
                            disabled={salvandoNota || notaEscolhida < 1 || (minhaAvaliacao?.rating === notaEscolhida && minhaAvaliacao.comment === comentario.trim())}
                            onClick={() => void salvarAvaliacao()}
                          >
                            {salvandoNota ? "Salvando..." : minhaAvaliacao ? "Atualizar" : "Enviar avaliação"}
                          </button>
                          {minhaAvaliacao && (
                            <button className="catalogo__link-remover" type="button" disabled={salvandoNota} onClick={() => void removerAvaliacao()}>Remover</button>
                          )}
                        </div>
                        {mensagemNota && <p className="catalogo__taxa-legenda" role="status">{mensagemNota}</p>}
                      </>
                    ) : (
                      <p className="catalogo__taxa-legenda">Matricule-se no curso para poder avaliá-lo.</p>
                    )}
                  </div>
                </section>

                <section className="catalogo__painel catalogo__desempenho" aria-label="Seu desempenho">
                  <p className="catalogo__rotulo">SEU DESEMPENHO</p>
                  <h3 className="catalogo__painel-titulo">Sua taxa de acerto atual</h3>
                  {desempenho ? (
                    <>
                      <div className="catalogo__taxa-resumo"><strong>{desempenho.pac}%</strong><span>das respostas corretas</span></div>
                      <div className="catalogo__taxa-barra" role="progressbar" aria-label="Taxa de acerto atual" aria-valuemin={0} aria-valuemax={100} aria-valuenow={desempenho.pac}><span style={{ width: `${desempenho.pac}%` }} /></div>
                      <p className="catalogo__taxa-legenda">Com base em {desempenho.respostas} {desempenho.respostas === 1 ? "resposta" : "respostas"} neste curso</p>
                    </>
                  ) : (
                    <p className="catalogo__taxa-legenda">{desempenho === undefined ? "Calculando..." : "Você ainda não respondeu atividades deste curso."}</p>
                  )}
                </section>
              </aside>
            </div>

            {erro && <p className="catalogo__erro-inline" role="alert">{erro}</p>}
          </div>
        </div>

        <footer className="modal__rodape">
          <p>
            <Icone nome="clock" tamanho={17} />
            {carregando ? "Carregando conteúdo..." : <span><strong>{totalAulas} {totalAulas === 1 ? "aula" : "aulas"}</strong> em {modulos.length} {modulos.length === 1 ? "módulo" : "módulos"}</span>}
          </p>
          <div className="modal__acoes">
            <button className="catalogo__botao-secundario" type="button" onClick={onFechar}>Fechar</button>
            {matriculado && (
              <button className="catalogo__botao-terciario" type="button" title={dicaRevisao}
                disabled={!podeRevisar}
                onClick={() => setRevisao({ ocorrenciaId: bonusRevisao ? ocorrenciaRevisao?.occurrence_id : undefined })}>
                Revisar curso{bonusRevisao ? " · +10 XP" : ""}
              </button>
            )}
            <button className="catalogo__botao-primario catalogo__botao-entrar" type="button" onClick={() => void entrar()} disabled={entrando || !conteudoPronto}>
              {entrando ? "Abrindo..." : matriculado ? "Continuar curso" : "Matricular-se"} <Icone nome="arrow" tamanho={18} />
            </button>
          </div>
        </footer>
      </Modal>

      <ConfirmDialog
        open={confirmandoMatricula}
        title="Matricular-se no curso?"
        message={<>Deseja se matricular em <strong>{curso.title}</strong>? Você será levado para a trilha deste curso no Dashboard.</>}
        confirmLabel="Sim, matricular-me"
        cancelLabel="Não"
        onConfirm={() => { setConfirmandoMatricula(false); void entrar(); }}
        onCancel={() => setConfirmandoMatricula(false)}
      />

    {/* Aula aberta por cima: roda como atividade do curso (sem salaId, então o
        XP vai para o XP global). Ao concluir, a trilha recarrega em silêncio. */}
    {aulaAberta && (
      <LessonModal
        key={aulaAberta.aula.id}
        aula={aulaAberta.aula}
        moduloTitulo={aulaAberta.modulo.title}
        cursoId={curso.id}
        cor={corDoModulo(aulaAberta.modulo.color, aulaAberta.indice)}
        jaConcluida={aulaAberta.aula.concluida}
        onFechar={() => setAulaAberta(null)}
        onConcluida={() => {
          setRecarregarToken((token) => token + 1);
          onAtualizar();
        }}
      />
    )}

    {/* Revisão por cima do pop-up, no contexto individual (nunca em sala). Cada
        "Tentar novamente" gera um novo pedido; repetir o mesmo recupera a sessão. */}
    {revisao && (
      <LessonModal
        key={`revisao:${curso.id}:${revisao.ocorrenciaId ?? "normal"}`}
        modo="revisao"
        cursoId={curso.id}
        ocorrenciaId={revisao.ocorrenciaId}
        pedidoId={revisao.pedidoId}
        sessaoId={revisao.sessaoId}
        cor={corDoModulo(modulos[0]?.color ?? null, 0)}
        onFechar={() => { setRevisao(null); setRecarregarRevisao((token) => token + 1); }}
        onPedido={(pedidoId) => setRevisao((atual) => atual && { ...atual, pedidoId, sessaoId: undefined })}
        onSessao={(sessaoId) => setRevisao((atual) => atual && { ...atual, sessaoId, pedidoId: undefined })}
        onFinalizada={() => { setRecarregarRevisao((token) => token + 1); onAtualizar(); }}
      />
    )}
    </>
  );
}
