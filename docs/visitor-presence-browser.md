# GarageFlow — Consented Anonymous Visitor Presence (Browser)

Sends minimal, consent-gated visitor-presence signals (`page_view` / `heartbeat`)
to the presence relay for the DFP Command wallboard.

## Files

- `src/lib/presence.ts` — consent-agnostic presence engine (session id, heartbeat,
  visibility, expiry, host gating).
- `src/components/feature/VisitorPresence.tsx` — the single lifecycle integration
  between the consent service, the router and the engine. Mounted once in `App.tsx`.
- `src/hooks/useConsent.tsx` — now propagates consent changes across tabs.
- `src/data/cookieRegistry.ts` / `src/pages/cookies/page.tsx` — public disclosure.

## Behaviour

- **Consent gating.** Nothing is sent and no identifier is created unless
  `analytics` consent is granted. Missing, expired or refused consent prevents
  both. Consent is read from the shared `useConsent` service (the legacy
  `garageflow_consent` vs `garageflow_consent_v1` mismatch is resolved).
- **Withdrawal.** Stops timers, prevents further sends and deletes the identifier.
  Consent changes propagate across tabs via the `storage` event.
- **Identifier.** A `crypto.randomUUID()` session id, shared across tabs via
  localStorage and serialised with the Web Locks API to avoid competing
  identifiers at simultaneous startup. Expires after 30 minutes of inactivity
  (never permanent). Storage failures are tolerated silently.
- **Signals.** One `page_view` on initial eligible load, on consent grant and on
  each actual route change. A `heartbeat` roughly every 60 s while the page is
  visible, paused when hidden and resumed on return (rotating the id after a long
  idle gap). Requests never overlap and are never retried.
- **Payload.** Only `session_id` and `event`. No URLs, query strings, identities,
  page content or fingerprints.
- **Production only.** Enabled only on `garageflow.uk` / `www.garageflow.uk`;
  Readdy preview and localhost are excluded via the hostname allowlist plus
  `__IS_PREVIEW__`. `import.meta.env.PROD` is not relied on alone.
- **Failure isolation.** Failures are silent and never affect the site; no success
  is claimed locally.

## Origin / abuse notes

Origin allowlisting controls *browser* access; a non-browser caller can forge the
`Origin` header. The relay's 60 req/min per-IP limit is best-effort, in-memory and
per-instance — it is not strong abuse prevention.