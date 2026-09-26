create index if not exists idx_workshop_booking_events_garage
  on public.workshop_booking_events (garage_id);

create index if not exists idx_workshop_bookings_lead_tech
  on public.workshop_bookings (lead_technician_member_id);

create index if not exists idx_workshop_bookings_additional_tech
  on public.workshop_bookings (additional_technician_member_id);
