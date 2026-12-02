-- Corrige a reconciliação criada em 0051, sem executar recuperação automática.
-- Serializa com estudo/revisão por usuário, relê a tentativa sob lock e só
-- altera créditos quando um novo evento de ajuste foi inserido no ledger.
create or replace function public.reconcile_room_xp_isolation(
  p_dry_run boolean default true,
  p_room_id uuid default null
)
returns table (
  attempt_id uuid, user_id uuid, room_id uuid,
  xp_before integer, xp_after integer, delta integer,
  applied boolean, note text
)
language plpgsql security definer set search_path = public
as $$
declare
  v_user record;
  v_candidate record;
  v_at public.attempts%rowtype;
  v_course uuid;
  v_ans record;
  v_graded record;
  v_award integer;
  v_prior integer;
  v_already boolean;
  v_current_total numeric;
  v_count integer;
  v_target numeric;
  v_recalc numeric;
  v_updates jsonb;
  v_valid boolean;
  v_preserved boolean;
  v_event uuid;
  v_key text;
begin
  if not public.is_admin() then
    raise exception 'reconcile_room_xp_isolation is admin-only' using errcode='42501';
  end if;

  -- Ordem estável entre usuários. O cursor externo guarda somente identidades;
  -- pontuação e histórico são consultados DEPOIS de obter o lock do usuário.
  for v_user in
    select distinct a.user_id from public.attempts a
     where a.room_id is not null and a.finished_at is not null
       and (p_room_id is null or a.room_id=p_room_id)
     order by a.user_id
  loop
    perform public.course_review_lock(v_user.user_id);
    for v_candidate in
      select a.id, a.lesson_id, a.room_id from public.attempts a
       where a.user_id=v_user.user_id and a.room_id is not null
         and a.finished_at is not null
         and (p_room_id is null or a.room_id=p_room_id)
         and exists(select 1 from public.questions q where q.lesson_id=a.lesson_id)
       order by a.room_id, a.finished_at, a.id
    loop
      -- Mesma ordem do estudo/editor: usuário -> curso -> tentativa -> membro.
      select m.course_id into v_course from public.lessons l
        join public.modules m on m.id=l.module_id where l.id=v_candidate.lesson_id;
      perform 1 from public.courses c where c.id=v_course for share;
      if not found then continue; end if;
      perform 1 from public.rooms r where r.id=v_candidate.room_id for share;
      if not found then continue; end if;
      select a.* into v_at from public.attempts a
       where a.id=v_candidate.id and a.user_id=v_user.user_id
         and a.room_id=v_candidate.room_id and a.finished_at is not null
       for update;
      if not found then continue; end if;

      attempt_id := v_at.id;
      user_id := v_at.user_id;
      room_id := v_at.room_id;
      xp_before := coalesce(v_at.xp_earned,0);
      xp_after := xp_before;
      delta := 0;
      applied := false;
      note := null;

      perform 1 from public.room_members rm
       where rm.room_id=v_at.room_id and rm.user_id=v_at.user_id for update;
      if not found then
        note := 'participação ausente; revisão manual necessária';
        return next;
        continue;
      end if;

      v_key := 'xp:reconcile:context-isolation:' || v_at.id::text;
      if exists(select 1 from public.xp_events e where e.idempotency_key=v_key) then
        note := 'ajuste já registrado; créditos preservados sem novo pagamento';
        return next;
        continue;
      end if;

      select count(*), coalesce(sum(a.xp_earned),0) into v_count,v_current_total
        from public.answers a where a.attempt_id=v_at.id;
      if v_count<>v_at.total_count or v_current_total<>coalesce(v_at.xp_earned,0) then
        note := 'respostas e totais históricos inconsistentes; revisão manual necessária';
        return next;
        continue;
      end if;

      -- Calcula em memória: nenhuma resposta é escrita antes de decidir o ajuste.
      v_recalc := 0;
      v_updates := '[]'::jsonb;
      v_valid := true;
      v_preserved := false;
      for v_ans in
        select a.id, a.question_id, a.is_correct, a.xp_earned as xp_current,
               a.submitted, q.type, q.config, q.xp_value
          from public.answers a join public.questions q on q.id=a.question_id
         where a.attempt_id=v_at.id
      loop
        select * into v_graded from public.grade_answer(
          v_ans.type,v_ans.config,v_ans.submitted,v_ans.xp_value);
        if v_graded.is_correct is distinct from v_ans.is_correct then
          v_valid := false;
        end if;
        v_award := v_graded.xp;
        if v_graded.is_correct then
          v_already := exists(
            select 1 from public.answers prev join public.attempts pa on pa.id=prev.attempt_id
             where prev.question_id=v_ans.question_id and prev.is_correct
               and pa.user_id=v_at.user_id and pa.room_id=v_at.room_id
               and pa.finished_at is not null
               and (pa.finished_at,pa.id)<(v_at.finished_at,v_at.id)
          );
          if v_already then
            v_award := 0;
          else
            select count(*) into v_prior from public.answers prev
              join public.attempts pa on pa.id=prev.attempt_id
             where prev.question_id=v_ans.question_id and pa.user_id=v_at.user_id
               and pa.room_id=v_at.room_id and pa.finished_at is not null
               and (pa.finished_at,pa.id)<(v_at.finished_at,v_at.id);
            v_award := greatest(round(v_graded.xp::numeric/(v_prior+1))::integer,0);
          end if;
        end if;
        -- Preserva cada crédito existente, inclusive quando outra resposta tem
        -- diferença positiva. Não usa o ganho de uma resposta para estornar outra.
        v_target := greatest(v_award,coalesce(v_ans.xp_current,0));
        v_preserved := v_preserved or v_target>v_award;
        v_recalc := v_recalc+v_target;
        v_updates := v_updates || jsonb_build_array(jsonb_build_object('id',v_ans.id,'xp',v_target));
      end loop;

      if not v_valid or v_recalc<>trunc(v_recalc)
         or coalesce(v_at.xp_earned,0)<>trunc(coalesce(v_at.xp_earned,0)) then
        note := 'correção atual diverge do histórico ou há XP fracionário; revisão manual necessária';
        return next;
        continue;
      end if;
      delta := v_recalc-coalesce(v_at.xp_earned,0);
      if delta<=0 then
        note := case when v_preserved then 'recálculo menor; todos os créditos existentes foram preservados'
                     else 'sem diferença' end;
        return next;
        continue;
      end if;
      if p_dry_run then
        note := 'diferença positiva a creditar (dry-run, nada aplicado)';
        return next;
        continue;
      end if;

      -- O novo evento autoriza o crédito. Um conflito nunca soma o saldo outra
      -- vez, mesmo que um escritor de autoridade tenha inserido a chave antes.
      v_event := null;
      insert into public.xp_events as e (
        user_id,origin,context,amount,idempotency_key,attempt_id,room_id,occurred_at
      ) values (
        v_at.user_id,'adjustment','room',delta,v_key,v_at.id,v_at.room_id,now()
      ) on conflict(idempotency_key) do nothing returning e.id into v_event;
      if v_event is null then
        delta := 0;
        note := 'ajuste já registrado; créditos preservados sem novo pagamento';
        return next;
        continue;
      end if;

      update public.answers a set xp_earned=correction.xp
        from jsonb_to_recordset(v_updates) as correction(id uuid,xp numeric)
       where a.id=correction.id and a.attempt_id=v_at.id
         and a.xp_earned is distinct from correction.xp;
      update public.attempts a set xp_earned=v_recalc where a.id=v_at.id;
      update public.room_members rm set xp_internal=rm.xp_internal+delta
       where rm.room_id=v_at.room_id and rm.user_id=v_at.user_id;
      perform public.recompute_room_metrics(v_at.room_id,v_at.user_id);
      xp_after := v_recalc;
      applied := true;
      note := 'XP interno recuperado';
      return next;
    end loop;
  end loop;
end;
$$;

comment on function public.reconcile_room_xp_isolation(boolean,uuid) is
  'Reconciliação de XP interno com lock de usuário compartilhado com estudo/revisão, releitura sob lock e ajuste atômico vinculado a novo evento no ledger. Preserva créditos por resposta; sem escrita em diferença não positiva, dry-run ou ajuste já registrado. Não refinaliza aulas nem repete missões/notificações. Histórico inconsistente exige revisão manual. Usa conteúdo/valores atuais: não substitui auditoria histórica.';
revoke execute on function public.reconcile_room_xp_isolation(boolean,uuid) from public,anon,authenticated;
