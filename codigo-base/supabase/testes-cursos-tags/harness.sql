begin;
set plpgsql.check_asserts=on;
set statement_timeout='30s';
insert into auth.users(id,email,raw_user_meta_data) values
 ('50000000-0000-4000-8000-000000000001','editor-owner@local.test','{"username":"editor_owner","role":"educator"}'),
 ('50000000-0000-4000-8000-000000000002','editor-other@local.test','{"username":"editor_other","role":"student"}'),
 ('50000000-0000-4000-8000-000000000003','editor-admin@local.test','{"username":"editor_admin","role":"educator"}');
-- Elevação somente da fixture local privilegiada; nunca é uma operação cliente.
alter table public.profiles disable trigger profiles_role_immutable;
update public.profiles set role='admin' where id='50000000-0000-4000-8000-000000000003';
alter table public.profiles enable trigger profiles_role_immutable;
insert into public.courses(id,creator_id,title,slug,tags,status,visibility,cover_url) values
 ('50000000-0000-4000-8000-000000000011','50000000-0000-4000-8000-000000000001','Draft original','editor-draft','{python,iniciante}','draft','private','https://example.test/cover.png'),
 ('50000000-0000-4000-8000-000000000012','50000000-0000-4000-8000-000000000001','Published original','editor-published','{logica}','published','public',null),
 ('50000000-0000-4000-8000-000000000013','50000000-0000-4000-8000-000000000002','Other course','editor-other','{}','published','public',null);
insert into public.modules(id,course_id,title,color,icon,position) values
 ('50000000-0000-4000-8000-000000000021','50000000-0000-4000-8000-000000000011','Draft module','#54318c','star',0),
 ('50000000-0000-4000-8000-000000000022','50000000-0000-4000-8000-000000000012','Published module','#54318c','star',0),
 ('50000000-0000-4000-8000-000000000023','50000000-0000-4000-8000-000000000013','Foreign module','#54318c','star',0);
insert into public.lessons(id,module_id,title,content,position) values
 ('50000000-0000-4000-8000-000000000031','50000000-0000-4000-8000-000000000021','Draft lesson','Original content',0),
 ('50000000-0000-4000-8000-000000000032','50000000-0000-4000-8000-000000000022','Published lesson','Protected content',0),
 ('50000000-0000-4000-8000-000000000033','50000000-0000-4000-8000-000000000023','Foreign lesson','Foreign content',0);
insert into public.questions(id,lesson_id,type,prompt,config,xp_value) values
 ('50000000-0000-4000-8000-000000000041','50000000-0000-4000-8000-000000000031','multiple_choice','One?', '{"options":[{"id":"a","text":"One","correct":true}]}',4),
 ('50000000-0000-4000-8000-000000000042','50000000-0000-4000-8000-000000000032','multiple_choice','Two?', '{"options":[{"id":"a","text":"Two","correct":true}]}',4);

create function pg_temp.editor_payload(p_id uuid) returns jsonb language sql stable as $$
select jsonb_build_object('titulo',c.title,'slug',c.slug,'descricao',coalesce(c.description,''),'categoria',coalesce(c.category,''),'tags',c.tags,'visibilidade',c.visibility,'status',c.status,
 'modulos',coalesce((select jsonb_agg(jsonb_build_object('id',m.id,'titulo',m.title,'descricao',coalesce(m.description,''),'cor',coalesce(m.color,'#54318c'),
 'aulas',coalesce((select jsonb_agg(jsonb_build_object('id',l.id,'titulo',l.title,'conteudo',coalesce(l.content,''),
 'questoes',coalesce((select jsonb_agg(jsonb_build_object('id',q.id,'tipo',q.type,'enunciado',q.prompt,'config',q.config,'xp',q.xp_value) order by q.position,q.id) from public.questions q where q.lesson_id=l.id),'[]'::jsonb)) order by l.position,l.id) from public.lessons l where l.module_id=m.id),'[]'::jsonb)) order by m.position,m.id) from public.modules m where m.course_id=c.id),'[]'::jsonb)) from public.courses c where c.id=p_id
$$;
set role authenticated;
select set_config('request.jwt.claim.sub','50000000-0000-4000-8000-000000000001',true);
do $$ declare p jsonb; c public.courses; begin
 assert (select count(*)>=30 from public.course_tags),'pool disponível';
 assert not has_function_privilege('anon','public.save_course_editor(uuid,jsonb)','execute'),'anon bloqueado';
 begin update public.courses set tags='{livre}' where slug='editor-draft'; raise exception 'tag livre aceita'; exception when invalid_parameter_value then null; end;
 update public.courses set tags='{python,python,iniciante}' where slug='editor-draft';
 assert (select tags=array['iniciante','python'] from public.courses where slug='editor-draft'),'tags deduplicadas';
 begin insert into public.course_tags values('livre','Livre',999); raise exception 'pool alterável'; exception when insufficient_privilege then null; end;
 assert (select count(*)=0 from public.course_tag_migration_log),'auditoria restrita a admin';

 p:=pg_temp.editor_payload('50000000-0000-4000-8000-000000000011');
 p:=jsonb_set(p,'{titulo}','"Draft changed"');
 p:=jsonb_set(p,'{modulos,0,aulas,0,conteudo}','"Updated content"');
 c:=public.save_course_editor('50000000-0000-4000-8000-000000000011',p);
 assert c.title='Draft changed' and c.cover_url='https://example.test/cover.png','metadata e campos extras preservados';
 assert (select content='Updated content' from public.lessons where id='50000000-0000-4000-8000-000000000031'),'ID aula preservado';
 assert (select icon='star' from public.modules where id='50000000-0000-4000-8000-000000000021'),'ícone preservado';
 p:=jsonb_set(p,'{modulos,0,aulas,0,questoes}','[]');
 perform public.save_course_editor('50000000-0000-4000-8000-000000000011',p);
 assert not exists(select 1 from public.questions where id='50000000-0000-4000-8000-000000000041'),'remoção draft';
 p:=jsonb_set(p,'{modulos,0,id}','"50000000-0000-4000-8000-000000000023"');
 p:=jsonb_set(p,'{titulo}','"Must rollback"');
 begin perform public.save_course_editor('50000000-0000-4000-8000-000000000011',p); raise exception 'módulo alheio aceito'; exception when insufficient_privilege then null; end;
 assert (select title='Draft changed' from public.courses where slug='editor-draft'),'rollback atômico';

 p:=pg_temp.editor_payload('50000000-0000-4000-8000-000000000012');
 begin perform public.save_course_editor('50000000-0000-4000-8000-000000000012',jsonb_set(p,'{modulos,0,titulo}','"Tampered"')); raise exception 'published edit aceito'; exception when insufficient_privilege then null; end;
 begin perform public.save_course_editor('50000000-0000-4000-8000-000000000012',jsonb_set(p,'{status}','"draft"')); raise exception 'despublicação aceita'; exception when insufficient_privilege then null; end;
 begin perform public.save_course_editor('50000000-0000-4000-8000-000000000012',jsonb_set(p,'{modulos}','[]')); raise exception 'remoção aceita'; exception when invalid_parameter_value then null; end;
 p:=jsonb_set(p,'{modulos}',(p->'modulos')||jsonb_build_array(jsonb_build_object('titulo','New module','descricao','','cor','#54318c','aulas',jsonb_build_array(jsonb_build_object('titulo','New lesson','conteudo','Only reading','questoes','[]'::jsonb)))));
 c:=public.save_course_editor('50000000-0000-4000-8000-000000000012',p);
 assert c.status='published' and (select count(*)=2 from public.modules where course_id=c.id),'módulo novo publicado';
 assert (select count(*)=1 from public.questions where id='50000000-0000-4000-8000-000000000042'),'questão antiga preservada';
 p:=pg_temp.editor_payload('50000000-0000-4000-8000-000000000013');
 begin perform public.save_course_editor('50000000-0000-4000-8000-000000000013',p); raise exception 'curso alheio editado'; exception when insufficient_privilege then null; end;
 delete from public.courses where id='50000000-0000-4000-8000-000000000013';
 assert exists(select 1 from public.courses where id='50000000-0000-4000-8000-000000000013'),'deleção alheia negada';
end $$;
select set_config('request.jwt.claim.sub','50000000-0000-4000-8000-000000000003',true);
do $$ declare p jsonb; begin
 p:=pg_temp.editor_payload('50000000-0000-4000-8000-000000000012');
 perform public.save_course_editor('50000000-0000-4000-8000-000000000012',jsonb_set(p,'{modulos,0,titulo}','"Admin changed"'));
 assert (select title='Admin changed' from public.modules where id='50000000-0000-4000-8000-000000000022'),'admin override';
end $$;
select set_config('request.jwt.claim.sub','50000000-0000-4000-8000-000000000001',true);
do $$ declare p jsonb; new_module uuid; begin
 p:=pg_temp.editor_payload('50000000-0000-4000-8000-000000000011');
 p:=jsonb_set(p,'{modulos}',(p->'modulos')||jsonb_build_array(jsonb_build_object('titulo','Draft then published','descricao','','cor','#54318c','aulas',jsonb_build_array(jsonb_build_object('titulo','Published with course','conteudo','','questoes','[]'::jsonb)))));
 p:=jsonb_set(p,'{status}','"published"');
 perform public.save_course_editor('50000000-0000-4000-8000-000000000011',p);
 select id into new_module from public.modules where course_id='50000000-0000-4000-8000-000000000011' and title='Draft then published';
 begin insert into public.lessons(module_id,title) values(new_module,'Should be protected'); raise exception 'módulo anterior à publicação ficou gravável'; exception when insufficient_privilege then null; end;
 assert not exists(select 1 from public.lessons where module_id=new_module and title='Should be protected'),'fronteira de publicação preservada';
end $$;
delete from public.courses where id='50000000-0000-4000-8000-000000000011';
do $$ begin
 assert not exists(select 1 from public.courses where id='50000000-0000-4000-8000-000000000011'),'exclusão própria';
 assert not exists(select 1 from public.modules where id='50000000-0000-4000-8000-000000000021'),'cascade conteúdo';
end $$;
rollback;
