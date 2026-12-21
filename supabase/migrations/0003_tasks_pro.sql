-- Tarefas Pro: campos opcionais nas tarefas e vínculo da sessão de foco com a tarefa.
alter table public.todos
  add column tag text check (char_length(tag) <= 30),
  add column estimated_pomodoros integer check (estimated_pomodoros between 1 and 20),
  add column recurrence text check (recurrence in ('daily', 'weekdays', 'weekly')),
  add column due_date date,
  add column recurrence_spawned boolean not null default false;

-- sem FK: a tarefa pode ser removida de vez depois de 30 dias e o histórico de foco deve permanecer
alter table public.focus_sessions add column todo_id uuid;
