begin;
set plpgsql.check_asserts=on;
insert into auth.users(id,email,raw_user_meta_data) values('49000000-0000-4000-8000-000000000001','tags-upgrade@local.test','{"username":"tags_upgrade","role":"educator"}');
insert into public.courses(id,creator_id,title,slug,category,tags,status) values
 ('49000000-0000-4000-8000-000000000011','49000000-0000-4000-8000-000000000001','Python básico','tags-python','Tecnologia','{Python,beginner,livre}','published'),
 ('49000000-0000-4000-8000-000000000012','49000000-0000-4000-8000-000000000001','Tema específico','tags-generic',null,'{exclusiva}','draft');
create temp table original_course as select * from public.courses where id in('49000000-0000-4000-8000-000000000011','49000000-0000-4000-8000-000000000012');
