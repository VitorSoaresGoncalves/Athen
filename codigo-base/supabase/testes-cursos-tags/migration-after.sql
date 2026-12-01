do $$ begin
 assert (select tags=array['iniciante','programacao','python'] from public.courses where slug='tags-python'), 'aliases/tema migrados';
 assert (select tags=array['conhecimentos-gerais'] from public.courses where slug='tags-generic'), 'fallback sem tag arbitrária';
 assert (select old_tags=array['Python','beginner','livre'] from public.course_tag_migration_log where course_id='49000000-0000-4000-8000-000000000011'), 'histórico preservado';
 assert not exists(select 1 from public.courses c join original_course o using(id) where (to_jsonb(c)-'tags'-'updated_at') is distinct from (to_jsonb(o)-'tags'-'updated_at')), 'outros campos preservados';
 assert not exists(select 1 from public.courses c cross join lateral unnest(c.tags) tag where not exists(select 1 from public.course_tags t where t.name=tag)), 'todas tags no pool';
end $$;
rollback;
