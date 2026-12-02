-- Reservar o identificador evita que um curso comum assuma o onboarding de
-- todas as contas caso o tutorial seja removido e recriado por um cliente.
create function public.protect_tutorial_course_identity()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated') and not public.is_admin() then
    if new.id = '00000000-0000-4000-c000-000000000000'
      or (tg_op = 'UPDATE' and old.id = '00000000-0000-4000-c000-000000000000') then
      raise exception 'O identificador do tutorial é reservado à administração.' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;
revoke execute on function public.protect_tutorial_course_identity() from public, anon, authenticated;

create trigger courses_protect_tutorial_identity
before insert or update of id on public.courses
for each row execute function public.protect_tutorial_course_identity();
