create unique index if not exists jobs_garage_job_number_unique
  on public.jobs(garage_id, job_number)
  where job_number is not null;
