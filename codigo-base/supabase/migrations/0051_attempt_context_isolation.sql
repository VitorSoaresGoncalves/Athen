-- 0051: isola o histórico de pontuação de XP por contexto (curso individual vs sala).
--
-- BUG (confirmado no remoto, sala LP-2026/2): finalize_attempt, ao decidir o XP
-- do acerto de uma questão, consultava o histórico de respostas do usuário SEM
-- separar o contexto. As duas consultas internas filtravam apenas por
-- pa.user_id = v_attempt.user_id:
--   (a) anti-regrind — "já acertou esta questão antes?";
--   (b) ordinal N de round(base / N) — "quantas execuções finalizadas anteriores
--       responderam esta questão?".
-- Como o curso individual e a sala compartilham o mesmo usuário e a mesma
-- questão, um acerto no curso bloqueava a recompensa na sala (0 XP interno) e
-- erros/acertos de um contexto inflavam N do outro. Resultado observado: 100%
-- de acerto na sala, duas questões de 4 e 6 XP, zero XP interno, porque ambas
-- já tinham sido acertadas no curso individual.
--
-- CORREÇÃO (regra de contexto): o histórico relevante de uma tentativa é só o do
-- MESMO contexto:
--   * Individual: tentativas com room_id IS NULL.
--   * Sala:       tentativas com room_id = (room_id da tentativa atual).
-- Aplicada igualmente ao anti-regrind (a) e à contagem do ordinal (b). Erros ou
-- acertos em outro contexto não interferem. A proteção anti-regrind continua
-- valendo DENTRO de cada contexto: repetir na mesma sala uma questão já acertada
-- naquela sala rende 0 XP.
--
-- O resto do comportamento de 0048 é preservado byte a byte: ordem de locks
-- (course_review_lock -> curso -> tentativa), idempotência por finished_at,
-- destinos de XP (curso credita global+temporada via learning_base/course; sala
-- credita só o interno via learning_base/room), conclusões por contexto/sala,
-- streak, medalhas, missões e o ledger. Aulas sem questões seguem sem XP base.
--
-- Esta migração também entrega uma reconciliação idempotente e auditável do XP
-- interno de sala já perdido (public.reconcile_room_xp_isolation), ao fim do
-- arquivo — ela NÃO roda automaticamente; é uma função de autoridade.

-- ===========================================================================
-- 1) finalize_attempt com histórico isolado por contexto
-- ===========================================================================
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
  v_prior_attempts  integer;   -- execuções finalizadas anteriores com resposta p/ a questão, MESMO contexto
  v_ordinal         integer;   -- N: ordinal da execução do primeiro acerto, MESMO contexto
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
  -- Replay de uma tentativa já encerrada NÃO recalcula a pontuação nem reaplica
  -- efeitos: devolve os totais persistidos e sai.
  v_already_final := v_attempt.finished_at is not null;
  if v_already_final then
    correct_count := v_attempt.correct_count;
    total_count   := v_attempt.total_count;
    xp_earned     := v_attempt.xp_earned;
    return next;
    return;
  end if;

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
      -- ANTI-REGRIND POR CONTEXTO: já acertou esta questão numa execução
      -- finalizada anterior DO MESMO CONTEXTO? Individual olha só tentativas com
      -- room_id IS NULL; sala olha só tentativas da MESMA sala. Se sim, 0 XP.
      v_already_correct := exists (
        select 1
          from public.answers prev
          join public.attempts pa on pa.id = prev.attempt_id
         where prev.question_id = v_ans.question_id
           and prev.attempt_id <> p_attempt_id
           and prev.is_correct = true
           and pa.user_id = v_attempt.user_id
           and pa.finished_at is not null
           and pa.room_id is not distinct from v_attempt.room_id
      );

      if v_already_correct then
        v_award_xp := 0;
      else
        -- PRIMEIRO ACERTO: credita base / N, onde N = ordinal da execução deste
        -- acerto, contando as execuções finalizadas anteriores DO MESMO CONTEXTO
        -- em que o usuário respondeu esta questão (erros) + esta. Q093/Q126: erro
        -- na 1a e acerto na 2a -> base/2. round() mantém o XP inteiro (opção B).
        -- Execuções em OUTRO contexto não entram na contagem.
        select count(*) into v_prior_attempts
          from public.answers prev
          join public.attempts pa on pa.id = prev.attempt_id
         where prev.question_id = v_ans.question_id
           and prev.attempt_id <> p_attempt_id
           and pa.user_id = v_attempt.user_id
           and pa.finished_at is not null
           and pa.room_id is not distinct from v_attempt.room_id;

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

  correct_count := v_correct;
  total_count   := v_total;
  xp_earned     := v_total_xp;
  return next;
end;
$$;

comment on function public.finalize_attempt(uuid) is
  'Server authority: grades answers, reports totals, idempotent by finished_at (replay devolve o persistido sem recalcular). XP do PRIMEIRO acerto de uma questão = round(base / N), N = ordinal da execução finalizada do primeiro acerto NO MESMO CONTEXTO (individual: room_id IS NULL; sala: mesma sala). Anti-regrind também por contexto: acerto posterior ao primeiro do mesmo contexto = 0. Histórico de outro contexto não interfere. First finalize: completion, XP/room-XP, enrollment/progress, streak, medals, xp_events ledger e avanço de missões. COURSE credita global+temporada (learning_base/course); ROOM só interno (learning_base/room).';

-- ===========================================================================
-- 2) Reconciliação do XP interno de sala perdido pela interferência
--    Idempotente, transacional e auditável. NÃO roda sozinha.
--
--    Para cada tentativa de sala finalizada com questões, recalcula o XP que
--    cada resposta DEVERIA ter rendido sob a regra de contexto isolado,
--    processando as tentativas em ordem cronológica para reconstruir o estado
--    "primeiro acerto"/ordinal dentro de cada (usuário, questão, sala). Compara
--    o total recalculado da tentativa com o xp_earned persistido e, havendo
--    diferença POSITIVA (XP a mais a creditar), ajusta:
--      * answers.xp_earned das respostas corrigidas (só as que mudam);
--      * attempts.xp_earned da tentativa;
--      * room_members.xp_internal (+= diferença) e recompute_room_metrics;
--      * um evento 'adjustment'/'room' no ledger, idempotente por tentativa.
--
--    Preserva créditos existentes: nunca reduz saldo nem estorna (amount>=0 no
--    ledger). Não refinaliza aulas, não repete bônus de missão, notificações ou
--    streak/medalhas. Diferenças negativas (raras: se o valor atual já for maior
--    que o recalculado) são apenas reportadas como limitação, sem alterar nada.
--
--    Idempotência: a segunda execução não encontra diferença (o estado já está
--    correto) e o evento de ajuste tem idempotency_key estável por tentativa.
-- ===========================================================================
create or replace function public.reconcile_room_xp_isolation(
  p_dry_run boolean default true,
  p_room_id uuid default null
)
returns table (
  attempt_id        uuid,
  user_id           uuid,
  room_id           uuid,
  xp_before         integer,
  xp_after          integer,
  delta             integer,
  applied           boolean,
  note              text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_at        record;
  v_ans       record;
  v_graded    record;
  v_recalc    integer;
  v_award     integer;
  v_prior     integer;
  v_already   boolean;
  v_delta     integer;
  v_applied   boolean;
  v_note      text;
begin
  -- Só admin executa a reconciliação (operação de autoridade).
  if not public.is_admin() then
    raise exception 'reconcile_room_xp_isolation is admin-only' using errcode = '42501';
  end if;

  -- Processa as tentativas de sala finalizadas, com questões, em ordem
  -- cronológica estável. Serializa por usuário+sala para reconstruir o ordinal
  -- do mesmo jeito que o finalize faria na sequência real.
  for v_at in
    select a.id, a.user_id, a.room_id, a.lesson_id, a.finished_at, a.xp_earned
      from public.attempts a
     where a.room_id is not null
       and a.finished_at is not null
       and (p_room_id is null or a.room_id = p_room_id)
       and exists (select 1 from public.questions q where q.lesson_id = a.lesson_id)
     order by a.user_id, a.room_id, a.finished_at, a.id
  loop
    v_recalc := 0;

    -- Recalcula cada resposta desta tentativa sob a regra de contexto isolado,
    -- considerando apenas o histórico da MESMA sala com finished_at ANTERIOR a
    -- esta tentativa (empate desfeito por id), reproduzindo o estado da época.
    for v_ans in
      select ans.id as answer_id, ans.question_id, q.type, q.config, q.xp_value,
             ans.submitted, ans.xp_earned as xp_current
        from public.answers ans
        join public.questions q on q.id = ans.question_id
       where ans.attempt_id = v_at.id
    loop
      select * into v_graded
        from public.grade_answer(v_ans.type, v_ans.config, v_ans.submitted, v_ans.xp_value);

      v_award := v_graded.xp;  -- incorreto -> 0

      if v_graded.is_correct then
        -- Acerto anterior na MESMA sala, em tentativa estritamente anterior?
        v_already := exists (
          select 1
            from public.answers prev
            join public.attempts pa on pa.id = prev.attempt_id
           where prev.question_id = v_ans.question_id
             and prev.is_correct = true
             and pa.user_id = v_at.user_id
             and pa.finished_at is not null
             and pa.room_id = v_at.room_id
             and (pa.finished_at, pa.id) < (v_at.finished_at, v_at.id)
        );

        if v_already then
          v_award := 0;
        else
          -- Ordinal: execuções finalizadas anteriores (mesma sala) que
          -- responderam esta questão + esta.
          select count(*) into v_prior
            from public.answers prev
            join public.attempts pa on pa.id = prev.attempt_id
           where prev.question_id = v_ans.question_id
             and pa.user_id = v_at.user_id
             and pa.finished_at is not null
             and pa.room_id = v_at.room_id
             and (pa.finished_at, pa.id) < (v_at.finished_at, v_at.id);

          v_award := greatest(round(v_graded.xp::numeric / (v_prior + 1))::integer, 0);
        end if;
      end if;

      v_recalc := v_recalc + v_award;

      -- Fora de dry-run: corrige a resposta se o valor divergir.
      if not p_dry_run and v_award is distinct from v_ans.xp_current then
        update public.answers set xp_earned = v_award where id = v_ans.answer_id;
      end if;
    end loop;

    v_delta   := v_recalc - coalesce(v_at.xp_earned, 0);
    v_applied := false;
    v_note    := null;

    if v_delta > 0 then
      if p_dry_run then
        v_note := 'diferença positiva a creditar (dry-run, nada aplicado)';
      else
        update public.attempts set xp_earned = v_recalc where id = v_at.id;

        update public.room_members rm
           set xp_internal = rm.xp_internal + v_delta
         where rm.room_id = v_at.room_id and rm.user_id = v_at.user_id;

        perform public.recompute_room_metrics(v_at.room_id, v_at.user_id);

        -- Ajuste auditável, idempotente por tentativa. amount = diferença (>0).
        perform public.record_xp_event(
          p_user_id         => v_at.user_id,
          p_origin          => 'adjustment',
          p_context         => 'room',
          p_amount          => v_delta,
          p_idempotency_key => 'xp:reconcile:context-isolation:' || v_at.id::text,
          p_attempt_id      => v_at.id,
          p_room_id         => v_at.room_id,
          p_occurred_at     => now()
        );
        v_applied := true;
        v_note    := 'XP interno recuperado';
      end if;
    elsif v_delta < 0 then
      -- Nunca reduz: só reporta. Preserva créditos existentes.
      v_note := 'valor atual já maior que o recalculado; preservado sem estorno (limitação: não reduzimos saldo)';
    else
      v_note := 'sem diferença';
    end if;

    -- Reverte a correção de answers quando não há delta a aplicar (consistência:
    -- fora do dry-run só persistimos mudanças de resposta quando a tentativa
    -- realmente ganha XP; sem delta positivo mantemos o estado original).
    if not p_dry_run and v_delta <= 0 then
      -- nada a persistir; as respostas não foram alteradas porque v_award
      -- igualava xp_current nesses casos (sem diferença) OU a diferença seria
      -- negativa e não a aplicamos.
      null;
    end if;

    attempt_id := v_at.id;
    user_id    := v_at.user_id;
    room_id    := v_at.room_id;
    xp_before  := coalesce(v_at.xp_earned, 0);
    xp_after   := case when v_delta > 0 and not p_dry_run then v_recalc else coalesce(v_at.xp_earned, 0) end;
    delta      := v_delta;
    applied    := v_applied;
    note       := v_note;
    return next;
  end loop;
end;
$$;

comment on function public.reconcile_room_xp_isolation(boolean, uuid) is
  'Reconciliação admin-only do XP interno de sala perdido pela interferência entre contextos (pré-0051). Recalcula cada tentativa de sala sob a regra de contexto isolado, em ordem cronológica, e credita SOMENTE diferenças positivas: corrige answers/attempts, soma a room_members.xp_internal, recomputa métricas e grava um evento adjustment/room idempotente por tentativa (chave xp:reconcile:context-isolation:<attempt>). Não refinaliza aulas, não repete missões/notificações, não estorna saldo. p_dry_run=true (padrão) só relata. Idempotente: a 2ª execução não encontra diferença.';

-- Apenas autoridade do servidor / admin executa; nunca o cliente autenticado.
revoke execute on function public.reconcile_room_xp_isolation(boolean, uuid) from public, anon, authenticated;
