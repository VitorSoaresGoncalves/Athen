do $$ begin
 assert (select count(*)=3 from public.enrollments where user_id='54000000-0000-4000-8000-000000000101'),'backfill omitiu privado ou incluiu público';
 assert exists(select 1 from public.enrollments where user_id='54000000-0000-4000-8000-000000000101' and course_id='54000000-0000-4000-8000-000000000111' and status='active' and progress=0),'curso legado não recebeu matrícula';
 assert exists(select 1 from public.enrollments where id='54000000-0000-4000-8000-000000000122' and status='completed' and progress=100 and created_at='2026-01-01'::timestamptz and updated_at='2026-02-01'::timestamptz),'backfill alterou matrícula concluída';
 assert exists(select 1 from public.enrollments where id='54000000-0000-4000-8000-000000000123' and status='dropped' and progress=42 and created_at='2026-01-01'::timestamptz and updated_at='2026-02-01'::timestamptz),'backfill alterou matrícula abandonada';
end $$;
rollback;
