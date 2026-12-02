do $$ begin
 assert not exists(select 1 from public.profiles p where not exists(select 1 from public.enrollments e where e.user_id=p.id and e.course_id='00000000-0000-4000-c000-000000000000')),'backfill omitiu usuário cadastrado';
 assert not exists(select 1 from tutorial_legacy_enrollments s left join public.enrollments e on e.id=s.id where to_jsonb(e) is distinct from to_jsonb(s)),'backfill alterou matrícula anterior';
 assert not exists(select 1 from tutorial_legacy_profiles s join public.profiles p on p.id=s.id where to_jsonb(p) is distinct from to_jsonb(s)),'backfill alterou perfis/XP';
end $$;
rollback;
