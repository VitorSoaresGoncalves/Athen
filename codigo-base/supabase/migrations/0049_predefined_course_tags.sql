-- Catálogo comum de tags. Migração dos valores livres com trilha de auditoria.
create table public.course_tags (
  name text primary key,
  label text not null unique,
  position integer not null
);
alter table public.course_tags enable row level security;
create policy course_tags_read on public.course_tags for select to authenticated using (true);
grant select on public.course_tags to authenticated;
revoke insert, update, delete on public.course_tags from anon, authenticated;
insert into public.course_tags(name,label,position) values
 ('programacao','Programação',10), ('logica','Lógica de programação',20),
 ('python','Python',30), ('javascript','JavaScript',40), ('typescript','TypeScript',50),
 ('desenvolvimento-web','Desenvolvimento web',60), ('banco-de-dados','Banco de dados',70),
 ('ciencia-de-dados','Ciência de dados',80), ('inteligencia-artificial','Inteligência artificial',90),
 ('seguranca-digital','Segurança digital',100), ('redes','Redes de computadores',110),
 ('matematica','Matemática',120), ('estatistica','Estatística',130),
 ('fisica','Física',140), ('quimica','Química',150), ('biologia','Biologia',160),
 ('historia','História',170), ('geografia','Geografia',180), ('filosofia','Filosofia',190),
 ('portugues','Português',200), ('ingles','Inglês',210), ('espanhol','Espanhol',220),
 ('design','Design',230), ('artes','Artes',240), ('musica','Música',250),
 ('negocios','Negócios',260), ('financas','Finanças',270), ('marketing','Marketing',280),
 ('saude','Saúde',290), ('educacao','Educação',300),
 ('conhecimentos-gerais','Conhecimentos gerais',310),
 ('iniciante','Iniciante',320), ('intermediario','Intermediário',330), ('avancado','Avançado',340);

create function public.migrate_course_tags(p_tags text[], p_category text, p_title text)
returns text[] language plpgsql stable set search_path = public, extensions as $$
declare v_result text[] := '{}'; v_tag text; v_key text; v_match text; v_text text;
begin
  foreach v_tag in array coalesce(p_tags,'{}'::text[]) loop
    v_key := regexp_replace(lower(unaccent(coalesce(v_tag,''))), '[^a-z0-9]+', '-', 'g');
    select name into v_match from public.course_tags
      where name = v_key or regexp_replace(lower(unaccent(label)), '[^a-z0-9]+', '-', 'g') = v_key limit 1;
    if v_match is null then
      v_match := case v_key
        when 'beginner' then 'iniciante' when 'basico' then 'iniciante' when 'basics' then 'iniciante'
        when 'intermediate' then 'intermediario' when 'advanced' then 'avancado'
        when 'web' then 'desenvolvimento-web' when 'frontend' then 'desenvolvimento-web' when 'backend' then 'desenvolvimento-web'
        when 'html' then 'desenvolvimento-web' when 'css' then 'desenvolvimento-web'
        when 'react' then 'desenvolvimento-web' when 'node' then 'javascript' when 'js' then 'javascript' when 'ts' then 'typescript'
        when 'sql' then 'banco-de-dados' when 'database' then 'banco-de-dados' when 'postgresql' then 'banco-de-dados'
        when 'algoritmos' then 'logica' when 'algorithms' then 'logica' when 'logica-de-programacao' then 'logica'
        when 'data-science' then 'ciencia-de-dados' when 'ia' then 'inteligencia-artificial' when 'ai' then 'inteligencia-artificial'
        when 'english' then 'ingles' when 'math' then 'matematica' when 'finance' then 'financas'
        else null end;
    end if;
    if v_match is not null then v_result := array_append(v_result,v_match); end if;
  end loop;
  -- Infere temas a partir do título/categoria; nunca transforma texto livre em nova tag.
  v_text := lower(unaccent(coalesce(p_category,'') || ' ' || coalesce(p_title,'')));
  if v_text ~ 'programa|tecnologia|comput|software' then v_result := array_append(v_result,'programacao'); end if;
  if v_text ~ 'logica|algoritm' then v_result := array_append(v_result,'logica'); end if;
  if v_text ~ 'python' then v_result := array_append(v_result,'python'); end if;
  if v_text ~ 'javascript' then v_result := array_append(v_result,'javascript'); end if;
  if v_text ~ 'typescript' then v_result := array_append(v_result,'typescript'); end if;
  if v_text ~ 'web|frontend|html|css' then v_result := array_append(v_result,'desenvolvimento-web'); end if;
  if v_text ~ 'banco.*dados|sql' then v_result := array_append(v_result,'banco-de-dados'); end if;
  if v_text ~ 'matemat' then v_result := array_append(v_result,'matematica'); end if;
  if v_text ~ 'ingles|english' then v_result := array_append(v_result,'ingles'); end if;
  if v_text ~ 'design' then v_result := array_append(v_result,'design'); end if;
  if v_text ~ 'historia' then v_result := array_append(v_result,'historia'); end if;
  if v_text ~ 'educa' then v_result := array_append(v_result,'educacao'); end if;
  if cardinality(v_result)=0 then v_result := array['conhecimentos-gerais']; end if;
  return array(select distinct t from unnest(v_result) t order by t);
end $$;
revoke execute on function public.migrate_course_tags(text[],text,text) from public, anon, authenticated;

create table public.course_tag_migration_log (
  course_id uuid primary key references public.courses(id) on delete cascade,
  old_tags text[] not null,
  new_tags text[] not null,
  migrated_at timestamptz not null default now()
);
alter table public.course_tag_migration_log enable row level security;
create policy course_tag_migration_log_admin on public.course_tag_migration_log for select to authenticated using(public.is_admin());
grant select on public.course_tag_migration_log to authenticated;
revoke insert, update, delete on public.course_tag_migration_log from anon, authenticated;
insert into public.course_tag_migration_log(course_id,old_tags,new_tags)
 select id,tags,public.migrate_course_tags(tags,category,title) from public.courses;
update public.courses c set tags=l.new_tags from public.course_tag_migration_log l where l.course_id=c.id;

create function public.validate_course_tags() returns trigger language plpgsql
security definer set search_path=public as $$
begin
  if new.tags is null or exists(select 1 from unnest(new.tags) tag where tag is null or not exists(select 1 from public.course_tags t where t.name=tag)) then
    raise exception 'Selecione somente tags predefinidas.' using errcode='22023';
  end if;
  new.tags := array(select distinct tag from unnest(new.tags) tag order by tag);
  return new;
end $$;
revoke execute on function public.validate_course_tags() from public,anon,authenticated;
create trigger validate_course_tags before insert or update of tags on public.courses for each row execute function public.validate_course_tags();
