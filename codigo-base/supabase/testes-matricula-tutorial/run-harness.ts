import { readFileSync } from 'node:fs';
import { Client } from 'pg';
import { runSignupRaces } from './signup-races';

async function main() {
  const raw = process.env.SUPABASE_DB_URL;
  if (!raw) throw new Error('Defina o banco local descartável.');
  const target = new URL(raw);
  if (!['postgres:', 'postgresql:'].includes(target.protocol) || target.hostname !== '127.0.0.1'
    || target.port !== '55322' || target.pathname !== '/postgres' || target.search || target.hash) throw new Error('Alvo local recusado.');
  const config = { host: target.hostname, port: 55322, database: 'postgres', user: decodeURIComponent(target.username), password: decodeURIComponent(target.password), connectionTimeoutMillis: 5000, statement_timeout: 30000 };
  const client = new Client(config);
  try {
    await client.connect();
    for (const path of ['./harness.sql', './migration-before.sql', '../migrations/0056_tutorial_auto_enrollment.sql', './migration-after.sql']) {
      await client.query(readFileSync(new URL(path, import.meta.url), 'utf8'));
    }
    console.warn('PASS tutorial: cadastro, curso canônico, publicação tardia, ACL e recuperação de contas existentes com rollback');
    await runSignupRaces(client, config);
  } finally {
    await client.query('rollback').catch(() => undefined);
    await client.end();
  }
}

main().catch((error: unknown) => {
  const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : 'sem código';
  console.error(`Falha no harness de matrícula no tutorial (${code}).`);
  process.exitCode = 1;
});
