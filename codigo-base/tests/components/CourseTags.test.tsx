import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { beforeEach, expect, it, vi } from 'vitest'
import { CourseTags } from '../../src/components/course-tags/CourseTags'

const { listar } = vi.hoisted(() => ({ listar: vi.fn() }))
vi.mock('../../src/data/repositories', () => ({ courseTagRepository: { listar } }))

beforeEach(() => {
  listar.mockReset()
  listar.mockResolvedValue([{ name: 'iniciante', label: 'Iniciante', position: 1 }, { name: 'tecnologia', label: 'Tecnologia', position: 2 }])
})

function Selecao() {
  const [tags, setTags] = useState(['iniciante', 'antiga'])
  return <><CourseTags value={tags} onChange={setTags} /><output aria-label="Seleção">{tags.join(',')}</output></>
}

it('seleciona somente opções do catálogo e permite remover legado sem descartar outras tags', async () => {
  render(<Selecao />)
  expect(await screen.findByLabelText('Iniciante')).toBeChecked()
  expect(screen.getByLabelText('Seleção')).toHaveTextContent('iniciante,antiga')
  fireEvent.click(screen.getByLabelText('Tecnologia'))
  expect(screen.getByLabelText('Seleção')).toHaveTextContent('iniciante,antiga,tecnologia')
  fireEvent.click(screen.getByRole('button', { name: 'Remover tag indisponível antiga' }))
  expect(screen.getByLabelText('Seleção')).toHaveTextContent('iniciante,tecnologia')
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
})

it('erro de consulta mantém seleção e oferece recuperação antes de mostrar as opções', async () => {
  listar.mockRejectedValueOnce(new Error('Indisponível'))
  render(<Selecao />)
  expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar as tags.')
  expect(screen.getByLabelText('Seleção')).toHaveTextContent('iniciante,antiga')
  expect(screen.queryByRole('button', { name: 'Remover tag indisponível antiga' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Recarregar tags' }))
  await waitFor(() => expect(screen.getByLabelText('Iniciante')).toBeChecked())
  expect(screen.getByLabelText('Seleção')).toHaveTextContent('iniciante,antiga')
})
