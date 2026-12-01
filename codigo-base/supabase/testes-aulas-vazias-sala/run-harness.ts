import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { setTimeout as pause } from 'node:timers/promises'
import { Client } from 'pg'

async function main() {
  const raw = process.env.SUPABASE_DB_URL
  if (!raw) throw new Error('SUPABASE_DB_URL não definido; use o banco local descartável.')
  const target = new URL(raw)
  if (!['postgres:', 'postgresql:'].includes(target.protocol)
    || target.hostname !== '127.0.0.1' || target.port !== '55322' || target.pathname !== '/postgres'
    || target.search !== '' || target.hash !== '') {
    throw new Error('Alvo recusado: esperado somente 127.0.0.1:55322/postgres de ensaio.')
  }
  const config = {
    host: '127.0.0.1', port: 55322, database: 'postgres',
    user: decodeURIComponent(target.username), password: decodeURIComponent(target.password),
    connectionTimeoutMillis: 5000, statement_timeout: 30000,
  }
  const control = new Client(config)
  try {
    await control.connect()
    if (process.argv.includes('--migration')) {
      // Rodar apenas no schema 0001–0047. Ensaia o upgrade com legado e rollback.
      const fixture = readFileSync(new URL('./harness.sql', import.meta.url), 'utf8').split('set role authenticated;')[0]
      await control.query(fixture)
      await control.query(`insert into public.attempts(id,user_id,lesson_id,course_id,room_id,finished_at,total_count)
        values
        ('48000000-0000-0000-0000-000000000070','48000000-0000-0000-0000-000000000002','48000000-0000-0000-0000-000000000031','48000000-0000-0000-0000-000000000010','48000000-0000-0000-0000-000000000040',now(),1),
        ('48000000-0000-0000-0000-000000000071','48000000-0000-0000-0000-000000000002','48000000-0000-0000-0000-000000000031','48000000-0000-0000-0000-000000000010','48000000-0000-0000-0000-000000000041',now(),1);
        insert into public.answers(attempt_id,question_id,submitted) values
        ('48000000-0000-0000-0000-000000000070','48000000-0000-0000-0000-000000000035','{"selected":["a"]}'),
        ('48000000-0000-0000-0000-000000000071','48000000-0000-0000-0000-000000000035','{"selected":["a"]}');
        insert into public.completions(user_id,lesson_id,context,attempt_id) values
        ('48000000-0000-0000-0000-000000000002','48000000-0000-0000-0000-000000000031','room','48000000-0000-0000-0000-000000000071'),
        ('48000000-0000-0000-0000-000000000002','48000000-0000-0000-0000-000000000030','course',null),
        ('48000000-0000-0000-0000-000000000003','48000000-0000-0000-0000-000000000032','room',null);`)
      await control.query(readFileSync(new URL('../migrations/0048_empty_room_lessons.sql', import.meta.url), 'utf8'))
      await control.query(`do $$ begin
        assert (select count(distinct room_id)=2 from public.completions where user_id='48000000-0000-0000-0000-000000000002' and context='room'), 'recover two historical rooms';
        assert (select count(*)=1 from public.completions where user_id='48000000-0000-0000-0000-000000000003' and context='room' and room_id is null and attempt_id is null), 'preserve unknown legacy room without invention';
        assert (select count(*)=1 from public.completions where user_id='48000000-0000-0000-0000-000000000002' and context='course' and room_id is null), 'preserve individual completion';
        end $$;`)
      await control.query('rollback')
      console.warn('PASS aulas vazias/sala: upgrade 0047→0048, legado nulo e recuperação multi-sala (rollback)')
      return
    }
    await control.query(readFileSync(new URL('./harness.sql', import.meta.url), 'utf8'))
    console.warn('PASS aulas vazias/sala: autorização, replay, isolamento, métricas, missões e rollback')

    const [owner, student, course, module, lesson, room] = Array.from({ length: 6 }, () => randomUUID())
    const suffix = student.replaceAll('-', '')
    const beforeOccurrences = new Set((await control.query<{ id: string }>('select id from public.mission_occurrences')).rows.map(row => row.id))
    const activeDefinitions = (await control.query<{ id: string }>('select id from public.mission_definitions where active')).rows.map(row => row.id)
    const first = new Client({ ...config, application_name: 'athen-empty-room-race-first' })
    const second = new Client({ ...config, application_name: 'athen-empty-room-race-second' })
    try {
      await control.query('begin')
      await control.query('update public.mission_definitions set active=false where active')
      await control.query(`insert into auth.users(id,email,raw_user_meta_data) values
        ($1,$3,jsonb_build_object('username',$5::text,'role','educator')),
        ($2,$4,jsonb_build_object('username',$6::text,'role','student'))`,
      [owner, student, `empty-owner-${suffix}@local.test`, `empty-student-${suffix}@local.test`, `empty_owner_${suffix}`, `empty_student_${suffix}`])
      await control.query(`insert into public.courses(id,creator_id,title,slug,status,visibility)
        values($1,$2,'Concurrent empty room',$3,'published','public')`, [course, owner, `empty-room-${suffix}`])
      await control.query('insert into public.modules(id,course_id,title,position) values($1,$2,$3,0)', [module, course, 'Empty'])
      await control.query("insert into public.lessons(id,module_id,title,status) values($1,$2,'Empty','published')", [lesson, module])
      await control.query('insert into public.rooms(id,educator_id,course_id,name,access_code) values($1,$2,$3,$4,$5)', [room, owner, course, 'Race room', suffix])
      await control.query('insert into public.room_members(room_id,user_id) values($1,$2)', [room, student])
      await control.query('commit')
      await Promise.all([first.connect(), second.connect()])
      for (const client of [first, second]) {
        await client.query('set role authenticated')
        await client.query("select set_config('request.jwt.claim.sub',$1,false)", [student])
      }
      // Ambas as chamadas entram enquanto o mesmo lock de usuário está retido.
      await control.query('begin')
      await control.query('select public.course_review_lock($1)', [student])
      let callError: unknown
      const calls = [first, second].map(client => client.query('select public.complete_empty_room_lesson($1,$2)', [lesson, room])
        .catch((error: unknown) => { callError = error }))
      let waiting = false
      for (let index = 0; index < 250; index++) {
        await control.query('select pg_stat_clear_snapshot()')
        const activity = await control.query<{ count: number }>(`select count(*)::int from pg_stat_activity
          where application_name in ('athen-empty-room-race-first','athen-empty-room-race-second')
            and state='active' and wait_event_type='Lock'`)
        if (activity.rows[0].count === 2) { waiting = true; break }
        if (callError) throw callError
        await pause(20)
      }
      if (!waiting) throw new Error('Both concurrent RPCs did not reach the user lock')
      await control.query('commit')
      await Promise.all(calls)
      if (callError) throw callError
      await first.query('select public.complete_empty_room_lesson($1,$2)', [lesson, room])
      const result = await control.query<{ attempts: number; completions: number; progress: string; xp: number }>(`select
        (select count(*)::int from public.attempts where user_id=$1) as attempts,
        (select count(*)::int from public.completions where user_id=$1) as completions,
        rm.progress,rm.xp_internal as xp from public.room_members rm where rm.user_id=$1 and rm.room_id=$2`, [student, room])
      const row = result.rows[0]
      if (!row || row.attempts !== 1 || row.completions !== 1 || Number(row.progress) !== 100 || row.xp !== 0) {
        throw new Error('Concurrent empty lesson completion was not idempotent')
      }
      console.warn('PASS aulas vazias/sala: duas chamadas concorrentes e replay, uma tentativa/conclusão')
    } finally {
      await control.query('rollback')
      await Promise.allSettled([first.end(), second.end()])
      await control.query('begin')
      await control.query('delete from auth.users where id=any($1::uuid[])', [[owner, student]])
      await control.query('update public.mission_definitions set active=true where id=any($1::uuid[])', [activeDefinitions])
      const createdOccurrences = (await control.query<{ id: string }>('select id from public.mission_occurrences')).rows.filter(row => !beforeOccurrences.has(row.id)).map(row => row.id)
      if (createdOccurrences.length) await control.query('delete from public.mission_occurrences where id=any($1::uuid[])', [createdOccurrences])
      await control.query('commit')
    }
  } finally {
    await control.end()
  }
}

main().catch((error: unknown) => {
  const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : 'sem código'
  console.error(`Falha no harness de aulas vazias/sala (${code}).`)
  process.exitCode = 1
})
