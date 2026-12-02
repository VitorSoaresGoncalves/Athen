import { beforeEach, expect, it, vi } from 'vitest'
import { aulaRepository, moduloRepository, questaoRepository } from '../../src/data/repositories'

const mocks = vi.hoisted(() => ({ range: vi.fn() }))
vi.mock('../../src/lib/supabase', () => ({ supabase: {
  from: () => {
    const query = { select: () => query, eq: () => query, order: () => query, range: mocks.range }
    return query
  },
} }))
beforeEach(() => vi.clearAllMocks())

for (const [kind, load] of [
  ['módulos', () => moduloRepository.listarPorCurso('curso', true)],
  ['aulas', () => aulaRepository.listarPorModulo('modulo', true)],
  ['questões', () => questaoRepository.listarPorAula('aula', true)],
] as const) {
  it(`lê mais de mil ${kind} sem omitir conteúdo da edição`, async () => {
    const rows = Array.from({ length: 1001 }, (_, index) => ({ id: String(index) }))
    mocks.range.mockImplementation((from: number, to: number) => Promise.resolve({ data: rows.slice(from, to + 1), count: rows.length, error: null }))
    const result = await load()
    expect(result.map(row => row.id)).toEqual(rows.map(row => row.id))
    expect(mocks.range.mock.calls).toEqual([[0, 999], [1000, 1999]])
  })
}

it('rejeita leitura sem contagem exata em vez de entregar uma árvore parcial', async () => {
  mocks.range.mockResolvedValue({ data: [{ id: 'primeira' }], count: null, error: null })
  await expect(questaoRepository.listarPorAula('aula', true)).rejects.toThrow('não foi carregado por completo')
})

it('rejeita mudança de contagem durante a leitura', async () => {
  mocks.range.mockResolvedValueOnce({ data: [{ id: 'primeira' }], count: 2, error: null })
    .mockResolvedValueOnce({ data: [{ id: 'segunda' }], count: 3, error: null })
  await expect(questaoRepository.listarPorAula('aula', true)).rejects.toThrow('conteúdo mudou')
})

it('rejeita duplicatas e páginas ausentes em vez de apagar conteúdo não lido', async () => {
  mocks.range.mockResolvedValueOnce({ data: [{ id: 'primeira' }], count: 2, error: null })
    .mockResolvedValueOnce({ data: [{ id: 'primeira' }], count: 2, error: null })
  await expect(questaoRepository.listarPorAula('aula', true)).rejects.toThrow('conteúdo mudou')
  mocks.range.mockResolvedValueOnce({ data: [], count: 2, error: null })
  await expect(questaoRepository.listarPorAula('aula', true)).rejects.toThrow('não foi carregado por completo')
})
