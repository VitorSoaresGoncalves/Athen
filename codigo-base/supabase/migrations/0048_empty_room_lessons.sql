-- 0048: aulas sem questões em salas, sem XP de aprendizagem.
-- Preserva conclusões legadas sem tentativa (room_id NULL), sem inventar sala.
-- Definições completas de finalize/complete_empty_lesson partem de 0035/0040;
-- o novo conflito inclui a sala e finalize compartilha a ordem de lock por usuário.
-- Conclusões independentes por sala; preserva as conclusões individuais.
alter table public.completions add column room_id uuid references public.rooms(id) on delete cascade;
update public.completions c set room_id = a.room_id
  from public.attempts a where c.context = 'room' and c.attempt_id = a.id;
alter table public.completions drop constraint completions_user_id_lesson_id_context_key;
alter table public.completions add constraint completions_user_lesson_context_room_key
  unique nulls not distinct (user_id, lesson_id, context, room_id);
alter table public.completions add constraint completions_course_without_room
  check (context = 'room' or room_id is null);

-- Os escritores anteriores continuam informando a tentativa; deriva a sala
-- antes da resolução de ON CONFLICT e rejeita referências inconsistentes.
create function public.set_completion_room()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_attempt public.attempts%rowtype;
begin
  if new.context = 'course' then
    new.room_id := null;
  elsif new.attempt_id is not null then
    select * into v_attempt from public.attempts where id = new.attempt_id;
    if not found or v_attempt.user_id <> new.user_id or v_attempt.lesson_id <> new.lesson_id
       or v_attempt.room_id is null then
      raise exception 'invalid room completion attempt' using errcode = '23514';
    end if;
    new.room_id := v_attempt.room_id;
  end if;
  return new;
end;
$$;
revoke execute on function public.set_completion_room() from public, anon, authenticated;
create trigger set_completion_room before insert or update on public.completions
  for each row execute function public.set_completion_room();
create or replace function public.finalize_attempt(p_attempt_id uuid)
returns table (correct_count integer, total_count integer, xp_earned integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_attempt         public.attempts%rowtype;
  v_is_room         boolean;
  v_context         text;
  v_total_xp        integer := 0;
  v_correct         integer := 0;
  v_total           integer := 0;
  v_lesson_qcount   integer;
  v_answered        integer;
  v_course_id       uuid;
  v_already_final   boolean;
  v_course_public   boolean := false;
  v_ans             record;
  v_graded          record;
  v_award_xp        integer;
  v_already_correct boolean;
  v_prior_attempts  integer;   -- execuções finalizadas anteriores com resposta p/ a questão
  v_ordinal         integer;   -- N: ordinal da execução do primeiro acerto
begin
  select * into v_attempt from public.attempts where id = p_attempt_id;
  if not found then
    raise exception 'attempt % not found', p_attempt_id;
  end if;

  -- OWNERSHIP: although SECURITY DEFINER, only the attempt owner (or an admin)
  -- may finalize/grade an attempt.
  if auth.uid() is not null
     and v_attempt.user_id <> auth.uid()
     and not public.is_admin() then
    raise exception 'not authorized to finalize attempt %', p_attempt_id
      using errcode = '42501';
  end if;

  -- Mesma ordem usuário -> conclusão -> membro/perfil da nova RPC e revisão.
  perform public.course_review_lock(v_attempt.user_id);

  -- Editor/exclusão bloqueiam o curso antes da árvore. Não retenha a tentativa
  -- enquanto espera esse curso, evitando inversão com DELETE em cascata.
  select m.course_id into v_course_id from public.lessons l join public.modules m on m.id=l.module_id where l.id=v_attempt.lesson_id;
  perform 1 from public.courses where id=v_course_id for share;
  if not found then raise exception 'course no longer exists' using errcode='40001'; end if;
  select * into v_attempt from public.attempts where id=p_attempt_id for update;
  if not found or not exists(select 1 from public.lessons l join public.modules m on m.id=l.module_id where l.id=v_attempt.lesson_id and m.course_id=v_course_id)
    or (auth.uid() is not null and v_attempt.user_id<>auth.uid() and not public.is_admin()) then
    raise exception 'attempt changed; retry' using errcode='40001';
  end if;

  -- IDEMPOTENCY: capture whether the attempt was already finalized BEFORE this call.
  v_already_final := v_attempt.finished_at is not null;

  v_is_room := v_attempt.room_id is not null;
  v_context := case when v_is_room then 'room' else 'course' end;

  -- Grade each stored answer against its question config.
  for v_ans in
    select ans.id as answer_id, ans.question_id, q.type, q.config, q.xp_value, ans.submitted
      from public.answers ans
      join public.questions q on q.id = ans.question_id
     where ans.attempt_id = p_attempt_id
  loop
    select * into v_graded
      from public.grade_answer(v_ans.type, v_ans.config, v_ans.submitted, v_ans.xp_value);

    v_award_xp := v_graded.xp;

    if v_graded.is_correct then
      -- ANTI-REGRIND: já acertou esta questão numa execução finalizada anterior?
      -- Se sim, 0 XP (sem repagar).
      v_already_correct := exists (
        select 1
          from public.answers prev
          join public.attempts pa on pa.id = prev.attempt_id
         where prev.question_id = v_ans.question_id
           and prev.attempt_id <> p_attempt_id
           and prev.is_correct = true
           and pa.user_id = v_attempt.user_id
           and pa.finished_at is not null
      );

      if v_already_correct then
        v_award_xp := 0;
      else
        -- PRIMEIRO ACERTO: credita base / N, onde N = ordinal da execução deste
        -- acerto, contando as execuções finalizadas anteriores em que o usuário
        -- respondeu esta questão (erros) + esta. Q093/Q126: erro na 1a e acerto
        -- na 2a -> base/2. round() mantém o XP inteiro (opção B).
        select count(*) into v_prior_attempts
          from public.answers prev
          join public.attempts pa on pa.id = prev.attempt_id
         where prev.question_id = v_ans.question_id
           and prev.attempt_id <> p_attempt_id
           and pa.user_id = v_attempt.user_id
           and pa.finished_at is not null;

        v_ordinal  := v_prior_attempts + 1;  -- esta execução
        v_award_xp := greatest(round(v_graded.xp::numeric / v_ordinal)::integer, 0);
      end if;
    end if;
    -- (resposta incorreta mantém v_award_xp = v_graded.xp, que já é 0)

    update public.answers
       set is_correct = v_graded.is_correct,
           xp_earned  = v_award_xp
     where id = v_ans.answer_id;

    v_total := v_total + 1;
    if v_graded.is_correct then
      v_correct := v_correct + 1;
    end if;
    v_total_xp := v_total_xp + v_award_xp;
  end loop;

  update public.attempts
     set correct_count = v_correct,
         total_count   = v_total,
         xp_earned     = v_total_xp,
         finished_at   = coalesce(finished_at, now())
   where id = p_attempt_id;

  -- Side effects on the FIRST finalize only.
  if not v_already_final then
    select count(*) into v_lesson_qcount
      from public.questions where lesson_id = v_attempt.lesson_id;

    select count(*) into v_answered
      from public.answers where attempt_id = p_attempt_id;

    if v_lesson_qcount > 0 and v_answered >= v_lesson_qcount then
      insert into public.completions (user_id, lesson_id, context, attempt_id)
      values (v_attempt.user_id, v_attempt.lesson_id, v_context, p_attempt_id)
      on conflict (user_id, lesson_id, context, room_id) do update
        set attempt_id = excluded.attempt_id, completed_at = now();
    end if;

    if v_is_room then
      -- ROOM context: internal metrics only. NEVER touch profiles.xp_global.
      update public.room_members
         set xp_internal = xp_internal + v_total_xp
       where room_id = v_attempt.room_id and user_id = v_attempt.user_id;

      perform public.recompute_room_metrics(v_attempt.room_id, v_attempt.user_id);

      -- LEDGER: crédito base de sala (interno; nunca pontua temporada).
      perform public.record_xp_event(
        p_user_id         => v_attempt.user_id,
        p_origin          => 'learning_base',
        p_context         => 'room',
        p_amount          => v_total_xp,
        p_idempotency_key => 'xp:attempt:' || p_attempt_id::text,
        p_attempt_id      => p_attempt_id,
        p_room_id         => v_attempt.room_id,
        p_occurred_at     => now()
      );
    else
      -- COURSE context.
      v_course_id := v_attempt.course_id;
      if v_course_id is null then
        select m.course_id into v_course_id
          from public.lessons l
          join public.modules m on m.id = l.module_id
         where l.id = v_attempt.lesson_id;
      end if;

      if v_course_id is not null then
        select (c.status = 'published' and c.visibility = 'public')
               or c.creator_id = v_attempt.user_id
               or exists (
                    select 1 from public.enrollments e
                     where e.user_id = v_attempt.user_id and e.course_id = v_course_id
                  )
          into v_course_public
          from public.courses c
         where c.id = v_course_id;
      end if;

      if v_course_id is not null and coalesce(v_course_public, false) then
        update public.profiles
           set xp_global = xp_global + v_total_xp,
               level = public.level_for_xp(xp_global + v_total_xp),
               updated_at = now()
         where id = v_attempt.user_id;

        insert into public.enrollments (user_id, course_id)
        values (v_attempt.user_id, v_course_id)
        on conflict (user_id, course_id) do nothing;

        perform public.recompute_course_progress(v_attempt.user_id, v_course_id);

        -- LEDGER: crédito base de curso (elegível à temporada).
        perform public.record_xp_event(
          p_user_id         => v_attempt.user_id,
          p_origin          => 'learning_base',
          p_context         => 'course',
          p_amount          => v_total_xp,
          p_idempotency_key => 'xp:attempt:' || p_attempt_id::text,
          p_attempt_id      => p_attempt_id,
          p_course_id       => v_course_id,
          p_occurred_at     => now()
        );
      end if;
    end if;

    -- Streak + medals apply to any study activity (first finalize only).
    perform public.touch_streak(v_attempt.user_id);
    perform public.grant_medals(v_attempt.user_id);

    -- MISSÕES: avança missões globais/curso compatíveis e concede bônus (Q019).
    perform public.advance_missions_for_attempt(p_attempt_id);
  end if;

  correct_count := v_correct;
  total_count   := v_total;
  xp_earned     := v_total_xp;
  return next;
end;
$$;

comment on function public.finalize_attempt(uuid) is
  'Server authority: grades answers, reports totals, idempotent by finished_at. XP do PRIMEIRO acerto de uma questão = round(base / N), N = ordinal da execução finalizada do primeiro acerto (Q112/Q093/Q126: base 4 na 2a execução -> 2 XP); acerto posterior ao primeiro continua 0 (anti-regrind). First finalize: completion, XP/room-XP, enrollment/progress, streak, medals, xp_events ledger e avanço de missões. COURSE credita global+temporada (learning_base/course); ROOM só interno (learning_base/room).';

create or replace function public.complete_empty_lesson(p_lesson_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user         uuid := auth.uid();
  v_qcount       integer;
  v_course_id    uuid;
  v_accessible   boolean := false;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  -- Só vale para aulas sem nenhuma questão. Aulas com questões usam o fluxo de
  -- tentativa (finalize_attempt), que credita XP e grava a conclusão.
  select count(*) into v_qcount from public.questions where lesson_id = p_lesson_id;
  if v_qcount > 0 then
    raise exception 'lesson % has questions; use finalize_attempt instead', p_lesson_id;
  end if;

  -- Resolve o curso da aula (aula -> módulo -> curso).
  select m.course_id into v_course_id
    from public.lessons l
    join public.modules m on m.id = l.module_id
   where l.id = p_lesson_id;

  if v_course_id is null then
    raise exception 'lesson % not found', p_lesson_id;
  end if;

  -- Mesma fronteira do finalize_attempt: o curso precisa ser acessível ao
  -- usuário (público+publicado, próprio, ou já matriculado).
  select (c.status = 'published' and c.visibility = 'public')
         or c.creator_id = v_user
         or exists (
              select 1 from public.enrollments e
               where e.user_id = v_user and e.course_id = v_course_id
            )
    into v_accessible
    from public.courses c
   where c.id = v_course_id for share;

  if not coalesce(v_accessible, false) then
    raise exception 'course % is not accessible to the current user', v_course_id using errcode = '42501';
  end if;

  -- Conclusão (contexto de curso), sem attempt e sem XP.
  insert into public.completions (user_id, lesson_id, context, attempt_id)
  values (v_user, p_lesson_id, 'course', null)
  on conflict (user_id, lesson_id, context, room_id) do nothing;

  -- Garante a matrícula e recalcula o progresso do curso.
  insert into public.enrollments (user_id, course_id)
  values (v_user, v_course_id)
  on conflict (user_id, course_id) do nothing;

  perform public.recompute_course_progress(v_user, v_course_id);

  -- Atividade de estudo conta para streak e medalhas (como no finalize).
  perform public.touch_streak(v_user);
  perform public.grant_medals(v_user);
end;
$$;

-- Recupera as conclusões oficiais de outras salas que a unicidade antiga
-- sobrescrevia. Só tentativas finalizadas com todas as questões respondidas.
insert into public.completions(user_id,lesson_id,context,attempt_id,completed_at,room_id)
select distinct on (a.user_id,a.lesson_id,a.room_id)
       a.user_id,a.lesson_id,'room',a.id,a.finished_at,a.room_id
  from public.attempts a
 where a.room_id is not null and a.finished_at is not null
   and exists (select 1 from public.questions q where q.lesson_id=a.lesson_id)
   and not exists (select 1 from public.questions q where q.lesson_id=a.lesson_id
     and not exists (select 1 from public.answers ans where ans.attempt_id=a.id and ans.question_id=q.id))
 order by a.user_id,a.lesson_id,a.room_id,a.finished_at desc,a.id desc
on conflict (user_id,lesson_id,context,room_id) do nothing;

create function public.complete_empty_room_lesson(p_lesson_id uuid, p_room_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_course uuid;
  v_lesson_course uuid;
  v_module uuid;
  v_attempt uuid;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode='42501';
  end if;

  -- Serializa os efeitos de estudo/missões do mesmo usuário com finalize e revisão.
  perform public.course_review_lock(v_user);
  select course_id into v_course from public.rooms where id=p_room_id;
  -- Mesma ordem do editor/exclusão: curso antes da sala e do conteúdo.
  perform 1 from public.courses where id=v_course for share;
  if not found then raise exception 'room course is not accessible' using errcode='42501'; end if;
  perform 1 from public.rooms where id=p_room_id and course_id=v_course for share;
  if not found then raise exception 'room course changed; retry' using errcode='40001'; end if;
  if v_course is null or not exists (
    select 1 from public.room_members where room_id=p_room_id and user_id=v_user and status='active'
  ) then
    raise exception 'room is not accessible to the current user' using errcode='42501';
  end if;
  -- Mantém a participação ativa durante toda a transação e serializa o replay.
  perform 1 from public.room_members where room_id=p_room_id and user_id=v_user and status='active' for update;
  if not found then
    raise exception 'room is not accessible to the current user' using errcode='42501';
  end if;

  -- Bloqueia alterações de conteúdo/FKs concorrentes até validar ausência de questões.
  select module_id into v_module from public.lessons where id=p_lesson_id;
  select course_id into v_lesson_course from public.modules where id=v_module for share;
  if v_lesson_course is distinct from v_course then
    raise exception 'lesson does not belong to the room course' using errcode='42501';
  end if;
  perform 1 from public.lessons where id=p_lesson_id and module_id=v_module for update;
  if not found then raise exception 'lesson changed; retry' using errcode='40001'; end if;
  if exists (select 1 from public.questions where lesson_id=p_lesson_id) then
    raise exception 'lesson has questions; use finalize_attempt' using errcode='23514';
  end if;

  if exists (select 1 from public.completions where user_id=v_user and lesson_id=p_lesson_id
      and context='room' and room_id=p_room_id) then
    return;
  end if;

  -- A tentativa zero é o recibo oficial usado nas métricas e no contexto da trilha.
  insert into public.attempts(user_id,lesson_id,course_id,room_id,finished_at)
    values(v_user,p_lesson_id,v_course,p_room_id,now()) returning id into v_attempt;
  insert into public.completions(user_id,lesson_id,context,attempt_id,room_id)
    values(v_user,p_lesson_id,'room',v_attempt,p_room_id);
  perform public.recompute_room_metrics(p_room_id,v_user);
  perform public.touch_streak(v_user);
  perform public.grant_medals(v_user);
  -- Como nas demais tentativas de sala: somente missões globais, nunca diária individual.
  -- Um bônus de missão continua separado de XP de aprendizagem/temporada.
  perform public.advance_missions_for_attempt(v_attempt);
end;
$$;
revoke execute on function public.complete_empty_room_lesson(uuid,uuid) from public, anon;
grant execute on function public.complete_empty_room_lesson(uuid,uuid) to authenticated;
comment on function public.complete_empty_room_lesson(uuid,uuid) is
  'Conclui aula vazia do curso da sala para membro ativo. Atômica/idempotente por usuário/aula/sala; tentativa zero, progresso interno, streak/medalhas e missões globais. Sem matrícula individual nem XP de aprendizagem/temporada.';

create or replace function public.room_stats_modules(p_room_id uuid)
returns table (
  module_id       uuid,
  title           text,
  module_position integer,
  lesson_count    integer,
  completion_pct  numeric
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  perform public.assert_room_educator(p_room_id);
  return query
    with n as (
      select count(*)::integer as members
        from public.room_members rm
       where rm.room_id = p_room_id and rm.status = 'active'
    )
    select mo.id, mo.title, mo.position,
           count(distinct l.id)::integer,
           case when n.members = 0 or count(distinct l.id) = 0 then 0::numeric
                else round(100.0 * count(done.user_id) / (n.members * count(distinct l.id)))
           end
      from public.rooms r
      join public.modules mo on mo.course_id = r.course_id
      cross join n
      left join public.lessons l on l.module_id = mo.id and l.status = 'published'
      left join lateral (
        select distinct a.user_id
          from public.attempts a
          join public.room_members rm
            on rm.room_id = a.room_id and rm.user_id = a.user_id and rm.status = 'active'
         where a.room_id = p_room_id
           and a.lesson_id = l.id
           and a.finished_at is not null
           and (exists (select 1 from public.questions q where q.lesson_id = l.id)
             or exists (select 1 from public.completions c where c.attempt_id=a.id and c.context='room' and c.room_id=p_room_id))
           and a.total_count >= (select count(*) from public.questions q where q.lesson_id = l.id)
           and not exists (
             select 1 from public.questions q
              where q.lesson_id = l.id and not exists (
                select 1 from public.answers ans
                 where ans.attempt_id = a.id and ans.question_id = q.id
              )
           )
      ) done on true
     where r.id = p_room_id
     group by mo.id, mo.title, mo.position, n.members
     order by mo.position;
end;
$$;

comment on function public.room_stats_modules(uuid) is
  'Percentual de conclusão por módulo do curso da sala: membros ativos com tentativa finalizada e todas as questões atuais respondidas na mesma execução/sala, ou aula vazia com conclusão oficial ligada à tentativa. Sala sem curso devolve nenhuma linha. Só o educador da sala.';
