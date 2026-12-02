import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { Modal } from '../modal/Modal'

type Credential = { credential: string }
type GoogleIdentity = {
  initialize: (options: { client_id: string; nonce: string; callback: (response: Credential) => void; auto_select: boolean }) => void
  renderButton: (container: HTMLElement, options: { type: string; theme: string; size: string; text: string; shape: string; locale: string; width: number }) => void
}
declare global { interface Window { google?: { accounts: { id: GoogleIdentity } } } }

let sdkPromise: Promise<GoogleIdentity> | undefined
function loadGoogle() {
  if (window.google) return Promise.resolve(window.google.accounts.id)
  if (!sdkPromise) sdkPromise = new Promise<GoogleIdentity>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.onload = () => window.google ? resolve(window.google.accounts.id) : reject(new Error('Google indisponível.'))
    script.onerror = () => { script.remove(); sdkPromise = undefined; reject(new Error('Não foi possível carregar o Google. Recarregue a página ou use e-mail e senha.')) }
    document.head.appendChild(script)
  })
  return sdkPromise
}

type Proof = { credential: string; nonce: string }
async function prepareAccount(proof: Proof, profile?: { username: string; role: string }) {
  let response: Response
  try {
    response = await fetch('/api/google-auth', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Athen-Google': '1' },
      body: JSON.stringify({ ...proof, ...(profile ? { profile } : {}) }), signal: AbortSignal.timeout(20000),
    })
  } catch { throw new Error('Não foi possível conectar ao cadastro Google. Verifique sua conexão e tente novamente.') }
  const result = await response.json() as { requiresProfile?: boolean; message?: string }
  if (!response.ok) throw new Error(result.message || 'Não foi possível acessar sua conta Google.')
  if (typeof result.requiresProfile !== 'boolean') throw new Error('Resposta inválida do cadastro Google. Tente novamente.')
  return result.requiresProfile
}

export default function GoogleAuth({ mode, disabled, onBusyChange }: {
  mode: 'login' | 'register'; disabled: boolean; onBusyChange: (busy: boolean) => void
}) {
  const navigate = useNavigate()
  const container = useRef<HTMLDivElement>(null)
  const mounted = useRef(false)
  const blocked = useRef(false)
  const propsRef = useRef({ disabled, onBusyChange })
  const [proof, setProof] = useState<Proof | null>(null)
  const [username, setUsername] = useState('')
  const [role, setRole] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined

  useEffect(() => { propsRef.current = { disabled, onBusyChange } }, [disabled, onBusyChange])

  async function finish(currentProof: Proof) {
    const { error } = await supabase.auth.signInWithIdToken({ provider: 'google', token: currentProof.credential, nonce: currentProof.nonce })
    if (error) throw new Error('Não foi possível iniciar a sessão. Entre com Google novamente.')
    if (mounted.current) { setProof(null); navigate('/dashboard', { replace: true }) }
  }

  // Keep the latest navigation/session callback without recreating Google's button.
  const finishRef = useRef(finish)
  useEffect(() => { finishRef.current = finish })
  useEffect(() => {
    let active = true
    mounted.current = true
    if (!clientId) return () => { mounted.current = false }
    const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))
      .replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
    void Promise.all([loadGoogle(), crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce))])
      .then(([google, digest]) => {
        if (!active || !container.current) return
        google.initialize({
          client_id: clientId, nonce: Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join(''), auto_select: false,
          callback: response => {
            if (!active || blocked.current || propsRef.current.disabled) return
            blocked.current = true
            setBusy(true); setMessage(''); propsRef.current.onBusyChange(true)
            const currentProof = { credential: response.credential, nonce }
            void prepareAccount(currentProof).then(async needsProfile => {
              if (!mounted.current) return
              if (needsProfile) setProof(currentProof)
              else await finishRef.current(currentProof)
            }).catch(error => {
              if (mounted.current) setMessage(error instanceof Error ? error.message : 'Falha ao entrar com Google.')
            }).finally(() => {
              blocked.current = false
              if (mounted.current) { setBusy(false); propsRef.current.onBusyChange(false) }
            })
          },
        })
        google.renderButton(container.current, { type: 'standard', theme: 'outline', size: 'large',
          text: mode === 'login' ? 'signin_with' : 'signup_with', shape: 'pill', locale: 'pt-BR',
          width: Math.min(360, container.current.clientWidth || 280) })
      }).catch(error => { if (active) setMessage(error instanceof Error ? error.message : 'Google indisponível.') })
    return () => { active = false; mounted.current = false }
  }, [clientId, mode])

  const close = () => { if (!blocked.current) { setProof(null); setMessage(''); setUsername(''); setRole('') } }
  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!proof || blocked.current) return
    blocked.current = true; setBusy(true); setMessage(''); onBusyChange(true)
    try {
      const needsProfile = await prepareAccount(proof, { username: username.trim(), role })
      if (needsProfile) throw new Error('Confirme os dados do cadastro.')
      await finishRef.current(proof)
    } catch (error) { if (mounted.current) setMessage(error instanceof Error ? error.message : 'Não foi possível criar sua conta.') }
    finally { blocked.current = false; if (mounted.current) { setBusy(false); onBusyChange(false) } }
  }

  return <>
    <div className="auth-google-container" ref={container} inert={disabled || busy || Boolean(proof)} aria-busy={busy} />
    {!clientId && <p className="auth-note">Acesso Google indisponível. Use e-mail e senha.</p>}
    {!proof && message && <p className="auth-message" role="status">{message}</p>}
    {proof && <Modal onFechar={close} fecharComEsc={!busy} fecharNoFundo={!busy} largura="estreito"
      rotuladoPor="google-profile-title" className="auth-google-profile">
      <h2 id="google-profile-title">Complete seu cadastro</h2>
      <p>Escolha como você quer aparecer no Athen e seu cargo.</p>
      <form onSubmit={event => void submit(event)}>
        <div className="auth-field"><label htmlFor="google-username">Nome de usuário</label>
          <input id="google-username" className="auth-input" autoComplete="username" required minLength={3} maxLength={30}
            value={username} onChange={event => setUsername(event.target.value)} disabled={busy} />
        </div>
        <div className="auth-field"><label htmlFor="google-role">Cargo</label>
          <select id="google-role" className="auth-input" value={role} onChange={event => setRole(event.target.value)} required disabled={busy}>
            <option value="" disabled>Selecione seu cargo</option><option value="student">Estudante</option><option value="educator">Educador</option>
          </select>
        </div>
        {message && <p className="auth-message" role="status">{message}</p>}
        <button className="auth-primary" type="submit" disabled={busy}>{busy ? 'Criando conta...' : 'Concluir cadastro'}</button>
        <button className="auth-google" type="button" onClick={close} disabled={busy}>Cancelar</button>
      </form>
    </Modal>}
  </>
}
