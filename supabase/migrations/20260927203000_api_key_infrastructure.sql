-- GarageFlow scoped API key infrastructure used by manage-integrations and api-gateway.

create table if not exists public.api_keys (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id) on delete cascade,
  branch_id uuid,
  name text not null,
  key_hash text not null unique,
  prefix text not null,
  last_four text not null,
  scopes text[] not null default '{}'::text[],
  permissions text[] not null default '{}'::text[],
  status text not null default 'active'
    check (status in ('active','revoked','expired','paused')),
  expires_at timestamptz,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_used_at timestamptz,
  last_used_ip text,
  usage_count bigint not null default 0,
  rate_limit_rpm integer not null default 60 check (rate_limit_rpm > 0),
  revoked_at timestamptz,
  revoked_by uuid references auth.users(id)
);

create index if not exists idx_api_keys_garage_status
  on public.api_keys(garage_id, status);

create index if not exists idx_api_keys_created_by
  on public.api_keys(created_by);

create index if not exists idx_api_keys_revoked_by
  on public.api_keys(revoked_by);

alter table public.api_keys enable row level security;

revoke all on public.api_keys from public, anon, authenticated;
grant select, insert, update, delete on public.api_keys to service_role;

create or replace function public.increment_api_key_usage(
  p_key_id uuid,
  p_ip text default null
)
returns void
language sql
security invoker
set search_path = public, pg_temp
as $$
  update public.api_keys
  set usage_count = usage_count + 1,
      last_used_at = now(),
      last_used_ip = p_ip,
      updated_at = now()
  where id = p_key_id;
$$;

revoke all on function public.increment_api_key_usage(uuid,text) from public, anon, authenticated;
grant execute on function public.increment_api_key_usage(uuid,text) to service_role;
