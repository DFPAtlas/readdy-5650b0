-- GarageFlow public acquisition funnel
-- Scope: founding applications, demo requests and support requests only.
-- These tables are intentionally closed to anon/authenticated clients. Public
-- submissions must go through the submit-public-enquiry Edge Function, which
-- validates input and writes with the service role.

create table if not exists public.founding_garage_applications (
  id uuid primary key default gen_random_uuid(),
  reference_number text not null unique,
  idempotency_key text unique,

  garage_trading_name text not null,
  contact_first_name text not null,
  contact_last_name text not null,
  job_title text not null,
  business_email text not null,
  telephone_number text not null,
  garage_website text,
  address_line_1 text not null,
  address_line_2 text,
  town_city text not null,
  county text,
  postcode text not null,
  uk_nation text not null,
  business_type text not null,
  business_type_other text,

  num_locations integer not null default 0 check (num_locations >= 0),
  num_bays integer not null default 0 check (num_bays >= 0),
  num_mot_bays integer not null default 0 check (num_mot_bays >= 0),
  num_owners_managers integer not null default 0 check (num_owners_managers >= 0),
  num_technicians integer not null default 0 check (num_technicians >= 0),
  num_service_advisors integer not null default 0 check (num_service_advisors >= 0),

  jobs_per_week text not null,
  calls_per_weekday text not null,
  services_offered jsonb not null default '[]'::jsonb,
  current_tools jsonb not null default '[]'::jsonb,
  current_system_name text,
  current_system_duration text,
  considering_replacing text,
  workflow_problems text not null,
  workflow_what_works text not null,
  team_software_comfort text not null,
  can_import_data text not null,
  important_areas jsonb not null default '[]'::jsonb,
  selected_plan text not null,
  ai_interest text not null,
  ai_coverage text,
  ai_call_minutes text,
  ai_telephone_setup text,
  pilot_success_definition text not null,
  readiness text not null,
  willing_to_provide_feedback text not null,

  status text not null default 'submitted'
    check (status in ('submitted','reviewing','needs_information','waitlisted','approved','invited','activated','onboarding','active','rejected','withdrawn','expired')),
  priority text not null default 'medium'
    check (priority in ('low','medium','high','critical')),
  source text not null default 'direct',
  marketing_consent boolean not null default false,
  terms_version text not null default '1.0',
  privacy_version text not null default '1.0',
  notification_status text not null default 'pending',

  reviewed_at timestamptz,
  accepted_at timestamptz,
  internal_notes text,
  assigned_admin_user_id uuid references auth.users(id) on delete set null,
  converted_garage_id uuid references public.garages(id) on delete set null,
  review_scorecard jsonb,
  rejection_category text,
  rejection_reason text,
  waitlist_reason text,
  waitlist_priority text,
  review_due_date timestamptz,
  how_heard text,

  submitted_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists founding_applications_status_idx
  on public.founding_garage_applications(status, submitted_at desc);
create index if not exists founding_applications_email_idx
  on public.founding_garage_applications(lower(business_email));

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  lead_reference text not null unique,
  idempotency_key text not null unique,
  project_type text not null
    check (project_type in ('demo_request','support_request')),
  name text not null,
  email text not null,
  company_name text,
  phone text,
  message text,
  enquiry_type text,
  enquiry_data jsonb not null default '{}'::jsonb,
  source text not null default 'direct',
  status text not null default 'new',
  stage text not null default 'new',
  priority text not null default 'medium',
  consent_marketing boolean not null default false,
  consent_contact boolean not null default true,
  notification_status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists leads_project_created_idx
  on public.leads(project_type, created_at desc);
create index if not exists leads_email_idx
  on public.leads(lower(email));

alter table public.founding_garage_applications enable row level security;
alter table public.leads enable row level security;

-- Defence in depth: no browser role receives direct table access.
revoke all on table public.founding_garage_applications from anon, authenticated;
revoke all on table public.leads from anon, authenticated;
grant all on table public.founding_garage_applications to service_role;
grant all on table public.leads to service_role;

comment on table public.founding_garage_applications is
  'GarageFlow public founding-programme applications. Service-role access only via validated Edge Functions.';
comment on table public.leads is
  'GarageFlow public demo/support enquiries. Service-role access only via validated Edge Functions.';
