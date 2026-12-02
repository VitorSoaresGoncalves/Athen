import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { FormularioCurso, type DadosFormularioCurso } from '../../src/pages/criar-curso/CriarCurso'
import { CourseManagerModal } from '../../src/pages/criar-curso/CourseEditorModal'
import { cursoRepository } from '../../src/data/repositories'

vi.mock('../../src/components/course-tags/CourseTags', () => ({ CourseTags: () => <div>Tags predefinidas</div> }))
vi.mock('../../src/lib/supabase', () => ({ supabase: { auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'autor' } } }) } } }))
vi.mock('../../src/data/repositories', () => ({
  cursoRepository: { listarPorCriador: vi.fn().mockResolvedValue([{ id: 'curso', creator_id: 'autor', title: 'Curso próprio', slug: 'curso-proprio', tags: [], visibility: 'private', status: 'draft' }]) },
  usuarioRepository: { obterPorId: vi.fn().mockResolvedValue({ id: 'autor', role: 'student' }) },
  moduloRepository: { listarPorCurso: vi.fn().mockResolvedValue([]) },
  aulaRepository: {}, questaoRepository: {},
}))

function dados(bloqueado = false): DadosFormularioCurso {
  return { titulo: 'Curso existente', slug: 'curso-existente', descricao: 'Descrição original', categoria: 'Tecnologia', tags: ['iniciante'], visibilidade: 'private', status: bloqueado ? 'published' : 'draft', modulos: [
    { id: 'modulo-existente', bloqueado, titulo: 'Módulo original', descricao: '', cor: '#54318c', aulas: [
      { id: 'aula-existente', titulo: 'Aula original', conteudo: 'Conteúdo preservado', questoes: [] },
    ] },
  ] }
}

it('pré-carrega o curso, preserva IDs e mantém o rascunho após falha de salvamento', async () => {
  const salvar = vi.fn().mockRejectedValueOnce(new Error('Conflito de edição')).mockResolvedValueOnce({ id: 'curso' })
  const salvo = vi.fn()
  render(<FormularioCurso inicial={dados()} onCancelar={vi.fn()} onSalvo={salvo} onSalvarEdicao={salvar} />)
  expect(screen.getByLabelText('Título', { exact: true })).toHaveValue('Curso existente')
  expect(screen.getByLabelText('Título da aula')).toHaveValue('Aula original')
  fireEvent.change(screen.getByLabelText('Título', { exact: true }), { target: { value: 'Título corrigido' } })
  fireEvent.click(screen.getByRole('button', { name: 'Salvar rascunho' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Conflito de edição')
  expect(screen.getByLabelText('Título', { exact: true })).toHaveValue('Título corrigido')
  expect(salvo).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Salvar rascunho' }))
  await waitFor(() => expect(salvo).toHaveBeenCalledTimes(1))
  expect(salvar).toHaveBeenLastCalledWith(expect.objectContaining({ titulo: 'Título corrigido', status: 'draft', tags: ['iniciante'], modulos: [expect.objectContaining({ id: 'modulo-existente', aulas: [expect.objectContaining({ id: 'aula-existente', conteudo: 'Conteúdo preservado' })] })] }))
})

it('protege conteúdo publicado e permite adicionar um módulo sem despublicar', () => {
  render(<FormularioCurso inicial={dados(true)} onCancelar={vi.fn()} onSalvo={vi.fn()} onSalvarEdicao={vi.fn()} />)
  expect(screen.getByLabelText('Título do módulo')).toBeDisabled()
  expect(screen.getByLabelText('Título da aula')).toBeDisabled()
  expect(screen.queryByRole('button', { name: 'Salvar rascunho' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Adicionar módulo' }))
  expect(screen.getAllByLabelText('Título do módulo')[1]).toBeEnabled()
  expect(screen.getByRole('button', { name: 'Salvar alterações' })).toBeEnabled()
})

it('bloqueia edição e submissão enquanto uma operação externa está em andamento', () => {
  const salvar = vi.fn()
  render(<FormularioCurso disabled inicial={dados()} onCancelar={vi.fn()} onSalvo={vi.fn()} onSalvarEdicao={salvar} />)
  expect(screen.getByLabelText('Título', { exact: true })).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
  const botao = screen.getByRole('button', { name: 'Salvar rascunho' })
  expect(botao).toBeDisabled()
  fireEvent.click(botao)
  expect(salvar).not.toHaveBeenCalled()
})

it('só considera o formulário alterado quando os dados divergem do curso carregado', () => {
  const alterado = vi.fn()
  render(<FormularioCurso inicial={dados()} onAlterado={alterado} onCancelar={vi.fn()} onSalvo={vi.fn()} onSalvarEdicao={vi.fn()} />)
  expect(alterado).toHaveBeenLastCalledWith(false)
  fireEvent.change(screen.getByLabelText('Título', { exact: true }), { target: { value: 'Outro título' } })
  expect(alterado).toHaveBeenLastCalledWith(true)
  fireEvent.change(screen.getByLabelText('Título', { exact: true }), { target: { value: 'Curso existente' } })
  expect(alterado).toHaveBeenLastCalledWith(false)
})

it('devolve foco ao botão do gerenciador depois de fechar o editor sem alterações', async () => {
  render(<CourseManagerModal onFechar={vi.fn()} onAtualizar={vi.fn()} />)
  const editar = await screen.findByRole('button', { name: 'Editar curso Curso próprio' })
  editar.focus()
  fireEvent.click(editar)
  await screen.findByLabelText('Título', { exact: true })
  fireEvent.click(screen.getByRole('button', { name: 'Fechar editor' }))
  expect(screen.queryByRole('dialog', { name: 'Editar curso' })).not.toBeInTheDocument()
  expect(editar).toHaveFocus()
})

it('permite recuperar a lista após falha de carregamento do gerenciador', async () => {
  vi.mocked(cursoRepository.listarPorCriador).mockRejectedValueOnce(new Error('Falha de conexão'))
  render(<CourseManagerModal onFechar={vi.fn()} onAtualizar={vi.fn()} />)
  expect(await screen.findByRole('alert')).toHaveTextContent('Falha de conexão')
  fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }))
  expect(await screen.findByRole('list', { name: 'Cursos para gerenciar' })).toHaveTextContent('Curso próprio')
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})
