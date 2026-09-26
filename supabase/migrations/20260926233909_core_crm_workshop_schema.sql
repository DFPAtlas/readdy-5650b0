create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  created_at timestamptz not null default now(),
  first_name text,
  last_name text,
  address text,
  preferred_contact text check (
    preferred_contact is null or preferred_contact in ('telephone','email','sms','no_preference')
  ),
  notes text
);

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete cascade,
  registration text not null,
  make text,
  model text,
  engine_size text,
  mot_due_date date,
  created_at timestamptz not null default now(),
  year integer,
  fuel_type text,
  vin text,
  mileage integer,
  mot_last_checked_at timestamptz,
  mot_data_source text,
  mot_test_number text,
  service_due_date date,
  service_due_mileage integer,
  service_interval_months integer,
  service_interval_miles integer,
  last_service_date date,
  last_service_mileage integer,
  reminder_status text default 'active',
  reminder_suppressed_until timestamptz
);

create table if not exists public.workshop_bookings (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id),
  customer_id uuid not null references public.customers(id),
  vehicle_id uuid,
  title text not null,
  service_type text not null check (service_type in (
    'mot','interim_service','full_service','major_service','diagnostic','repair',
    'tyres','air_con','electrical','inspection','recall_warranty','other'
  )),
  customer_description text,
  internal_notes text,
  status text not null default 'provisional' check (status in (
    'provisional','confirmed','arrived','in_progress','awaiting_parts','ready',
    'completed','cancelled','no_show'
  )),
  priority text not null default 'normal' check (priority in ('normal','urgent','vehicle_off_road')),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  duration_minutes integer not null check (duration_minutes > 0),
  bay_id integer,
  lead_technician_member_id uuid references public.garage_members(id),
  additional_technician_member_id uuid references public.garage_members(id),
  waiting_customer boolean not null default false,
  courtesy_car_requested boolean not null default false,
  collection_required boolean not null default false,
  diagnosis_authorised boolean not null default false,
  source text not null default 'staff' check (source in (
    'staff','customer_portal','online_booking','ai_receptionist','imported'
  )),
  created_by_user_id uuid not null,
  updated_by_user_id uuid,
  confirmed_at timestamptz,
  arrived_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz,
  cancellation_reason text,
  job_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ends_after_starts check (ends_at > starts_at)
);

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id) on delete cascade,
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete cascade,
  title text not null,
  status text not null default 'booked' check (
    status in ('booked','in_progress','awaiting_parts','ready','invoiced','completed','cancelled')
  ),
  scheduled_for date,
  created_at timestamptz not null default now(),
  parts_cost_pence integer default 0,
  labour_cost_pence integer default 0,
  invoice_amount_pence integer default 0,
  job_number text,
  booking_id uuid unique,
  customer_reported_issue text,
  diagnosis_summary text,
  internal_summary text,
  priority text default 'normal',
  current_mileage integer,
  bay_id integer,
  lead_technician_member_id uuid,
  started_at timestamptz,
  paused_at timestamptz,
  ready_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz,
  cancellation_reason text,
  created_by_user_id uuid,
  updated_by_user_id uuid,
  updated_at timestamptz default now()
);

create table if not exists public.workshop_booking_events (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id),
  booking_id uuid not null references public.workshop_bookings(id) on delete cascade,
  actor_user_id uuid not null,
  event_type text not null,
  from_status text,
  to_status text,
  safe_metadata jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.garage_closures (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id),
  title text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  closure_type text not null default 'other' check (
    closure_type in ('full_garage','workshop_only','training','holiday','maintenance','other')
  ),
  notes text,
  created_by_user_id uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint closure_ends_after_starts check (ends_at > starts_at)
);

create index if not exists idx_customers_email on public.customers(email);
create index if not exists idx_customers_garage on public.customers(garage_id);
create index if not exists idx_vehicles_customer on public.vehicles(customer_id);
create index if not exists idx_vehicles_garage on public.vehicles(garage_id);
create index if not exists idx_jobs_booking on public.jobs(booking_id);
create index if not exists idx_jobs_customer on public.jobs(customer_id);
create index if not exists idx_jobs_garage on public.jobs(garage_id);
create index if not exists idx_jobs_job_number on public.jobs(garage_id, job_number);
create index if not exists idx_jobs_lead_tech on public.jobs(lead_technician_member_id);
create index if not exists idx_jobs_status on public.jobs(garage_id, status);
create index if not exists idx_jobs_vehicle on public.jobs(vehicle_id);
create index if not exists idx_workshop_bookings_garage_starts on public.workshop_bookings(garage_id, starts_at);
create index if not exists idx_workshop_bookings_customer on public.workshop_bookings(customer_id);
create index if not exists idx_workshop_bookings_vehicle on public.workshop_bookings(vehicle_id);
create index if not exists idx_workshop_booking_events_booking on public.workshop_booking_events(booking_id, created_at);
create index if not exists idx_garage_closures_garage_starts on public.garage_closures(garage_id, starts_at);

alter table public.customers enable row level security;
alter table public.vehicles enable row level security;
alter table public.jobs enable row level security;
alter table public.workshop_bookings enable row level security;
alter table public.workshop_booking_events enable row level security;
alter table public.garage_closures enable row level security;

revoke all on public.customers, public.vehicles, public.jobs,
  public.workshop_bookings, public.workshop_booking_events, public.garage_closures
from anon;

grant select, insert on public.customers, public.vehicles to authenticated;
grant select, insert, update on public.jobs to authenticated;
grant select, insert, update on public.workshop_bookings to authenticated;
grant select, insert on public.workshop_booking_events to authenticated;
grant select, insert, update, delete on public.garage_closures to authenticated;

create policy customers_select on public.customers
for select to authenticated
using (garage_id in (select gf_security.current_user_garage_ids()));

create policy customers_insert on public.customers
for insert to authenticated
with check (garage_id in (select gf_security.current_user_garage_ids()));

create policy vehicles_select on public.vehicles
for select to authenticated
using (garage_id in (select gf_security.current_user_garage_ids()));

create policy vehicles_insert on public.vehicles
for insert to authenticated
with check (
  garage_id in (select gf_security.current_user_garage_ids())
  and exists (
    select 1 from public.customers c
    where c.id = customer_id and c.garage_id = vehicles.garage_id
  )
);

create policy jobs_select on public.jobs
for select to authenticated
using (garage_id in (select gf_security.current_user_garage_ids()));

create policy jobs_insert on public.jobs
for insert to authenticated
with check (garage_id in (select gf_security.current_user_garage_ids()));

create policy jobs_update on public.jobs
for update to authenticated
using (garage_id in (select gf_security.current_user_garage_ids()))
with check (garage_id in (select gf_security.current_user_garage_ids()));

create policy workshop_bookings_select on public.workshop_bookings
for select to authenticated
using (garage_id in (select gf_security.current_user_garage_ids()));

create policy workshop_bookings_insert on public.workshop_bookings
for insert to authenticated
with check (
  garage_id in (select gf_security.current_user_garage_ids())
  and exists (
    select 1 from public.garage_members gm
    where gm.garage_id = workshop_bookings.garage_id
      and gm.user_id = (select auth.uid())
      and gm.status = 'active'
      and gm.role in ('owner','manager','service_advisor')
  )
);

create policy workshop_bookings_update on public.workshop_bookings
for update to authenticated
using (
  garage_id in (select gf_security.current_user_garage_ids())
  and exists (
    select 1 from public.garage_members gm
    where gm.garage_id = workshop_bookings.garage_id
      and gm.user_id = (select auth.uid())
      and gm.status = 'active'
      and gm.role in ('owner','manager','service_advisor')
  )
)
with check (
  garage_id in (select gf_security.current_user_garage_ids())
  and exists (
    select 1 from public.garage_members gm
    where gm.garage_id = workshop_bookings.garage_id
      and gm.user_id = (select auth.uid())
      and gm.status = 'active'
      and gm.role in ('owner','manager','service_advisor')
  )
);

create policy workshop_booking_events_select on public.workshop_booking_events
for select to authenticated
using (garage_id in (select gf_security.current_user_garage_ids()));

create policy workshop_booking_events_insert on public.workshop_booking_events
for insert to authenticated
with check (garage_id in (select gf_security.current_user_garage_ids()));

create policy garage_closures_select on public.garage_closures
for select to authenticated
using (garage_id in (select gf_security.current_user_garage_ids()));

create policy garage_closures_insert on public.garage_closures
for insert to authenticated
with check (garage_id in (select gf_security.current_user_managed_garage_ids()));

create policy garage_closures_update on public.garage_closures
for update to authenticated
using (garage_id in (select gf_security.current_user_managed_garage_ids()))
with check (garage_id in (select gf_security.current_user_managed_garage_ids()));

create policy garage_closures_delete on public.garage_closures
for delete to authenticated
using (garage_id in (select gf_security.current_user_managed_garage_ids()));
