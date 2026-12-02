import type { ReactNode } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import Catalogo from '../../src/pages/Catalogo'
import type { Database } from '../../src/types/database'

type Curso = Database['public']['Tables']['courses']['Row']

const publico: Curso = {
  id: 'publico', creator_id: 'outro', title: 'Curso público', slug: 'publico',
  description: null, category: null, tags: [], visibility: 'public', status: 'published',
  cover_url: null, duration_minutes: 0, published_at: null,
  created_at: '2026-12-01T00:00:00Z', updated_at: '2026-12-01T00:00:00Z',
}
const privado: Curso = { ...publico, id: 'privado', creator_id: 'autor', title: 'Curso privado', slug: 'privado', visibility: 'private' }
const rascunho: Curso = { ...privado, id: 'rascunho', title: 'Rascunho privado', slug: 'rascunho', status: 'draft' }
const abandonado: Curso = { ...privado, id: 'abandonado', title: 'Curso abandonado', slug: 'abandonado' }

vi.mock('../../src/components/layout/PageLayout', () => ({ PageLayout: ({ children }: { children: ReactNode }) => <main>{children}</main> }))
vi.mock('../../src/pages/criar-curso/CourseEditorModal', () => ({ CourseManagerModal: () => null, CourseEditorModal: () => null }))
vi.mock('../../src/components/catalogo/CursoModal', () => ({
  CursoModal: ({ curso }: { curso: Curso }) => <div role="dialog" aria-label={curso.title}>Detalhe do curso</div>,
}))
vi.mock('../../src/lib/supabase', () => ({ supabase: { auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'autor' } } }) } } }))
vi.mock('../../src/data/repositories', () => ({
  cursoRepository: {
    listarPublicados: vi.fn(() => Promise.resolve([publico])),
    listarMatriculados: vi.fn(() => Promise.resolve([publico, privado, rascunho, abandonado])),
    listarMetricasCatalogo: vi.fn().mockResolvedValue([]),
  },
  matriculaRepository: { obter: vi.fn((id: string) => Promise.resolve({ status: id === 'abandonado' ? 'dropped' : id === 'rascunho' ? 'completed' : 'active' })) },
  usuarioRepository: { obterPorId: vi.fn().mockResolvedValue({ id: 'autor', role: 'student', display_name: 'Autor' }) },
  moduloRepository: { listarPorCurso: vi.fn().mockResolvedValue([]) },
  aulaRepository: { listarPorModulo: vi.fn().mockResolvedValue([]) },
}))

it('inclui privados matriculados em Meus cursos, preservando a vitrine pública e o acesso ao detalhe', async () => {
  render(<MemoryRouter><Catalogo /></MemoryRouter>)
  await screen.findAllByRole('button', { name: /Curso público/ })
  expect(screen.queryByRole('button', { name: /Curso privado/ })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /Rascunho privado/ })).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Meus cursos' }))
  const cardPrivado = await screen.findByRole('button', { name: /Curso privado/ })
  expect(screen.getByRole('button', { name: /Rascunho privado/ })).toBeEnabled()
  expect(screen.getAllByRole('button', { name: /Curso público/ })).toHaveLength(1)
  expect(screen.queryByRole('button', { name: /Curso abandonado/ })).not.toBeInTheDocument()

  fireEvent.click(cardPrivado)
  expect(screen.getByRole('dialog', { name: privado.title })).toBeInTheDocument()
})
