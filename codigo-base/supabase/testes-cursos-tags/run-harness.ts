import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { setTimeout as pause } from 'node:timers/promises';
import { Client, type ClientConfig } from 'pg';

async function runEditorRaces(control: Client, config: ClientConfig) {
  const [owner, student, course, module, emptyLesson, questionLesson, question, room, attempt] = Array.from({ length: 9 }, () => randomUUID());
  const suffix = course.replaceAll('-', '');
  const activeDefinitions = (await control.query<{ id: string }>('select id from public.mission_definitions where active')).rows.map(row => row.id);
  const editor = new Client({ ...config, application_name: 'athen-course-editor-race' });
  const learner = new Client({ ...config, application_name: 'athen-course-learner-race' });
  let editorConnected = false;
  let cleanupFailure: boolean;
  const pending: Promise<unknown>[] = [];
  const claim = async (client: Client, userId: string) => {
    await client.query('set role authenticated');
    await client.query("select set_config('request.jwt.claim.sub',$1,false)", [userId]);
  };
  const waitForBlock = async (blocked: number, blocker: number) => {
    for (let index = 0; index < 250; index++) {
      await control.query('select pg_stat_clear_snapshot()');
      const result = await control.query<{ blocked: boolean }>(`select wait_event_type='Lock' and $2::int=any(pg_blocking_pids(pid)) as blocked
        from pg_stat_activity where pid=$1`, [blocked, blocker]);
      if (result.rows[0]?.blocked) return;
      await pause(20);
    }
    throw new Error('A chamada de estudo não aguardou o editor como esperado.');
  };
  try {
    await control.query('begin');
    await control.query('update public.mission_definitions set active=false where active');
    await control.query(`insert into auth.users(id,email,raw_user_meta_data) values
      ($1,$3,jsonb_build_object('username',$5::text,'role','educator')),
      ($2,$4,jsonb_build_object('username',$6::text,'role','student'))`,
    [owner, student, `editor-race-${suffix}@local.test`, `learner-race-${suffix}@local.test`, `editor_race_${suffix}`, `learner_race_${suffix}`]);
    await control.query(`insert into public.courses(id,creator_id,title,slug,status,visibility,tags)
      values($1,$2,'Concurrent editor',$3,'draft','private','{}')`, [course, owner, `editor-race-${suffix}`]);
    await control.query('insert into public.modules(id,course_id,title,color,position) values($1,$2,$3,$4,0)', [module, course, 'Race module', '#54318c']);
    await control.query(`insert into public.lessons(id,module_id,title,content,position) values
      ($1,$3,'Empty lesson','Reading',0),($2,$3,'Question lesson','Exercise',1)`, [emptyLesson, questionLesson, module]);
    await control.query(`insert into public.questions(id,lesson_id,type,prompt,config,xp_value)
      values($1,$2,'multiple_choice','One?','{"options":[{"id":"a","text":"One","correct":true}]}',4)`, [question, questionLesson]);
    await control.query('insert into public.rooms(id,educator_id,course_id,name,access_code) values($1,$2,$3,$4,$5)', [room, owner, course, 'Race room', suffix]);
    await control.query('insert into public.room_members(room_id,user_id) values($1,$2)', [room, student]);
    await control.query('insert into public.attempts(id,user_id,lesson_id,course_id) values($1,$2,$3,$4)', [attempt, student, questionLesson, course]);
    await control.query(`insert into public.answers(attempt_id,question_id,submitted) values($1,$2,'{"selected":["a"]}')`, [attempt, question]);
    await control.query('commit');
    await Promise.all([editor.connect().then(() => { editorConnected = true; }), learner.connect()]);
    await claim(editor, owner);
    await claim(learner, student);
    const editorPid = (await editor.query<{ pid: number }>('select pg_backend_pid() as pid')).rows[0].pid;
    const learnerPid = (await learner.query<{ pid: number }>('select pg_backend_pid() as pid')).rows[0].pid;
    const payload = (await control.query<{ payload: { modulos: { aulas: { id: string }[] }[] } }>(`select jsonb_build_object(
      'titulo',c.title,'slug',c.slug,'descricao',coalesce(c.description,''),'categoria',coalesce(c.category,''),
      'tags',c.tags,'visibilidade',c.visibility,'status',c.status,'modulos',
      (select jsonb_agg(jsonb_build_object('id',m.id,'titulo',m.title,'descricao',coalesce(m.description,''),'cor',coalesce(m.color,'#54318c'),
        'aulas',(select jsonb_agg(jsonb_build_object('id',l.id,'titulo',l.title,'conteudo',coalesce(l.content,''),
          'questoes',coalesce((select jsonb_agg(jsonb_build_object('id',q.id,'tipo',q.type,'enunciado',q.prompt,'config',q.config,'xp',q.xp_value)
            order by q.position,q.id) from public.questions q where q.lesson_id=l.id),'[]'::jsonb))
          order by l.position,l.id) from public.lessons l where l.module_id=m.id)) order by m.position,m.id)
        from public.modules m where m.course_id=c.id)) as payload from public.courses c where c.id=$1`, [course])).rows[0].payload;

    await editor.query('begin');
    await editor.query('select id from public.courses where id=$1 for update', [course]);
    await editor.query('update public.modules set title=title where id=$1', [module]);
    let emptyError: unknown;
    const completing = learner.query('select public.complete_empty_room_lesson($1,$2)', [emptyLesson, room])
      .catch((error: unknown) => { emptyError = error; });
    pending.push(completing);
    await waitForBlock(learnerPid, editorPid);
    await editor.query('select public.save_course_editor($1,$2::jsonb)', [course, payload]);
    await editor.query('commit');
    await completing;
    if (emptyError) throw emptyError;
    const completion = (await control.query<{ count: number; progress: string; xp: number }>(`select
      (select count(*)::int from public.completions where user_id=$1 and lesson_id=$2 and room_id=$3) as count,
      progress,xp_internal as xp from public.room_members where user_id=$1 and room_id=$3`, [student, emptyLesson, room])).rows[0];
    if (completion.count !== 1 || Number(completion.progress) !== 50 || completion.xp !== 0) throw new Error('Editor × aula vazia não preservou a conclusão oficial.');
    console.warn('PASS concorrência: editor segura curso/módulo, aula vazia aguarda, ambos finalizam sem deadlock');

    await editor.query('begin');
    await editor.query('select id from public.courses where id=$1 for update', [course]);
    let finalizeError: unknown;
    const finalizing = learner.query('select * from public.finalize_attempt($1)', [attempt])
      .catch((error: unknown) => { finalizeError = error; });
    pending.push(finalizing);
    await waitForBlock(learnerPid, editorPid);
    // Manter uma aula válida permite ao editor remover a aula com tentativa em cascata.
    payload.modulos[0].aulas = payload.modulos[0].aulas.filter(lesson => lesson.id !== questionLesson);
    await editor.query('select public.save_course_editor($1,$2::jsonb)', [course, payload]);
    await editor.query('commit');
    await finalizing;
    const code = finalizeError && typeof finalizeError === 'object' && 'code' in finalizeError ? String(finalizeError.code) : '';
    if (code !== '40001') throw new Error('Finalização removida deve pedir retry (40001), sem deadlock (40P01).');
    const effects = (await control.query<{ attempts: number; answers: number; completions: number; events: number; xp: number }>(`select
      (select count(*)::int from public.attempts where id=$1) as attempts,
      (select count(*)::int from public.answers where attempt_id=$1) as answers,
      (select count(*)::int from public.completions where user_id=$2 and lesson_id=$3) as completions,
      (select count(*)::int from public.xp_events where user_id=$2) as events,
      xp_global as xp from public.profiles where id=$2`, [attempt, student, questionLesson])).rows[0];
    if (Object.values(effects).some(value => value !== 0)) throw new Error('A corrida com exclusão deixou efeitos parciais.');
    console.warn('PASS concorrência: editor remove aula/tentativa enquanto finalize aguarda curso; 40001 sem efeitos parciais');
  } finally {
    // Libera o curso antes de esperar chamadas concorrentes, inclusive em falha.
    if (editorConnected) await editor.query('rollback').catch(() => undefined);
    await control.query('rollback');
    await Promise.allSettled(pending);
    await Promise.allSettled([editor.end(), learner.end()]);
    await control.query('begin');
    await control.query('delete from auth.users where id=any($1::uuid[])', [[owner, student]]);
    await control.query('update public.mission_definitions set active=true where id=any($1::uuid[])', [activeDefinitions]);
    await control.query('commit');
    const leftovers = (await control.query<{ count: number }>('select count(*)::int from auth.users where id=any($1::uuid[])', [[owner, student]])).rows[0].count;
    const activeAfter = (await control.query<{ id: string }>('select id from public.mission_definitions where active')).rows.map(row => row.id).sort();
    cleanupFailure = leftovers !== 0 || JSON.stringify(activeAfter) !== JSON.stringify(activeDefinitions.sort());
  }
  if (cleanupFailure) throw new Error('A limpeza das fixtures ou restauração das missões ficou incompleta.');
}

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
    const paths = process.argv.includes('--migration')
      ? ['./migration-before.sql', '../migrations/0049_predefined_course_tags.sql', './migration-after.sql']
      : ['./harness.sql', './private-owner.sql', './owner-migration-before.sql', '../migrations/0054_private_course_creator_enrollment.sql', './owner-migration-after.sql'];
    for (const path of paths) await client.query(readFileSync(new URL(path, import.meta.url), 'utf8'));
    console.warn(`PASS cursos/tags: ${process.argv.includes('--migration') ? 'migração de dados legados com rollback' : 'edição atômica, autorização, catálogo, matrícula do criador e leitura privada pela sala; backfill com rollback'}`);
    if (!process.argv.includes('--migration')) await runEditorRaces(client, config);
  } finally { await client.end(); }
}
main().catch((error: unknown) => {
  const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : 'sem código';
  console.error(`Falha no harness de cursos/tags (${code}).`);
  process.exitCode = 1;
});
