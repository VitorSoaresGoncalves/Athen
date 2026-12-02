-- A matrícula acompanha a criação do curso privado na mesma transação.
-- Não altera políticas de matrícula nem cria vínculos para participantes de salas.
create function public.enroll_private_course_creator()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  insert into public.enrollments(user_id, course_id)
  values (new.creator_id, new.id)
  on conflict (user_id, course_id) do nothing;
  return new;
end;
$$;

revoke execute on function public.enroll_private_course_creator() from public, anon, authenticated;

create trigger courses_enroll_private_creator
after insert or update of visibility, creator_id on public.courses
for each row when (new.visibility = 'private')
execute function public.enroll_private_course_creator();

-- Recupera cursos privados existentes sem reiniciar progresso, datas ou status.
insert into public.enrollments(user_id, course_id)
select creator_id, id from public.courses where visibility = 'private'
on conflict (user_id, course_id) do nothing;
