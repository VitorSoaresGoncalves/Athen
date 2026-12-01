-- A finalização altera progresso e XP. Não deve herdar EXECUTE de PUBLIC,
-- pois o caminho sem auth.uid() é reservado à autoridade do servidor.
revoke execute on function public.finalize_attempt(uuid) from public, anon;
grant execute on function public.finalize_attempt(uuid) to authenticated, service_role;
