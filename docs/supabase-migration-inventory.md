# GarageFlow — Supabase Migration Inventory

> **Status: INVENTORY ONLY — migration NOT started, NOT complete.**
> This document is an audit reference produced from the actual source code. It does not alter any database, deploy any edge function, copy users/data, or change business workflows.

---

## 0. Executive summary & current state

| Item | Value |
|---|---|
| **Target project** (new, dedicated) | `owlniwaytpeiiulwwusr` |
| **Previous shared project** | `zjqftnkrmqhmbrtkvafy` |
| **Live schema state of TARGET project** | **EMPTY** — 0 tables, 0 views, 0 functions, 0 triggers, 0 storage buckets (verified via `information_schema.tables/routines/triggers` and `storage.buckets`) |
| **Client `.env`** | `VITE_PUBLIC_SUPABASE_URL=https://owlniwaytpeiiulwwusr.supabase.co` (already points at the target) |
| **Edge functions in repo** | 72 (`supabase/functions/*`) |
| **Tables referenced by code** | ~250+ (grouped below) |
| **Storage buckets referenced** | 6 named + 2 default |

The codebase has been fully written against a Supabase backend. None of that schema exists in the new project yet. The entire data model, all RLS policies, all helper SQL functions (`user_garage_id()` etc.), all triggers, and all storage buckets must be recreated in `owlniwaytpeiiulwwusr` before the app can connect to it.

> **A note on scope:** The previous shared project also hosts *other products* (a "digital footprint" product using `support_tickets`/`client_id`/`project_id`/`thread_id`, a "Wedding"/"Both Sides" product using `bs_support_tickets`/`privacy_requests`/`retention_holds`, etc.). Those are **not** GarageFlow and are **out of scope** — do not copy them.

---

## 1. Core identity / garage tables (PROMPT 02 — migrate these FIRST)

These are the launch-critical identity, membership and role tables. Column lists below are inferred from the code (the authoritative DDL lives only in the old project — this is the "expected by code" contract, not a copy of existing DDL).

### 1.1 `garages`
Expected columns (from `dataClient.toCamelGarage`, `manage-invoices`, `manage-network`, admin pages):
- `id` uuid PK
- `name` text (NOTE: one admin page reads `garage_name`, see conflict 6.3)
- `slug` text
- `address` text nullable
- `phone` text nullable
- `email` text (read by `manage-portal`)
- `status` text (`active`/`inactive`) — read/updated by `manage-branches`, `team-access`
- `created_at` timestamptz

Relationships: parent of virtually every `garage_id` FK across the schema.

### 1.2 `garage_members` (canonical membership record — THE identity table)
Expected columns (from `AuthContext.loadProfile`, `dataClient.listGarageMembers`, `manage-garage-member`, `manage-garage-member-v2`):
- `id` uuid PK
- `garage_id` uuid FK → `garages.id`
- `user_id` uuid (FK to `auth.users.id`) — **canonical auth linkage**
- `role` text (`owner` | `manager` | `service_advisor` | `technician` | `reception` | `accountant` | `read_only`)
- `status` text (`invited` | `active` | `suspended` | `removed` | `expired`)
- `display_name` text
- `job_title` text nullable
- `phone` text nullable
- `invited_at` timestamptz nullable
- `joined_at` timestamptz nullable
- `temporary_access_expiry` timestamptz nullable (read by `admin/team-access`)
- `last_role_changed_at` timestamptz nullable
- `suspended_at`, `suspended_by_user_id`, `suspension_reason` nullable
- `removed_at`, `removed_by_user_id`, `removed_reason` nullable
- `created_at`, `updated_at` timestamptz

Critical invariants enforced in code (must be mirrored in RLS/constraints):
- "one active member per `(garage_id, user_id)`" (dedupe checks everywhere).
- "owner" role: exactly one active owner is enforced server-side in `manage-garage-member` (transfer checks `role='owner'` count).
- Server-side plan member limits read `garage_members` (count) + `garageflow_subscriptions`/`garage_subscriptions` plan.

### 1.3 `garage_member_invitations`
Expected columns (from `invite-garage-member`, `validate-garage-member-invitation`, `accept-garage-member-invitation`, `manage-garage-member`):
- `id` uuid PK
- `garage_id` uuid FK → `garages.id`
- `email_normalized` text
- `display_name` text
- `role` text
- `job_title` text nullable
- `status` text (`pending` | `sent` | `accepted` | `expired` | `revoked` | `superseded` | `failed`)
- `expires_at` timestamptz
- `created_by_user_id` uuid
- `send_count` int
- `sent_at`, `first_viewed_at`, `accepted_at`, `revoked_at` timestamptz nullable
- `revoked_by_user_id` uuid nullable
- `superseded_by_id` uuid nullable (self-FK)
- `provider_message_id` text nullable
- `created_at`, `updated_at` timestamptz

### 1.4 `garage_audit_events` (audit ledger reused by many features)
Expected columns: `id`, `garage_id`, `actor_user_id`, `target_user_id` nullable, `event_type`, `safe_metadata` jsonb, `created_at`.

### 1.5 `internal_user_roles` (PLATFORM-ADMIN role table — see conflict 6.2)
Expected columns: `id`, `user_id` (→ `auth.users.id`), `role` (platform-admin values, e.g. `platform_admin` / `platform_owner`).
Used by: `manage-platform-billing`, `manage-support-tickets`, `manage-reminders` (admin paths), `admin/feedback`, `admin/support`, `admin/founding/success/garage`, `manage-data-imports`.

### 1.6 `users` (LEGACY profile table — see conflict 6.1)
Expected columns: `id` (→ `auth.users.id`), `email`, `name`, `role`, `garage_id` nullable, `created_at`.
Written/read by: `dataClient.listStaff`, `manage-operations` (owner check via `users.role`), `manage-releases` (owner check), `manage-founding-applications` (`users.garage_id` update on conversion).

### 1.7 `profiles` (LEGACY profile table — see conflict 6.1)
Expected columns: `id` (→ `auth.users.id`), `email`, `name`, `role`, `garage_id`.
Read by: `AuthContext` (fallback), `invite-garage-member`, `manage-garage-member`, `manage-portal` (name lookup).

### 1.8 Legacy billing identity (see conflict 6.4)
- `garageflow_subscriptions`: `id`, `garage_id`, `plan_id`, `status`.
- `garageflow_invoices`: `id`, `garage_id`, `created_at` (+ invoice fields).
Used by: `stripe-webhook-handler`, `create-invoice-payment-link`, `accept-garage-member-invitation`, `invite-garage-member`, `dashboard/team`, `dashboard/profitability`.

---

## 2. Full table inventory by domain

> Names below are the exact table identifiers found in `.from("...")` calls and `project_plan.md`. This is the complete "expected by code" surface. Detailed DDL must be recovered from the old project per-table during migration.

### 2.1 Customers, vehicles, jobs (core CRM)
`customers`, `vehicles`, `jobs`

### 2.2 Workshop & bookings
`workshop_bookings`, `workshop_booking_events`, `garage_closures`

### 2.3 Digital job cards
`job_tasks`, `job_labour_entries`, `job_notes`, `job_attachments`, `job_status_events`, `inspection_templates`, `inspection_template_items`, `job_inspections`, `job_inspection_responses`, `job_findings`

### 2.4 Quotes & approval
`quotes`, `quote_line_items`, `quote_customer_decisions`, `quote_access_tokens`, `quote_events`

### 2.5 Parts, stock & suppliers
`parts`, `stock_locations`, `stock_bins`, `stock_balances`, `stock_movements`, `suppliers`, `supplier_parts`, `job_parts`, `purchase_orders`, `purchase_order_lines`, `goods_receipts`, `goods_receipt_items`, `delivery_discrepancies`, `supplier_returns`, `inventory_counts`, `inventory_count_items`

### 2.6 Invoicing & payments (primary schema)
`invoices`, `invoice_line_items`, `payments`, `payment_allocations`, `credit_notes`, `credit_note_line_items`, `invoice_access_tokens`, `invoice_events`, `garage_payment_accounts`, `refunds`, `invoice_disputes`, `reconciliation_exceptions`, `processed_webhook_events`, `stripe_webhook_events`

### 2.7 Platform billing (Phase 12)
`billing_plans`, `billing_prices`, `plan_features`, `addon_products`, `garage_billing_customers`, `garage_subscriptions`, `garage_subscription_items`, `platform_billing_invoices`, `billing_checkout_sessions`, `billing_webhook_events`, `billing_audit_events`, `garage_entitlements`, `garage_entitlement_overrides`

### 2.8 Customer portal, reminders & communications
`customer_portal_users`, `customer_portal_invitations`, `customer_job_updates`, `customer_documents`, `customer_messages`, `additional_work_requests`, `portal_activity`, `reminder_rules`, `reminder_rule_steps`, `vehicle_reminder_cycles`, `declined_work_follow_up`, `reminder_campaigns`, `campaign_recipients`, `reminder_runs`, `communication_templates`, `communication_queue`, `communication_deliveries`, `customer_communication_preferences`, `communication_suppressions`, `preference_tokens`

### 2.9 AI Receptionist
`ai_receptionist_settings`, `garage_phone_numbers`, `call_sessions`, `call_events`, `call_transcript_segments`, `call_recordings`, `receptionist_actions`, `receptionist_escalations`, `ai_usage_ledger`, `receptionist_knowledge_entries`

### 2.10 Reporting & analytics
`saved_reports`, `report_export_jobs`, `report_export_downloads`, `report_snapshots`, `data_quality_issues`, `analytics_targets`, `analytics_summary_cache`

### 2.11 Network / multi-location
`garage_organisations`, `organisation_locations`, `organisation_memberships`, `organisation_member_locations`, `organisation_invitations`, `organisation_audit_events`, `organisation_customer_links`, `organisation_customer_members`, `organisation_vehicle_links`, `organisation_vehicle_members`, `location_referrals`, `stock_transfers`, `stock_transfer_items`, `garage_branches`

### 2.12 Fleet & trade accounts
`fleet_accounts`, `fleet_contacts`, `fleet_drivers`, `fleet_vehicles`, `fleet_service_agreements`, `fleet_authorisation_requests`, `fleet_defect_reports`, `fleet_statements`, `fleet_statement_items`, `fleet_portal_invitations`, `fleet_portal_memberships`, `fleet_audit_events`, `fleet_cost_centres`, `fleet_authorisation_rules`, `fleet_purchase_orders`

### 2.13 Accounting / Xero
`accounting_connections`, `accounting_oauth_states`, `accounting_mappings`, `accounting_contact_links`, `accounting_record_links`, `accounting_sync_jobs`, `accounting_sync_items`, `accounting_reconciliation_issues`, `accounting_sync_attempts`

### 2.14 Safety & compliance (26 tables)
`risk_assessments`, `risk_assessment_hazards`, `coshh_substances`, `coshh_assessments`, `coshh_assessment_versions`, `coshh_location_assignments`, `coshh_review_events`, `workshop_equipment`, `equipment_inspections`, `equipment_inspection_items`, `daily_workshop_checks`, `daily_check_items`, `training_types`, `staff_training_records`, `equipment_authorisations`, `safety_incidents`, `safety_incident_people`, `safety_incident_events`, `safety_incident_evidence`, `safety_actions`, `safety_documents`, `safety_staff_acknowledgements`, `emergency_info`, `safety_audit_events`, `safety_checklist_templates`, `safety_checklist_template_items`

### 2.15 Operations & incident response
`service_components`, `service_health_checks`, `platform_incidents`, `incident_updates`, `maintenance_windows`, `restore_drills`, `operational_runbooks`, `provider_kill_switches`, `operational_audit_events`, `backup_records`

### 2.16 Release readiness
`release_versions`, `release_test_cases`, `release_test_runs`, `release_test_results`, `release_issues`, `release_gates`, `release_decisions`, `release_evidence_files`

### 2.17 Technician workspace (Phase 7S)
`inspection_template_sections`, `inspection_media`, `time_correction_requests`, `inspection_estimate_links`

### 2.18 Privacy / GDPR (Phase 7T — `gf_*` prefix)
`gf_privacy_data_map`, `gf_privacy_requests`, `gf_privacy_request_records`, `gf_privacy_exports`, `gf_identity_evidence`, `gf_privacy_rectifications`, `gf_erasure_reviews`, `gf_deletion_manifests`, `gf_retention_rules`, `gf_retention_holds`, `gf_retention_runs`, `gf_consent_events`, `gf_privacy_policy_versions`, `gf_privacy_incidents`, `gf_tenant_closures`

### 2.19 AI Workshop Assistant (Phase 7P — `gf_ai_*`)
`gf_ai_provider_configs`, `gf_ai_conversations`, `gf_ai_messages`, `gf_ai_drafts`, `gf_ai_knowledge_documents`, `gf_ai_usage`

### 2.20 Integrations, API keys & webhooks
`api_keys`, `webhook_endpoints`, `webhook_events`, `webhook_deliveries`

### 2.21 Data imports
`garage_import_batches`, `garage_import_rows`, `garage_import_events`

### 2.22 Founding & onboarding
`founding_garage_applications`, `founding_application_events`, `founding_application_notes`, `founding_follow_up_tasks`, `founding_invitations`, `leads`, `garage_onboarding`, `garage_onboarding_steps`, `garage_onboarding_events`

### 2.23 Feedback & support
`product_feedback`, `feedback_comments`, `feature_requests`, `feature_request_supporters`, `gf_support_tickets`, `gf_support_ticket_messages`

### 2.24 Customer success & misc
`garage_health_snapshots`, `garage_success_milestones`, `garage_check_ins`, `customer_success_actions`, `garage_announcements`, `garage_announcement_reads`, `user_help_progress`

---

## 3. Edge function inventory (72 total)

Each function's client-library convention (service-role vs user-context) is noted because the "which key does it read" behaviour affects the secret-set you must provision.

### 3.1 Auth / membership
| Function | Auth model | Secrets | Tables touched |
|---|---|---|---|
| `invite-garage-member` | service role | RESEND | garage_members, garage_member_invitations, garages, profiles, garageflow_subscriptions, garage_audit_events |
| `invite-garage-member-v2` | service role | RESEND | same |
| `resend-garage-member-invitation` | service role | RESEND | garage_member_invitations, garages, garage_audit_events |
| `revoke-garage-member-invitation` | service role | — | garage_member_invitations, garage_audit_events |
| `validate-garage-member-invitation` | service role | — | garage_member_invitations, garages |
| `accept-garage-member-invitation` | service role | — | garage_member_invitations, garage_members, garageflow_subscriptions, garage_audit_events |
| `manage-garage-member` | service role | — | garage_members, garage_member_invitations, profiles, garage_audit_events |
| `manage-garage-member-v2` | service role | — | garage_members, garage_member_invitations, profiles, garage_audit_events |

### 3.2 Workshop & jobs
| Function | Auth model | Secrets | Notes |
|---|---|---|---|
| `create-workshop-booking` | service role | — | — |
| `update-workshop-booking` | service role | — | — |
| `cancel-workshop-booking` | service role | — | — |
| `manage-booking-status` | service role | — | — |
| `create-job-card` | user context (anon key + Bearer) | — | re-derives garage from membership |
| `manage-job-status` | user context | — | — |
| `manage-job-timer` | user context | — | — |
| `manage-job-tasks` | user context | — | — |
| `manage-job-inspections` | user context | — | — |
| `manage-job-findings` | user context | — | — |

### 3.3 Quotes
`send-customer-quote` (user + RESEND), `validate-customer-quote` (anon), `respond-customer-quote` (anon)

### 3.4 Parts, stock, PO
`manage-parts`, `manage-stock`, `manage-purchase-orders`, `receive-delivery` (all service role)

### 3.5 Invoicing & payments (Stripe Connect)
`manage-invoices` (user context), `garage-stripe-connect` (user context, STRIPE), `create-customer-checkout` (STRIPE), `manage-customer-payments` (STRIPE), `create-invoice-payment-link` (STRIPE, legacy `garageflow_invoices`), `validate-invoice-token` (anon)

### 3.6 Stripe webhooks
| Function | Secret (webhook) | Idempotency table |
|---|---|---|
| `stripe-webhook-garage` | `STRIPE_WEBHOOK_SECRET` | `processed_webhook_events` |
| `stripe-webhook-handler` | `STRIPE_WEBHOOK_SECRET` | `stripe_webhook_events` (legacy `garageflow_subscriptions`/`garageflow_invoices`) |
| `stripe-connect-webhook` | `STRIPE_CONNECT_WEBHOOK_SECRET` | `stripe_webhook_events` |
| `stripe-platform-billing-webhook` | `STRIPE_PLATFORM_WEBHOOK_SECRET` (fallback `STRIPE_WEBHOOK_SECRET`) | `billing_webhook_events` |

### 3.7 Platform billing
`manage-platform-billing` (STRIPE), `create-platform-subscription-checkout` (STRIPE), `create-platform-customer-portal` (STRIPE), `provision-stripe-catalog` (STRIPE), `create-subscription-checkout` (STRIPE, legacy)

### 3.8 Portal, reminders, communications
`manage-portal`, `validate-portal-invitation`, `manage-reminders`, `manage-communications`

### 3.9 AI Receptionist
`manage-receptionist`, `receptionist-webhook`, `receptionist-simulator`

### 3.10 Analytics / reports / exports
`manage-analytics`, `manage-reports`, `manage-report-exports` (uses `private` bucket)

### 3.11 Network / fleet / accounting / safety
`manage-network`, `network-stock-transfer`, `manage-fleet`, `fleet-portal`, `manage-accounting`, `accounting-xero-oauth` (XERO secrets), `manage-safety`

### 3.12 Operations / release / integrations / AI / privacy / support / tech
`manage-operations`, `manage-releases` (uses `release-evidence` bucket), `manage-integrations`, `manage-ai-assistant` (GF_AI_PROVIDER_KEY), `manage-privacy` (`privacy-exports` + `identity-evidence` buckets), `manage-support-tickets`, `manage-tech-workspace` (`inspection-media` bucket), `api-gateway`

### 3.13 Platform plumbing
`manage-branches`, `manage-data-imports` (`garage-imports` bucket), `manage-onboarding`, `manage-founding-applications`, `submit-public-enquiry` (RESEND), `health-check`

---

## 4. Storage buckets & access rules

| Bucket | Public? | Written by | Notes / access requirement |
|---|---|---|---|
| `public` (default) | yes | — | default; verify nothing sensitive lands here |
| `private` (default) | no | `manage-report-exports` | CSV exports; needs garage-scoped path + signed URL only |
| `garage-imports` | no | `manage-data-imports` | upload spreadsheets; tenant-scoped path |
| `inspection-media` | no | `manage-tech-workspace` | signed URLs; must be tenant-scoped (see problem 4.4) |
| `privacy-exports` | no | `manage-privacy` | GDPR data-subject exports; signed URL, expiring |
| `identity-evidence` | no | `manage-privacy` | ID documents; private, tenant-scoped, expiring signed URL |
| `release-evidence` | no | `manage-releases` | UAT evidence files |

**Access-rule requirement (from project intent):** every bucket must enforce garage isolation — object paths must be prefixed with `garage_id` and policies must constrain access to the caller's garage. Phase 7T explicitly flags that the current storage policies "lack garage isolation" (see 6.5).

---

## 5. Authentication flows, roles & platform-admin checks

### 5.1 Auth flows (all Supabase Auth)
- **Garage staff login** `/login` → `signInWithPassword`
- **Signup / trial** `/signup` → `signUp` + `signInWithPassword`
- **Staff login** `/staff-login` → `signInWithPassword`
- **Customer login** `/customer-login` → `signInWithOtp` (magic link)
- **Password reset** `/forgot-password`, `/reset-password`
- **OAuth callback** `/auth/callback`
- **Token-based public links (magic, no login):** team invite `/team-invite/:token`, portal invite `/portal/invite/:token`, fleet invite `/fleet/invite/:token`, customer quote `/quote/:token`, customer invoice `/invoice/:token`, preference centre `/preferences/:token`

### 5.2 Identity resolution order (`AuthContext.loadProfile`)
1. `garage_members` (`user_id` + `status='active'`) → canonical
2. `customer_portal_users` (`auth_user_id` + `status='active'`)
3. `fleet_portal_memberships` (`auth_user_id` + `status='active'`)
4. `profiles` (fallback)

### 5.3 Roles
- **App `Role`**: `owner` | `manager` | `staff` | `customer`
- **Garage `GarageRole`**: `owner` | `manager` | `service_advisor` | `technician` | `reception` | `accountant` | `read_only`
- **Org roles**: `network_owner`, `network_admin`, `regional_manager`, `location_manager`, `network_accountant`, `location_staff`

### 5.4 Platform-administrator check (MUST be fixed during migration — see 6.2)
`/admin/*` routes are all gated in `router/config.tsx` by `allowedRoles={["owner"]}` (i.e. **garage owner**, not platform admin). A few functions/pages additionally check `internal_user_roles` (`manage-platform-billing`, `manage-support-tickets`, `manage-reminders`, admin feedback/support pages). Two functions (`manage-operations`, `manage-releases`) instead read `users.role` for the "owner" check. This is an inconsistent, role-confused access model that must be normalised to `internal_user_roles` before launch.

---

## 6. Conflicting expectations & known audit problems

> These are **flagged for resolution**, not silently "fixed" here — per scope this inventory does not change behaviour.

### 6.1 Two user profile tables: `users` vs `profiles`
Both carry `id`, `email`, `name`, `role`, `garage_id`. `AuthContext` falls back to `profiles`; `manage-operations`/`manage-releases` read `users.role` for owner checks; `invite-garage-member`/`manage-garage-member` read `profiles.email`; `manage-founding-applications` writes `users.garage_id`. **Conflict:** which is canonical? Risk of two divergent role/garage sources. Recommend: canonical identity = `auth.users` + `garage_members`; treat `users`/`profiles` as legacy and consolidate or drop.

### 6.2 User-editable roles / platform-admin confusion
- `auth.users.raw_user_meta_data->>'garage_id'` was historically **user-editable** and fed the `user_garage_id()` helper (see 6.6). Phase 7U already rewrote this to read `garage_members`, but the fix must be re-applied in the new project.
- `/admin/*` gated by **garage owner**, not a platform-admin role — any garage owner can reach admin screens (frontend), while the backend is inconsistently protected by `internal_user_roles` (some functions) vs `users.role` (others). This is a security gap, not a cosmetic one.

### 6.3 Missing/inconsistent columns (invoice & payment)
- **`invoices` vs `garageflow_invoices`**: `manage-invoices` + Stripe Connect webhooks + `manage-customer-payments` write `invoices`; `create-invoice-payment-link` + `stripe-webhook-handler` + `profitability` dashboard read/write `garageflow_invoices`. Two parallel ledgers.
- **`garage_subscriptions` vs `garageflow_subscriptions`**: same split-brain for subscriptions.
- `manage-accounting` reads `invoices.issuer_id` and `invoices.total_minor`; `manage-invoices` writes `created_by` and `net_total_minor`/`gross_total_minor`. Potential missing columns.
- `manage-analytics` reads `invoice_line_items.type` and `cost_minor`; `dataClient` and `manage-invoices` use `line_type` and `*_minor`. Column-name mismatch.
- `garages.garage_name` (admin founding-success page) vs `garages.name` (everywhere else). Column-name mismatch.
- `jobs` has legacy pence fields (`parts_cost_pence`, `labour_cost_pence`, `invoice_amount_pence`) alongside the `*_minor` integer convention used everywhere else.
- `founding_garage_applications.garage_id` vs `.converted_garage_id` — two different FK shapes read by different pages.

### 6.4 Recursive `garage_members` RLS (`user_garage_id()`)
The tenant-isolation helper `user_garage_id()` is a `SECURITY DEFINER` function referenced by ~38 RLS policies. Phase 7U rewrote it to read canonical `garage_members` (instead of user-editable metadata). **Risk:** if `garage_members`' own RLS policy references `user_garage_id()`, you get infinite recursion. The new project must define `user_garage_id()` with a safe `search_path`, `PUBLIC` revoked, and a **non-recursive** `garage_members` policy (e.g. based on the JWT `sub` claim, not the membership table itself).

### 6.5 Storage policies lacking garage isolation
Confirmed buckets (`private`, `garage-imports`, `inspection-media`, `privacy-exports`, `identity-evidence`, `release-evidence`) do not currently enforce garage-scoped object access in a way that is provably tenant-isolated. Migration must add per-bucket garage-scoped policies.

### 6.6 Backend handlers trusting caller-supplied garage IDs
Most `manage-*` functions correctly re-derive `garage_id` from the authenticated `garage_members` record. However several paths accept `garageId`/`garage_id`/`organisationId` from the request body and use it directly:
- `manage-portal` (invite, timeline, history, documents, messages, publish-update actions)
- `manage-accounting` (admin actions)
- `manage-network` / `manage-branches` (admin create/attach/detach)
- `api-gateway` (resolves garage from caller-supplied `api_keys`, not auth)

The RLS layer is the real backstop; because `user_garage_id()` was historically reading user-editable metadata, all of these were implicitly vulnerable. Migration must confirm each handler re-derives tenant from auth (not body) and that RLS is correct.

---

## 7. Required secrets (NAMES ONLY — no values)

### 7.1 Supabase runtime (edge functions)
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_ANON_KEY`
- `VITE_PUBLIC_SUPABASE_URL` (also read by some functions: `fleet-portal`, `manage-data-imports`, `manage-fleet`, `manage-branches`)
- `VITE_PUBLIC_SUPABASE_ANON_KEY`

> **Naming conflict to normalise:** most functions read `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY`, but `fleet-portal`, `manage-data-imports`, `manage-fleet`, `manage-branches` read `VITE_PUBLIC_SUPABASE_URL`. Both spellings must exist (or be unified) in the target project's function secrets.

### 7.2 Stripe
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET` (garage + legacy handler)
- `STRIPE_PLATFORM_WEBHOOK_SECRET` (platform billing; falls back to `STRIPE_WEBHOOK_SECRET`)
- `STRIPE_CONNECT_WEBHOOK_SECRET`

> **Note:** three distinct webhook functions each need their own signing secret. Confirm they are provisioned as three distinct values (not all sharing `STRIPE_WEBHOOK_SECRET`).

### 7.3 Email (Resend)
- `RESEND_API_KEY`
- `RESEND_FROM_DOMAIN`
- `GARAGEFLOW_PUBLIC_URL` (fallback `PUBLIC_SITE_URL`) — base URL for magic links/emails

### 7.4 Xero (accounting)
- `XERO_CLIENT_ID`
- `XERO_CLIENT_SECRET`
- `XERO_REDIRECT_URI`
- `ACCOUNTING_ENCRYPTION_SECRET`

### 7.5 AI provider
- `GF_AI_PROVIDER_KEY`

### 7.6 Client (`.env`, already present)
- `VITE_PUBLIC_SUPABASE_URL` ✓
- `VITE_PUBLIC_SUPABASE_ANON_KEY` ✓

---

## 8. Hardcoded references to the previous project

The following files contain a **hardcoded** URL to `zjqftnkrmqhmbrtkvafy.supabase.co` and must be rewritten to use `import.meta.env.VITE_PUBLIC_SUPABASE_URL` (or the new project URL) during migration:

1. `src/pages/admin/data-imports/page.tsx`
2. `src/pages/admin/founding/detail/page.tsx`
3. `src/pages/admin/founding/page.tsx` (two occurrences)
4. `src/pages/dashboard/page.tsx`
5. `src/pages/dashboard/settings/data-import/[batchId]/page.tsx`
6. `src/pages/dashboard/settings/data-import/page.tsx`
7. `src/pages/demo/page.tsx`
8. `src/pages/founding/accept/page.tsx`
9. `src/pages/founding-application/page.tsx`
10. `src/pages/onboarding/page.tsx`
11. `src/pages/support/components/SupportSectionsB.tsx`

Also: `docs/production-deployment-guide.md` line 354 documents the old project ref (`zjqftnkrmqhmbrtkvafy`) and should be updated.

The `.env` file already points at the target (`owlniwaytpeiiulwwusr`), so `dataClient.ts`/`dataClientSupport.ts`/`supabase.ts` (which build URLs from the env var) are already correct.

---

## 9. Launch-critical vs optional

### Launch-critical (migrate + verify before go-live)
- **Identity & auth:** `garages`, `garage_members`, `garage_member_invitations`, `garage_audit_events`, `internal_user_roles`, `users`/`profiles` (consolidate), Supabase Auth config (email/password, OTP, redirect URLs).
- **Core CRM:** `customers`, `vehicles`, `jobs`.
- **Workshop:** `workshop_bookings`, `workshop_booking_events`, `garage_closures`.
- **Job cards:** `job_tasks`, `job_labour_entries`, `job_notes`, `job_attachments`, `job_status_events`, inspections/findings tables.
- **Invoicing & payments:** `invoices`, `invoice_line_items`, `payments`, `payment_allocations`, `credit_notes`, `credit_note_line_items`, `invoice_access_tokens`, `invoice_events`, `garage_payment_accounts`, `processed_webhook_events` + Stripe Connect functions/secrets.
- **Billing:** `billing_plans`, `billing_prices`, `plan_features`, `addon_products`, `garage_billing_customers`, `garage_subscriptions`, `garage_subscription_items`, `platform_billing_invoices`, `billing_checkout_sessions`, `billing_webhook_events`, `billing_audit_events`, `garage_entitlements`.
- **Founding/onboarding:** `founding_*`, `leads`, `garage_onboarding*`.
- **Email:** Resend secrets + invitation/quote/invoice send functions.
- **Quotes (customer approval path).**
- **Customer portal + reminders + communications** (core engagement).
- **RLS on every tenant-scoped table + `user_garage_id()` helper (non-recursive).**

### Optional / can follow after launch
- AI Receptionist (`call_sessions`, `ai_receptionist_settings`, telephony webhook).
- Safety & compliance (26 tables).
- Operations & incident response.
- Release readiness.
- Network / multi-location.
- Fleet & trade accounts.
- Accounting / Xero sync.
- AI Workshop Assistant (`gf_ai_*`).
- Privacy / GDPR (`gf_*`).
- Data imports.
- Feedback / feature requests / support tickets (`product_feedback`, `gf_support_tickets`, …).

---

## 10. Ordered migration checklist

> Acceptance = checklist + core identity tables identified. **Migration is NOT complete.**

1. **Provision the target project** (`owlniwaytpeiiulwwusr`): enable Supabase Auth, set site URL + redirect URLs (login, signup, customer-login, auth/callback, team-invite, portal invite, fleet invite, quote, invoice, preferences).
2. **Recreate secrets** (names only, §7) in the target — resolve the `SUPABASE_URL` vs `VITE_PUBLIC_SUPABASE_URL` split and the three distinct Stripe webhook secrets.
3. **Create the helper SQL**: `user_garage_id()` (SECURITY DEFINER, safe `search_path`, `PUBLIC` revoked, reads `garage_members` **non-recursively**), plus any sequence/trigger helpers.
4. **Migrate core identity tables first** (§1): `garages`, `garage_members`, `garage_member_invitations`, `garage_audit_events`, `internal_user_roles`; resolve `users`/`profiles` consolidation (§6.1).
5. **Migrate launch-critical domain tables** (§9) with correct columns — resolve invoice/subscription split-brain and column-name mismatches (§6.3) before writing RLS.
6. **Apply RLS to every tenant table** scoped to `user_garage_id()`/`garage_members`, with `PUBLIC` revoked on helper functions.
7. **Migrate storage buckets** (§4) with garage-scoped object paths + access policies (§6.5).
8. **Deploy the 72 edge functions** (§3) with correct secret names + JWT verification (public webhook receivers `verify_jwt=false`).
9. **Fix hardcoded project refs** (§8, 11 files + 1 doc).
10. **Normalise platform-admin gating** to `internal_user_roles` (replace garage-owner `/admin/*` gating + `users.role` checks) (§6.2).
11. **Verify caller-supplied garage-ID trust** in `manage-portal`, `manage-accounting`, `manage-network`, `manage-branches`, `api-gateway` (§6.6).
12. **Stripe/email/webhook config** (§7.2–7.4): reconnect Stripe Connect + platform billing webhooks, re-verify Resend domain, re-connect Xero OAuth.
13. **Smoke-test** auth, team invite accept, invoice create→pay→webhook, customer portal, quote approval, reminder send.
14. **Only then** migrate optional domains (§9) in the order listed.

---

## 11. What this document is NOT

- It does **not** claim migration is complete.
- It does **not** alter the previous shared project or copy its full schema/users/data.
- It does **not** redesign pages or change business workflows.
- It records the **code-expected** contract and flags conflicts for resolution — it does not resolve them.