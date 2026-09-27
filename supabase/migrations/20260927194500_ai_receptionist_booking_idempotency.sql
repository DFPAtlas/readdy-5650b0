-- Voice/AI receptionist booking idempotency support.
-- Keeps retries from creating duplicate provisional workshop bookings.

alter table public.workshop_bookings
  add column if not exists idempotency_key text;

create unique index if not exists uq_workshop_bookings_garage_idempotency
  on public.workshop_bookings (garage_id, idempotency_key)
  where idempotency_key is not null;
