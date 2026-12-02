begin;
set plpgsql.check_asserts=on;
set statement_timeout='30s';
drop trigger profiles_enroll_tutorial on public.profiles;
drop trigger courses_enroll_tutorial_on_insert on public.courses;
drop trigger courses_enroll_tutorial_on_publication on public.courses;
drop function public.enroll_profile_in_tutorial();
drop function public.enroll_existing_profiles_in_tutorial();
delete from public.courses where id='00000000-0000-4000-c000-000000000000';
insert into auth.users(id,email,raw_user_meta_data) values
 ('56000000-0000-4000-8000-000000000101','tutorial-upgrade@local.test','{"username":"tutorial_upgrade","role":"educator"}'),
 ('56000000-0000-4000-8000-000000000102','tutorial-completed@local.test','{"username":"tutorial_completed","role":"student"}'),
 ('56000000-0000-4000-8000-000000000103','tutorial-dropped@local.test','{"username":"tutorial_dropped","role":"student"}');
insert into public.courses(id,creator_id,title,slug,status,visibility) values
 ('00000000-0000-4000-c000-000000000000','56000000-0000-4000-8000-000000000101','Tutorial','tutorial-upgrade-test','published','public');
insert into public.enrollments(user_id,course_id,status,progress,created_at,updated_at) values
 ('56000000-0000-4000-8000-000000000102','00000000-0000-4000-c000-000000000000','completed',100,'2026-01-01','2026-02-01'),
 ('56000000-0000-4000-8000-000000000103','00000000-0000-4000-c000-000000000000','dropped',42,'2026-01-01','2026-02-01');
create temp table tutorial_legacy_enrollments on commit drop as select * from public.enrollments where user_id in ('56000000-0000-4000-8000-000000000102','56000000-0000-4000-8000-000000000103');
create temp table tutorial_legacy_profiles on commit drop as select * from public.profiles;
