import { StrictMode } from 'react'
import { webcrypto } from 'node:crypto'
import { MemoryRouter } from 'react-router-dom'
import { render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import GoogleAuth from '../../src/components/auth/GoogleAuth'

vi.mock('../../src/lib/supabase', () => ({ supabase: { auth: { signInWithIdToken: vi.fn() } } }))
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); delete window.google })

it('renderiza o botão Google uma única vez com os efeitos repetidos pelo StrictMode', async () => {
  vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'test-client')
  vi.stubGlobal('crypto', webcrypto)
  const initialize = vi.fn()
  const renderButton = vi.fn((container: HTMLElement) => {
    const button = document.createElement('button')
    button.textContent = 'Entrar com Google'
    container.appendChild(button)
  })
  window.google = { accounts: { id: { initialize, renderButton } } }
  render(<StrictMode><MemoryRouter><GoogleAuth mode="login" disabled={false} onBusyChange={() => {}} /></MemoryRouter></StrictMode>)
  await waitFor(() => expect(screen.getAllByRole('button', { name: 'Entrar com Google' })).toHaveLength(1))
  expect(initialize).toHaveBeenCalledOnce()
  expect(renderButton).toHaveBeenCalledOnce()
  expect(initialize.mock.calls[0][0].nonce).toMatch(/^[a-f0-9]{64}$/)
})

it('mantém uma orientação para e-mail quando o Client ID Google não está configurado', () => {
  vi.stubEnv('VITE_GOOGLE_CLIENT_ID', '')
  render(<MemoryRouter><GoogleAuth mode="register" disabled={false} onBusyChange={() => {}} /></MemoryRouter>)
  expect(screen.getByText('Acesso Google indisponível. Use e-mail e senha.')).toBeVisible()
})
