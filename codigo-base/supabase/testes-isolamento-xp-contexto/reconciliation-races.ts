import { randomUUID } from 'node:crypto'
import { setTimeout as pause } from 'node:timers/promises'
import { Client, type ClientConfig } from 'pg'

// Duas conexões precisam enxergar a fixture: ela é exclusiva desta execução,
// fica persistida durante a corrida e é removida no finally. Nunca toca missões.
export async function runReconciliationRace(control: Client, config: ClientConfig) {
  const [owner, student, admin, course, module, lesson, q4, q6, room, attempt] =
    Array.from({ length: 10 }, () => randomUUID())
  const suffix = course.replaceAll('-', '')
  const locker = new Client({ ...config, application_name: 'xp-reconcile-blocker' })
  const first = new Client({ ...config, application_name: 'xp-reconcile-first' })
  const second = new Client({ ...config, application_name: 'xp-reconcile-second' })
  let lockerConnected = false
  let cleanupFailure: boolean
  let failure: unknown
  const pending: Promise<void>[] = []
  const errors: unknown[] = []
  try {
    await control.query('begin')
    await control.query(`insert into auth.users(id,email,raw_user_meta_data) values
      ($1,$4,jsonb_build_object('username',$7::text,'role','educator')),
      ($2,$5,jsonb_build_object('username',$8::text,'role','student')),
      ($3,$6,jsonb_build_object('username',$9::text,'role','admin'))`,
    [owner, student, admin, `owner-${suffix}@local.test`, `student-${suffix}@local.test`,
      `admin-${suffix}@local.test`, `owner_${suffix}`, `student_${suffix}`, `admin_${suffix}`])
    await control.query(`insert into public.courses(id,creator_id,title,slug,status,visibility)
      values($1,$2,'Reconciliation race',$3,'published','public')`, [course, owner, `race-${suffix}`])
    await control.query('insert into public.modules(id,course_id,title,position) values($1,$2,$3,0)', [module, course, 'Race module'])
    await control.query(`insert into public.lessons(id,module_id,title,status)
      values($1,$2,'Race lesson','published')`, [lesson, module])
    await control.query(`insert into public.questions(id,lesson_id,type,prompt,xp_value,config) values
      ($1,$3,'multiple_choice','Q4',4,'{"options":[{"id":"a","text":"yes","correct":true}]}'),
      ($2,$3,'multiple_choice','Q6',6,'{"options":[{"id":"a","text":"yes","correct":true}]}')`, [q4, q6, lesson])
    await control.query(`insert into public.rooms(id,educator_id,course_id,name,access_code)
      values($1,$2,$3,'Race room',$4)`, [room, owner, course, suffix])
    await control.query('insert into public.room_members(room_id,user_id) values($1,$2)', [room, student])
    await control.query(`insert into public.attempts(id,user_id,lesson_id,room_id,finished_at,correct_count,total_count,xp_earned)
      values($1,$2,$3,$4,now(),2,2,0)`, [attempt, student, lesson, room])
    await control.query(`insert into public.answers(attempt_id,question_id,submitted,is_correct,xp_earned) values
      ($1,$2,'{"selected":["a"]}',true,0),($1,$3,'{"selected":["a"]}',true,0)`, [attempt, q4, q6])
    await control.query('commit')

    await Promise.all([
      locker.connect().then(() => { lockerConnected = true }),
      first.connect(), second.connect(),
    ])
    for (const client of [first, second]) {
      await client.query("select set_config('request.jwt.claim.sub',$1,false)", [admin])
    }
    const lockerPid = (await locker.query<{ pid: number }>('select pg_backend_pid() as pid')).rows[0].pid
    const firstPid = (await first.query<{ pid: number }>('select pg_backend_pid() as pid')).rows[0].pid
    const secondPid = (await second.query<{ pid: number }>('select pg_backend_pid() as pid')).rows[0].pid
    const waitForBlock = async (blocked: number, blocker: number) => {
      for (let index = 0; index < 250; index++) {
        const state = await control.query<{ blocked: boolean }>(
          'select $2::int=any(pg_blocking_pids($1::int)) as blocked', [blocked, blocker])
        if (state.rows[0].blocked) return
        await pause(20)
      }
      throw new Error('Não foi possível sincronizar a corrida de reconciliação.')
    }
    const start = (client: Client) => {
      const call = client.query('select * from public.reconcile_room_xp_isolation(false,$1)', [room])
        .then(() => undefined, (error: unknown) => { errors.push(error) })
      pending.push(call)
    }
    // A primeira chamada espera esta tentativa; a segunda precisa entrar antes
    // de liberá-la. O teste antigo falha deterministicamente com saldo de 20 XP.
    await locker.query('begin')
    await locker.query('select id from public.attempts where id=$1 for update', [attempt])
    start(first)
    await waitForBlock(firstPid, lockerPid)
    start(second)
    await waitForBlock(secondPid, firstPid)
    await locker.query('rollback')
    await Promise.all(pending)
    if (errors.length) throw errors[0]
    const result = (await control.query<{
      room_xp: number; ledger_xp: number; attempt_xp: number; answer_xp: number; events: number
    }>(`select
      (select xp_internal from public.room_members where user_id=$1 and room_id=$2) as room_xp,
      (select coalesce(sum(amount),0)::int from public.xp_events where attempt_id=$3 and origin='adjustment') as ledger_xp,
      (select xp_earned::int from public.attempts where id=$3) as attempt_xp,
      (select sum(xp_earned)::int from public.answers where attempt_id=$3) as answer_xp,
      (select count(*)::int from public.xp_events where attempt_id=$3 and origin='adjustment') as events`,
    [student, room, attempt])).rows[0]
    if (result.room_xp !== 10 || result.ledger_xp !== 10 || result.attempt_xp !== 10
      || result.answer_xp !== 10 || result.events !== 1) {
      throw new Error(`Reconciliação concorrente inconsistente: ${JSON.stringify(result)}`)
    }
    console.warn('PASS reconciliação concorrente: um único ajuste de 10 XP em respostas, tentativa, saldo e ledger')
  } catch (error: unknown) {
    failure = error
  } finally {
    if (lockerConnected) await locker.query('rollback').catch(() => undefined)
    await Promise.allSettled(pending)
    await Promise.allSettled([locker.end(), first.end(), second.end()])
    await control.query('rollback')
    await control.query('delete from auth.users where id=any($1::uuid[])', [[owner, student, admin]])
    const remaining = (await control.query<{ count: number }>(`select
      (select count(*) from auth.users where id=any($1::uuid[]))+
      (select count(*) from public.courses where id=$2)+
      (select count(*) from public.rooms where id=$3)+
      (select count(*) from public.attempts where id=$4)+
      (select count(*) from public.xp_events where user_id=any($1::uuid[])) as count`,
    [[owner, student, admin], course, room, attempt])).rows[0].count
    cleanupFailure = Number(remaining) !== 0
  }
  if (cleanupFailure) throw new Error('A limpeza da corrida de reconciliação ficou incompleta.', { cause: failure })
  if (failure) throw failure
}
