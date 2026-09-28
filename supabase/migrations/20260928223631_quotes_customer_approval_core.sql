create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id) on delete cascade,
  quote_number text not null,
  job_id uuid references public.jobs(id) on delete set null,
  customer_id uuid not null references public.customers(id) on delete restrict,
  vehicle_id uuid not null references public.vehicles(id) on delete restrict,
  status text not null default 'draft'
    check (status in ('draft','ready_to_send','sent','viewed','partially_approved','approved','declined','expired','superseded','cancelled','converted_to_invoice')),
  approval_mode text not null default 'whole'
    check (approval_mode in ('whole','item_selectable')),
  title text not null,
  customer_message text,
  internal_notes text,
  version_number integer not null default 1 check (version_number > 0),
  parent_quote_id uuid references public.quotes(id) on delete set null,
  currency text not null default 'GBP',
  net_total_minor integer not null default 0,
  vat_total_minor integer not null default 0,
  gross_total_minor integer not null default 0,
  approved_total_minor integer,
  deposit_required_minor integer,
  issued_at timestamptz,
  expires_at timestamptz,
  viewed_at timestamptz,
  responded_at timestamptz,
  created_by_user_id uuid references auth.users(id) on delete set null,
  updated_by_user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint quotes_garage_number_key unique (garage_id, quote_number)
);

create index if not exists quotes_garage_status_idx on public.quotes(garage_id, status);
create index if not exists quotes_job_idx on public.quotes(job_id);
create index if not exists quotes_customer_idx on public.quotes(customer_id);
create index if not exists quotes_vehicle_idx on public.quotes(vehicle_id);
create index if not exists quotes_parent_idx on public.quotes(parent_quote_id);

create table if not exists public.quote_line_items (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id) on delete cascade,
  quote_id uuid not null references public.quotes(id) on delete cascade,
  finding_id uuid references public.job_findings(id) on delete set null,
  line_type text not null check (line_type in ('labour','part','service','fee','discount')),
  category text not null default 'required' check (category in ('required','recommended','optional')),
  customer_choice text not null default 'mandatory' check (customer_choice in ('mandatory','selectable')),
  description text not null,
  quantity_milli integer not null default 1000,
  unit text not null default 'each' check (unit in ('hours','each','set','litre','fixed')),
  unit_price_minor integer not null default 0,
  vat_rate_basis_points integer not null default 2000,
  net_total_minor integer not null default 0,
  vat_total_minor integer not null default 0,
  gross_total_minor integer not null default 0,
  estimated_minutes integer,
  part_number text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists quote_line_items_quote_sort_idx on public.quote_line_items(quote_id, sort_order);
create index if not exists quote_line_items_garage_idx on public.quote_line_items(garage_id);
create index if not exists quote_line_items_finding_idx on public.quote_line_items(finding_id);

create table if not exists public.quote_customer_decisions (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id) on delete cascade,
  quote_id uuid not null references public.quotes(id) on delete cascade,
  line_item_id uuid references public.quote_line_items(id) on delete cascade,
  decision text not null check (decision in ('approved','declined')),
  customer_name text not null,
  customer_comment text,
  terms_version text not null,
  decided_at timestamptz not null default now(),
  safe_request_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists quote_customer_decisions_quote_idx on public.quote_customer_decisions(quote_id, decided_at);
create index if not exists quote_customer_decisions_garage_idx on public.quote_customer_decisions(garage_id);

create table if not exists public.quote_access_tokens (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id) on delete cascade,
  quote_id uuid not null references public.quotes(id) on delete cascade,
  token_hash text not null unique,
  status text not null default 'active'
    check (status in ('active','responded','expired','revoked','superseded')),
  expires_at timestamptz not null,
  first_viewed_at timestamptz,
  responded_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists quote_access_tokens_quote_status_idx on public.quote_access_tokens(quote_id, status);
create index if not exists quote_access_tokens_garage_idx on public.quote_access_tokens(garage_id);
create index if not exists quote_access_tokens_expires_idx on public.quote_access_tokens(expires_at);

create table if not exists public.quote_events (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id) on delete cascade,
  quote_id uuid not null references public.quotes(id) on delete cascade,
  actor_user_id uuid references auth.users(id) on delete set null,
  event_type text not null,
  safe_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists quote_events_quote_created_idx on public.quote_events(quote_id, created_at desc);
create index if not exists quote_events_garage_idx on public.quote_events(garage_id);

alter table public.quotes enable row level security;
alter table public.quote_line_items enable row level security;
alter table public.quote_customer_decisions enable row level security;
alter table public.quote_access_tokens enable row level security;
alter table public.quote_events enable row level security;

revoke all on public.quotes from public, anon;
revoke all on public.quote_line_items from public, anon;
revoke all on public.quote_customer_decisions from public, anon;
revoke all on public.quote_access_tokens from public, anon, authenticated;
revoke all on public.quote_events from public, anon;

grant select, insert, update, delete on public.quotes to authenticated, service_role;
grant select, insert, update, delete on public.quote_line_items to authenticated, service_role;
grant select on public.quote_customer_decisions to authenticated;
grant select, insert, update, delete on public.quote_customer_decisions to service_role;
grant select, insert, update, delete on public.quote_access_tokens to service_role;
grant select, insert on public.quote_events to authenticated;
grant select, insert, update, delete on public.quote_events to service_role;

create policy quotes_member_select on public.quotes
for select to authenticated
using (garage_id in (select gf_security.current_user_garage_ids()));

create policy quotes_member_insert on public.quotes
for insert to authenticated
with check (garage_id in (
  select gm.garage_id from public.garage_members gm
  where gm.user_id = (select auth.uid()) and gm.status = 'active'
    and gm.role in ('owner','manager','service_advisor')
));

create policy quotes_member_update on public.quotes
for update to authenticated
using (garage_id in (
  select gm.garage_id from public.garage_members gm
  where gm.user_id = (select auth.uid()) and gm.status = 'active'
    and gm.role in ('owner','manager','service_advisor')
))
with check (garage_id in (
  select gm.garage_id from public.garage_members gm
  where gm.user_id = (select auth.uid()) and gm.status = 'active'
    and gm.role in ('owner','manager','service_advisor')
));

create policy quotes_member_delete on public.quotes
for delete to authenticated
using (garage_id in (
  select gm.garage_id from public.garage_members gm
  where gm.user_id = (select auth.uid()) and gm.status = 'active'
    and gm.role in ('owner','manager','service_advisor')
));

create policy quote_line_items_member_select on public.quote_line_items
for select to authenticated
using (garage_id in (select gf_security.current_user_garage_ids()));

create policy quote_line_items_member_insert on public.quote_line_items
for insert to authenticated
with check (garage_id in (
  select gm.garage_id from public.garage_members gm
  where gm.user_id = (select auth.uid()) and gm.status = 'active'
    and gm.role in ('owner','manager','service_advisor')
));

create policy quote_line_items_member_update on public.quote_line_items
for update to authenticated
using (garage_id in (
  select gm.garage_id from public.garage_members gm
  where gm.user_id = (select auth.uid()) and gm.status = 'active'
    and gm.role in ('owner','manager','service_advisor')
))
with check (garage_id in (
  select gm.garage_id from public.garage_members gm
  where gm.user_id = (select auth.uid()) and gm.status = 'active'
    and gm.role in ('owner','manager','service_advisor')
));

create policy quote_line_items_member_delete on public.quote_line_items
for delete to authenticated
using (garage_id in (
  select gm.garage_id from public.garage_members gm
  where gm.user_id = (select auth.uid()) and gm.status = 'active'
    and gm.role in ('owner','manager','service_advisor')
));

create policy quote_customer_decisions_member_select on public.quote_customer_decisions
for select to authenticated
using (garage_id in (select gf_security.current_user_garage_ids()));

create policy quote_access_tokens_explicit_client_deny on public.quote_access_tokens
for all to anon, authenticated
using (false)
with check (false);

create policy quote_events_member_select on public.quote_events
for select to authenticated
using (garage_id in (select gf_security.current_user_garage_ids()));

create policy quote_events_member_insert on public.quote_events
for insert to authenticated
with check (garage_id in (select gf_security.current_user_garage_ids()));
