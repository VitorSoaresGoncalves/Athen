-- Banco local descartável; toda fixture e toda mudança são revertidas (rollback).
-- Cobre a 0051: isolamento do histórico de XP por contexto (curso vs sala) no
-- finalize_attempt e a reconciliação idempotente reconcile_room_xp_isolation.
--
-- Reproduz o caso LP-2026/2: um curso com uma aula de duas questões (4 e 6 XP),
-- acertadas primeiro no curso individual; depois a sala deve recompensar o mesmo
-- acerto de forma independente.
begin;
set plpgsql.check_asserts = on;
set statement_timeout = '30s';

-- C0 — Finalização não é pública; estudo autenticado e servidor continuam válidos.
do $$ begin
 assert not has_function_privilege('anon','public.finalize_attempt(uuid)','execute'), 'C0: anon pode finalizar tentativa';
 assert has_function_privilege('authenticated','public.finalize_attempt(uuid)','execute'), 'C0: estudo autenticado sem EXECUTE';
 assert has_function_privilege('service_role','public.finalize_attempt(uuid)','execute'), 'C0: servidor sem EXECUTE';
 assert not has_function_privilege('authenticated','public.reconcile_room_xp_isolation(boolean,uuid)','execute'), 'C0: cliente pode reconciliar XP';
end $$;

-- Missões desligadas: isolam o teste do avanço/bônus de missão (fora de escopo).
update public.mission_definitions set active = false;

-- ---- Fixtures --------------------------------------------------------------
insert into auth.users(id,email,raw_user_meta_data) values
 ('51000000-0000-0000-0000-000000000001','ctx-owner@local.test','{"username":"ctx_owner","role":"educator"}'),
 ('51000000-0000-0000-0000-000000000002','ctx-student@local.test','{"username":"ctx_student","role":"student"}'),
 ('51000000-0000-0000-0000-000000000009','ctx-admin@local.test','{"username":"ctx_admin","role":"admin"}');

insert into public.courses(id,creator_id,title,slug,status,visibility) values
 ('51000000-0000-0000-0000-000000000010','51000000-0000-0000-0000-000000000001','Context course','ctx-course','published','public');
insert into public.modules(id,course_id,title,position) values
 ('51000000-0000-0000-0000-000000000020','51000000-0000-0000-0000-000000000010','Module',0);
insert into public.lessons(id,module_id,title,status) values
 ('51000000-0000-0000-0000-000000000030','51000000-0000-0000-0000-000000000020','Lesson','published'),
 ('51000000-0000-0000-0000-000000000031','51000000-0000-0000-0000-000000000020','Lesson N','published');
-- Duas questões valendo 4 e 6 XP (como no caso real).
insert into public.questions(id,lesson_id,type,prompt,xp_value,config) values
 ('51000000-0000-0000-0000-000000000040','51000000-0000-0000-0000-000000000030','multiple_choice','Q4?',4,
  '{"options":[{"id":"a","text":"ok","correct":true},{"id":"b","text":"no","correct":false}]}'),
 ('51000000-0000-0000-0000-000000000041','51000000-0000-0000-0000-000000000030','multiple_choice','Q6?',6,
  '{"options":[{"id":"a","text":"ok","correct":true},{"id":"b","text":"no","correct":false}]}');
-- Questão isolada para o teste de ordinal (erros por contexto).
insert into public.questions(id,lesson_id,type,prompt,xp_value,config) values
 ('51000000-0000-0000-0000-000000000042','51000000-0000-0000-0000-000000000031','multiple_choice','Qn?',4,
  '{"options":[{"id":"a","text":"ok","correct":true},{"id":"b","text":"no","correct":false}]}');
insert into public.rooms(id,educator_id,course_id,name,access_code) values
 ('51000000-0000-0000-0000-000000000050','51000000-0000-0000-0000-000000000001','51000000-0000-0000-0000-000000000010','Room A','ctx-room-a'),
 ('51000000-0000-0000-0000-000000000051','51000000-0000-0000-0000-000000000001','51000000-0000-0000-0000-000000000010','Room B','ctx-room-b');
insert into public.room_members(room_id,user_id) values
 ('51000000-0000-0000-0000-000000000050','51000000-0000-0000-0000-000000000002'),
 ('51000000-0000-0000-0000-000000000051','51000000-0000-0000-0000-000000000002');

set role authenticated;
select set_config('request.jwt.claim.sub','51000000-0000-0000-0000-000000000002',true);

do $$
declare
  u_std  uuid := '51000000-0000-0000-0000-000000000002';
  l      uuid := '51000000-0000-0000-0000-000000000030';
  ln     uuid := '51000000-0000-0000-0000-000000000031';
  c      uuid := '51000000-0000-0000-0000-000000000010';
  ra     uuid := '51000000-0000-0000-0000-000000000050';
  rb     uuid := '51000000-0000-0000-0000-000000000051';
  q4     uuid := '51000000-0000-0000-0000-000000000040';
  q6     uuid := '51000000-0000-0000-0000-000000000041';
  qn     uuid := '51000000-0000-0000-0000-000000000042';
  v_a    uuid;
  v_xp   integer;
  v_room_xp integer;
begin
  -- =====================================================================
  -- C1 — CURSO primeiro, depois SALA: recompensas independentes.
  -- =====================================================================
  -- Curso individual: acerta Q4 e Q6 -> 4 + 6 = 10 XP global.
  insert into public.attempts(user_id,lesson_id,course_id) values(u_std,l,c) returning id into v_a;
  insert into public.answers(attempt_id,question_id,submitted) values
    (v_a,q4,'{"selected":["a"]}'), (v_a,q6,'{"selected":["a"]}');
  select xp_earned into v_xp from public.finalize_attempt(v_a);
  assert v_xp = 10, format('C1.curso: esperado 10, veio %s', v_xp);
  assert (select xp_global from public.profiles where id=u_std) = 10, 'C1: XP global = 10';

  -- Sala A: MESMAS questões, 100% de acerto. Deve render 10 XP INTERNO
  -- (o acerto no curso NÃO pode bloquear a sala). Bug original: 0.
  insert into public.attempts(user_id,lesson_id,room_id) values(u_std,l,ra) returning id into v_a;
  insert into public.answers(attempt_id,question_id,submitted) values
    (v_a,q4,'{"selected":["a"]}'), (v_a,q6,'{"selected":["a"]}');
  select xp_earned into v_xp from public.finalize_attempt(v_a);
  assert v_xp = 10, format('C1.sala: esperado 10 (independente do curso), veio %s', v_xp);
  select xp_internal into v_room_xp from public.room_members where room_id=ra and user_id=u_std;
  assert v_room_xp = 10, format('C1: XP interno da sala A = 10, veio %s', v_room_xp);
  -- XP global NÃO mudou: sala credita só o interno.
  assert (select xp_global from public.profiles where id=u_std) = 10, 'C1: sala nao mexe no global';

  -- =====================================================================
  -- C2 — SALA A primeiro, depois CURSO (novo usuário/aula via questão qn):
  -- faz-se o inverso em qn para provar os dois sentidos. Aqui reaproveitamos
  -- o mesmo usuário com a questão qn (aula ln), ainda não tocada.
  -- =====================================================================
  -- Sala A: acerta qn -> 4 XP interno.
  insert into public.attempts(user_id,lesson_id,room_id) values(u_std,ln,ra) returning id into v_a;
  insert into public.answers(attempt_id,question_id,submitted) values(v_a,qn,'{"selected":["a"]}');
  select xp_earned into v_xp from public.finalize_attempt(v_a);
  assert v_xp = 4, format('C2.sala: esperado 4, veio %s', v_xp);

  -- Curso: acerta qn -> 4 XP global (sala anterior não bloqueia o curso).
  insert into public.attempts(user_id,lesson_id,course_id) values(u_std,ln,c) returning id into v_a;
  insert into public.answers(attempt_id,question_id,submitted) values(v_a,qn,'{"selected":["a"]}');
  select xp_earned into v_xp from public.finalize_attempt(v_a);
  assert v_xp = 4, format('C2.curso: esperado 4 (independente da sala), veio %s', v_xp);

  -- =====================================================================
  -- C3 — SALA A -> SALA B: recompensas independentes.
  -- qn já acertado na sala A; na sala B deve render 4 de novo.
  -- =====================================================================
  insert into public.attempts(user_id,lesson_id,room_id) values(u_std,ln,rb) returning id into v_a;
  insert into public.answers(attempt_id,question_id,submitted) values(v_a,qn,'{"selected":["a"]}');
  select xp_earned into v_xp from public.finalize_attempt(v_a);
  assert v_xp = 4, format('C3: sala B independente da sala A, esperado 4, veio %s', v_xp);

  -- =====================================================================
  -- C4 — Repetição na MESMA sala: sem novo crédito (anti-regrind por contexto).
  -- Repete qn na sala A (já acertado lá) -> 0.
  -- =====================================================================
  select xp_internal into v_room_xp from public.room_members where room_id=ra and user_id=u_std;
  insert into public.attempts(user_id,lesson_id,room_id) values(u_std,ln,ra) returning id into v_a;
  insert into public.answers(attempt_id,question_id,submitted) values(v_a,qn,'{"selected":["a"]}');
  select xp_earned into v_xp from public.finalize_attempt(v_a);
  assert v_xp = 0, format('C4: repeticao na mesma sala deveria render 0, veio %s', v_xp);
  assert (select xp_internal from public.room_members where room_id=ra and user_id=u_std) = v_room_xp,
    'C4: XP interno nao muda ao repetir na mesma sala';
end $$;

-- =====================================================================
-- C5 — Erros anteriores afetam só o respectivo contexto (ordinal por contexto).
-- Usuário novo e questão nova para começar do zero.
-- =====================================================================
reset role;
insert into auth.users(id,email,raw_user_meta_data) values
 ('51000000-0000-0000-0000-000000000003','ctx-student2@local.test','{"username":"ctx_student2","role":"student"}');
insert into public.lessons(id,module_id,title,status) values
 ('51000000-0000-0000-0000-000000000032','51000000-0000-0000-0000-000000000020','Lesson E','published');
insert into public.questions(id,lesson_id,type,prompt,xp_value,config) values
 ('51000000-0000-0000-0000-000000000043','51000000-0000-0000-0000-000000000032','multiple_choice','Qe?',4,
  '{"options":[{"id":"a","text":"ok","correct":true},{"id":"b","text":"no","correct":false}]}');
insert into public.rooms(id,educator_id,course_id,name,access_code) values
 ('51000000-0000-0000-0000-000000000052','51000000-0000-0000-0000-000000000001','51000000-0000-0000-0000-000000000010','Room C','ctx-room-c');
insert into public.room_members(room_id,user_id) values
 ('51000000-0000-0000-0000-000000000052','51000000-0000-0000-0000-000000000003');

set role authenticated;
select set_config('request.jwt.claim.sub','51000000-0000-0000-0000-000000000003',true);
do $$
declare
  u    uuid := '51000000-0000-0000-0000-000000000003';
  le   uuid := '51000000-0000-0000-0000-000000000032';
  c    uuid := '51000000-0000-0000-0000-000000000010';
  rc   uuid := '51000000-0000-0000-0000-000000000052';
  qe   uuid := '51000000-0000-0000-0000-000000000043';
  v_a  uuid;
  v_xp integer;
begin
  -- Curso: ERRA qe (execução 1 do contexto curso).
  insert into public.attempts(user_id,lesson_id,course_id) values(u,le,c) returning id into v_a;
  insert into public.answers(attempt_id,question_id,submitted) values(v_a,qe,'{"selected":["b"]}');
  select xp_earned into v_xp from public.finalize_attempt(v_a);
  assert v_xp = 0, format('C5.curso-erro: esperado 0, veio %s', v_xp);

  -- Sala C: ACERTA qe de primeira. O erro do CURSO não entra no ordinal da
  -- sala: deve render XP cheio (4), não round(4/2)=2.
  insert into public.attempts(user_id,lesson_id,room_id) values(u,le,rc) returning id into v_a;
  insert into public.answers(attempt_id,question_id,submitted) values(v_a,qe,'{"selected":["a"]}');
  select xp_earned into v_xp from public.finalize_attempt(v_a);
  assert v_xp = 4, format('C5.sala-primeira: erro no curso nao deve reduzir XP da sala; esperado 4, veio %s', v_xp);

  -- Agora, no CURSO, acerta qe: erro anterior do curso conta -> round(4/2)=2.
  insert into public.attempts(user_id,lesson_id,course_id) values(u,le,c) returning id into v_a;
  insert into public.answers(attempt_id,question_id,submitted) values(v_a,qe,'{"selected":["a"]}');
  select xp_earned into v_xp from public.finalize_attempt(v_a);
  assert v_xp = 2, format('C5.curso-acerto: ordinal do curso = 2 -> round(4/2)=2, veio %s', v_xp);
end $$;

-- =====================================================================
-- C6 — Replay: refinalizar devolve o persistido, sem recalcular nem duplicar.
-- =====================================================================
do $$
declare
  u    uuid := '51000000-0000-0000-0000-000000000003';
  le   uuid := '51000000-0000-0000-0000-000000000032';
  rc   uuid := '51000000-0000-0000-0000-000000000052';
  qe   uuid := '51000000-0000-0000-0000-000000000043';
  v_a  uuid;
  v_xp1 integer;
  v_xp2 integer;
  v_events_before integer;
  v_room_before integer;
begin
  -- Nova tentativa na sala C (qe já acertado lá -> deve render 0, anti-regrind).
  insert into public.attempts(user_id,lesson_id,room_id) values(u,le,rc) returning id into v_a;
  insert into public.answers(attempt_id,question_id,submitted) values(v_a,qe,'{"selected":["a"]}');
  select xp_earned into v_xp1 from public.finalize_attempt(v_a);

  select count(*) into v_events_before from public.xp_events where attempt_id=v_a;
  select xp_internal into v_room_before from public.room_members where room_id=rc and user_id=u;

  -- Replay: mesmo resultado, sem novo evento nem mudança de saldo.
  select xp_earned into v_xp2 from public.finalize_attempt(v_a);
  assert v_xp2 = v_xp1, format('C6: replay deve devolver o persistido (%s), veio %s', v_xp1, v_xp2);
  assert (select count(*) from public.xp_events where attempt_id=v_a) = v_events_before,
    'C6: replay nao pode duplicar xp_events';
  assert (select xp_internal from public.room_members where room_id=rc and user_id=u) = v_room_before,
    'C6: replay nao pode alterar XP interno';
end $$;

-- =====================================================================
-- C7 — Aula vazia mantém conclusão e zero XP de aprendizagem.
-- =====================================================================
reset role;
insert into public.lessons(id,module_id,title,status) values
 ('51000000-0000-0000-0000-000000000033','51000000-0000-0000-0000-000000000020','Empty lesson','published');
set role authenticated;
select set_config('request.jwt.claim.sub','51000000-0000-0000-0000-000000000003',true);
select public.complete_empty_room_lesson('51000000-0000-0000-0000-000000000033','51000000-0000-0000-0000-000000000052');
reset role;
do $$ begin
  assert (select count(*)=1 from public.completions
    where user_id='51000000-0000-0000-0000-000000000003' and lesson_id='51000000-0000-0000-0000-000000000033'
      and context='room' and room_id='51000000-0000-0000-0000-000000000052'), 'C7: conclusao de aula vazia na sala';
  assert (select count(*)=0 from public.xp_events
    where user_id='51000000-0000-0000-0000-000000000003' and origin='learning_base' and amount>0
      and attempt_id in (select id from public.attempts where lesson_id='51000000-0000-0000-0000-000000000033')),
    'C7: aula vazia sem XP de aprendizagem';
end $$;

-- =====================================================================
-- C8 — Reconciliação idempotente de XP interno perdido.
-- Simula o estado PRÉ-0051: uma tentativa de sala cujo XP foi zerado pela
-- interferência (acerto já contava no curso). Gravamos o estado "perdido" e
-- reconciliamos; a 2a execução não paga de novo.
--
-- Importante: os IDs das questões q4/q6 foram acertados pelo ctx_student na
-- sala A (C1), mas NÃO na sala B. A reconciliação olha só o histórico da MESMA
-- sala, então para esta tentativa da sala B o recálculo dá 4+6 = 10.
-- =====================================================================
reset role;
-- Estado legado (escrito como superusuário do harness): tentativa de sala
-- finalizada com 100% de acerto, mas xp_earned = 0 em answers/attempt e sem
-- evento base — exatamente o que o bug deixava.
insert into public.attempts(id,user_id,lesson_id,room_id,finished_at,correct_count,total_count,xp_earned)
  values('51000000-0000-0000-0000-0000000000a0','51000000-0000-0000-0000-000000000002',
         '51000000-0000-0000-0000-000000000030','51000000-0000-0000-0000-000000000051',now(),2,2,0);
insert into public.answers(attempt_id,question_id,submitted,is_correct,xp_earned) values
  ('51000000-0000-0000-0000-0000000000a0','51000000-0000-0000-0000-000000000040','{"selected":["a"]}',true,0),
  ('51000000-0000-0000-0000-0000000000a0','51000000-0000-0000-0000-000000000041','{"selected":["a"]}',true,0);

-- Saldo interno da sala B antes da reconciliação (guardado numa config de sessão).
select set_config('ctx.room_b_before',
  (select xp_internal::text from public.room_members
    where room_id='51000000-0000-0000-0000-000000000051' and user_id='51000000-0000-0000-0000-000000000002'), false);

-- Reconcilia como ADMIN. A função é revogada de authenticated, então roda como
-- o superusuário do harness (sem set role), do mesmo modo que o harness da
-- issue 42 chama close_season. is_admin() usa auth.uid() = claim sub: setamos o
-- claim do ctx_admin (profiles.role='admin') para a checagem interna passar.
reset role;
select set_config('request.jwt.claim.sub','51000000-0000-0000-0000-000000000009',true);  -- ctx_admin

-- 1ª reconciliação (aplica, fora de dry-run), restrita à sala B. A tentativa
-- legada vale 4+6=10 (nenhum acerto anterior na MESMA sala B), delta = 10.
create temp table _recon1 on commit drop as
  select * from public.reconcile_room_xp_isolation(false, '51000000-0000-0000-0000-000000000051');

-- 2ª reconciliação (idempotente): nenhum delta positivo novo.
create temp table _recon2 on commit drop as
  select * from public.reconcile_room_xp_isolation(false, '51000000-0000-0000-0000-000000000051');

-- Limpa o claim do admin para não vazar contexto nas asserções seguintes.
select set_config('request.jwt.claim.sub','',true);
do $$
declare
  v_applied1 integer;
  v_applied2 integer;
  v_delta1   integer;
  v_room_now integer;
  v_before   integer := current_setting('ctx.room_b_before')::integer;
  v_event    integer;
begin
  select count(*) filter (where applied), coalesce(sum(delta) filter (where applied),0)
    into v_applied1, v_delta1 from _recon1;
  select count(*) filter (where applied) into v_applied2 from _recon2;

  assert v_applied1 >= 1, format('C8: 1a reconciliacao deveria aplicar pelo menos 1 ajuste, veio %s', v_applied1);
  assert v_delta1 = 10, format('C8: delta recuperado da tentativa legada deveria ser 10 (4+6), veio %s', v_delta1);
  assert v_applied2 = 0, format('C8: 2a reconciliacao nao pode pagar de novo, aplicou %s', v_applied2);

  -- Saldo interno subiu exatamente o delta da tentativa legada.
  select xp_internal into v_room_now from public.room_members
    where room_id='51000000-0000-0000-0000-000000000051' and user_id='51000000-0000-0000-0000-000000000002';
  assert v_room_now = v_before + 10, format('C8: XP interno deveria subir 10 (de %s), veio %s', v_before, v_room_now);

  -- Um único evento de ajuste idempotente para a tentativa legada.
  select count(*) into v_event from public.xp_events
   where origin='adjustment' and context='room'
     and idempotency_key = 'xp:reconcile:context-isolation:51000000-0000-0000-0000-0000000000a0';
  assert v_event = 1, format('C8: um unico evento adjustment/room para a tentativa legada, veio %s', v_event);
end $$;

-- C9 — Diferença negativa não altera respostas, tentativa, saldo ou ledger.
insert into public.rooms(id,educator_id,course_id,name,access_code) values
 ('51000000-0000-0000-0000-000000000053','51000000-0000-0000-0000-000000000001','51000000-0000-0000-0000-000000000010','Negative delta','ctx-negative');
insert into public.room_members(room_id,user_id,xp_internal) values
 ('51000000-0000-0000-0000-000000000053','51000000-0000-0000-0000-000000000002',10);
insert into public.attempts(id,user_id,lesson_id,room_id,finished_at,correct_count,total_count,xp_earned) values
 ('51000000-0000-0000-0000-0000000000b0','51000000-0000-0000-0000-000000000002','51000000-0000-0000-0000-000000000030','51000000-0000-0000-0000-000000000053',now(),2,2,10);
insert into public.answers(attempt_id,question_id,submitted,is_correct,xp_earned) values
 ('51000000-0000-0000-0000-0000000000b0','51000000-0000-0000-0000-000000000040','{"selected":["a"]}',true,4),
 ('51000000-0000-0000-0000-0000000000b0','51000000-0000-0000-0000-000000000041','{"selected":["a"]}',true,6);
select public.record_xp_event('51000000-0000-0000-0000-000000000002','learning_base','room',10,
 'xp:attempt:51000000-0000-0000-0000-0000000000b0','51000000-0000-0000-0000-0000000000b0',null,'51000000-0000-0000-0000-000000000053');
update public.questions set xp_value=case when id='51000000-0000-0000-0000-000000000040' then 2 else 3 end
 where id in ('51000000-0000-0000-0000-000000000040','51000000-0000-0000-0000-000000000041');
select set_config('request.jwt.claim.sub','51000000-0000-0000-0000-000000000009',true);
select * from public.reconcile_room_xp_isolation(false,'51000000-0000-0000-0000-000000000053');
do $$ begin
 assert (select sum(xp_earned)=10 from public.answers where attempt_id='51000000-0000-0000-0000-0000000000b0'), 'C9: delta negativo alterou respostas';
 assert (select xp_earned=10 from public.attempts where id='51000000-0000-0000-0000-0000000000b0'), 'C9: delta negativo alterou tentativa';
 assert (select xp_internal=10 from public.room_members where room_id='51000000-0000-0000-0000-000000000053'), 'C9: delta negativo alterou saldo';
 assert (select count(*)=1 and sum(amount)=10 from public.xp_events where attempt_id='51000000-0000-0000-0000-0000000000b0'), 'C9: delta negativo alterou ledger';
end $$;

-- C10 — Ajuste positivo preserva o XP já pago de cada resposta.
insert into public.rooms(id,educator_id,course_id,name,access_code) values
 ('51000000-0000-0000-0000-000000000054','51000000-0000-0000-0000-000000000001','51000000-0000-0000-0000-000000000010','Mixed delta','ctx-mixed');
insert into public.room_members(room_id,user_id,xp_internal) values
 ('51000000-0000-0000-0000-000000000054','51000000-0000-0000-0000-000000000002',4);
insert into public.attempts(id,user_id,lesson_id,room_id,finished_at,correct_count,total_count,xp_earned) values
 ('51000000-0000-0000-0000-0000000000b1','51000000-0000-0000-0000-000000000002','51000000-0000-0000-0000-000000000030','51000000-0000-0000-0000-000000000054',now(),2,2,4);
insert into public.answers(attempt_id,question_id,submitted,is_correct,xp_earned) values
 ('51000000-0000-0000-0000-0000000000b1','51000000-0000-0000-0000-000000000040','{"selected":["a"]}',true,4),
 ('51000000-0000-0000-0000-0000000000b1','51000000-0000-0000-0000-000000000041','{"selected":["a"]}',true,0);
select public.record_xp_event('51000000-0000-0000-0000-000000000002','learning_base','room',4,
 'xp:attempt:51000000-0000-0000-0000-0000000000b1','51000000-0000-0000-0000-0000000000b1',null,'51000000-0000-0000-0000-000000000054');
update public.questions set xp_value=6 where id='51000000-0000-0000-0000-000000000041';
create temp table _mixed on commit drop as
 select * from public.reconcile_room_xp_isolation(false,'51000000-0000-0000-0000-000000000054');
do $$ begin
 assert (select xp_earned=4 from public.answers where attempt_id='51000000-0000-0000-0000-0000000000b1' and question_id='51000000-0000-0000-0000-000000000040'), 'C10: reduziu resposta já paga';
 assert (select xp_earned=10 from public.attempts where id='51000000-0000-0000-0000-0000000000b1'), 'C10: total incorreto';
 assert (select xp_internal=10 from public.room_members where room_id='51000000-0000-0000-0000-000000000054'), 'C10: saldo incorreto';
 assert (select delta=6 and applied from _mixed), 'C10: delta deve ser somente os 6 XP ausentes';
 assert (select sum(amount)=10 from public.xp_events where attempt_id='51000000-0000-0000-0000-0000000000b1'), 'C10: ledger e crédito total divergentes';
end $$;

-- C11 — O dry-run não altera nenhum crédito; alteração posterior do valor da
-- questão não pode pagar de novo um ajuste cujo evento já foi registrado.
update public.questions set xp_value=20 where id='51000000-0000-0000-0000-000000000041';
select * from public.reconcile_room_xp_isolation(true,'51000000-0000-0000-0000-000000000054');
select * from public.reconcile_room_xp_isolation(false,'51000000-0000-0000-0000-000000000054');
do $$ begin
 assert (select xp_internal=10 from public.room_members where room_id='51000000-0000-0000-0000-000000000054'), 'C11: ajuste já aplicado foi pago novamente';
 assert (select xp_earned=10 from public.attempts where id='51000000-0000-0000-0000-0000000000b1'), 'C11: tentativa já ajustada foi recalculada';
 assert (select sum(xp_earned)=10 from public.answers where attempt_id='51000000-0000-0000-0000-0000000000b1'), 'C11: respostas já ajustadas foram recalculadas';
 assert (select sum(amount)=6 from public.xp_events where attempt_id='51000000-0000-0000-0000-0000000000b1' and origin='adjustment'), 'C11: ledger de ajuste divergente';
end $$;

-- C12 — Dry-run de um ajuste positivo não escreve nada.
insert into public.rooms(id,educator_id,course_id,name,access_code) values
 ('51000000-0000-0000-0000-000000000055','51000000-0000-0000-0000-000000000001','51000000-0000-0000-0000-000000000010','Atomic delta','ctx-atomic');
insert into public.room_members(room_id,user_id) values
 ('51000000-0000-0000-0000-000000000055','51000000-0000-0000-0000-000000000002');
insert into public.attempts(id,user_id,lesson_id,room_id,finished_at,correct_count,total_count,xp_earned) values
 ('51000000-0000-0000-0000-0000000000b2','51000000-0000-0000-0000-000000000002','51000000-0000-0000-0000-000000000030','51000000-0000-0000-0000-000000000055',now(),2,2,0);
insert into public.answers(attempt_id,question_id,submitted,is_correct,xp_earned) values
 ('51000000-0000-0000-0000-0000000000b2','51000000-0000-0000-0000-000000000040','{"selected":["a"]}',true,0),
 ('51000000-0000-0000-0000-0000000000b2','51000000-0000-0000-0000-000000000041','{"selected":["a"]}',true,0);
update public.questions set xp_value=case when id='51000000-0000-0000-0000-000000000040' then 4 else 6 end
 where id in ('51000000-0000-0000-0000-000000000040','51000000-0000-0000-0000-000000000041');
create temp table _positive_dry_run on commit drop as
 select * from public.reconcile_room_xp_isolation(true,'51000000-0000-0000-0000-000000000055');
do $$ begin
 assert (select delta=10 and not applied from _positive_dry_run), 'C12: dry-run não relatou os 10 XP';
 assert (select sum(xp_earned)=0 from public.answers where attempt_id='51000000-0000-0000-0000-0000000000b2'), 'C12: dry-run alterou respostas';
 assert (select xp_earned=0 from public.attempts where id='51000000-0000-0000-0000-0000000000b2'), 'C12: dry-run alterou tentativa';
 assert (select xp_internal=0 from public.room_members where room_id='51000000-0000-0000-0000-000000000055'), 'C12: dry-run alterou saldo';
 assert not exists(select 1 from public.xp_events where attempt_id='51000000-0000-0000-0000-0000000000b2'), 'C12: dry-run gravou ledger';
end $$;

-- C13 — Falha após gravar o evento e as respostas reverte a operação inteira.
create function pg_temp.reject_test_room_credit() returns trigger language plpgsql as $$
begin
 if new.room_id='51000000-0000-0000-0000-000000000055' then
  raise exception 'falha controlada no crédito' using errcode='23514';
 end if;
 return new;
end $$;
create trigger reject_test_room_credit before update on public.room_members
 for each row execute function pg_temp.reject_test_room_credit();
do $$ begin
 begin
  perform public.reconcile_room_xp_isolation(false,'51000000-0000-0000-0000-000000000055');
  raise exception 'C13: esperava falha no crédito';
 exception when check_violation then null;
 end;
 assert (select sum(xp_earned)=0 from public.answers where attempt_id='51000000-0000-0000-0000-0000000000b2'), 'C13: respostas ficaram parcialmente alteradas';
 assert (select xp_earned=0 from public.attempts where id='51000000-0000-0000-0000-0000000000b2'), 'C13: tentativa ficou parcialmente alterada';
 assert (select xp_internal=0 from public.room_members where room_id='51000000-0000-0000-0000-000000000055'), 'C13: saldo ficou parcialmente alterado';
 assert not exists(select 1 from public.xp_events where attempt_id='51000000-0000-0000-0000-0000000000b2'), 'C13: ledger ficou parcialmente alterado';
end $$;
drop trigger reject_test_room_credit on public.room_members;

rollback;
