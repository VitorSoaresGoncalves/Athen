import { randomUUID } from 'node:crypto'
import { Client } from 'pg'
import { test, expect } from '@playwright/test'

function localDatabaseUrl() {
  const raw = process.env.SUPABASE_DB_URL
  if (!raw) throw new Error('SUPABASE_DB_URL é necessário para a jornada local de edição e sala.')
  let url: URL
  try { url = new URL(raw) } catch { throw new Error('SUPABASE_DB_URL inválido para a fixture local.') }
  if (!['postgres:', 'postgresql:'].includes(url.protocol) || url.hostname !== '127.0.0.1' || Number(url.port) !== 55322 || url.pathname !== '/postgres') {
    throw new Error('Fixture recusada: use somente o Supabase local descartável athen-issue47 em 127.0.0.1:55322/postgres.')
  }
  return raw
}

// Sem interceptação HTTP ou autenticação fabricada no navegador. A conexão
// privilegiada prepara apenas a árvore isolada e verifica os efeitos reais.
test('editor real preserva IDs, publica, conclui aula vazia em sala e exclui o curso', async ({ page }) => {
  test.setTimeout(90_000)
  const suffix = randomUUID().replaceAll('-', '')
  const email = `editor-live-${suffix}@example.test`
  const password = `Editor-${randomUUID()}`
  const ids = { course: randomUUID(), module: randomUUID(), lesson: randomUUID(), room: randomUUID() }
  const originalTitle = `Curso editor ${suffix.slice(0, 8)}`
  const editedTitle = `Curso editado ${suffix.slice(0, 8)}`
  const db = new Client({ connectionString: localDatabaseUrl(), connectionTimeoutMillis: 5_000, query_timeout: 30_000, statement_timeout: 30_000, application_name: 'athen-live-editor-room' })
  let connected = false
  let cleanupFailure = false
  let userId: string | undefined
  try {
    await db.connect()
    connected = true
    const target = (await db.query<{ database: string; port: number; migrations: boolean }>(`
      select current_database() as database, inet_server_port() as port,
        (select count(*)=3 from supabase_migrations.schema_migrations where version in ('0048','0049','0050')) as migrations
    `)).rows[0]
    if (!target || target.database !== 'postgres' || target.port !== 5432 || !target.migrations) {
      throw new Error('O banco local não contém as migrações 0048–0050 necessárias à jornada.')
    }
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        const style = document.createElement('style')
        style.textContent = '.trail-node--active { animation: none !important; }'
        document.head.appendChild(style)
      })
    })
    await page.goto('/register-page')
    await page.getByLabel('E-mail', { exact: true }).fill(email)
    await page.getByLabel('Senha', { exact: true }).fill(password)
    await page.getByLabel('Cargo', { exact: true }).selectOption('educator')
    await page.getByLabel('Nome de usuário', { exact: true }).fill(`editor_${suffix.slice(0, 18)}`)
    await page.getByRole('button', { name: 'Cadastrar', exact: true }).click()
    await expect(page.getByText('Cadastro realizado com sucesso!', { exact: true })).toBeVisible()
    userId = (await db.query<{ id: string }>('select id from auth.users where email=$1', [email])).rows[0]?.id
    if (!userId) throw new Error('Auth local não persistiu a conta de ensaio.')
    await page.getByRole('link', { name: 'Ir para o login', exact: true }).click()
    await page.getByLabel('E-mail', { exact: true }).fill(email)
    await page.getByLabel('Senha', { exact: true }).fill(password)
    await page.getByRole('button', { name: 'Entrar', exact: true }).click()
    await expect(page).toHaveURL('/dashboard')

    await db.query('begin')
    try {
      await db.query(`insert into public.courses(id,creator_id,title,slug,category,status,visibility,tags) values($1,$2,$3,$4,'Tecnologia','draft','public','{}')`, [ids.course, userId, originalTitle, `editor-live-${suffix}`])
      await db.query(`insert into public.modules(id,course_id,title,color,position) values($1,$2,'Módulo original','#54318c',0)`, [ids.module, ids.course])
      await db.query(`insert into public.lessons(id,module_id,title,content,position,status) values($1,$2,'Leitura real sem questões','Conteúdo original preservado',0,'published')`, [ids.lesson, ids.module])
      await db.query(`insert into public.rooms(id,educator_id,course_id,name,access_code) values($1,$2,$3,'Sala real do editor',$4)`, [ids.room, userId, ids.course, `EDITOR-${suffix}`])
      await db.query(`insert into public.room_members(room_id,user_id,status) values($1,$2,'active')`, [ids.room, userId])
      await db.query('commit')
    } catch (error) { await db.query('rollback'); throw error }

    await page.goto('/catalogo')
    await page.getByRole('button', { name: 'Gerenciar cursos', exact: true }).click()
    await page.getByRole('button', { name: `Editar curso ${originalTitle}`, exact: true }).click()
    const editor = page.getByRole('dialog', { name: 'Editar curso', exact: true })
    await expect(editor.getByLabel('Título da aula', { exact: true })).toHaveValue('Leitura real sem questões')
    await editor.getByLabel('Título', { exact: true }).fill(editedTitle)
    await editor.getByLabel('Iniciante', { exact: true }).check()
    await editor.getByRole('button', { name: 'Adicionar módulo', exact: true }).click()
    await editor.getByLabel('Título do módulo', { exact: true }).nth(1).fill('Módulo adicionado pela interface')
    await editor.getByLabel('Título da aula', { exact: true }).nth(1).fill('Nova leitura sem questões')
    await editor.getByRole('button', { name: 'Salvar rascunho', exact: true }).click()
    await expect(editor).toHaveCount(0)
    const saved = (await db.query<{ title: string; tags: string[]; status: string }>('select title,tags,status from public.courses where id=$1', [ids.course])).rows[0]
    expect(saved).toMatchObject({ title: editedTitle, status: 'draft' })
    expect(saved.tags).toContain('iniciante')
    expect((await db.query('select id from public.modules where id=$1 and course_id=$2', [ids.module, ids.course])).rowCount).toBe(1)
    expect((await db.query('select id from public.lessons where id=$1 and module_id=$2 and content=$3', [ids.lesson, ids.module, 'Conteúdo original preservado'])).rowCount).toBe(1)
    const tree = (await db.query<{ modules: string; lessons: string; added: string }>(`
      select (select count(*) from public.modules where course_id=$1) as modules,
        (select count(*) from public.lessons l join public.modules m on m.id=l.module_id where m.course_id=$1) as lessons,
        (select count(*) from public.lessons l join public.modules m on m.id=l.module_id where m.course_id=$1 and m.title='Módulo adicionado pela interface' and l.title='Nova leitura sem questões') as added
    `, [ids.course])).rows[0]
    expect(tree).toEqual({ modules: '2', lessons: '2', added: '1' })

    await page.getByRole('button', { name: `Editar curso ${editedTitle}`, exact: true }).click()
    await editor.getByRole('button', { name: 'Publicar', exact: true }).click()
    await expect(editor).toHaveCount(0)
    expect((await db.query('select status from public.courses where id=$1', [ids.course])).rows[0].status).toBe('published')
    await page.goto(`/dashboard?curso=${ids.course}&sala=${ids.room}`)
    await page.getByRole('button', { name: 'Aula Leitura real sem questões', exact: true }).click()
    await page.getByRole('button', { name: 'Marcar como concluída', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Aula concluída!', exact: true })).toBeVisible()
    await expect(page.getByText('Esta aula não tinha atividades, então não vale XP.', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Voltar à trilha', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Aula Leitura real sem questões (concluída)', exact: true })).toBeVisible()
    // A conclusão avança para a próxima aula/módulo. Confira o módulo concluído.
    await page.getByRole('button', { name: 'Selecionar módulo Módulo original', exact: true }).first().click()
    await expect(page.getByLabel('Progresso do módulo: 100%', { exact: true })).toBeVisible()
    await page.reload()
    await expect(page.getByRole('button', { name: 'Aula Leitura real sem questões (concluída)', exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Selecionar módulo Módulo original', exact: true }).first().click()
    await expect(page.getByLabel('Progresso do módulo: 100%', { exact: true })).toBeVisible()
    const activity = (await db.query(`
      select (select count(*) from public.attempts where user_id=$1 and lesson_id=$2 and room_id=$3) as attempts,
        (select count(*) from public.attempts where user_id=$1 and lesson_id=$2 and room_id=$3 and finished_at is not null and xp_earned=0) as finalized_zero,
        (select count(*) from public.completions where user_id=$1 and lesson_id=$2 and context='room' and room_id=$3 and attempt_id is not null) as completions,
        (select count(*) from public.completions where user_id=$1 and lesson_id=$2 and context='course') as individual,
        (select count(*) from public.enrollments where user_id=$1 and course_id=$4) as enrollments,
        (select coalesce(sum(amount),0)::integer from public.xp_events where user_id=$1 and course_id=$4 and origin='learning_base') as learning_xp,
        (select xp_internal from public.room_members where user_id=$1 and room_id=$3) as room_xp,
        (select progress::integer from public.room_members where user_id=$1 and room_id=$3) as room_progress
    `, [userId, ids.lesson, ids.room, ids.course])).rows[0]
    expect(activity).toEqual({ attempts: '1', finalized_zero: '1', completions: '1', individual: '0', enrollments: '0', learning_xp: 0, room_xp: 0, room_progress: 50 })

    await page.goto('/catalogo')
    await page.getByRole('button', { name: 'Gerenciar cursos', exact: true }).click()
    await page.getByRole('button', { name: `Editar curso ${editedTitle}`, exact: true }).click()
    await editor.getByRole('button', { name: 'Excluir curso', exact: true }).click()
    await page.getByRole('dialog', { name: 'Excluir curso?', exact: true }).getByRole('button', { name: 'Excluir curso', exact: true }).click()
    await expect(editor).toHaveCount(0)
    const deleted = (await db.query(`
      select (select count(*) from public.courses where id=$1) as courses,
        (select count(*) from public.modules where course_id=$1) as modules,
        (select count(*) from public.lessons where id=$2) as lessons,
        (select count(*) from public.attempts where user_id=$3 and lesson_id=$2) as attempts,
        (select count(*) from public.completions where user_id=$3 and lesson_id=$2) as completions,
        (select course_id is null from public.rooms where id=$4) as room_detached
    `, [ids.course, ids.lesson, userId, ids.room])).rows[0]
    expect(deleted).toEqual({ courses: '0', modules: '0', lessons: '0', attempts: '0', completions: '0', room_detached: true })
  } finally {
    if (connected) {
      // Inclusive falhas entre cadastro e leitura do ID devem limpar a conta.
      userId ??= (await db.query<{ id: string }>('select id from auth.users where email=$1', [email])).rows[0]?.id
      await db.query('begin')
      try {
        await db.query('delete from public.rooms where id=$1', [ids.room])
        await db.query('delete from public.courses where id=$1', [ids.course])
        if (userId) await db.query('delete from auth.users where id=$1', [userId])
        await db.query('commit')
      } catch {
        await db.query('rollback').catch(() => undefined)
        cleanupFailure = true
      } finally { await db.end().catch(() => undefined) }
    } else { await db.end().catch(() => undefined) }
  }
  if (cleanupFailure) throw new Error('Falha ao limpar exclusivamente as fixtures da jornada local de edição e sala.')
})
