-- Prerequisites for GarageFlow authoritative booking availability.
-- Adds the scheduling fields already expected by manage-onboarding and the
-- minimal onboarding-step table used for workshop capacity metadata.

alter table public.garages
  add column if not exists timezone text not null default 'Europe/London',
  add column if not exists business_hours jsonb not null default '{}'::jsonb,
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.garage_onboarding_steps (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id) on delete cascade,
  step_key text not null,
  status text not null default 'not_started',
  started_at timestamptz,
  completed_at timestamptz,
  completed_by_user_id uuid references auth.users(id),
  validation_version integer not null default 1,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (garage_id, step_key)
);

create index if not exists idx_garage_onboarding_steps_garage
  on public.garage_onboarding_steps(garage_id);

create index if not exists idx_garage_onboarding_steps_completed_by
  on public.garage_onboarding_steps(completed_by_user_id);

alter table public.garage_onboarding_steps enable row level security;

revoke all on public.garage_onboarding_steps from anon;

grant select, insert, update on public.garage_onboarding_steps to authenticated;

drop policy if exists garage_onboarding_steps_select on public.garage_onboarding_steps;
create policy garage_onboarding_steps_select
on public.garage_onboarding_steps
for select to authenticated
using (garage_id in (select gf_security.current_user_garage_ids()));

drop policy if exists garage_onboarding_steps_insert on public.garage_onboarding_steps;
create policy garage_onboarding_steps_insert
on public.garage_onboarding_steps
for insert to authenticated
with check (garage_id in (select gf_security.current_user_managed_garage_ids()));

drop policy if exists garage_onboarding_steps_update on public.garage_onboarding_steps;
create policy garage_onboarding_steps_update
on public.garage_onboarding_steps
for update to authenticated
using (garage_id in (select gf_security.current_user_managed_garage_ids()))
with check (garage_id in (select gf_security.current_user_managed_garage_ids()));