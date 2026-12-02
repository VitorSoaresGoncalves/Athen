-- Banco local descartável; toda fixture e toda mudança são revertidas.
begin;
set plpgsql.check_asserts = on;
set statement_timeout = '30s';
update public.mission_definitions set active = false;
insert into auth.users(id,email,raw_user_meta_data) values
 ('48000000-0000-0000-0000-000000000001','empty-room-owner@local.test','{"username":"empty_room_owner","role":"educator"}'),
 ('48000000-0000-0000-0000-000000000002','empty-room-student@local.test','{"username":"empty_room_student","role":"student"}'),
 ('48000000-0000-0000-0000-000000000003','empty-room-other@local.test','{"username":"empty_room_other","role":"student"}');
insert into public.courses(id,creator_id,title,slug,status,visibility) values
 ('48000000-0000-0000-0000-000000000010','48000000-0000-0000-0000-000000000001','Empty room course','empty-room-course','published','public'),
 ('48000000-0000-0000-0000-000000000011','48000000-0000-0000-0000-000000000001','Other course','empty-room-other-course','published','public');
insert into public.modules(id,course_id,title,position) values
 ('48000000-0000-0000-0000-000000000020','48000000-0000-0000-0000-000000000010','Empty module',0),
 ('48000000-0000-0000-0000-000000000021','48000000-0000-0000-0000-000000000011','Other module',0);
insert into public.lessons(id,module_id,title,status) values
 ('48000000-0000-0000-0000-000000000030','48000000-0000-0000-0000-000000000020','Empty lesson','published'),
 ('48000000-0000-0000-0000-000000000031','48000000-0000-0000-0000-000000000020','Question lesson','published'),
 ('48000000-0000-0000-0000-000000000032','48000000-0000-0000-0000-000000000021','Other lesson','published');
insert into public.questions(id,lesson_id,type,prompt,config) values
 ('48000000-0000-0000-0000-000000000035','48000000-0000-0000-0000-000000000031','multiple_choice','One?',
 '{"options":[{"id":"a","text":"One","correct":true}]}');
insert into public.rooms(id,educator_id,course_id,name,access_code) values
 ('48000000-0000-0000-0000-000000000040','48000000-0000-0000-0000-000000000001','48000000-0000-0000-0000-000000000010','First room','empty-room-first'),
 ('48000000-0000-0000-0000-000000000041','48000000-0000-0000-0000-000000000001','48000000-0000-0000-0000-000000000010','Second room','empty-room-second'),
 ('48000000-0000-0000-0000-000000000042','48000000-0000-0000-0000-000000000001',null,'Unlinked room','empty-room-unlinked');
insert into public.room_members(room_id,user_id) values
 ('48000000-0000-0000-0000-000000000040','48000000-0000-0000-0000-000000000002'),
 ('48000000-0000-0000-0000-000000000041','48000000-0000-0000-0000-000000000002'),
 ('48000000-0000-0000-0000-000000000042','48000000-0000-0000-0000-000000000002');

set role authenticated;
select set_config('request.jwt.claim.sub','48000000-0000-0000-0000-000000000002',true);
select public.complete_empty_room_lesson('48000000-0000-0000-0000-000000000030','48000000-0000-0000-0000-000000000040');
select public.complete_empty_room_lesson('48000000-0000-0000-0000-000000000030','48000000-0000-0000-0000-000000000040');
reset role;
do $$ begin
 assert (select count(*)=1 from public.attempts where user_id='48000000-0000-0000-0000-000000000002'), 'replay must not create another attempt';
 assert (select count(*)=1 from public.completions where user_id='48000000-0000-0000-0000-000000000002' and context='room'), 'one official room completion';
 assert (select count(*)=0 from public.enrollments where user_id='48000000-0000-0000-0000-000000000002'), 'no individual enrollment';
 assert (select xp_global=0 from public.profiles where id='48000000-0000-0000-0000-000000000002'), 'no global XP';
 assert (select count(*)=0 from public.xp_events where user_id='48000000-0000-0000-0000-000000000002' and origin='learning_base' and amount>0), 'no learning XP';
 assert (select progress=50 and xp_internal=0 from public.room_members where room_id='48000000-0000-0000-0000-000000000040' and user_id='48000000-0000-0000-0000-000000000002'), 'room progress and zero internal XP';
 assert (select count(*)=1 from public.attempts where user_id='48000000-0000-0000-0000-000000000002' and finished_at is not null and correct_count=0 and total_count=0 and xp_earned=0);
end $$;
set role authenticated;
select set_config('request.jwt.claim.sub','48000000-0000-0000-0000-000000000001',true);
do $$ begin
 assert (select completion_pct=50 from public.room_stats_modules('48000000-0000-0000-0000-000000000040')),'educator sees empty lesson completion';
end $$;
select set_config('request.jwt.claim.sub','48000000-0000-0000-0000-000000000002',true);
select public.complete_empty_room_lesson('48000000-0000-0000-0000-000000000030','48000000-0000-0000-0000-000000000041');
reset role;
do $$ begin
 assert (select count(distinct a.room_id)=2 from public.completions c join public.attempts a on a.id=c.attempt_id where c.user_id='48000000-0000-0000-0000-000000000002' and c.context='room'), 'same lesson remains complete in both rooms';
end $$;

set role authenticated;
select set_config('request.jwt.claim.sub','48000000-0000-0000-0000-000000000003',true);
do $$ begin
 begin
  perform public.complete_empty_room_lesson('48000000-0000-0000-0000-000000000030','48000000-0000-0000-0000-000000000040');
  raise exception 'nonmember accepted';
 exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','48000000-0000-0000-0000-000000000002',true);
do $$ begin
 begin
  perform public.complete_empty_room_lesson('48000000-0000-0000-0000-000000000032','48000000-0000-0000-0000-000000000040');
  raise exception 'other course accepted';
 exception when insufficient_privilege then null; end;
 begin
  perform public.complete_empty_room_lesson('48000000-0000-0000-0000-000000000030','48000000-0000-0000-0000-000000000042');
  raise exception 'unlinked room accepted';
 exception when insufficient_privilege then null; end;
 begin
  perform public.complete_empty_room_lesson('48000000-0000-0000-0000-000000000031','48000000-0000-0000-0000-000000000040');
  raise exception 'lesson with questions accepted';
 exception when check_violation then null; end;
end $$;
reset role;
-- Uma falha depois de inserir tentativa/conclusão reverte a operação inteira.
insert into public.lessons(id,module_id,title,status) values
 ('48000000-0000-0000-0000-000000000033','48000000-0000-0000-0000-000000000020','Rollback lesson','published');
create function pg_temp.fail_empty_room_metrics() returns trigger language plpgsql as $$
begin
 if new.user_id='48000000-0000-0000-0000-000000000002' then
  raise exception 'forced metrics failure' using errcode='23514';
 end if;
 return new;
end $$;
create trigger test_fail_empty_room_metrics before update on public.room_members
 for each row execute function pg_temp.fail_empty_room_metrics();
set role authenticated;
do $$ begin
 begin
  perform public.complete_empty_room_lesson('48000000-0000-0000-0000-000000000033','48000000-0000-0000-0000-000000000040');
  raise exception 'expected metrics failure';
 exception when check_violation then null; end;
end $$;
reset role;
drop trigger test_fail_empty_room_metrics on public.room_members;
do $$ begin
 assert not exists(select 1 from public.attempts where lesson_id='48000000-0000-0000-0000-000000000033'), 'failed RPC rolls back attempt';
 assert not exists(select 1 from public.completions where lesson_id='48000000-0000-0000-0000-000000000033'), 'failed RPC rolls back completion';
end $$;

-- Bônus global continua separado: não cria diária individual nem XP competitivo.
insert into public.mission_definitions(id,scope,objective,code,title,target,reward_xp) values
 ('48000000-0000-0000-0000-000000000060','global_daily','complete_lessons','empty-room-global','Global room fixture',1,7),
 ('48000000-0000-0000-0000-000000000061','course_daily','complete_lessons','empty-room-course','Individual fixture',1,11);
set role authenticated;
select public.complete_empty_room_lesson('48000000-0000-0000-0000-000000000033','48000000-0000-0000-0000-000000000040');
select public.complete_empty_room_lesson('48000000-0000-0000-0000-000000000033','48000000-0000-0000-0000-000000000040');
do $$ begin
 assert public.user_xp_in_window(now()-interval '1 day',now()+interval '1 day')=0, 'mission bonus is not season XP';
end $$;
reset role;
do $$ begin
 assert (select xp_global=7 from public.profiles where id='48000000-0000-0000-0000-000000000002'), 'only global mission bonus, once';
 assert (select count(*)=1 from public.xp_events where user_id='48000000-0000-0000-0000-000000000002' and origin='mission_bonus' and amount=7), 'one mission bonus event';
 assert not exists(select 1 from public.mission_occurrences where definition_id='48000000-0000-0000-0000-000000000061'), 'no individual daily mission';
 assert not exists(select 1 from public.enrollments where user_id='48000000-0000-0000-0000-000000000002'), 'mission did not enroll individually';
end $$;

update public.room_members set status='removed' where room_id='48000000-0000-0000-0000-000000000040' and user_id='48000000-0000-0000-0000-000000000002';
set role authenticated;
do $$ begin
 begin
  perform public.complete_empty_room_lesson('48000000-0000-0000-0000-000000000030','48000000-0000-0000-0000-000000000040');
  raise exception 'removed member accepted';
 exception when insufficient_privilege then null; end;
end $$;
reset role;
set role anon;
do $$ begin
 assert not has_function_privilege('anon','public.complete_empty_room_lesson(uuid,uuid)','execute');
 begin
  perform public.complete_empty_room_lesson('48000000-0000-0000-0000-000000000030','48000000-0000-0000-0000-000000000040');
  raise exception 'anonymous accepted';
 exception when insufficient_privilege then null; end;
end $$;
reset role;
rollback;
