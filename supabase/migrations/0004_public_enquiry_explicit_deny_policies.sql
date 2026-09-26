-- Explicit deny policies for public enquiry tables.
-- Direct browser/table access is not part of the public submission contract;
-- submissions are accepted only through validated service-role Edge Functions.

create policy "deny direct public founding application access"
on public.founding_garage_applications
for all
to anon, authenticated
using (false)
with check (false);

create policy "deny direct public lead access"
on public.leads
for all
to anon, authenticated
using (false)
with check (false);
