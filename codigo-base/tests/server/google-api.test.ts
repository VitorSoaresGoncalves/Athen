// @vitest-environment node
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import handler from '../../api/google-auth'

const service = vi.hoisted(() => ({ parse: vi.fn(), prepare: vi.fn(), dependencies: vi.fn() }))
vi.mock('../../server/google-registration.js', async importOriginal => {
  const original = await importOriginal<typeof import('../../server/google-registration')>()
  return { ...original, parseGoogleInput: service.parse, prepareGoogleAccount: service.prepare, productionDependencies: service.dependencies }
})
beforeEach(() => { vi.stubEnv('APP_ORIGIN', 'http://athen.test'); vi.clearAllMocks(); service.prepare.mockResolvedValue({ requiresProfile: true }) })
afterEach(() => vi.unstubAllEnvs())

async function request(options: RequestInit) {
  const server = createServer((req, res) => { void handler(Object.assign(req, { body: {} }), res) })
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  try {
    return await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}`, options)
  } finally { await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve())) }
}

it('exige POST e recusa pedidos de outra origem antes de tocar no serviço', async () => {
  expect((await request({ method: 'GET' })).status).toBe(405)
  expect((await request({ method: 'POST', headers: { Origin: 'https://outro.test', 'Content-Type': 'application/json', 'X-Athen-Google': '1' } })).status).toBe(403)
  expect((await request({ method: 'POST', headers: { Origin: 'http://athen.test', 'Content-Type': 'text/plain' } })).status).toBe(403)
  expect(service.prepare).not.toHaveBeenCalled()
})

it('retorna somente o estado do cadastro, sem cache e sem credenciais', async () => {
  const response = await request({ method: 'POST', headers: { Origin: 'http://athen.test', 'Content-Type': 'application/json', 'X-Athen-Google': '1' } })
  expect(response.status).toBe(200)
  expect(response.headers.get('cache-control')).toBe('no-store')
  expect(await response.json()).toEqual({ requiresProfile: true })
  expect(service.prepare).toHaveBeenCalledOnce()
})

it('não expõe detalhes internos de erros ao navegador', async () => {
  service.dependencies.mockImplementationOnce(() => { throw new Error('internal credential details') })
  const response = await request({ method: 'POST', headers: { Origin: 'http://athen.test', 'Content-Type': 'application/json', 'X-Athen-Google': '1' } })
  expect(response.status).toBe(503)
  expect(await response.json()).toEqual({ message: 'Cadastro Google indisponível. Tente novamente.' })
})
