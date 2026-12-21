-- Esquema inicial. Aplicar em um projeto Supabase na região sa-east-1 (São Paulo).
-- Todas as tabelas têm RLS: cada usuário só enxerga e altera as próprias linhas.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

create table public.todos (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  description text not null check (char_length(description) <= 500),
  completed boolean not null default false,
  created_at timestamptz not null,
  updated_at timestamptz not null,
  deleted_at timestamptz
);
create index todos_user_idx on public.todos (user_id, updated_at);

create table public.settings (
  user_id uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null
);

create table public.focus_sessions (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  mode text not null check (mode in ('pomodoro', 'short', 'long')),
  started_at timestamptz not null,
  duration_s integer not null check (duration_s > 0)
);
create index focus_sessions_user_idx on public.focus_sessions (user_id, started_at);

alter table public.profiles enable row level security;
alter table public.todos enable row level security;
alter table public.settings enable row level security;
alter table public.focus_sessions enable row level security;

create policy "profiles: próprio usuário" on public.profiles
  for all to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy "todos: próprio usuário" on public.todos
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "settings: próprio usuário" on public.settings
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "focus_sessions: próprio usuário" on public.focus_sessions
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- cria o perfil automaticamente no cadastro
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
