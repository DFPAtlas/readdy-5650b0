# GarageFlow — Visitor Presence Backend Relay

Relays anonymous visitor-presence events from the public GarageFlow website to
the DFP Command wallboard receiver, holding the upstream credential server-side.

## Deployed relay

- **Relay URL:** `https://owlniwaytpeiiulwwusr.supabase.co/functions/v1/garageflow-presence-relay`
- **Source:** `supabase/functions/garageflow-presence-relay/index.ts`
- **Public endpoint:** yes (`verify_jwt = false`) — the browser holds no credential.

## Upstream receiver (fixed, server-side)

`https://zjqftnkrmqhmbrtkvafy.supabase.co/functions/v1/garageflow-presence-receiver`

## Credential

- **Secret name:** `GARAGEFLOW_PRESENCE_AUTH_TOKEN`
- **Where:** Supabase Dashboard → Edge Functions → Secrets (project `owlniwaytpeiiulwwusr`).
- The owner provisions it manually. It is never requested in chat, never exposed
  to the browser, never logged, and never committed to source control.

## Browser request contract

```
POST {relay-url}
Origin: https://garageflow.uk            (or https://www.garageflow.uk)
Content-Type: application/json

{ "session_id": "<16–128 chars [A-Za-z0-9_-]>", "event": "page_view" | "heartbeat" }
```

Success: `200 { "ok": true }` — returned only when the upstream acknowledged the write.

## Protections

| Control | Behaviour |
|---|---|
| Origin allowlist | Only `https://garageflow.uk` and `https://www.garageflow.uk`. Readdy preview, localhost, and any missing/disallowed `Origin` are rejected with 403 (fail closed). CORS is applied but is explicitly not treated as authentication or abuse protection — the request body is rejected too. |
| Field whitelist | Exactly two keys accepted: `session_id` and `event`. Extra fields → 400. |
| `session_id` validation | Must match `^[A-Za-z0-9_-]{16,128}$` → else 400. |
| `event` validation | Must be `page_view` or `heartbeat` → else 400. |
| Body size bound | > 4096 bytes → 413. |
| Rate limit | 60 req/min per IP (best-effort, in-memory, per-instance). |
| Fail closed | Missing secret → 503, nothing forwarded. |
| Upstream timeout | 5000 ms via `AbortController`. |
| Accurate reporting | Upstream non-2xx → 502; never a success ack for a failed write. |
| Acknowledgement body validation | A 2xx is reported as success only when the upstream body is valid JSON with `ok === true`, `received === true`, and `environment === "production"`. Empty bodies, malformed JSON, missing fields, explicit errors, or a non-production environment are all sanitised to 502 — the raw upstream body is never exposed. |
| No logging | Raw `session_id` and the credential are never logged. |
| No browser writes | The browser never writes directly to DFP analytics — only through this relay. |

## Testing

Runtime HTTP tests require an `Origin` header matching production and (for the
forward path) the provisioned secret. Not yet executed — marked **pending**.
Reference checks once the secret is provisioned:

```bash
# Origin rejection (preview/localhost)
curl -i -X POST "$RELAY" \
  -H "Origin: https://preview.readdy.ai" -H "Content-Type: application/json" \
  -d '{"session_id":"aaaaaaaaaaaaaaaa","event":"page_view"}'
# expect 403

# Malformed session_id
curl -i -X POST "$RELAY" \
  -H "Origin: https://garageflow.uk" -H "Content-Type: application/json" \
  -d '{"session_id":"short","event":"page_view"}'
# expect 400

# Unexpected field
curl -i -X POST "$RELAY" \
  -H "Origin: https://garageflow.uk" -H "Content-Type: application/json" \
  -d '{"session_id":"aaaaaaaaaaaaaaaa","event":"page_view","extra":1}'
# expect 400

# Valid forward (requires secret)
curl -i -X POST "$RELAY" \
  -H "Origin: https://garageflow.uk" -H "Content-Type: application/json" \
  -d '{"session_id":"aaaaaaaaaaaaaaaa","event":"page_view"}'
# expect 200 {"ok":true}
```

Do not send synthetic events with the production token against the real receiver
during manual verification.

## Outstanding setup

1. Owner provisions `GARAGEFLOW_PRESENCE_AUTH_TOKEN` in project
   `owlniwaytpeiiulwwusr` (Supabase Dashboard → Edge Functions → Secrets).
2. Run the reference checks above; confirm the fail-closed (503) path while the
   secret is absent, then the 200 path after provisioning.

Browser tracking is now implemented in `src/lib/presence.ts` and
`src/components/feature/VisitorPresence.tsx` — see
`docs/visitor-presence-browser.md`.

## Required Edge Function secrets

The relay requires both values below in the dedicated GarageFlow Supabase project:

- `GARAGEFLOW_PRESENCE_RECEIVER_URL` — upstream receiver endpoint.
- `GARAGEFLOW_PRESENCE_AUTH_TOKEN` — bearer credential used only by the relay.

The relay fails closed with HTTP 503 when either value is missing. Do not hard-code either value into frontend or repository source.
