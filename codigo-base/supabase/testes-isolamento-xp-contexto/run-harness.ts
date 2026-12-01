// Harness de isolamento de XP por contexto (0051). Somente o PostgreSQL local
// descartável deste projeto (127.0.0.1:55322/postgres). Nunca registra URL,
// credenciais ou payloads. O harness.sql abre uma transação e faz rollback no
// fim, então nada é persistido.
//
// Cobre o caso LP-2026/2 e as regressões de reconciliação de 0052:
//   C1 curso -> sala, C2 sala -> curso, C3 sala A -> sala B, C4 repetição na
//   mesma sala, C5 erros por contexto no ordinal, C6 replay sem duplicação,
//   C7 aula vazia (zero XP), C8 reconciliação idempotente.
//   C9–C13 preservação de créditos, ajuste misto, dry-run e rollback em falha.
//
// O arquivo reconciliation-races.ts verifica concorrência real, com fixtures
// exclusivas entre conexões e limpeza obrigatória; os demais casos usam rollback.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { Client } from 'pg'
import { runReconciliationRace } from './reconciliation-races'

const here = dirname(fileURLToPath(import.meta.url))
const harnessPath = join(here, 'harness.sql')
const expectedPort = 55322
const timeoutMs = 30_000

function localDatabaseUrl(raw: string | undefined): string {
  if (!raw) throw new Error('SUPABASE_DB_URL não definido; use o banco local descartável.')
  let parsed: URL
  try {
    parsed = new URL(raw)
  } catch {
    throw new Error('SUPABASE_DB_URL inválido; esperado PostgreSQL local de ensaio.')
  }
  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '')
  if (
    (parsed.protocol !== 'postgres:' && parsed.protocol !== 'postgresql:') ||
    host !== '127.0.0.1' ||
    Number(parsed.port) !== expectedPort ||
    parsed.pathname.replace(/^\//, '') !== 'postgres'
  ) {
    throw new Error(`Alvo recusado: use somente 127.0.0.1:${expectedPort}/postgres do Supabase local descartável.`)
  }
  return raw
}

function safeErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) return 'Erro SQL sem mensagem segura disponível'
  const message = error.message
    .replace(/postgres(?:ql)?:\/\/[^\s"'`]+/gi, '[URL suprimida]')
    .replace(/password\s*=\s*[^;\s]+/gi, 'password=[suprimido]')
    .slice(0, 1200)
  const code = 'code' in error && typeof error.code === 'string' ? error.code : undefined
  return code ? `${message} SQLSTATE=${code}` : message
}

async function main() {
  const connectionString = localDatabaseUrl(process.env.SUPABASE_DB_URL)
  const config = {
    connectionString,
    connectionTimeoutMillis: 5_000,
    query_timeout: timeoutMs,
    statement_timeout: timeoutMs,
    application_name: 'athen-xp-context-isolation',
  }
  const client = new Client(config)
  try {
    await client.connect()
    // O arquivo faz begin/.../rollback internamente; um erro de assert aborta.
    await client.query(readFileSync(harnessPath, 'utf8'))
    console.warn('PASS isolamento XP/contexto e reconciliação: contextos, replay, aula vazia, preservação, dry-run e atomicidade')
    await runReconciliationRace(client, config)
  } finally {
    await client.end().catch(() => undefined)
  }
}

main().catch((error: unknown) => {
  console.error(`Falha no harness de isolamento de XP por contexto: ${safeErrorMessage(error)}`)
  process.exitCode = 1
})
