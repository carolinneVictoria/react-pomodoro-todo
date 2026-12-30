-- Privilégios das tabelas para a Data API (o RLS continua limitando às próprias linhas).
grant usage on schema public to authenticated, service_role;

grant select, insert, update, delete
  on public.profiles, public.todos, public.settings, public.focus_sessions
  to authenticated;

-- Pro: o usuário só lê; quem escreve é o webhook (service_role).
grant select on public.entitlements to authenticated;

grant all
  on public.profiles, public.todos, public.settings, public.focus_sessions, public.entitlements
  to service_role;
