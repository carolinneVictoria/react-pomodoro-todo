-- Data de conclusão da tarefa (usada para agrupar o histórico por dia)
alter table public.todos add column if not exists completed_at timestamptz;
