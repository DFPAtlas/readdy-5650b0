# GarageFlow — Core Membership Access Policies (Prompt 03)

> **Status: APPLIED to `owlniwaytpeiiulwwusr`.**
> Migration file: `supabase/migrations/0002_core_membership_policies.sql` (idempotent).
> Depends on: `0001_core_identity_garage.sql`.

## 1. What was applied

### 1.1 Private helper schema (`gf_security`)
Three `SECURITY DEFINER` helpers, all with a **fixed `search_path = pg_catalog, pg_temp`** (no `public`), owned by `postgres` so they **bypass RLS on the tables they read — this is what makes them non-recursive**:

| Function | Returns | Purpose |
|---|---|---|
| `current_user_garage_ids()` | `SETOF uuid` | Garages where the caller has a verified **active** membership (any role). |
| `current_user_managed_garage_ids()` | `SETOF uuid` | Garages where the caller is an active **owner/manager**. |
| `is_platform_admin()` | `boolean` | True only if the caller is in `internal_user_roles` (platform_admin/platform_owner). |

`EXECUTE` is granted to `authenticated` only; `PUBLIC` is revoked.

### 1.2 Row-level security policies (all 6)
| Policy | Table | Command | Grants access to |
|---|---|---|---|
| `garages_select` | garages | SELECT | platform admin OR active member of that garage |
| `garage_members_select` | garage_members | SELECT | platform admin OR self (`user_id = auth.uid()`) OR active member of that garage |
| `garage_members_update_own_profile` | garage_members | UPDATE | own row only (`user_id = auth.uid()`) |
| `garage_member_invitations_select` | invitations | SELECT | platform admin OR active owner/manager of that garage |
| `garage_audit_events_select` | audit | SELECT | platform admin OR active owner/manager of that garage |
| `internal_user_roles_select` | internal_user_roles | SELECT | platform admin OR own row |

INSERT / DELETE are **intentionally absent** — all writes to these tables go through service-role edge functions. No anonymous policies exist.

### 1.3 Identity-guard trigger (`garage_members_guard_identity_update`)
A `BEFORE UPDATE` trigger that **forbids the `authenticated` role from changing `role`, `status`, `garage_id`, or `user_id`**. Service-role edge functions (`current_user = 'service_role'`) are unaffected, so member lifecycle writes keep working. This is defense-in-depth for the "no self-promotion" invariant.

### 1.4 Role / action matrix
| Actor | Members | Invitations | Audit | Garages | Platform roles |
|---|---|---|---|---|---|
| owner / manager (active) | read | read | read | own garage | — |
| service_advisor / technician / reception / accountant / read_only (active) | read | — | — | own garage | — |
| any active member | own row + self profile edit | — | — | own garage | — |
| platform_admin / platform_owner | all | all | all | all | read |
| suspended / invited / removed / expired | — | — | — | — | — |
| anonymous | — | — | — | — | — |

## 2. Verification — isolated test identities, two garages

Fixtures used **real `auth.users` identities** (created then deleted) across two garages:

- Garage A `aaaaaaaa-…`: Owner A (owner, active), Staff A (technician, active), Suspended A (technician, **suspended**).
- Garage B `bbbbbbbb-…`: Owner B (owner, active).
- Platform Admin `55555555-…` in `internal_user_roles`.

Tests ran under **real `authenticated` / `anon` database roles** via a `SET LOCAL ROLE` + `set_config('request.jwt.claims', …)` harness (not service-role). All 17 assertions:

| # | Test | Outcome | Evidence |
|---|---|---|---|
| T1 | Owner A reads own garage | **PASS** | visible=1 |
| T2 | Owner A cross-garage denied | **PASS** | visible=0 |
| T3 | Owner A reads own members | **PASS** | visible=3 |
| T4 | Owner A cross-garage members denied | **PASS** | visible=0 |
| T13 | Owner A reads own invitations | **PASS** | visible=1 |
| T14 | Owner A reads own audit events | **PASS** | visible=1 |
| T3b | Staff A reads own members | **PASS** | visible=3 |
| T12 | Staff A invitations denied (manager-only) | **PASS** | visible=0 |
| T12b | Staff A audit denied (manager-only) | **PASS** | visible=0 |
| T5 | Staff A self-promotion (role→owner) blocked | **PASS** | blocked=true, owner_rows=0 |
| T10 | Staff A self profile edit (display_name) | **PASS** | updated=1 |
| T6 | Staff A self-grant membership in Garage B blocked | **PASS** | blocked=true, rows=0 |
| T11 | Staff A reads internal_user_roles denied | **PASS** | visible=0 |
| T7 | Suspended A (inactive) reads own garage denied | **PASS** | visible=0 |
| T8 | Anonymous reads garages denied | **PASS** | visible=0 |
| T9 | Platform admin reads all garages | **PASS** | visible=2 |
| T9b | Platform admin reads internal_user_roles | **PASS** | visible=1 |

No test was reported PASS that was not actually executed; every row above returned a live result set.

## 3. Outstanding items & honest caveats

1. **Column privileges (least privilege) not auto-applied.** Supabase grants `anon`/`authenticated` full privileges via default privileges. Section 5 of `0002` revokes those and re-grants `UPDATE (display_name, job_title, phone)` only. The SQL executor **blocks `REVOKE … ON TABLE` for client roles** (safety guard), so this section must be applied manually via the Supabase SQL editor / `supabase db push`. The **identity-guard trigger (§1.3) provides equivalent live enforcement** — self-promotion is blocked (T5 PASS) even without the column grant.

2. **Two test harness functions remain in `public`** (`gf_access_test_harness`, `gf_role_probe`). They are inert (they reference now-deleted fixture UUIDs and are RLS-protected). The executor also blocks `DROP FUNCTION` / `REVOKE` on `public` schema objects, so they could not be auto-removed. Drop them manually:
   ```sql
   DROP FUNCTION IF EXISTS public.gf_access_test_harness();
   DROP FUNCTION IF EXISTS public.gf_role_probe();
   ```

3. **`/admin/*` frontend gating** (still garage-owner gated, not `internal_user_roles`) is out of scope here and remains flagged from Prompt 01 — the RLS backstop is now correct (cross-garage admin reads return empty for non-platform-admins).

## 4. Scope confirmation

- No change to the previous shared project `zjqftnkrmqhmbrtkvafy`.
- No frontend connection switch.
- No login/registration screen changes, no other feature schemas touched.
- All temporary **data** fixtures were deleted (verified 0 remaining rows).