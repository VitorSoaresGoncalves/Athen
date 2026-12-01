import { useEffect, useId, useState } from "react";
import { Modal, ModalFechar } from "../../components/modal/Modal";
import { Icone } from "../../components/catalogo/Icone";
import { ConfirmDialog } from "../../components/dialogbox/ConfirmDialog";
import { aulaRepository, cursoRepository, moduloRepository, questaoRepository, usuarioRepository } from "../../data/repositories";
import { supabase } from "../../lib/supabase";
import type { Database } from "../../types/database";
import { FormularioCurso, type DadosFormularioCurso } from "./CriarCurso";
import "./CourseEditorModal.css";

type Curso = Database["public"]["Tables"]["courses"]["Row"];

export function CourseManagerModal({ onFechar, onAtualizar }: { onFechar: () => void; onAtualizar: () => void }) {
  const tituloId = useId();
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [admin, setAdmin] = useState(false);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [recarregar, setRecarregar] = useState(0);
  const [editar, setEditar] = useState<Curso | null>(null);
  useEffect(() => {
    let cancelado = false;
    async function carregar() {
      setCarregando(true);
      setErro("");
      try {
        const { data } = await supabase.auth.getUser();
        if (!data.user) throw new Error("Sessão expirada. Entre novamente.");
        const perfil = await usuarioRepository.obterPorId(data.user.id);
        const lista = perfil?.role === "admin" ? await cursoRepository.listar() : await cursoRepository.listarPorCriador(data.user.id);
        if (!cancelado) {
          setCursos(lista);
          setAdmin(perfil?.role === "admin");
        }
      } catch (error) {
        if (!cancelado) setErro(error instanceof Error ? error.message : "Não foi possível carregar seus cursos.");
      } finally { if (!cancelado) setCarregando(false); }
    }
    void carregar();
    return () => { cancelado = true; };
  }, [recarregar]);
  function fechar() {
    if (!editar) onFechar();
  }

  return <>
    <Modal onFechar={fechar} fecharNoFundo={!editar} rotuladoPor={tituloId} className="course-manager-modal">
      <header className="course-manager-modal__cabecalho">
        <div>
          <p className="course-manager-modal__caminho">CATÁLOGO / <span>{admin ? "TODOS OS CURSOS" : "SEUS CURSOS"}</span></p>
          <h2 id={tituloId} className="course-manager-modal__titulo">Gerenciar cursos</h2>
          <p className="course-manager-modal__subtitulo">{admin ? "Edite os cursos da plataforma, incluindo privados e rascunhos." : "Edite seus cursos publicados, privados e rascunhos."}</p>
        </div>
        <ModalFechar onFechar={fechar} rotulo="Fechar gerenciamento" variante="cabecalho"><Icone nome="close" tamanho={18} /></ModalFechar>
      </header>
      <div className="modal__rolagem course-manager-modal__corpo" aria-busy={carregando}>
        {carregando ? (
          <p role="status" className="course-manager-modal__estado">Carregando seus cursos...</p>
        ) : erro ? (
          <div role="alert" className="course-manager-modal__estado course-manager-modal__estado--erro">
            <h3>Não foi possível carregar os cursos</h3>
            <p>{erro}</p>
            <button type="button" className="catalogo__botao-ferramenta" onClick={() => setRecarregar((atual) => atual + 1)}>Tentar novamente</button>
          </div>
        ) : cursos.length === 0 ? (
          <div className="course-manager-modal__estado">
            <h3>{admin ? "Nenhum curso disponível" : "Você ainda não criou cursos"}</h3>
            <p>Os cursos criados aparecem aqui para edição, mesmo antes da publicação.</p>
          </div>
        ) : (
          <ul className="course-manager-modal__lista" aria-label="Cursos para gerenciar">
            {cursos.map((curso) => (
              <li key={curso.id} className="course-manager-modal__curso">
                <div className="course-manager-modal__identidade">
                  <h3>{curso.title}</h3>
                  <div className="course-manager-modal__selos">
                    <span className={`course-manager-modal__selo course-manager-modal__selo--${curso.status}`}>{curso.status === "draft" ? "Rascunho" : curso.status === "published" ? "Publicado" : "Arquivado"}</span>
                    <span className="course-manager-modal__selo">{curso.visibility === "private" ? "Privado" : "Público"}</span>
                  </div>
                  {curso.description && <p className="course-manager-modal__descricao">{curso.description}</p>}
                </div>
                <button type="button" className="catalogo__botao-ferramenta course-manager-modal__editar" aria-label={`Editar curso ${curso.title}`} onClick={() => setEditar(curso)}>
                  Editar curso <Icone nome="arrow" tamanho={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <footer className="modal__rodape course-manager-modal__rodape">
        <p>{!carregando && !erro ? `${cursos.length} ${cursos.length === 1 ? "curso disponível" : "cursos disponíveis"} para edição` : "Gerenciamento de cursos"}</p>
        <button type="button" className="catalogo__botao-ferramenta" onClick={fechar}>Fechar</button>
      </footer>
    </Modal>
    {editar && <CourseEditorModal curso={editar} onFechar={() => setEditar(null)} onSalvo={() => { setRecarregar((atual) => atual + 1); onAtualizar(); }} />}
  </>;
}

export function CourseEditorModal({ curso, onFechar, onSalvo }: {
  curso: Curso; onFechar: () => void; onSalvo: () => void;
}) {
  const [inicial, setInicial] = useState<DadosFormularioCurso | null>(null);
  const [erro, setErro] = useState("");
  const [recarregar, setRecarregar] = useState(0);
  const [alterado, setAlterado] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [confirmacao, setConfirmacao] = useState<"fechar" | "excluir" | null>(null);

  useEffect(() => {
    let cancelado = false;
    async function carregar() {
      setErro("");
      try {
        const { data } = await supabase.auth.getUser();
        if (!data.user) throw new Error("Sessão expirada. Entre novamente.");
        const perfil = await usuarioRepository.obterPorId(data.user.id);
        const admin = perfil?.role === "admin";
        if (!admin && curso.creator_id !== data.user.id) throw new Error("Você não tem permissão para editar este curso.");
        const modulos = await moduloRepository.listarPorCurso(curso.id, true);
        const arvore = await Promise.all(modulos.map(async (modulo) => ({
          id: modulo.id, titulo: modulo.title, descricao: modulo.description ?? "", cor: modulo.color ?? "#54318c",
          bloqueado: !admin && curso.status === "published",
          aulas: await Promise.all((await aulaRepository.listarPorModulo(modulo.id, true)).map(async (aula) => ({
            id: aula.id, titulo: aula.title, conteudo: aula.content ?? "",
            questoes: (await questaoRepository.listarPorAula(aula.id, true)).map((questao) => ({
              id: questao.id, tipo: questao.type, enunciado: questao.prompt, config: questao.config, xp: questao.xp_value,
            })),
          }))),
        })));
        if (!cancelado) setInicial({ titulo: curso.title, slug: curso.slug, descricao: curso.description ?? "", categoria: curso.category ?? "", tags: curso.tags, visibilidade: curso.visibility, status: curso.status, modulos: arvore });
      } catch (error) {
        if (!cancelado) setErro(error instanceof Error ? error.message : "Não foi possível carregar o curso.");
      }
    }
    void carregar();
    return () => { cancelado = true; };
  }, [curso, recarregar]);

  function fechar() {
    if (ocupado || confirmacao) return;
    if (alterado) setConfirmacao("fechar");
    else onFechar();
  }

  async function excluir() {
    if (ocupado) return;
    setConfirmacao(null);
    setOcupado(true);
    setErro("");
    try {
      await cursoRepository.deletar(curso.id);
      onSalvo();
      onFechar();
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Não foi possível excluir o curso.");
      setOcupado(false);
    }
  }

  return <>
    <Modal onFechar={fechar} fecharNoFundo={!confirmacao && !ocupado} ariaLabel="Editar curso" className="course-editor-modal" camada="acima">
      <div className="course-editor-modal__topo">
        <button type="button" className="criar-curso__botao-secundario" disabled={ocupado} onClick={fechar}>Fechar editor</button>
        {inicial && <button type="button" className="criar-curso__remover" disabled={ocupado} onClick={() => setConfirmacao("excluir")}>Excluir curso</button>}
      </div>
      <div className="modal__rolagem">
        {erro && <div role="alert" className="criar-curso__erro">{erro}{!inicial && <button type="button" onClick={() => setRecarregar((atual) => atual + 1)}>Tentar novamente</button>}</div>}
        {!inicial && !erro && <p role="status">Carregando curso...</p>}
        {inicial && <FormularioCurso disabled={ocupado} inicial={inicial} onAlterado={setAlterado} onOcupado={setOcupado} onCancelar={fechar}
          onSalvarEdicao={(dados) => cursoRepository.salvarEdicao(curso.id, dados)} onSalvo={() => { onSalvo(); onFechar(); }} />}
      </div>
    </Modal>
    <ConfirmDialog open={confirmacao !== null} title={confirmacao === "excluir" ? "Excluir curso?" : "Descartar alterações?"}
      message={confirmacao === "excluir" ? `O curso “${curso.title}” e seu conteúdo serão removidos. Esta ação não pode ser desfeita.` : "As alterações ainda não salvas serão perdidas."}
      tone="danger" confirmLabel={confirmacao === "excluir" ? "Excluir curso" : "Descartar alterações"}
      onCancel={() => setConfirmacao(null)} onConfirm={() => { if (confirmacao === "excluir") void excluir(); else onFechar(); }} />
  </>;
}
