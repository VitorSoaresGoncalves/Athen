-- Simula o estado legado anterior à 0054 dentro de uma transação descartável.
begin;
set plpgsql.check_asserts=on;
set statement_timeout='30s';
drop trigger courses_enroll_private_creator on public.courses;
drop function public.enroll_private_course_creator();
insert into auth.users(id,email,raw_user_meta_data) values
 ('54000000-0000-4000-8000-000000000101','owner-backfill@local.test','{"username":"owner_backfill","role":"educator"}');
insert into public.courses(id,creator_id,title,slug,visibility) values
 ('54000000-0000-4000-8000-000000000111','54000000-0000-4000-8000-000000000101','Missing enrollment','owner-backfill-missing','private'),
 ('54000000-0000-4000-8000-000000000112','54000000-0000-4000-8000-000000000101','Completed enrollment','owner-backfill-completed','private'),
 ('54000000-0000-4000-8000-000000000113','54000000-0000-4000-8000-000000000101','Dropped enrollment','owner-backfill-dropped','private'),
 ('54000000-0000-4000-8000-000000000114','54000000-0000-4000-8000-000000000101','Public course','owner-backfill-public','public');
insert into public.enrollments(id,user_id,course_id,status,progress,created_at,updated_at) values
 ('54000000-0000-4000-8000-000000000122','54000000-0000-4000-8000-000000000101','54000000-0000-4000-8000-000000000112','completed',100,'2026-01-01','2026-02-01'),
 ('54000000-0000-4000-8000-000000000123','54000000-0000-4000-8000-000000000101','54000000-0000-4000-8000-000000000113','dropped',42,'2026-01-01','2026-02-01');
