alter table public.jobs drop constraint if exists jobs_status_check;
alter table public.jobs add constraint jobs_status_check check (
  status in (
    'booked','draft','ready_to_start','in_progress','paused',
    'awaiting_approval','awaiting_parts','quality_check','ready',
    'invoiced','completed','cancelled'
  )
);

create index if not exists idx_job_tasks_garage on public.job_tasks(garage_id);
create index if not exists idx_job_status_events_garage on public.job_status_events(garage_id);
create index if not exists idx_job_labour_entries_garage on public.job_labour_entries(garage_id);
create index if not exists idx_job_labour_entries_task on public.job_labour_entries(task_id);
create index if not exists idx_job_notes_garage on public.job_notes(garage_id);
create index if not exists idx_job_attachments_garage on public.job_attachments(garage_id);
create index if not exists idx_inspection_template_items_garage on public.inspection_template_items(garage_id);
create index if not exists idx_job_inspections_garage on public.job_inspections(garage_id);
create index if not exists idx_job_inspections_template on public.job_inspections(template_id);
create index if not exists idx_job_inspection_responses_garage on public.job_inspection_responses(garage_id);
create index if not exists idx_job_inspection_responses_template_item on public.job_inspection_responses(template_item_id);
create index if not exists idx_job_findings_garage on public.job_findings(garage_id);
create index if not exists idx_job_findings_response on public.job_findings(inspection_response_id);

create unique index if not exists job_labour_one_active_timer_per_member
  on public.job_labour_entries(member_id)
  where ended_at is null and entry_type = 'timer';

create unique index if not exists job_inspection_responses_one_per_item
  on public.job_inspection_responses(inspection_id, template_item_id);
