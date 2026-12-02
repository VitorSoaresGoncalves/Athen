begin;
set plpgsql.check_asserts=on;
set statement_timeout='30s';

insert into auth.users(id,email,raw_user_meta_data) values
 ('54000000-0000-4000-8000-000000000001','private-owner@local.test','{"username":"private_owner","role":"educator"}'),
 ('54000000-0000-4000-8000-000000000002','private-educator@local.test','{"username":"private_educator","role":"educator"}'),
 ('54000000-0000-4000-8000-000000000003','private-student@local.test','{"username":"private_student","role":"student"}'),
 ('54000000-0000-4000-8000-000000000004','private-outsider@local.test','{"username":"private_outsider","role":"student"}');

set role authenticated;
select set_config('request.jwt.claim.sub','54000000-0000-4000-8000-000000000001',true);
insert into public.courses(id,creator_id,title,slug,visibility,status) values
 ('54000000-0000-4000-8000-000000000011','54000000-0000-4000-8000-000000000001','Private owner','private-owner-test','private','draft'),
 ('54000000-0000-4000-8000-000000000012','54000000-0000-4000-8000-000000000001','Public owner','public-owner-test','public','draft');
do $$ begin
 assert (select count(*)=1 from public.enrollments where course_id='54000000-0000-4000-8000-000000000011' and status='active' and progress=0),'criador não foi matriculado no curso privado';
 assert not exists(select 1 from public.enrollments where course_id='54000000-0000-4000-8000-000000000012'),'curso público não deve matricular automaticamente';
 assert not has_function_privilege('authenticated','public.enroll_private_course_creator()','execute'),'trigger não é RPC pública';
 assert not has_function_privilege('anon','public.can_read_private_room_course(uuid)','execute'),'leitura da sala exige autenticação';
end $$;
insert into public.modules(id,course_id,title) values ('54000000-0000-4000-8000-000000000021','54000000-0000-4000-8000-000000000011','Private module');
insert into public.lessons(id,module_id,title) values
 ('54000000-0000-4000-8000-000000000031','54000000-0000-4000-8000-000000000021','Private empty lesson'),
 ('54000000-0000-4000-8000-000000000032','54000000-0000-4000-8000-000000000021','Private question lesson');
insert into public.questions(id,lesson_id,type,prompt,config) values ('54000000-0000-4000-8000-000000000041','54000000-0000-4000-8000-000000000032','multiple_choice','One?','{"options":[{"id":"a","text":"One","correct":true}]}');
update public.courses set status='published' where id='54000000-0000-4000-8000-000000000011';
update public.enrollments set status='completed',progress=75 where course_id='54000000-0000-4000-8000-000000000011';
update public.courses set visibility='private' where id='54000000-0000-4000-8000-000000000011';
do $$ begin
 assert (select count(*)=1 and min(progress)=75 and bool_and(status='completed') from public.enrollments where course_id='54000000-0000-4000-8000-000000000011'),'edição alterou a matrícula existente';
 assert not exists(select 1 from public.catalog_course_feed() where course_id='54000000-0000-4000-8000-000000000011'),'privado vazou no feed público';
 assert (select xp_global=0 from public.profiles where id=auth.uid()),'matrícula concedeu XP';
end $$;

select set_config('request.jwt.claim.sub','54000000-0000-4000-8000-000000000004',true);
do $$ begin
 assert not exists(select 1 from public.courses where id='54000000-0000-4000-8000-000000000011'),'privado visível a terceiro';
 begin
   insert into public.enrollments(user_id,course_id) values(auth.uid(),'54000000-0000-4000-8000-000000000011');
   raise exception 'terceiro se matriculou em privado';
 exception when insufficient_privilege then null;
 end;
end $$;

reset role;
insert into public.rooms(id,educator_id,course_id,name,access_code) values ('54000000-0000-4000-8000-000000000051','54000000-0000-4000-8000-000000000002','54000000-0000-4000-8000-000000000011','Private classroom','private-owner-room');
insert into public.room_members(room_id,user_id) values ('54000000-0000-4000-8000-000000000051','54000000-0000-4000-8000-000000000003');
create function pg_temp.assert_private_room_read() returns void language plpgsql as $$ begin
 assert exists(select 1 from public.courses where id='54000000-0000-4000-8000-000000000011'),'curso da sala indisponível';
 assert exists(select 1 from public.modules where id='54000000-0000-4000-8000-000000000021'),'módulo da sala indisponível';
 assert exists(select 1 from public.lessons where id='54000000-0000-4000-8000-000000000031'),'aula da sala indisponível';
 assert exists(select 1 from public.questions where id='54000000-0000-4000-8000-000000000041'),'questão da sala indisponível';
 assert not exists(select 1 from public.enrollments where course_id='54000000-0000-4000-8000-000000000011'),'sala criou matrícula individual';
 update public.courses set title='Forbidden' where id='54000000-0000-4000-8000-000000000011';
 assert not exists(select 1 from public.courses where title='Forbidden'),'sala concedeu edição do curso';
end $$;
set role authenticated;
select set_config('request.jwt.claim.sub','54000000-0000-4000-8000-000000000002',true);
select pg_temp.assert_private_room_read();
select set_config('request.jwt.claim.sub','54000000-0000-4000-8000-000000000003',true);
select pg_temp.assert_private_room_read();
select public.complete_empty_room_lesson('54000000-0000-4000-8000-000000000031','54000000-0000-4000-8000-000000000051');
do $$ begin
 assert not exists(select 1 from public.enrollments where course_id='54000000-0000-4000-8000-000000000011'),'conclusão na sala criou matrícula individual';
end $$;
reset role;
update public.room_members set status='removed' where room_id='54000000-0000-4000-8000-000000000051';
set role authenticated;
do $$ begin
 assert not exists(select 1 from public.courses where id='54000000-0000-4000-8000-000000000011'),'membro removido manteve leitura';
 assert not exists(select 1 from public.questions where id='54000000-0000-4000-8000-000000000041'),'membro removido manteve questões';
end $$;
reset role;
update public.rooms set course_id=null where id='54000000-0000-4000-8000-000000000051';
set role authenticated;
select set_config('request.jwt.claim.sub','54000000-0000-4000-8000-000000000002',true);
do $$ begin
 assert not exists(select 1 from public.courses where id='54000000-0000-4000-8000-000000000011'),'educador manteve leitura após desvincular';
end $$;
select set_config('request.jwt.claim.sub','54000000-0000-4000-8000-000000000001',true);
update public.courses set visibility='private' where id='54000000-0000-4000-8000-000000000012';
do $$ begin
 assert exists(select 1 from public.enrollments where course_id='54000000-0000-4000-8000-000000000012'),'tornar privado não matriculou o criador';
end $$;
delete from public.courses where id='54000000-0000-4000-8000-000000000012';
do $$ begin
 assert not exists(select 1 from public.enrollments where course_id='54000000-0000-4000-8000-000000000012'),'exclusão deixou matrícula';
end $$;
rollback;
