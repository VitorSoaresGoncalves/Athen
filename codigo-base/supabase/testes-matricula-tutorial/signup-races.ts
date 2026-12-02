import { randomUUID } from 'node:crypto';
import { setTimeout as pause } from 'node:timers/promises';
import { Client, type ClientConfig } from 'pg';

const tutorialId = '00000000-0000-4000-c000-000000000000';

export async function runSignupRaces(control: Client, config: ClientConfig) {
  // Não substitui um tutorial já presente nesse banco descartável.
  if ((await control.query('select id from public.courses where id=$1', [tutorialId])).rowCount) {
    console.warn('SKIP concorrência tutorial: curso já existente preservado; cenários transacionais continuam cobertos.');
    return;
  }
  const users = [randomUUID(), randomUUID(), randomUUID()];
  const publisher = new Client(config);
  const signup = new Client(config);
  let publisherConnected = false;
  let signupConnected = false;
  let cleanupFailure: boolean;
  let raceError: unknown;
  const pending: Promise<unknown>[] = [];
  const addUser = (client: Client, id: string) => client.query(`insert into auth.users(id,email,raw_user_meta_data)
    values($1,$2,jsonb_build_object('username',$3::text,'role','student'))`, [id, `tutorial-race-${id}@local.test`, `tutorial_race_${id.replaceAll('-', '')}`]);
  const addCourse = () => publisher.query(`insert into public.courses(id,creator_id,title,slug,status,visibility)
    values($1,$2,'Tutorial race',$3,'published','public')`, [tutorialId, users[0], `tutorial-race-${users[0]}`]);
  const waitForLock = async (blocked: number, blocker: number) => {
    for (let index = 0; index < 250; index++) {
      if (raceError) throw raceError;
      await control.query('select pg_stat_clear_snapshot()');
      const result = await control.query<{ blocked: boolean }>(`select wait_event_type='Lock' and $2::int=any(pg_blocking_pids(pid)) as blocked
        from pg_stat_activity where pid=$1`, [blocked, blocker]);
      if (result.rows[0]?.blocked) return;
      await pause(20);
    }
    throw new Error('Cadastro/publicação não aguardou o lock do tutorial.');
  };
  try {
    const connections = await Promise.allSettled([
      publisher.connect().then(() => { publisherConnected = true; }),
      signup.connect().then(() => { signupConnected = true; }),
    ]);
    for (const connection of connections) if (connection.status === 'rejected') throw connection.reason;
    await addUser(control, users[0]);
    const publisherPid = (await publisher.query<{ pid: number }>('select pg_backend_pid() as pid')).rows[0].pid;
    const signupPid = (await signup.query<{ pid: number }>('select pg_backend_pid() as pid')).rows[0].pid;
    // O perfil chega primeiro; a publicação espera e inclui essa conta no lote.
    await signup.query('begin');
    await addUser(signup, users[1]);
    const publishing = addCourse().catch((error: unknown) => { raceError = error; });
    pending.push(publishing);
    await waitForLock(publisherPid, signupPid);
    await signup.query('commit');
    await publishing;
    if (raceError) throw raceError;
    const first = await control.query<{ count: number }>('select count(*)::int as count from public.enrollments where course_id=$1 and user_id=$2', [tutorialId, users[1]]);
    if (first.rows[0].count !== 1) throw new Error('Publicação perdeu a conta que estava sendo criada.');
    await control.query('delete from public.courses where id=$1 and creator_id=$2', [tutorialId, users[0]]);
    // A publicação chega primeiro; o cadastro espera e encontra o curso após commit.
    await publisher.query('begin');
    await addCourse();
    const registering = addUser(signup, users[2]).catch((error: unknown) => { raceError = error; });
    pending.push(registering);
    await waitForLock(signupPid, publisherPid);
    await publisher.query('commit');
    await registering;
    if (raceError) throw raceError;
    const result = await control.query<{ count: number }>('select count(*)::int as count from public.enrollments where course_id=$1 and user_id=any($2::uuid[])', [tutorialId, users]);
    if (result.rows[0].count !== 3) throw new Error('Cadastro/publicação concorrentes perderam matrícula.');
    console.warn('PASS concorrência tutorial: cadastro antes/depois da publicação, espera real por lock e matrícula única');
  } finally {
    await Promise.allSettled([
      publisherConnected ? publisher.query('rollback') : Promise.resolve(),
      signupConnected ? signup.query('rollback') : Promise.resolve(),
    ]);
    await Promise.allSettled(pending);
    await Promise.allSettled([publisher.end(), signup.end()]);
    await control.query('delete from public.courses where id=$1 and creator_id=$2', [tutorialId, users[0]]);
    await control.query('delete from auth.users where id=any($1::uuid[])', [users]);
    const leftovers = await control.query<{ count: number }>('select count(*)::int as count from auth.users where id=any($1::uuid[])', [users]);
    cleanupFailure = leftovers.rows[0].count !== 0;
  }
  if (cleanupFailure) throw new Error('Fixtures concorrentes do tutorial não foram removidas.');
}
