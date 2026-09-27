-- Authoritative workshop availability for API / AI receptionist.
-- PostgreSQL performs timezone conversion so DST is handled by the database.

create or replace function public.garageflow_booking_availability(
  p_garage_id uuid,
  p_date date,
  p_duration_minutes integer,
  p_interval_minutes integer default 30
)
returns table (
  starts_at timestamptz,
  ends_at timestamptz,
  concurrent_bookings integer,
  max_concurrent_bookings integer
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_timezone text;
  v_hours jsonb;
  v_day jsonb;
  v_day_key text;
  v_open_time time;
  v_close_time time;
  v_lunch_start time;
  v_lunch_end time;
  v_max_concurrent integer;
  v_local_start timestamp;
  v_local_last timestamp;
begin
  if p_duration_minutes is null or p_duration_minutes <= 0 or p_duration_minutes > 1440 then
    raise exception 'invalid_duration';
  end if;
  if p_interval_minutes is null or p_interval_minutes < 5 or p_interval_minutes > 240 then
    raise exception 'invalid_interval';
  end if;

  select coalesce(g.timezone, 'Europe/London'), coalesce(g.business_hours, '{}'::jsonb)
    into v_timezone, v_hours
  from public.garages g
  where g.id = p_garage_id;

  if not found then
    raise exception 'garage_not_found';
  end if;

  v_day_key := lower(to_char(p_date, 'FMDay'));
  v_day := v_hours -> v_day_key;

  if v_day is null or coalesce((v_day ->> 'open')::boolean, false) is false then
    return;
  end if;

  begin
    v_open_time := (v_day ->> 'openTime')::time;
    v_close_time := (v_day ->> 'closeTime')::time;
    v_lunch_start := nullif(v_day ->> 'lunchStart', '')::time;
    v_lunch_end := nullif(v_day ->> 'lunchEnd', '')::time;
  exception when others then
    raise exception 'invalid_business_hours';
  end;

  select greatest(
      1,
      coalesce((s.metadata ->> 'maxConcurrentBookings')::integer,
               jsonb_array_length(coalesce(s.metadata -> 'bays', '[]'::jsonb)),
               1)
    )
    into v_max_concurrent
  from public.garage_onboarding_steps s
  where s.garage_id = p_garage_id
    and s.step_key = 'workshop_setup'
  limit 1;

  v_max_concurrent := coalesce(v_max_concurrent, 1);
  v_local_start := p_date::timestamp + v_open_time;
  v_local_last := p_date::timestamp + v_close_time - make_interval(mins => p_duration_minutes);

  if v_local_last < v_local_start then
    return;
  end if;

  return query
  with candidates as (
    select gs as local_start,
           gs + make_interval(mins => p_duration_minutes) as local_end
    from generate_series(
      v_local_start,
      v_local_last,
      make_interval(mins => p_interval_minutes)
    ) gs
  ),
  zoned as (
    select
      local_start at time zone v_timezone as slot_start,
      local_end at time zone v_timezone as slot_end,
      local_start,
      local_end
    from candidates
  ),
  counted as (
    select
      z.slot_start,
      z.slot_end,
      (
        select count(*)::integer
        from public.workshop_bookings b
        where b.garage_id = p_garage_id
          and b.status not in ('cancelled', 'no_show')
          and b.starts_at < z.slot_end
          and b.ends_at > z.slot_start
      ) as busy_count
    from zoned z
    where
      (
        v_lunch_start is null or v_lunch_end is null
        or not (
          z.local_start < (p_date::timestamp + v_lunch_end)
          and z.local_end > (p_date::timestamp + v_lunch_start)
        )
      )
      and not exists (
        select 1
        from public.garage_closures c
        where c.garage_id = p_garage_id
          and c.starts_at < z.slot_end
          and c.ends_at > z.slot_start
      )
  )
  select c.slot_start, c.slot_end, c.busy_count, v_max_concurrent
  from counted c
  where c.busy_count < v_max_concurrent
  order by c.slot_start;
end;
$$;

revoke all on function public.garageflow_booking_availability(uuid,date,integer,integer) from public, anon, authenticated;
grant execute on function public.garageflow_booking_availability(uuid,date,integer,integer) to service_role;
