-- Cópia do direito "Pro" (fonte da verdade: RevenueCat). Só o webhook (service role) escreve.
create table public.entitlements (
  user_id uuid primary key references auth.users (id) on delete cascade,
  product_id text not null,
  expires_at timestamptz, -- null = vitalício
  updated_at timestamptz not null default now()
);

alter table public.entitlements enable row level security;

create policy "entitlements: leitura do próprio usuário" on public.entitlements
  for select to authenticated
  using (user_id = auth.uid());
