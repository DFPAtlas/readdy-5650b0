create schema if not exists gf_billing;
revoke all on schema gf_billing from public, anon, authenticated;

create table if not exists public.garage_payment_accounts (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null unique references public.garages(id) on delete cascade,
  stripe_connected_account_id text unique,
  stripe_onboarding_complete boolean not null default false,
  stripe_charges_enabled boolean not null default false,
  stripe_payouts_enabled boolean not null default false,
  online_payments_enabled boolean not null default false,
  partial_payments_enabled boolean not null default false,
  default_payment_terms_days integer not null default 14 check (default_payment_terms_days between 0 and 365),
  bank_transfer_instructions text,
  invoice_footer text,
  vat_registered boolean not null default false,
  vat_number text,
  invoice_prefix text not null default 'INV',
  next_number integer not null default 1 check (next_number > 0),
  next_credit_number integer not null default 1 check (next_credit_number > 0),
  test_mode boolean not null default true,
  stripe_environment text not null default 'test' check (stripe_environment in ('test','live')),
  dashboard_configuration text,
  fee_collection_responsibility text,
  negative_balance_liability text,
  merchant_configuration_status text,
  card_payment_capability_status text,
  payout_readiness_status text,
  currently_due_requirements jsonb,
  disabled_reason text,
  last_stripe_sync_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id) on delete cascade,
  invoice_number text not null,
  job_id uuid references public.jobs(id),
  quote_id uuid,
  customer_id uuid references public.customers(id),
  vehicle_id uuid references public.vehicles(id),
  status text not null default 'draft' check (status in ('draft','issued','sent','partially_paid','paid','credited','voided')),
  currency text not null default 'GBP',
  issue_date date,
  tax_point_date date,
  due_date date,
  customer_name_snapshot text,
  customer_email_snapshot text,
  customer_phone_snapshot text,
  billing_address_snapshot text,
  vehicle_snapshot text,
  garage_details_snapshot text,
  net_total_minor integer not null default 0 check (net_total_minor >= 0),
  vat_total_minor integer not null default 0 check (vat_total_minor >= 0),
  gross_total_minor integer not null default 0 check (gross_total_minor >= 0),
  amount_paid_minor integer not null default 0 check (amount_paid_minor >= 0),
  balance_due_minor integer not null default 0 check (balance_due_minor >= 0),
  description text not null default '',
  customer_notes text,
  internal_notes text,
  issued_at timestamptz,
  paid_at timestamptz,
  voided_at timestamptz,
  void_reason text,
  disputed_at timestamptz,
  dispute_reason text,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (garage_id, invoice_number)
);

create table if not exists public.invoice_line_items (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id) on delete cascade,
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  line_type text not null default 'service',
  source_labour_id uuid,
  source_part_id uuid,
  source_quote_line_id uuid,
  description text not null,
  quantity numeric(12,3) not null default 1 check (quantity > 0),
  unit text not null default 'each',
  unit_price_minor integer not null default 0 check (unit_price_minor >= 0),
  discount_minor integer not null default 0 check (discount_minor >= 0),
  vat_rate_basis_points integer not null default 2000 check (vat_rate_basis_points between 0 and 10000),
  net_total_minor integer not null default 0,
  vat_total_minor integer not null default 0,
  gross_total_minor integer not null default 0,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.invoice_events (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id) on delete cascade,
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  actor_user_id uuid,
  event_type text not null,
  safe_metadata jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id) on delete cascade,
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  customer_id uuid references public.customers(id),
  amount integer not null check (amount > 0),
  currency text not null default 'GBP',
  method text not null default 'bank_transfer',
  status text not null default 'pending' check (status in ('pending','confirmed','failed','partially_refunded','refunded')),
  provider text,
  external_payment_id text,
  external_event_id text,
  idempotency_key text,
  reconciliation_state text default 'unmatched',
  failure_reason text,
  recorded_by uuid,
  confirmed_at timestamptz,
  confirmed_by uuid,
  confirmation_reason text,
  reference text,
  notes text,
  received_at timestamptz,
  refunded_amount_minor integer not null default 0 check (refunded_amount_minor >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.payment_allocations (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id) on delete cascade,
  payment_id uuid not null references public.payments(id) on delete cascade,
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  amount_minor integer not null check (amount_minor > 0),
  created_at timestamptz not null default now(),
  unique(payment_id, invoice_id)
);

create table if not exists public.credit_notes (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id) on delete cascade,
  credit_number text not null,
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  customer_id uuid references public.customers(id),
  vehicle_id uuid references public.vehicles(id),
  reason_code text,
  reason text not null,
  status text not null default 'issued' check (status in ('draft','issued','voided')),
  net_total_minor integer not null default 0,
  vat_total_minor integer not null default 0,
  gross_total_minor integer not null default 0,
  amount integer not null default 0,
  currency text not null default 'GBP',
  notes text,
  issued_by uuid,
  issued_at timestamptz,
  voided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(garage_id, credit_number)
);

create table if not exists public.credit_note_line_items (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id) on delete cascade,
  credit_note_id uuid not null references public.credit_notes(id) on delete cascade,
  invoice_line_id uuid references public.invoice_line_items(id),
  description text not null,
  quantity_milli integer not null default 1000,
  unit_price_minor integer not null default 0,
  discount_minor integer not null default 0,
  vat_rate_basis_points integer not null default 2000,
  net_total_minor integer not null default 0,
  vat_total_minor integer not null default 0,
  gross_total_minor integer not null default 0,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create or replace function gf_billing.next_document_number(p_garage_id uuid, p_kind text default 'invoice')
returns text language plpgsql security definer set search_path = pg_catalog, public as $$
declare v_prefix text; v_number integer;
begin
  insert into public.garage_payment_accounts (garage_id) values (p_garage_id) on conflict (garage_id) do nothing;
  if p_kind = 'credit' then
    select 'CN', next_credit_number into v_prefix, v_number from public.garage_payment_accounts where garage_id=p_garage_id for update;
    update public.garage_payment_accounts set next_credit_number=v_number+1,updated_at=now() where garage_id=p_garage_id;
  else
    select invoice_prefix,next_number into v_prefix,v_number from public.garage_payment_accounts where garage_id=p_garage_id for update;
    update public.garage_payment_accounts set next_number=v_number+1,updated_at=now() where garage_id=p_garage_id;
  end if;
  return v_prefix||'-'||extract(year from current_date)::int||'-'||lpad(v_number::text,6,'0');
end; $$;
revoke all on function gf_billing.next_document_number(uuid,text) from public,anon,authenticated;
grant execute on function gf_billing.next_document_number(uuid,text) to service_role;

create index if not exists invoices_garage_created_idx on public.invoices(garage_id,created_at desc);
create index if not exists invoices_job_idx on public.invoices(job_id);
create index if not exists invoices_customer_idx on public.invoices(customer_id);
create index if not exists invoices_vehicle_idx on public.invoices(vehicle_id);
create index if not exists invoice_lines_invoice_idx on public.invoice_line_items(invoice_id,display_order);
create index if not exists invoice_events_invoice_idx on public.invoice_events(invoice_id,created_at desc);
create index if not exists payments_garage_created_idx on public.payments(garage_id,created_at desc);
create index if not exists payments_invoice_idx on public.payments(invoice_id);
create unique index if not exists payments_external_payment_unique on public.payments(external_payment_id) where external_payment_id is not null;
create index if not exists payment_allocations_invoice_idx on public.payment_allocations(invoice_id);
create index if not exists credit_notes_invoice_idx on public.credit_notes(invoice_id);

alter table public.garage_payment_accounts enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_line_items enable row level security;
alter table public.invoice_events enable row level security;
alter table public.payments enable row level security;
alter table public.payment_allocations enable row level security;
alter table public.credit_notes enable row level security;
alter table public.credit_note_line_items enable row level security;

revoke all on public.garage_payment_accounts,public.invoices,public.invoice_line_items,public.invoice_events,public.payments,public.payment_allocations,public.credit_notes,public.credit_note_line_items from anon;
grant select on public.garage_payment_accounts,public.invoices,public.invoice_line_items,public.invoice_events,public.payments,public.payment_allocations,public.credit_notes,public.credit_note_line_items to authenticated;

create policy garage_payment_accounts_select on public.garage_payment_accounts for select to authenticated using (garage_id in (select gf_security.current_user_garage_ids()));
create policy invoices_select on public.invoices for select to authenticated using (garage_id in (select gf_security.current_user_garage_ids()));
create policy invoice_line_items_select on public.invoice_line_items for select to authenticated using (garage_id in (select gf_security.current_user_garage_ids()));
create policy invoice_events_select on public.invoice_events for select to authenticated using (garage_id in (select gf_security.current_user_garage_ids()));
create policy payments_select on public.payments for select to authenticated using (garage_id in (select gf_security.current_user_garage_ids()));
create policy payment_allocations_select on public.payment_allocations for select to authenticated using (garage_id in (select gf_security.current_user_garage_ids()));
create policy credit_notes_select on public.credit_notes for select to authenticated using (garage_id in (select gf_security.current_user_garage_ids()));
create policy credit_note_line_items_select on public.credit_note_line_items for select to authenticated using (garage_id in (select gf_security.current_user_garage_ids()));
