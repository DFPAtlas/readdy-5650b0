drop policy if exists api_keys_explicit_client_deny on public.api_keys;
create policy api_keys_explicit_client_deny
on public.api_keys
for all
to anon, authenticated
using (false)
with check (false);

drop policy if exists invoice_access_tokens_explicit_client_deny on public.invoice_access_tokens;
create policy invoice_access_tokens_explicit_client_deny
on public.invoice_access_tokens
for all
to anon, authenticated
using (false)
with check (false);

drop policy if exists processed_webhook_events_explicit_client_deny on public.processed_webhook_events;
create policy processed_webhook_events_explicit_client_deny
on public.processed_webhook_events
for all
to anon, authenticated
using (false)
with check (false);
