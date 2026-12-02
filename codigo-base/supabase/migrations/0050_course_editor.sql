-- Salva a árvore em uma transação; RLS e validação de pertencimento continuam ativas.
create function public.save_course_editor(p_course_id uuid, p_payload jsonb)
returns public.courses language plpgsql security invoker set search_path=public as $$
declare
  v_course public.courses; v_module public.modules; v_lesson public.lessons; v_question public.questions;
  v_m jsonb; v_l jsonb; v_q jsonb; v_mid uuid; v_lid uuid; v_qid uuid;
  v_modules uuid[] := '{}'; v_lessons uuid[]; v_questions uuid[];
  v_seen_lessons uuid[] := '{}'; v_seen_questions uuid[] := '{}';
  v_mp integer := 0; v_lp integer; v_qp integer; v_append integer;
  v_admin boolean; v_locked boolean; v_existing boolean; v_status public.course_status;
begin
  if auth.uid() is null then raise exception 'Sessão expirada.' using errcode='42501'; end if;
  select * into v_course from public.courses where id=p_course_id for update;
  v_admin := public.is_admin();
  if not found or (v_course.creator_id<>auth.uid() and not v_admin) then
    raise exception 'Você não tem permissão para editar este curso.' using errcode='42501';
  end if;
  if jsonb_typeof(p_payload) is distinct from 'object'
     or nullif(btrim(p_payload->>'titulo'),'') is null or nullif(btrim(p_payload->>'slug'),'') is null
     or jsonb_typeof(p_payload->'tags') is distinct from 'array'
     or jsonb_typeof(p_payload->'modulos') is distinct from 'array' then
    raise exception 'Dados do curso inválidos.' using errcode='22023';
  end if;
  v_status := (p_payload->>'status')::public.course_status;
  if v_status is null or p_payload->>'visibilidade' is null then raise exception 'Status e visibilidade obrigatórios.' using errcode='22023'; end if;
  if not v_admin and v_course.status='published' and v_status<>'published' then
    raise exception 'A edição não pode despublicar o curso para alterar conteúdo protegido.' using errcode='42501';
  end if;
  select coalesce(max(position),-1)+1 into v_append from public.modules where course_id=p_course_id;
  if jsonb_array_length(p_payload->'modulos')=0 then raise exception 'Adicione ao menos um módulo.' using errcode='22023'; end if;

  for v_m in select value from jsonb_array_elements(p_payload->'modulos') loop
    if jsonb_typeof(v_m) is distinct from 'object' or nullif(btrim(v_m->>'titulo'),'') is null
       or jsonb_typeof(v_m->'aulas') is distinct from 'array' then raise exception 'Módulo inválido.' using errcode='22023'; end if;
    v_mid := nullif(v_m->>'id','')::uuid;
    v_existing := v_mid is not null;
    if v_existing then
      select * into v_module from public.modules where id=v_mid and course_id=p_course_id;
      if not found then raise exception 'Módulo não pertence ao curso.' using errcode='42501'; end if;
    end if;
    if v_mid=any(v_modules) then raise exception 'Módulo duplicado.' using errcode='22023'; end if;
    v_locked := v_existing and v_course.status='published' and not v_admin;
    if v_locked then
      if v_module.title is distinct from v_m->>'titulo' or coalesce(v_module.description,'') is distinct from coalesce(v_m->>'descricao','')
         or coalesce(v_module.color,'#54318c') is distinct from v_m->>'cor'
         or (select count(*) from public.lessons where module_id=v_mid) <> jsonb_array_length(v_m->'aulas') then
        raise exception 'Módulos publicados existentes não podem ser alterados.' using errcode='42501';
      end if;
    elsif v_existing then
      update public.modules set title=btrim(v_m->>'titulo'), description=nullif(v_m->>'descricao',''), color=v_m->>'cor', position=v_mp where id=v_mid;
    else
      insert into public.modules(course_id,title,description,color,position,created_at)
        values(p_course_id,btrim(v_m->>'titulo'),nullif(v_m->>'descricao',''),v_m->>'cor',case when v_course.status='published' then v_append else v_mp end,
          case when v_course.status='published'
            then greatest(clock_timestamp(),coalesce(v_course.published_at,now())+interval '1 microsecond')
            else now() end)
        returning id into v_mid;
      v_append := v_append+1;
    end if;
    v_modules := array_append(v_modules,v_mid); v_mp:=v_mp+1; v_lp:=0; v_lessons:='{}';
    if not v_locked and jsonb_array_length(v_m->'aulas')=0 then raise exception 'O módulo precisa de uma aula.' using errcode='22023'; end if;

    for v_l in select value from jsonb_array_elements(v_m->'aulas') loop
      if jsonb_typeof(v_l) is distinct from 'object' or nullif(btrim(v_l->>'titulo'),'') is null or jsonb_typeof(v_l->'questoes') is distinct from 'array' then
        raise exception 'Aula inválida.' using errcode='22023';
      end if;
      v_lid:=nullif(v_l->>'id','')::uuid;
      if v_lid is not null then
        select * into v_lesson from public.lessons where id=v_lid and module_id=v_mid;
        if not found then raise exception 'Aula não pertence ao módulo.' using errcode='42501'; end if;
        if v_lid=any(v_seen_lessons) then raise exception 'Aula duplicada.' using errcode='22023'; end if;
      elsif v_locked then raise exception 'Não é permitido adicionar aulas em módulo publicado existente.' using errcode='42501'; end if;
      if v_locked then
        if v_lesson.title is distinct from v_l->>'titulo' or coalesce(v_lesson.content,'') is distinct from coalesce(v_l->>'conteudo','')
           or (select count(*) from public.questions where lesson_id=v_lid) <> jsonb_array_length(v_l->'questoes') then
          raise exception 'Aulas publicadas existentes não podem ser alteradas.' using errcode='42501';
        end if;
      elsif v_lid is not null then
        update public.lessons set title=btrim(v_l->>'titulo'),content=nullif(v_l->>'conteudo',''),position=v_lp where id=v_lid;
      else
        insert into public.lessons(module_id,title,content,position) values(v_mid,btrim(v_l->>'titulo'),nullif(v_l->>'conteudo',''),v_lp) returning id into v_lid;
      end if;
      v_seen_lessons:=array_append(v_seen_lessons,v_lid);v_lessons:=array_append(v_lessons,v_lid);v_lp:=v_lp+1;v_qp:=0;v_questions:='{}';
      for v_q in select value from jsonb_array_elements(v_l->'questoes') loop
        if jsonb_typeof(v_q) is distinct from 'object' or nullif(btrim(v_q->>'enunciado'),'') is null
           or v_q->>'tipo' is null or v_q->>'xp' is null or jsonb_typeof(v_q->'config') is distinct from 'object' then
          raise exception 'Questão inválida.' using errcode='22023';
        end if;
        v_qid:=nullif(v_q->>'id','')::uuid;
        if v_qid is not null then
          select * into v_question from public.questions where id=v_qid and lesson_id=v_lid;
          if not found then raise exception 'Questão não pertence à aula.' using errcode='42501'; end if;
          if v_qid=any(v_seen_questions) then raise exception 'Questão duplicada.' using errcode='22023'; end if;
        elsif v_locked then raise exception 'Não é permitido adicionar questões em módulo publicado existente.' using errcode='42501'; end if;
        if v_locked then
          if v_question.prompt is distinct from v_q->>'enunciado' or v_question.type::text is distinct from v_q->>'tipo'
             or v_question.config is distinct from v_q->'config' or v_question.xp_value is distinct from (v_q->>'xp')::integer then
            raise exception 'Questões publicadas existentes não podem ser alteradas.' using errcode='42501';
          end if;
        elsif v_qid is not null then
          update public.questions set type=(v_q->>'tipo')::public.question_type,prompt=btrim(v_q->>'enunciado'),config=v_q->'config',xp_value=(v_q->>'xp')::integer,position=v_qp where id=v_qid;
        else
          insert into public.questions(lesson_id,type,prompt,config,xp_value,position)
            values(v_lid,(v_q->>'tipo')::public.question_type,btrim(v_q->>'enunciado'),v_q->'config',(v_q->>'xp')::integer,v_qp) returning id into v_qid;
        end if;
        v_seen_questions:=array_append(v_seen_questions,v_qid);v_questions:=array_append(v_questions,v_qid);v_qp:=v_qp+1;
      end loop;
      if not v_locked then delete from public.questions where lesson_id=v_lid and not(id=any(v_questions)); end if;
    end loop;
    if not v_locked then delete from public.lessons where module_id=v_mid and not(id=any(v_lessons)); end if;
  end loop;
  if v_course.status='published' and not v_admin then
    if exists(select 1 from public.modules where course_id=p_course_id and not(id=any(v_modules))) then
      raise exception 'Módulos publicados existentes não podem ser removidos.' using errcode='42501';
    end if;
  else delete from public.modules where course_id=p_course_id and not(id=any(v_modules)); end if;
  update public.courses set title=btrim(p_payload->>'titulo'),slug=btrim(p_payload->>'slug'),description=nullif(p_payload->>'descricao',''),
    category=nullif(p_payload->>'categoria',''),tags=array(select jsonb_array_elements_text(p_payload->'tags')),
    visibility=(p_payload->>'visibilidade')::public.course_visibility,status=v_status where id=p_course_id returning * into v_course;
  return v_course;
end $$;
revoke execute on function public.save_course_editor(uuid,jsonb) from public,anon;
grant execute on function public.save_course_editor(uuid,jsonb) to authenticated;
