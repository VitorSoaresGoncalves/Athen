-- A sala permite estudar seu curso privado sem matrícula individual ou edição.
-- SECURITY DEFINER evita recursão entre as políticas de cursos, salas e membros.
create function public.can_read_private_room_course(p_course_id uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select auth.uid() is not null and exists (
    select 1
    from public.rooms r
    join public.courses c on c.id = r.course_id
    where c.id = p_course_id and c.visibility = 'private'
      and (
        r.educator_id = auth.uid()
        or exists (
          select 1 from public.room_members rm
          where rm.room_id = r.id and rm.user_id = auth.uid() and rm.status = 'active'
        )
      )
  );
$$;

revoke execute on function public.can_read_private_room_course(uuid) from public, anon;
grant execute on function public.can_read_private_room_course(uuid) to authenticated, service_role;

create policy courses_select_private_room on public.courses
for select to authenticated
using (public.can_read_private_room_course(id));

create policy modules_select_private_room on public.modules
for select to authenticated
using (public.can_read_private_room_course(course_id));

create policy lessons_select_private_room on public.lessons
for select to authenticated
using (exists (
  select 1 from public.modules m
  where m.id = lessons.module_id and public.can_read_private_room_course(m.course_id)
));

create policy questions_select_private_room on public.questions
for select to authenticated
using (exists (
  select 1 from public.lessons l
  join public.modules m on m.id = l.module_id
  where l.id = questions.lesson_id and public.can_read_private_room_course(m.course_id)
));
