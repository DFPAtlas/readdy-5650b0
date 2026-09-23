# GarageFlow — Core Identity & Garage Migration (Prompt 02)

> **Status: APPLIED to `owlniwaytpeiiulwwusr`.**
> Migration file: `supabase/migrations/0001_core_identity_garage.sql` (idempotent, safe to re-run).

## 1. Connection verification (pre-flight)

| Check | Result |
|---|---|
| `.env` `VITE_PUBLIC_SUPABASE_URL` | `https://owlniwaytpeiiulwwusr.supabase.co` |
| Target project public schema before apply | **0 tables** (empty, fresh) |
| Mismatch with old project `zjqftnkrmqhmbrtkvafy` | None — old project was not touched |

The connected project matched the expected target and was empty, so execution proceeded. **No SQL was run against the previous shared project.**

## 2. Tables created (all with RLS enabled, zero policies — closed)

### `garages`
`id` (uuid PK), `name` (text NOT NULL), `slug` (text), `address`, `phone`, `email`, `status` (text, default `active`), `created_at`.

### `garage_members` — canonical membership / garage role
`id`, `garage_id` (FK → garages, CASCADE), `user_id` (FK → auth.users, CASCADE), `role`, `status`, `display_name`, `job_title`, `phone`, `invited_at`, `joined_at`, `temporary_access_expiry`, `last_role_changed_at`, `suspended_at`, `suspended_by_user_id`, `suspension_reason`, `removed_at`, `removed_by_user_id`, `removed_reason`, `created_at`, `updated_at`.

### `garage_member_invitations`
`id`, `garage_id` (FK → garages, CASCADE), `email_normalized`, `display_name`, `role`, `job_title`, `status`, `expires_at`, `created_by_user_id` (FK → auth.users, SET NULL), `send_count`, `sent_at`, `first_viewed_at`, `accepted_at`, `revoked_at`, `revoked_by_user_id`, `superseded_by_id` (self-FK, SET NULL), `provider_message_id`, `created_at`, `updated_at`.

### `garage_audit_events` — append-only audit ledger
`id`, `garage_id` (FK → garages, CASCADE), `actor_user_id` (FK → auth.users, SET NULL), `target_user_id` (FK → auth.users, SET NULL), `event_type`, `safe_metadata` (jsonb), `created_at`.

### `internal_user_roles` — platform administrator authority
`id`, `user_id` (FK → auth.users, CASCADE, **UNIQUE**), `role` (default `platform_admin`), `created_at`.

## 3. Constraints & indexes

- **CHECK constraints** (value-domain enforcement):
  - `garages.status` ∈ `active|inactive`
  - `garage_members.role` ∈ `owner|manager|service_advisor|technician|reception|accountant|read_only`
  - `garage_members.status` ∈ `invited|active|suspended|removed|expired`
  - `garage_member_invitations.role` ∈ same garage-role set
  - `garage_member_invitations.status` ∈ `pending|sent|accepted|expired|revoked|superseded|failed`
  - `internal_user_roles.role` ∈ `platform_admin|platform_owner`
- **Foreign keys** → `garages` and `auth.users`, with `ON DELETE CASCADE` for core identity linkage and `SET NULL` for audit/invitation creator references.
- **Duplicate-membership prevention** (partial unique index):
  - `garage_members_one_active_per_user_garage` on `(garage_id, user_id) WHERE status IN ('invited','active','suspended')` — blocks duplicate live memberships while still permitting re-invite after a `removed`/`expired` terminal state.
  - `garage_member_invitations_one_open_per_email` on `(garage_id, email_normalized) WHERE status IN ('pending','sent')` — blocks duplicate outstanding invitations.
- **Lookup indexes**:
  - `garage_members_user_id_status_idx` on `(user_id, status)` — serves `AuthContext.loadProfile`.
  - `garage_member_invitations_email_idx` on `(email_normalized)`.
  - `garage_audit_events_garage_created_idx` on `(garage_id, created_at DESC)`.
  - `garages_slug_unique` (partial, on non-null slug).
- **Triggers** (`set_updated_at`) on `garage_members` and `garage_member_invitations`.

## 4. Identity decisions (resolved)

1. **Canonical identity = `auth.users` + `garage_members`.** The legacy `users` and `profiles` tables are **not created** — resolving the competing-source-of-truth conflict (inventory §6.1) by removal rather than divergence.
2. **Platform admin authority lives only in `internal_user_roles`.** It is entirely separate from garage `role`, and is never derived from user-editable metadata or profile fields (inventory §6.2).
3. **`garages.name` is canonical** (not `garage_name`); the single admin page reading `garage_name` is flagged below for a code fix.

## 5. Outstanding identity decisions / follow-ups (NOT done in this prompt)

These are **flagged**, not silently resolved:

- **`users`/`profiles` consumers still exist in code** and now reference tables that were intentionally not created. They must be repointed in later prompts:
  - `dataClient.listStaff` → reads `users`.
  - `manage-operations`, `manage-releases` → read `users.role` for an "owner" check (should use `internal_user_roles`).
  - `manage-founding-applications` → writes `users.garage_id`.
  - `invite-garage-member`, `manage-garage-member` → read `profiles.email`.
  - `manage-portal` → reads `profiles` for name lookup.
  - `AuthContext.loadProfile` → `profiles` fallback (harmless but dead once members exist).
- **`garage_name` reference**: `admin/founding-success` reads `garages.garage_name`; should be `name`.
- **"Exactly one active owner"** is enforced server-side in `manage-garage-member` (not yet a DB constraint). A partial unique index on `garage_id WHERE role='owner' AND status='active'` is a candidate for Prompt 03 but must be coordinated with the ownership-transfer sequence to avoid a transient two-owner violation.
- **`user_garage_id()` helper + RLS policies** are deliberately deferred to Prompt 03. All tables are currently **closed** (RLS enabled, no policies), so no tenant can read/write until policies are added — this is the intended secure-by-default state.

## 6. What was explicitly out of scope

- No booking, invoicing, billing, or optional feature tables.
- No user/business data migration.
- No frontend connection switch (`.env` already pointed at the target; unchanged).
- No changes to the previous shared project `zjqftnkrmqhmbrtkvafy`.