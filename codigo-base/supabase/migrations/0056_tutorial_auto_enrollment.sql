-- Tutorial canônico: Primeiros Passos no Athen (primeiros-passos-no-athen).
-- O UUID é estável; renomear o curso não deve interromper o onboarding.
create function public.enroll_profile_in_tutorial()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  -- Serializa cadastro/publicação para não perder contas criadas nessa fronteira.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('athen:tutorial-enrollment', 0));
  insert into public.enrollments(user_id, course_id)
  select new.id, c.id from public.courses c
  where c.id = '00000000-0000-4000-c000-000000000000'
    and c.status = 'published' and c.visibility = 'public'
  on conflict (user_id, course_id) do nothing;
  return new;
end;
$$;

create function public.enroll_existing_profiles_in_tutorial()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('athen:tutorial-enrollment', 0));
  insert into public.enrollments(user_id, course_id)
  select p.id, new.id from public.profiles p
  on conflict (user_id, course_id) do nothing;
  return new;
end;
$$;

revoke execute on function public.enroll_profile_in_tutorial() from public, anon, authenticated;
revoke execute on function public.enroll_existing_profiles_in_tutorial() from public, anon, authenticated;

-- handle_new_user já criou o perfil: a FK da matrícula está disponível aqui,
-- independentemente da ordem dos triggers em auth.users.
create trigger profiles_enroll_tutorial
after insert on public.profiles
for each row execute function public.enroll_profile_in_tutorial();

-- Instalações sem o tutorial não bloqueiam cadastros. Quando o curso chega ou
-- fica público/publicado, também recebem matrícula as contas criadas antes.
create trigger courses_enroll_tutorial_on_insert
after insert on public.courses
for each row when (
  new.id = '00000000-0000-4000-c000-000000000000'
  and new.status = 'published' and new.visibility = 'public'
)
execute function public.enroll_existing_profiles_in_tutorial();

create trigger courses_enroll_tutorial_on_publication
after update of status, visibility on public.courses
for each row when (
  new.id = '00000000-0000-4000-c000-000000000000'
  and new.status = 'published' and new.visibility = 'public'
  and (old.status is distinct from new.status or old.visibility is distinct from new.visibility)
)
execute function public.enroll_existing_profiles_in_tutorial();

-- Recuperação inicial sem reiniciar progresso, datas ou status existentes.
do $$
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('athen:tutorial-enrollment', 0));
  insert into public.enrollments(user_id, course_id)
  select p.id, c.id from public.profiles p cross join public.courses c
  where c.id = '00000000-0000-4000-c000-000000000000'
    and c.status = 'published' and c.visibility = 'public'
  on conflict (user_id, course_id) do nothing;
end;
$$;
