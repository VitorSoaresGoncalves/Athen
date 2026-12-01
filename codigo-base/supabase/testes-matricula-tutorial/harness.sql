begin;
set plpgsql.check_asserts=on;
set statement_timeout='30s';
-- Alvo descartável e transação revertida: simula instalação sem o tutorial.
delete from public.courses where id='00000000-0000-4000-c000-000000000000';
insert into auth.users(id,email,raw_user_meta_data) values
 ('56000000-0000-4000-8000-000000000001','tutorial-owner@local.test','{"username":"tutorial_owner","role":"educator"}'),
 ('56000000-0000-4000-8000-000000000002','tutorial-before@local.test','{"username":"tutorial_before","role":"student"}');
do $$ begin
 assert exists(select 1 from public.profiles where id='56000000-0000-4000-8000-000000000002'),'ausência de tutorial bloqueou cadastro';
 assert not exists(select 1 from public.enrollments where user_id='56000000-0000-4000-8000-000000000002'),'matriculou em curso incorreto';
 assert not has_function_privilege('anon','public.enroll_profile_in_tutorial()','execute'),'anon pode chamar trigger de perfil';
 assert not has_function_privilege('authenticated','public.enroll_existing_profiles_in_tutorial()','execute'),'cliente pode chamar matrícula em lote';
end $$;
set role authenticated;
select set_config('request.jwt.claim.sub','56000000-0000-4000-8000-000000000001',true);
do $$ begin
 begin
   insert into public.courses(id,creator_id,title,slug,status,visibility) values
    ('00000000-0000-4000-c000-000000000000',auth.uid(),'Tutorial indevido','tutorial-unauthorized','published','public');
   raise exception 'cliente comum assumiu o tutorial de todas as contas';
 exception when insufficient_privilege then null;
 end;
end $$;
reset role;
insert into public.courses(id,creator_id,title,slug,status,visibility) values
 ('56000000-0000-4000-8000-000000000011','56000000-0000-4000-8000-000000000001','Primeiros Passos no Athen','tutorial-homonym','published','public'),
 ('00000000-0000-4000-c000-000000000000','56000000-0000-4000-8000-000000000001','Primeiros Passos no Athen','tutorial-canonical-test','draft','private');
do $$ begin
 assert not exists(select 1 from public.enrollments where user_id='56000000-0000-4000-8000-000000000002'),'rascunho ou homônimo matriculou estudante';
end $$;
update public.courses set status='published' where id='00000000-0000-4000-c000-000000000000';
do $$ begin
 assert not exists(select 1 from public.enrollments where user_id='56000000-0000-4000-8000-000000000002'),'tutorial privado foi distribuído a terceiro';
end $$;
update public.courses set visibility='public' where id='00000000-0000-4000-c000-000000000000';
do $$ begin
 assert not exists(select 1 from public.profiles p where not exists(select 1 from public.enrollments e where e.user_id=p.id and e.course_id='00000000-0000-4000-c000-000000000000')),'publicação tardia omitiu contas';
 assert not exists(select 1 from public.enrollments where course_id='56000000-0000-4000-8000-000000000011'),'homônimo recebeu matrículas';
end $$;
-- Cadastro real percorre auth.users → handle_new_user → profiles → matrícula.
insert into auth.users(id,email,raw_user_meta_data) values
 ('56000000-0000-4000-8000-000000000003','tutorial-after@local.test','{"username":"tutorial_after","role":"student"}');
set role authenticated;
select set_config('request.jwt.claim.sub','56000000-0000-4000-8000-000000000003',true);
do $$ begin
 assert (select count(*)=1 from public.enrollments where user_id=auth.uid() and course_id='00000000-0000-4000-c000-000000000000' and status='active' and progress=0),'cadastro não gerou matrícula ativa';
 assert exists(select 1 from public.courses where id='00000000-0000-4000-c000-000000000000'),'tutorial matriculado não é legível';
end $$;
reset role;
update public.enrollments set status='completed',progress=100 where user_id='56000000-0000-4000-8000-000000000003' and course_id='00000000-0000-4000-c000-000000000000';
create temp table tutorial_saved_enrollment on commit drop as select * from public.enrollments where user_id='56000000-0000-4000-8000-000000000003' and course_id='00000000-0000-4000-c000-000000000000';
update public.courses set status='draft',title='Tutorial renomeado',slug='tutorial-renamed-test' where id='00000000-0000-4000-c000-000000000000';
insert into auth.users(id,email,raw_user_meta_data) values
 ('56000000-0000-4000-8000-000000000004','tutorial-paused@local.test','{"username":"tutorial_paused","role":"educator"}');
do $$ begin
 assert not exists(select 1 from public.enrollments where user_id='56000000-0000-4000-8000-000000000004'),'tutorial não publicado foi distribuído';
end $$;
update public.courses set status='published' where id='00000000-0000-4000-c000-000000000000';
insert into auth.users(id,email,raw_user_meta_data) values
 ('56000000-0000-4000-8000-000000000005','tutorial-renamed@local.test','{"username":"tutorial_renamed","role":"student"}');
do $$ begin
 assert exists(select 1 from public.enrollments where user_id='56000000-0000-4000-8000-000000000004' and course_id='00000000-0000-4000-c000-000000000000'),'republicação omitiu conta criada durante pausa';
 assert exists(select 1 from public.enrollments where user_id='56000000-0000-4000-8000-000000000005' and course_id='00000000-0000-4000-c000-000000000000'),'renomear interrompeu matrícula';
 assert (select to_jsonb(e)=to_jsonb(s) from public.enrollments e join tutorial_saved_enrollment s on e.id=s.id),'republicação reiniciou matrícula existente';
 assert not exists(select 1 from public.profiles where id::text like '56000000-%' and (xp_global<>0 or level<>1)),'matrícula concedeu XP/nível';
 assert not exists(select 1 from public.xp_events where user_id::text like '56000000-%'),'matrícula gerou evento de XP';
end $$;
-- Inserção direta do tutorial já publicado também atende as contas existentes.
delete from public.courses where id='00000000-0000-4000-c000-000000000000';
insert into public.courses(id,creator_id,title,slug,status,visibility) values
 ('00000000-0000-4000-c000-000000000000','56000000-0000-4000-8000-000000000001','Tutorial publicado','tutorial-insert-test','published','public');
do $$ begin
 assert not exists(select 1 from public.profiles p where not exists(select 1 from public.enrollments e where e.user_id=p.id and e.course_id='00000000-0000-4000-c000-000000000000')),'inserção publicada omitiu contas';
end $$;
rollback;
