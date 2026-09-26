create table if not exists public.job_tasks (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id),
  job_id uuid not null references public.jobs(id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'pending' check (status in ('pending','in_progress','blocked','completed','cancelled')),
  assigned_member_id uuid references public.garage_members(id),
  estimated_minutes integer,
  sort_order integer not null default 0,
  completed_at timestamptz,
  completed_by_user_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.job_status_events (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id),
  job_id uuid not null references public.jobs(id) on delete cascade,
  actor_user_id uuid,
  event_type text not null,
  from_status text,
  to_status text,
  safe_metadata jsonb,
  created_at timestamptz not null default now(),
  customer_visible boolean not null default false
);

create table if not exists public.job_labour_entries (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id),
  job_id uuid not null references public.jobs(id) on delete cascade,
  task_id uuid references public.job_tasks(id),
  member_id uuid not null references public.garage_members(id),
  started_at timestamptz not null,
  ended_at timestamptz,
  duration_minutes integer,
  entry_type text not null default 'timer' check (entry_type in ('timer','manual','corrected')),
  notes text,
  corrected_at timestamptz,
  corrected_by_user_id uuid,
  correction_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  activity_type text not null default 'repair'
);

create table if not exists public.job_notes (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id),
  job_id uuid not null references public.jobs(id) on delete cascade,
  author_user_id uuid not null,
  note_type text not null default 'general' check (
    note_type in ('general','diagnosis','technician','manager','customer_update','quality_check')
  ),
  body text not null,
  customer_visible boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  deleted_by_user_id uuid
);

create table if not exists public.job_attachments (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id),
  job_id uuid not null references public.jobs(id) on delete cascade,
  uploaded_by_user_id uuid not null,
  attachment_type text not null check (attachment_type in ('photo','video','voice_note','document')),
  storage_path text not null,
  original_filename text not null,
  mime_type text not null,
  size_bytes integer not null,
  caption text,
  customer_visible boolean not null default false,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists public.inspection_templates (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id),
  name text not null,
  description text,
  is_active boolean not null default true,
  is_default boolean not null default false,
  created_by_user_id uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.inspection_template_sections (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null,
  template_id uuid not null references public.inspection_templates(id) on delete cascade,
  name text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.inspection_template_items (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id),
  template_id uuid not null references public.inspection_templates(id) on delete cascade,
  section_name text not null,
  label text not null,
  help_text text,
  response_type text not null check (response_type in ('condition','pass_fail','text','number')),
  is_required boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  section_id uuid
);

create table if not exists public.job_inspections (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id),
  job_id uuid not null references public.jobs(id) on delete cascade,
  template_id uuid not null references public.inspection_templates(id),
  status text not null default 'not_started' check (status in ('not_started','in_progress','completed','reopened')),
  started_by_user_id uuid not null,
  completed_by_user_id uuid,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  mileage integer,
  customer_share_status text not null default 'not_shared',
  snapshot_jsonb jsonb,
  version_number integer not null default 1
);

create table if not exists public.job_inspection_responses (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id),
  inspection_id uuid not null references public.job_inspections(id) on delete cascade,
  template_item_id uuid not null references public.inspection_template_items(id),
  condition text check (condition in ('green','amber','red','not_applicable')),
  response_text text,
  response_number numeric,
  technician_note text,
  updated_by_user_id uuid,
  updated_at timestamptz default now(),
  recommended_work text,
  estimated_labour_minutes integer,
  estimated_parts_minor integer
);

create table if not exists public.job_findings (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id),
  job_id uuid not null references public.jobs(id) on delete cascade,
  inspection_response_id uuid references public.job_inspection_responses(id),
  reported_by_user_id uuid not null,
  title text not null,
  description text not null,
  severity text not null check (severity in ('advisory','attention','urgent','safety_critical')),
  recommended_action text,
  status text not null default 'reported' check (
    status in ('reported','manager_review','ready_for_quote','approved','declined','resolved','deferred')
  ),
  customer_visible boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_job_tasks_job on public.job_tasks(job_id);
create index if not exists idx_job_tasks_assigned on public.job_tasks(assigned_member_id);
create index if not exists idx_job_events_job on public.job_status_events(job_id);
create index if not exists idx_labour_job on public.job_labour_entries(job_id);
create index if not exists idx_labour_member on public.job_labour_entries(member_id);
create index if not exists idx_labour_active on public.job_labour_entries(member_id) where ended_at is null;
create index if not exists idx_job_notes_job on public.job_notes(job_id);
create index if not exists idx_job_attachments_job on public.job_attachments(job_id);
create index if not exists idx_insp_templates_garage on public.inspection_templates(garage_id);
create index if not exists idx_its_template on public.inspection_template_sections(template_id);
create index if not exists idx_insp_items_template on public.inspection_template_items(template_id);
create index if not exists idx_job_inspections_job on public.job_inspections(job_id);
create index if not exists idx_insp_responses_inspection on public.job_inspection_responses(inspection_id);
create index if not exists idx_findings_job on public.job_findings(job_id);

alter table public.job_tasks enable row level security;
alter table public.job_status_events enable row level security;
alter table public.job_labour_entries enable row level security;
alter table public.job_notes enable row level security;
alter table public.job_attachments enable row level security;
alter table public.inspection_templates enable row level security;
alter table public.inspection_template_sections enable row level security;
alter table public.inspection_template_items enable row level security;
alter table public.job_inspections enable row level security;
alter table public.job_inspection_responses enable row level security;
alter table public.job_findings enable row level security;

revoke all on public.job_tasks, public.job_status_events, public.job_labour_entries,
  public.job_notes, public.job_attachments, public.inspection_templates,
  public.inspection_template_sections, public.inspection_template_items,
  public.job_inspections, public.job_inspection_responses, public.job_findings
from anon;

grant select on public.job_tasks, public.job_status_events, public.job_labour_entries,
  public.job_attachments, public.inspection_templates, public.inspection_template_sections,
  public.inspection_template_items, public.job_inspections, public.job_inspection_responses,
  public.job_findings to authenticated;
grant select, insert on public.job_notes to authenticated;

create policy job_tasks_select on public.job_tasks for select to authenticated using (garage_id in (select gf_security.current_user_garage_ids()));
create policy job_status_events_select on public.job_status_events for select to authenticated using (garage_id in (select gf_security.current_user_garage_ids()));
create policy job_labour_entries_select on public.job_labour_entries for select to authenticated using (garage_id in (select gf_security.current_user_garage_ids()));
create policy job_notes_select on public.job_notes for select to authenticated using (garage_id in (select gf_security.current_user_garage_ids()));
create policy job_notes_insert on public.job_notes for insert to authenticated with check (
  garage_id in (select gf_security.current_user_garage_ids())
  and author_user_id = (select auth.uid())
  and exists (select 1 from public.jobs j where j.id = job_id and j.garage_id = job_notes.garage_id)
);
create policy job_attachments_select on public.job_attachments for select to authenticated using (garage_id in (select gf_security.current_user_garage_ids()));
create policy inspection_templates_select on public.inspection_templates for select to authenticated using (garage_id in (select gf_security.current_user_garage_ids()));
create policy inspection_template_sections_select on public.inspection_template_sections for select to authenticated using (garage_id in (select gf_security.current_user_garage_ids()));
create policy inspection_template_items_select on public.inspection_template_items for select to authenticated using (garage_id in (select gf_security.current_user_garage_ids()));
create policy job_inspections_select on public.job_inspections for select to authenticated using (garage_id in (select gf_security.current_user_garage_ids()));
create policy job_inspection_responses_select on public.job_inspection_responses for select to authenticated using (garage_id in (select gf_security.current_user_garage_ids()));
create policy job_findings_select on public.job_findings for select to authenticated using (garage_id in (select gf_security.current_user_garage_ids()));
