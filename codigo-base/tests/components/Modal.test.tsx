import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { expect, it } from 'vitest'
import { Modal } from '../../src/components/modal/Modal'

function Example() {
  const [open, setOpen] = useState(false)
  return <>
    <button onClick={() => setOpen(true)}>Abrir</button>
    {open && <Modal onFechar={() => setOpen(false)} ariaLabel="Exemplo">
      <button>Primeira ação</button><button>Última ação</button>
    </Modal>}
  </>
}

it('fecha ao clicar no fundo e devolve o foco ao gatilho', () => {
  const { container } = render(<Example />)
  const trigger = screen.getByRole('button', { name: 'Abrir' })
  trigger.focus()
  fireEvent.click(trigger)
  const backdrop = container.querySelector('.modal__fundo')!
  fireEvent.mouseDown(backdrop)
  fireEvent.mouseUp(backdrop)
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(trigger).toHaveFocus()
})

it('recebe foco ao abrir e mantém a navegação dentro do diálogo', () => {
  render(<Example />)
  fireEvent.click(screen.getByRole('button', { name: 'Abrir' }))
  const first = screen.getByRole('button', { name: 'Primeira ação' })
  const last = screen.getByRole('button', { name: 'Última ação' })
  expect(first).toHaveFocus()
  last.focus()
  fireEvent.keyDown(document, { key: 'Tab' })
  expect(first).toHaveFocus()
  first.focus()
  fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
  expect(last).toHaveFocus()
})

it('fecha com Escape e devolve o foco ao botão de abertura', () => {
  render(<Example />)
  const trigger = screen.getByRole('button', { name: 'Abrir' })
  trigger.focus()
  fireEvent.click(trigger)
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(trigger).toHaveFocus()
})

it('clicar no conteúdo mantém o diálogo aberto', () => {
  render(<Example />)
  fireEvent.click(screen.getByRole('button', { name: 'Abrir' }))
  const action = screen.getByRole('button', { name: 'Primeira ação' })
  fireEvent.mouseDown(action)
  fireEvent.mouseUp(action)
  expect(screen.getByRole('dialog', { name: 'Exemplo' })).toBeInTheDocument()
})

it('restaura a rolagem ao fechar duas camadas no mesmo render', () => {
  function Stacked() {
    const [open, setOpen] = useState(false)
    return <><button onClick={() => setOpen(true)}>Abrir camadas</button>
      {open && <Modal onFechar={() => setOpen(false)} ariaLabel="Detalhe"><button>Editar</button></Modal>}
      {open && <Modal onFechar={() => setOpen(false)} ariaLabel="Editor" camada="acima"><button onClick={() => setOpen(false)}>Salvar e fechar</button></Modal>}
    </>
  }
  const previous = document.body.style.overflow
  try {
    document.body.style.overflow = 'auto'
    render(<Stacked />)
    fireEvent.click(screen.getByRole('button', { name: 'Abrir camadas' }))
    expect(document.body.style.overflow).toBe('hidden')
    fireEvent.click(screen.getByRole('button', { name: 'Salvar e fechar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(document.body.style.overflow).toBe('auto')
  } finally { document.body.style.overflow = previous }
})
