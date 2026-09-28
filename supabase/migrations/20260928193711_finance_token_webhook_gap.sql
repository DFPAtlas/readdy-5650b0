create table if not exists public.invoice_access_tokens (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id) on delete cascade,
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  token_hash text not null unique,
  status text not null default 'active'
    check (status in ('active','revoked','expired')),
  expires_at timestamptz not null,
  first_viewed_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists invoice_access_tokens_invoice_status_idx
  on public.invoice_access_tokens(invoice_id, status);
create index if not exists invoice_access_tokens_garage_idx
  on public.invoice_access_tokens(garage_id);
create index if not exists invoice_access_tokens_expires_idx
  on public.invoice_access_tokens(expires_at);

alter table public.invoice_access_tokens enable row level security;
revoke all on public.invoice_access_tokens from public, anon, authenticated;
grant select, insert, update, delete on public.invoice_access_tokens to service_role;

create table if not exists public.processed_webhook_events (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid references public.garages(id) on delete set null,
  provider text not null,
  event_id text not null,
  event_type text not null,
  payment_id uuid references public.payments(id) on delete set null,
  invoice_id uuid references public.invoices(id) on delete set null,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  safe_metadata jsonb not null default '{}'::jsonb,
  constraint processed_webhook_events_event_provider_key unique (event_id, provider)
);

create index if not exists processed_webhook_events_garage_idx
  on public.processed_webhook_events(garage_id);
create index if not exists processed_webhook_events_invoice_idx
  on public.processed_webhook_events(invoice_id);
create index if not exists processed_webhook_events_payment_idx
  on public.processed_webhook_events(payment_id);
create index if not exists processed_webhook_events_received_idx
  on public.processed_webhook_events(received_at desc);

alter table public.processed_webhook_events enable row level security;
revoke all on public.processed_webhook_events from public, anon, authenticated;
grant select, insert, update, delete on public.processed_webhook_events to service_role;
