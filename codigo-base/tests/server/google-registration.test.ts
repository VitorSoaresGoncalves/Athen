// @vitest-environment node
import { createHash } from 'node:crypto'
import { describe, expect, it, vi } from 'vitest'
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose'
import { parseGoogleInput, prepareGoogleAccount, verifyGoogleCredential } from '../../server/google-registration'

const nonce = 'a'.repeat(43)
const claims = { sub: 'google-person', email: 'pessoa@gmail.com', email_verified: true,
  nonce: createHash('sha256').update(nonce).digest('hex') }
const proof = { credential: 'google-token', nonce }
function dependencies() {
  return {
    verify: vi.fn().mockResolvedValue(claims),
    admin: {
      listUsers: vi.fn().mockResolvedValue({ data: { users: [] }, error: null }),
      createUser: vi.fn().mockResolvedValue({ data: { user: { id: 'new-user' } }, error: null }),
    },
  }
}

describe('cadastro Google antes da criação do perfil', () => {
  it('pede nome e cargo sem criar a conta no primeiro acesso', async () => {
    const deps = dependencies()
    await expect(prepareGoogleAccount(proof, deps)).resolves.toEqual({ requiresProfile: true })
    expect(deps.admin.createUser).not.toHaveBeenCalled()
  })
  it.each(['student', 'educator'])('cria perfil com nome e cargo %s já nos metadados', async role => {
    const deps = dependencies()
    const input = parseGoogleInput({ ...proof, profile: { username: '  meu_nome  ', role } })
    await expect(prepareGoogleAccount(input, deps)).resolves.toEqual({ requiresProfile: false })
    expect(deps.admin.createUser).toHaveBeenCalledExactlyOnceWith({ email: 'pessoa@gmail.com', email_confirm: true,
      user_metadata: { username: 'meu_nome', display_name: 'meu_nome', role } })
  })
  it('preserva conta existente e nunca altera o cargo nem mesmo com formulário enviado', async () => {
    const deps = dependencies()
    deps.admin.listUsers.mockResolvedValue({ data: { users: [{ email: 'PESSOA@gmail.com' }] }, error: null })
    await expect(prepareGoogleAccount(parseGoogleInput({ ...proof, profile: { username: 'outro', role: 'educator' } }), deps))
      .resolves.toEqual({ requiresProfile: false })
    expect(deps.admin.createUser).not.toHaveBeenCalled()
  })
  it('encontra conta Google pelo sub, mesmo após mudança de endereço', async () => {
    const deps = dependencies()
    deps.admin.listUsers.mockResolvedValue({ data: { users: [{ email: 'antigo@gmail.com', identities: [{ provider: 'google', identity_data: { sub: claims.sub } }] }] }, error: null })
    await expect(prepareGoogleAccount(proof, deps)).resolves.toEqual({ requiresProfile: false })
    expect(deps.admin.createUser).not.toHaveBeenCalled()
  })
  it('percorre páginas de contas sem classificar alguém existente como novo', async () => {
    const deps = dependencies()
    deps.admin.listUsers.mockResolvedValueOnce({ data: { users: Array.from({ length: 1000 }, () => ({ email: 'outro@gmail.com' })) }, error: null })
      .mockResolvedValueOnce({ data: { users: [{ email: claims.email }] }, error: null })
    await expect(prepareGoogleAccount(proof, deps)).resolves.toEqual({ requiresProfile: false })
    expect(deps.admin.listUsers).toHaveBeenLastCalledWith({ page: 2, perPage: 1000 })
    expect(deps.admin.createUser).not.toHaveBeenCalled()
  })
  it('não consulta contas com token recusado ou expirado', async () => {
    const deps = dependencies()
    deps.verify.mockRejectedValue(new Error('expired'))
    await expect(prepareGoogleAccount(proof, deps)).rejects.toMatchObject({ status: 401 })
    expect(deps.admin.listUsers).not.toHaveBeenCalled()
    expect(deps.admin.createUser).not.toHaveBeenCalled()
  })
  it.each([{ nonce: 'wrong' }, { email_verified: false }, { sub: undefined }])('recusa identidade incompleta ou nonce incorreto: %j', async invalid => {
    const deps = dependencies()
    deps.verify.mockResolvedValue({ ...claims, ...invalid })
    await expect(prepareGoogleAccount(proof, deps)).rejects.toMatchObject({ status: 401 })
    expect(deps.admin.listUsers).not.toHaveBeenCalled()
  })
  it('não cria contas em caso de falha de consulta', async () => {
    const deps = dependencies()
    deps.admin.listUsers.mockResolvedValue({ data: { users: [] }, error: new Error('offline') })
    await expect(prepareGoogleAccount(proof, deps)).rejects.toMatchObject({ status: 503 })
    expect(deps.admin.createUser).not.toHaveBeenCalled()
  })
  it('mantém conflito de nome no formulário, sem autorizar criação automática pelo OAuth', async () => {
    const deps = dependencies()
    deps.admin.createUser.mockResolvedValue({ data: { user: null }, error: new Error('duplicate username') })
    await expect(prepareGoogleAccount(parseGoogleInput({ ...proof, profile: { username: 'nome', role: 'student' } }), deps)).rejects.toMatchObject({ status: 409 })
  })
  it.each(['admin', '', null])('recusa cargo não permitido: %s', role => {
    expect(() => parseGoogleInput({ ...proof, profile: { username: 'nome', role } })).toThrow('Escolha Estudante ou Educador')
  })
  it.each(['', '  ', 'ab', 'nome com espaços', 'x'.repeat(31)])('valida nome de usuário: %s', username => {
    expect(() => parseGoogleInput({ ...proof, profile: { username, role: 'student' } })).toThrow('3 a 30')
  })
  it('não confirma e-mail externo cuja propriedade atual o Google não garante', async () => {
    const deps = dependencies()
    deps.verify.mockResolvedValue({ ...claims, email: 'pessoa@externo.test' })
    await expect(prepareGoogleAccount(proof, deps)).rejects.toMatchObject({ status: 400 })
    expect(deps.admin.createUser).not.toHaveBeenCalled()
  })
})

describe('verificação criptográfica do token Google', () => {
  it('aceita assinatura válida e rejeita audiência, emissor, expiração e assinatura incorretos', async () => {
    const { publicKey, privateKey } = await generateKeyPair('RS256')
    const keys = createLocalJWKSet({ keys: [{ ...await exportJWK(publicKey), kid: 'google-key', alg: 'RS256' }] })
    const sign = (aud = 'athen-client', iss = 'https://accounts.google.com', exp = '5m') => new SignJWT(claims)
      .setProtectedHeader({ alg: 'RS256', kid: 'google-key' }).setIssuedAt().setExpirationTime(exp).setIssuer(iss).setAudience(aud).sign(privateKey)
    await expect(verifyGoogleCredential(await sign(), 'athen-client', keys)).resolves.toMatchObject(claims)
    await expect(verifyGoogleCredential(await sign('outro-client'), 'athen-client', keys)).rejects.toThrow()
    await expect(verifyGoogleCredential(await sign('athen-client', 'https://malicioso.test'), 'athen-client', keys)).rejects.toThrow()
    await expect(verifyGoogleCredential(await sign('athen-client', 'https://accounts.google.com', '-1m'), 'athen-client', keys)).rejects.toThrow()
    const otherKeys = createLocalJWKSet({ keys: [{ ...await exportJWK((await generateKeyPair('RS256')).publicKey), kid: 'google-key', alg: 'RS256' }] })
    await expect(verifyGoogleCredential(await sign(), 'athen-client', otherKeys)).rejects.toThrow()
  })
})
