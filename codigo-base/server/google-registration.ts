import { createHash } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import { createRemoteJWKSet, jwtVerify, type JWTPayload, type JWTVerifyGetKey } from 'jose'

const googleKeys = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'))

export class RegistrationError extends Error {
  readonly status: number
  constructor(status: number, message: string) { super(message); this.status = status }
}

type GoogleInput = { credential: string; nonce: string; profile?: { username: string; role: 'student' | 'educator' } }
type AuthAdmin = ReturnType<typeof createClient>['auth']['admin']
type Dependencies = {
  admin: Pick<AuthAdmin, 'listUsers' | 'createUser'>
  verify: (token: string) => Promise<JWTPayload>
}

export function parseGoogleInput(body: unknown): GoogleInput {
  if (!body || typeof body !== 'object') throw new RegistrationError(400, 'Pedido inválido.')
  const input = body as Record<string, unknown>
  if (typeof input.credential !== 'string' || input.credential.length > 8192 || !input.credential ||
      typeof input.nonce !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(input.nonce)) {
    throw new RegistrationError(400, 'Autenticação Google inválida. Tente novamente.')
  }
  if (input.profile === undefined) return { credential: input.credential, nonce: input.nonce }
  if (!input.profile || typeof input.profile !== 'object') throw new RegistrationError(400, 'Perfil inválido.')
  const profile = input.profile as Record<string, unknown>
  const username = typeof profile.username === 'string' ? profile.username.trim() : ''
  if (!/^[\p{L}\p{N}_.-]{3,30}$/u.test(username)) {
    throw new RegistrationError(400, 'Use de 3 a 30 letras, números, pontos, hífens ou sublinhados no nome de usuário.')
  }
  if (profile.role !== 'student' && profile.role !== 'educator') throw new RegistrationError(400, 'Escolha Estudante ou Educador.')
  return { credential: input.credential, nonce: input.nonce, profile: { username, role: profile.role } }
}

// This runs before Supabase signInWithIdToken, which would otherwise create the
// profile with fallback metadata. Never update an existing account's role here.
export async function prepareGoogleAccount(input: GoogleInput, { admin, verify }: Dependencies) {
  let claims: JWTPayload
  try { claims = await verify(input.credential) }
  catch { throw new RegistrationError(401, 'A autenticação Google expirou ou é inválida. Entre novamente.') }
  const expectedNonce = createHash('sha256').update(input.nonce).digest('hex')
  if (!claims.sub || claims.nonce !== expectedNonce || claims.email_verified !== true || typeof claims.email !== 'string') {
    throw new RegistrationError(401, 'Não foi possível confirmar sua conta Google. Entre novamente.')
  }
  const email = claims.email.toLowerCase()
  const authoritativeEmail = email.endsWith('@gmail.com') || typeof claims.hd === 'string' && Boolean(claims.hd)
  // Auth Admin has no get-by-email API. Paginate fully; never guess from username
  // or list public profiles. No account data is returned before Google verification.
  for (let page = 1; ; page++) {
    const { data, error } = await admin.listUsers({ page, perPage: 1000 })
    if (error) throw new RegistrationError(503, 'Não foi possível consultar sua conta. Tente novamente.')
    const existing = data.users.find(user =>
      user.identities?.some(identity => identity.provider === 'google' && identity.identity_data?.sub === claims.sub) ||
      authoritativeEmail && user.email?.toLowerCase() === email)
    if (existing) {
      // Supabase does the actual identity linking and email-verification checks.
      return { requiresProfile: false }
    }
    if (data.users.length < 1000) break
  }
  if (!authoritativeEmail) {
    throw new RegistrationError(400, 'Para este endereço, use o cadastro por e-mail. O Google não confirma a propriedade atual de e-mails externos ao Gmail ou Google Workspace.')
  }
  if (!input.profile) return { requiresProfile: true }
  const { error } = await admin.createUser({
    email,
    email_confirm: true,
    user_metadata: { username: input.profile.username, display_name: input.profile.username, role: input.profile.role },
  })
  if (error) {
    // A concurrent signup must not fall back to OAuth account creation: retry the
    // lookup. A username collision remains on the form with the values preserved.
    throw new RegistrationError(409, 'Não foi possível criar a conta. O nome pode estar em uso. Escolha outro nome ou tente entrar novamente.')
  }
  return { requiresProfile: false }
}

export function productionDependencies(): Dependencies {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  const audience = process.env.VITE_GOOGLE_CLIENT_ID
  if (!url || !key || !audience) throw new RegistrationError(503, 'Cadastro Google indisponível no momento. Use o cadastro por e-mail.')
  return {
    admin: createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }).auth.admin,
    verify: token => verifyGoogleCredential(token, audience),
  }
}

export async function verifyGoogleCredential(token: string, audience: string, keys: JWTVerifyGetKey = googleKeys) {
  return (await jwtVerify(token, keys, {
    audience, issuer: ['https://accounts.google.com', 'accounts.google.com'], algorithms: ['RS256'], maxTokenAge: '10m',
  })).payload
}
