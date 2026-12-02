import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Database } from '../../src/types/database'
import { CursoModal } from '../../src/components/catalogo/CursoModal'

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  listarPorCurso: vi.fn(),
  listarPorModulo: vi.fn(),
  obter: vi.fn(),
  obterAvaliacao: vi.fn(),
  salvar: vi.fn(),
  deletar: vi.fn(),
  listarPorContexto: vi.fn(),
  matricular: vi.fn(),
  atualizarStatus: vi.fn(),
  listarPorUsuario: vi.fn(),
  obterDisponibilidade: vi.fn(),
  obterOcorrenciaAtual: vi.fn(),
  navigate: vi.fn(),
  lesson: vi.fn(),
}))

vi.mock('react-router-dom', async () => ({
  ...await vi.importActual('react-router-dom'),
  useNavigate: () => mocks.navigate,
}))

vi.mock('../../src/components/lesson/LessonModal', () => ({ LessonModal: mocks.lesson }))

vi.mock('../../src/lib/supabase', () => ({
  supabase: { auth: { getUser: mocks.getUser } },
}))

vi.mock('../../src/data/repositories', () => ({
  aulaRepository: { listarPorModulo: mocks.listarPorModulo },
  avaliacaoRepository: {
    obter: mocks.obterAvaliacao,
    salvar: mocks.salvar,
    deletar: mocks.deletar,
  },
  concluiRepository: { listarPorContexto: mocks.listarPorContexto },
  matriculaRepository: {
    obter: mocks.obter,
    matricular: mocks.matricular,
    atualizarStatus: mocks.atualizarStatus,
  },
  moduloRepository: { listarPorCurso: mocks.listarPorCurso },
  revisaoRepository: {
    obterDisponibilidade: mocks.obterDisponibilidade,
    obterOcorrenciaAtual: mocks.obterOcorrenciaAtual,
  },
  tentativaRepository: { listarPorUsuario: mocks.listarPorUsuario },
}))

const curso: Database['public']['Tables']['courses']['Row'] = {
  id: 'course-1',
  title: 'Lógica de Programação',
  slug: 'logica-de-programacao',
  description: 'Curso de lógica',
  category: 'Tecnologia',
  creator_id: 'teacher-1',
  tags: ['algoritmos'],
  cover_url: null,
  created_at: '2026-01-01T00:00:00Z',
  duration_minutes: 90,
  published_at: '2026-01-01T00:00:00Z',
  status: 'published',
  updated_at: '2026-01-01T00:00:00Z',
  visibility: 'public',
}

const modulo = {
  id: 'mod-1',
  course_id: curso.id,
  title: 'Fundamentos',
  description: 'Módulo inicial',
  color: '#a855f7',
  order: 1,
  created_at: '2026-01-01T00:00:00Z',
}

const aula = {
  id: 'lesson-1',
  module_id: modulo.id,
  title: 'Introdução',
  description: 'Primeira aula',
  order: 1,
  created_at: '2026-01-01T00:00:00Z',
  duration_seconds: 60,
  video_url: null,
  text_content: null,
  lesson_type: 'video',
}

describe('CursoModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getUser.mockResolvedValue({ data: { user: { id: 'user-1' } } })
    mocks.listarPorCurso.mockResolvedValue([modulo])
    mocks.listarPorModulo.mockResolvedValue([aula])
    mocks.listarPorContexto.mockResolvedValue([])
    mocks.obter.mockResolvedValue(null)
    mocks.obterAvaliacao.mockResolvedValue(null)
    mocks.listarPorUsuario.mockResolvedValue([])
    mocks.obterDisponibilidade.mockResolvedValue({ can_review: true, reason: null, course_id: curso.id })
    mocks.obterOcorrenciaAtual.mockResolvedValue(null)
    mocks.matricular.mockResolvedValue(undefined)
    mocks.salvar.mockResolvedValue(undefined)
    mocks.deletar.mockResolvedValue(undefined)
    mocks.lesson.mockReturnValue(null)
  })

  it('mostra as ações do aluno matriculado imediatamente, sem esperar a consulta assíncrona de matrícula', async () => {
    const pending = new Promise(() => undefined)
    mocks.obter.mockImplementationOnce(() => pending)

    render(
      <MemoryRouter>
        <CursoModal
          curso={curso}
          educador="Prof. Ada"
          nota={4.5}
          avaliacoes={2}
          onFechar={vi.fn()}
          onAtualizar={vi.fn()}
          statusMatriculaInicial="active"
        />
      </MemoryRouter>,
    )

    expect(screen.getByRole('button', { name: 'Fechar' })).toBeVisible()
    expect(screen.getByRole('button', { name: /Continuar curso/i })).toBeVisible()
    expect(screen.getByRole('button', { name: /Revisar curso/i })).toBeVisible()
    await waitFor(() => expect(mocks.obter).toHaveBeenCalled())
  })

  function abrir(onAtualizar = vi.fn(), onEditar?: () => void) {
    return render(
      <MemoryRouter>
        <CursoModal curso={curso} educador="Prof. Ada" nota={4.5} avaliacoes={2}
          onFechar={vi.fn()} onAtualizar={onAtualizar} onEditar={onEditar} />
      </MemoryRouter>,
    )
  }

  it('organiza a identidade e o conteúdo em seções com o ícone do curso', async () => {
    abrir()
    const dialog = screen.getByRole('dialog', { name: curso.title })
    expect(within(dialog).getByText('L', { exact: true })).toHaveAttribute('aria-hidden', 'true')
    expect(within(dialog).queryByText('📚')).not.toBeInTheDocument()
    expect(within(dialog).getByRole('list', { name: 'Tags do curso' })).toHaveTextContent('algoritmos')
    expect(within(dialog).getByRole('region', { name: 'Sobre o curso' })).toHaveTextContent(curso.description ?? '')
    const trilha = within(dialog).getByRole('region', { name: 'Trilha de aprendizagem' })
    expect(await within(trilha).findByRole('button', { name: /Introdução/ })).toBeEnabled()
    expect(within(dialog).getByRole('complementary', { name: 'Avaliações e desempenho' })).toBeInTheDocument()
    expect(within(dialog).queryByRole('button', { name: 'Editar curso' })).not.toBeInTheDocument()
  })

  it('preserva matrícula e navegação para o curso selecionado', async () => {
    const atualizar = vi.fn()
    abrir(atualizar)
    await screen.findByRole('button', { name: /Introdução/ })
    fireEvent.click(screen.getByRole('button', { name: 'Matricular-se' }))
    await waitFor(() => expect(mocks.matricular).toHaveBeenCalledWith(curso.id))
    expect(atualizar).toHaveBeenCalledTimes(1)
    expect(mocks.navigate).toHaveBeenCalledWith('/dashboard', { state: { courseId: curso.id } })
  })

  it('mantém edição, progresso e abertura de aula e revisão no contexto individual', async () => {
    mocks.obter.mockResolvedValue({ status: 'active' })
    mocks.listarPorContexto.mockResolvedValue([{ lesson_id: aula.id, user_id: 'user-1', context: 'course' }])
    const editar = vi.fn()
    abrir(vi.fn(), editar)
    expect(await screen.findByRole('progressbar', { name: 'Progresso no curso' })).toHaveAttribute('aria-valuenow', '100')
    fireEvent.click(screen.getByRole('button', { name: 'Editar curso' }))
    expect(editar).toHaveBeenCalledTimes(1)
    const moduloButton = screen.getByRole('button', { name: /Fundamentos/ })
    fireEvent.click(moduloButton)
    expect(screen.queryByRole('button', { name: /Introdução/ })).not.toBeInTheDocument()
    fireEvent.click(moduloButton)
    fireEvent.click(screen.getByRole('button', { name: /Introdução/ }))
    expect(mocks.lesson.mock.calls.at(-1)?.[0]).toMatchObject({ aula: { id: aula.id }, cursoId: curso.id, jaConcluida: true })
    expect(mocks.lesson.mock.calls.at(-1)?.[0]).not.toHaveProperty('salaId')
    act(() => mocks.lesson.mock.calls.at(-1)?.[0].onFechar())
    fireEvent.click(screen.getByRole('button', { name: 'Revisar curso' }))
    expect(mocks.lesson.mock.calls.at(-1)?.[0]).toMatchObject({ modo: 'revisao', cursoId: curso.id })
  })

  it('mantém envio, atualização e remoção de avaliação', async () => {
    mocks.obter.mockResolvedValue({ status: 'active' })
    const atualizar = vi.fn()
    abrir(atualizar)
    const estrelas = await screen.findByRole('radiogroup', { name: 'Sua nota para o curso' })
    await waitFor(() => expect(within(estrelas).getByRole('radio', { name: '4 de 5' })).toBeEnabled())
    fireEvent.click(within(estrelas).getByRole('radio', { name: '4 de 5' }))
    fireEvent.change(screen.getByLabelText('Comentário (opcional)'), { target: { value: '  Conteúdo claro  ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enviar avaliação' }))
    await screen.findByText('Obrigado pela avaliação!')
    expect(mocks.salvar).toHaveBeenLastCalledWith({ user_id: 'user-1', course_id: curso.id, rating: 4, comment: 'Conteúdo claro' })
    fireEvent.click(within(estrelas).getByRole('radio', { name: '5 de 5' }))
    fireEvent.click(screen.getByRole('button', { name: 'Atualizar' }))
    await screen.findByText('Avaliação atualizada.')
    expect(mocks.salvar).toHaveBeenLastCalledWith(expect.objectContaining({ rating: 5 }))
    fireEvent.click(screen.getByRole('button', { name: 'Remover' }))
    await screen.findByText('Avaliação removida.')
    expect(mocks.deletar).toHaveBeenCalledWith(curso.id, 'user-1')
    expect(screen.getByLabelText('Comentário (opcional)')).toHaveValue('')
    expect(atualizar).toHaveBeenCalledTimes(3)
  })

  it('mantém conteúdo e ações disponíveis quando uma operação falha', async () => {
    mocks.matricular.mockRejectedValueOnce(new Error('Serviço indisponível'))
    abrir()
    await screen.findByRole('button', { name: /Introdução/ })
    fireEvent.click(screen.getByRole('button', { name: 'Matricular-se' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Serviço indisponível')
    expect(screen.getByRole('button', { name: 'Matricular-se' })).toBeEnabled()
    expect(screen.getByRole('region', { name: 'Sobre o curso' })).toHaveTextContent('Curso de lógica')
    expect(mocks.navigate).not.toHaveBeenCalled()
  })
})
