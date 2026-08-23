# GarageFlow — Disaster Recovery & Business Continuity Plan

**Document version:** 1.0
**Date:** 9 August 2026
**Recovery owner:** GarageFlow Operations
**Review cadence:** After every major architecture change, at least every 6 months

---

## 1. Recovery Audit Summary

| Item | Status |
|---|---|
| Supabase plan | SaaS Supabase — plan and region TBC |
| Database backup type | Supabase automated daily backups |
| PITR (Point-in-Time Recovery) | **Unknown** — verify in Supabase Dashboard > Database > Backups |
| Latest verified recoverable point | See `/admin/release/recovery` for real-time status |
| Storage buckets | 3 (`project-files`, `private`, `garageflow-audio`) |
| Storage backup | **Manual only** — Supabase database backups do NOT include Storage files |
| Scheduled backup jobs | Not currently configured |
| Database migrations | Committed per-phase in `supabase/` directory |
| Deployment provider | Readdy |
| Rollback capability | Readdy version history (numeric versions) |
| Code repository | GitHub (private) |
| DNS/domain | `garageflow.uk` — provider TBC |
| External services | Supabase (auth, DB, storage, edge functions), Stripe (payments), Resend (email), Xero (accounting) |
| Restore tests | **No verified restore test completed** — this is a launch blocker |

---

## 2. Recovery Objectives (RPO/RTO)

| Asset | Target RPO | Target RTO | Meets Target? |
|---|---|---|---|
| Production database | 15 min (PITR) / 24h (daily backups) | 4 hours | Conditional — PITR status unknown |
| Customer-uploaded files (Storage) | 24 hours max | 8 hours | **NO** — no automated Storage backup |
| Application code | Every merged commit | 1 hour | Yes — Git is source of truth |
| Deployment configuration | Every approved change | 2 hours | Yes — version controlled |
| DNS/domain configuration | Every approved change | 4 hours | **NO** — manual export required |
| Critical provider settings | Every approved change | 4 hours | **NO** — manual documentation only |
| Public website | No data loss expected | 1 hour | Yes — static SPA redeploy |

### RPO vs RTO Definitions

- **RPO (Recovery Point Objective):** Maximum acceptable data loss window. If RPO is 15 minutes and a failure occurs at 14:00, the most recent recoverable point must be no earlier than 13:45.
- **RTO (Recovery Time Objective):** Target time to restore service. If RTO is 4 hours, the system must be operational within 4 hours of the failure being detected.

---

## 3. Backup Asset Register

See real-time register at `/admin/release/recovery` (owner-only). The register tracks 15 assets covering source code, database, storage, auth, migrations, configuration, edge functions, email templates, payment mappings, DNS, deployment config, legal documents, and monitoring configuration.

### Critical Gaps

1. **Storage objects** — No automated backup. Supabase PITR restores database only, not Storage files. Manual bulk export is the current process. Needs automation.
2. **PITR status unknown** — Must verify in Supabase Dashboard. If disabled, RPO defaults to daily backup frequency (24 hours).
3. **DNS records** — No automated export. Manual process only.
4. **Provider settings** — Stripe, Resend, Xero configuration not systematically backed up.
5. **No verified restore test** — This is a launch blocker per Phase 6D acceptance criteria.

---

## 4. Database Backup Strategy

### Supabase Automated Backups

- **Frequency:** Daily (if enabled on current plan)
- **Retention:** 7 days (standard)
- **PITR:** Verify status in Supabase Dashboard > Database > Backups
- **Recovery method:** Supabase Dashboard restore or support-assisted recovery

### If PITR is enabled:
- Recovery window: typically 7 days of point-in-time recovery
- Use PITR as primary recovery method
- Verify newest available recovery point weekly

### If PITR is NOT enabled:
- RPO defaults to last automated backup (up to 24 hours)
- Consider upgrading plan to enable PITR
- Implement supplementary logical export process

### Logical Export Process (To Be Implemented)

```bash
# Schema-only export
pg_dump --schema-only --no-owner --no-acl \
  "$SUPABASE_DB_URL" > garageflow_schema_$(date +%Y%m%d).sql

# Data-only export (critical tables)
pg_dump --data-only --no-owner --no-acl \
  --table=garages --table=users --table=garage_members \
  --table=customers --table=vehicles --table=jobs \
  --table=invoices --table=quotes --table=parts \
  "$SUPABASE_DB_URL" > garageflow_data_$(date +%Y%m%d).sql
```

**Requirements:**
- Run from protected server-side environment only — NEVER from browser
- Use least-privilege backup credential
- Encrypt exports before off-site storage
- Record start time, completion time, size, and checksum
- Verify export contains expected schemas and non-zero data
- Apply retention rules automatically

---

## 5. Storage Object Protection

### Current Buckets

| Bucket | Type | Public | Backup Status |
|---|---|---|---|
| `project-files` | General project files | No | Manual only |
| `private` | Private/customer uploads | No | Manual only |
| `garageflow-audio` | AI receptionist recordings | Yes | Manual only |

### Required Storage Backup Process

Since Supabase database backups do NOT include Storage files:

1. **Identify critical buckets** — `private` and `project-files` are essential
2. **Export objects** — Use Supabase Storage API or CLI to bulk download
3. **Preserve metadata** — Bucket name, object path, size, checksum, content type
4. **Encrypt at rest** — Private files must remain encrypted in backup location
5. **Store off-platform** — Independent cloud storage, separate from Supabase
6. **Verify integrity** — Checksum validation on restore
7. **Test quarterly** — Isolated restore to test bucket

### Excluded from Storage Backup

- `garageflow-audio` (temporary call recordings — documented exclusion)
- Generated exports (reproducible from source data)

---

## 6. Code & Deployment Recovery

### Source of Truth
- **Code:** GitHub repository (private)
- **Lockfile:** Committed (`package-lock.json`)
- **Migrations:** Committed in repository per phase
- **Edge functions:** Source committed, deployed to Supabase

### Deployment Rollback Procedure

1. **Identify** the failing deployment (check `/admin/release` for version history)
2. **Pause** further releases
3. **Select** the last verified stable build from Readdy version history
4. **Check** database schema compatibility — if the rollback crosses a migration boundary, a separate database recovery plan is required
5. **Roll back** application code via Readdy version history
6. **Run smoke tests:** Homepage, pricing, founding application, demo, support, login, status, health endpoints
7. **Monitor** errors and customer journeys for 30 minutes
8. **Record** the rollback in the incident system

### Database Migration Compatibility

**Critical:** Do NOT roll application code back across an incompatible database migration without a reviewed database recovery plan. If a migration added a column the old code doesn't know about, that's usually safe. If a migration dropped a column the old code needs, that requires database PITR restore.

---

## 7. Configuration & Secret Recovery

### Secret Inventory (Protected — Values Never Stored Here)

| Secret Name | Owner | Location | Rotation Procedure | Recovery Procedure |
|---|---|---|---|---|
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase | Supabase Dashboard > Project Settings > API | Generate new in Supabase Dashboard | Dashboard regeneration |
| `STRIPE_SECRET_KEY` | Stripe | Supabase Edge Function Secrets | Stripe Dashboard > Developers > API Keys | Roll new key, update all edge functions |
| `STRIPE_WEBHOOK_SIGNING_SECRET` | Stripe | Supabase Edge Function Secrets | Stripe Dashboard > Webhooks | Generate new, update webhook config |
| `RESEND_API_KEY` | Resend | Supabase Edge Function Secrets | Resend Dashboard > API Keys | Generate new, update all edge functions |
| `RESEND_FROM_DOMAIN` | Resend | Supabase Edge Function Secrets | N/A (domain, not key) | Verify DNS records, reconfigure if needed |
| `XERO_CLIENT_ID` / `XERO_CLIENT_SECRET` | Xero | Supabase Edge Function Secrets | Xero Developer Dashboard | Generate new, update OAuth config |
| `ShopifyDomain` | Shopify | Supabase Edge Function Secrets | Shopify Admin | Reconnect via Readdy integration |
| `StorefrontAccessToken` | Shopify | Supabase Edge Function Secrets | Shopify Admin | Reconnect via Readdy integration |

### Recovery Principle for Compromised Secrets

**Never restore an old secret value.** If a secret is compromised or suspected compromised, always rotate to a new value. Restoring an old exposed value is worse than having no secret at all.

---

## 8. Disaster Scenarios — Detailed Recovery Steps

### Scenario 1: Failed Frontend Deployment

- **Detection:** Build failure, console errors, blank page, 500 errors
- **Severity:** Medium (SEV3) — rollback available
- **First Action:** Verify via Readdy build logs. Identify last stable version.
- **Recovery Owner:** Developer on call
- **Method:** Readdy version history → checkout previous stable version
- **RPO:** 0 (no data loss — frontend only)
- **RTO:** < 1 hour
- **Customer Communication:** Only if customer-facing pages affected > 30 min
- **Validation:** Homepage loads, pricing renders, forms submit, login works, status page accessible
- **Escalation:** If rollback fails → contact Readdy support

### Scenario 2: Broken Database Migration

- **Detection:** Application errors after deployment, migration failure in logs
- **Severity:** High (SEV2)
- **First Action:** Pause all further deployments immediately
- **Recovery Owner:** Operations + Developer
- **Method:** Database PITR restore to pre-migration point
- **RPO:** 15 min (if PITR enabled)
- **RTO:** 2-4 hours
- **Customer Communication:** Publish status page update if > 1 hour
- **Validation:** Schema check, migration re-run in staging, smoke tests
- **Escalation:** If PITR unavailable → contact Supabase support

### Scenario 3: Accidental Row Deletion

- **Detection:** User report, data discrepancy alert, monitoring
- **Severity:** Medium (SEV3) — isolated problem
- **First Action:** Identify affected rows and scope. Do NOT restore the entire database.
- **Recovery Owner:** Operations
- **Method:** Targeted PITR restore to isolated environment → extract affected rows → verify → restore to production
- **RPO:** 15 min (PITR)
- **RTO:** 1-2 hours
- **Customer Communication:** Only affected garages, privately
- **Validation:** Row count verification, referential integrity check, affected garage workflow test
- **Escalation:** If data corruption spreads → escalate to Scenario 4

### Scenario 4: Widespread Database Corruption

- **Detection:** Multiple error reports, failed queries across tenants, monitoring alerts
- **Severity:** Critical (SEV1)
- **First Action:** Open SEV1 incident, halt all write operations, page on-call engineer
- **Recovery Owner:** Operations lead
- **Method:** Full database PITR restore to last verified clean point
- **RPO:** 15 min (PITR)
- **RTO:** 3-4 hours
- **Customer Communication:** Public status page — all garages affected, ETA provided
- **Validation:** Schema verification, RLS check, auth test, cross-garage isolation, representative workflow test, Storage metadata consistency
- **Escalation:** If Supabase support required → open priority ticket

### Scenario 5: Accidental Storage Object Deletion

- **Detection:** Broken images/files, 404s on Storage URLs, user reports
- **Severity:** High (SEV2)
- **First Action:** Identify affected buckets and objects. Check Storage backup status.
- **Recovery Owner:** Operations
- **Method:** Restore from Storage backup to isolated test bucket → verify files → copy to production
- **RPO:** 24 hours (current manual backup)
- **RTO:** 4-8 hours
- **Customer Communication:** Affected garages only, privately
- **Validation:** File checksum verification, private bucket ACL check, public URL verify
- **Escalation:** If no Storage backup exists → data may be unrecoverable

### Scenario 6: Compromised Secret

- **Detection:** Unauthorised access alert, unusual API activity, security report
- **Severity:** Critical (SEV1)
- **First Action:** Rotate the compromised credential immediately. Do NOT restore an old value.
- **Recovery Owner:** Operations lead
- **Method:** Rotate through provider dashboard. Update all dependent services (edge functions, environment variables). Verify no unauthorised changes were made while secret was compromised.
- **RPO:** 0 (rotate, don't restore)
- **RTO:** < 1 hour
- **Customer Communication:** Only if customer data potentially affected — follow security incident procedure
- **Validation:** All integrations functional, auth working, payments processing, email delivering
- **Escalation:** If customer data breach suspected → legal counsel, ICO notification assessment

### Scenario 7: Authentication Configuration Failure

- **Detection:** Login failures, redirect loops, auth callback errors
- **Severity:** High (SEV2)
- **First Action:** Verify Supabase Auth dashboard settings — redirect URLs, site URL, JWT settings
- **Recovery Owner:** Developer on call
- **Method:** Correct auth settings in Supabase Dashboard. Verify redirect URI whitelist. Check for expired JWT secrets.
- **RPO:** 0 (configuration issue, not data loss)
- **RTO:** < 1 hour
- **Customer Communication:** Public status page — "Authentication temporarily unavailable"
- **Validation:** Login flow, signup flow, password reset, session persistence, role-based access
- **Escalation:** If Supabase Auth platform issue → check Supabase status page

### Scenario 8: Payment Provider Outage (Stripe)

- **Detection:** Stripe API errors, failed checkouts, webhook delivery failures
- **Severity:** High (SEV2)
- **First Action:** Check Stripe status page. Display truthful banner: "Payment processing is temporarily unavailable. Your request has been saved."
- **Recovery Owner:** Operations
- **Method:** Business continuity mode — prevent duplicate payment attempts, queue pending operations, monitor Stripe recovery
- **RPO:** 0 (no data loss — Stripe handles transaction integrity)
- **RTO:** Provider-dependent
- **Customer Communication:** Clear status message on checkout/payment pages. Never show false success.
- **Validation:** Checkout attempts fail safely (no double charges), webhooks process backlog after recovery
- **Escalation:** If outage > 2 hours → customer email notification

### Scenario 9: Email Provider Outage (Resend)

- **Detection:** Bounce rate elevation, delivery failures, Resend dashboard alerts
- **Severity:** Medium (SEV3)
- **First Action:** Verify via Resend dashboard. Preserve all queued messages. Do NOT claim emails were sent.
- **Recovery Owner:** Operations
- **Method:** Communication queue automatically holds messages. Retry when provider recovers. Monitor delivery rate.
- **RPO:** 0 (queue preserved in database)
- **RTO:** Provider-dependent
- **Customer Communication:** No proactive communication for brief delays. If > 4 hours, update status page.
- **Validation:** Queue retry successful, delivery rate normalised, no duplicate sends
- **Escalation:** If Resend outage > 8 hours → consider fallback provider

### Scenario 10: DNS or Domain Failure

- **Detection:** Site unreachable, SSL errors, email bounce
- **Severity:** Critical (SEV1)
- **First Action:** Contact DNS provider immediately. Verify records from backup export.
- **Recovery Owner:** Operations lead
- **Method:** Restore DNS zone from exported backup. Verify A/AAAA, CNAME, MX, TXT (SPF/DKIM/DMARC) records. Monitor propagation.
- **RPO:** Last DNS export
- **RTO:** 1-4 hours (propagation dependent)
- **Customer Communication:** If > 1 hour, post via social media or alternate channel
- **Validation:** HTTPS works, www redirect works, email flows, SSL valid
- **Escalation:** If domain hijacking suspected → contact registrar immediately

### Scenario 11: Supabase Regional/Provider Outage

- **Detection:** Database unreachable, auth failures, edge function timeouts
- **Severity:** Critical (SEV1)
- **First Action:** Check Supabase status page. Post public status update. Prepare rollback plan.
- **Recovery Owner:** Operations lead
- **Method:** Wait for provider recovery (preferred) OR restore to alternative region (requires prior setup of cross-region replication)
- **RPO:** Provider-dependent
- **RTO:** Provider-dependent
- **Customer Communication:** Public status page updated immediately. Regular updates every 30 min.
- **Validation:** Database connectivity, auth flow, edge functions, RLS policies
- **Escalation:** If > 4 hours → contact Supabase enterprise support

### Scenario 12: GitHub Repository Access Loss

- **Detection:** Cannot push/pull, 404 on repository, access denied
- **Severity:** High (SEV2)
- **First Action:** Verify team member access. Check if local clones exist.
- **Recovery Owner:** Operations lead
- **Method:** Restore from local clone + Supabase-deployed edge functions. Contact GitHub support for repository access restoration.
- **RPO:** Last commit
- **RTO:** < 4 hours
- **Customer Communication:** No customer impact unless deployment needed simultaneously
- **Validation:** All branches present, CI/CD functional, team access restored
- **Escalation:** If repository permanently lost → create new repo from local clone + Supabase functions

---

## 9. Business Continuity Mode

During any provider outage, the following degraded behaviours apply:

| Provider | Degraded Behaviour | Fallback |
|---|---|---|
| Stripe | Prevent duplicate payment attempts. Show: "Payment is temporarily unavailable. Your request has been saved." | Queue pending operations. Never switch to demo/mock data. |
| Resend | Preserve messages in communication queue. Do not claim email was sent. | Retry from queue when provider recovers. Monitor delivery rate. |
| Supabase DB | Show branded message: "GarageFlow is temporarily unavailable. Our team has been alerted." | Never fabricate data. Never switch to mock data during outage. |
| Supabase Auth | Login shows safe message. Existing sessions may continue. | New auth waits for recovery. Never bypass authentication. |
| Monitoring | Status page shows "Status information unavailable" — never "All systems operational." | Labels clearly state data is stale or unavailable. |
| Public Forms | Disable submission with support alternative (email/phone). | Show support contact. Never lose submissions silently. |
| Xero | Sync paused. Pending items queued. | Retry when connection restored. No data loss. |

### Golden Rules for Business Continuity

1. **Never switch production to demo or mock data during an outage.**
2. **Never fabricate operational status — show "unavailable" honestly.**
3. **Never silently lose form submissions, payments, or customer requests.**
4. **Never bypass authentication or authorisation to "keep things running."**
5. **Never claim an action succeeded (email sent, payment processed) if the provider didn't confirm it.**

---

## 10. Restore Test Procedure

### Schedule
- **Backup freshness check:** Daily
- **Portable backup integrity:** Weekly
- **Isolated database restore test:** At least quarterly
- **Combined database + Storage recovery exercise:** At least twice yearly
- **Full DR plan review:** After every major architecture change

### Isolated Restore Test Steps

1. **Select** an approved recovery point
2. **Record** backup identifier and checksum
3. **Create** an isolated target environment (NOT production)
4. **Restore** the database to the isolated environment
5. **Restore** required Storage objects separately to test bucket
6. **Reapply** environment-specific configuration (test mode)
7. **Verify** custom roles, credentials, and RLS policies
8. **Verify** migration history and schema versions
9. **Run** row-count and referential-integrity checks
10. **Test** authentication with dedicated test accounts
11. **Test** a representative garage, customer, vehicle, and job workflow
12. **Confirm** private files remain private after restore
13. **Run** application smoke tests (homepage, pricing, forms, login, status)
14. **Measure** actual restoration time and data-loss window
15. **Record** all results as evidence
16. **Destroy** or sanitise the temporary recovery environment

### Restore Test Safety Rules

- **Never target production** with a restore test
- **Disable** outbound email from the recovery environment
- **Use Stripe test mode** — never create real charges
- **Block** webhook deliveries to the recovery environment
- **Disable** scheduled jobs until explicitly reviewed
- **Never copy** production secrets into the recovery environment

### Restore Validation Checklist

After isolated restore, verify:
- [ ] Expected schemas and tables exist
- [ ] Migration history is consistent
- [ ] RLS remains enabled
- [ ] Owner/admin policies still work
- [ ] Cross-garage data isolation still works
- [ ] Authentication accounts required for testing function correctly
- [ ] Storage metadata matches restored objects
- [ ] Private buckets remain private
- [ ] Edge functions use recovery-environment settings
- [ ] Scheduled jobs are disabled until reviewed
- [ ] Email and payment integrations remain in test/safe mode
- [ ] Public forms do not write into production
- [ ] Audit records remain intact
- [ ] No production secret was copied into an unsafe environment
- [ ] Build and smoke tests pass

---

## 11. Recovery Alerts & Monitoring

### Alert Conditions

| Alert | Condition | Severity |
|---|---|---|
| Database backup overdue | No successful backup in 25 hours | High |
| Logical export failed | Export job returns non-zero exit or empty output | High |
| Storage backup overdue | No storage backup in 7 days | Medium |
| Backup checksum failure | Checksum mismatch on verification | Critical |
| Retention below window | Backup retention < 7 days | Medium |
| Recovery asset missing owner | Asset register shows no owner | Low |
| Restore test overdue | No restore test in 90 days | High |
| RPO target missed | Last backup older than RPO window | High |
| RTO target missed | Restore time exceeds RTO target | High |
| Backup destination unavailable | Cannot access backup storage | Critical |

---

## 12. Production Restore Approval Gate

A production database restore **must never** be triggered from the browser.

Before any production restore:
1. Record the incident ID
2. Document the reason for restoration
3. Select the recovery timestamp
4. Estimate data loss
5. Confirm expected downtime
6. Verify backup integrity
7. Assess Storage recovery implications
8. Apply payment/email/webhook precautions
9. Obtain explicit owner approval
10. Prepare customer communication plan
11. Confirm rollback/escalation plan

The actual privileged restore must be executed through the Supabase Dashboard or authorised provider workflow — never from the GarageFlow admin interface.

---

## 13. Launch Blockers

The following items block launch per Phase 6D acceptance criteria:

| # | Blocker | Status |
|---|---|---|
| 1 | **No verified restore test completed** | Must complete at least one isolated restore test |
| 2 | **No automated Storage backup** | Manual backup is insufficient for RPO target |
| 3 | **PITR status unknown** | Verify in Supabase Dashboard |
| 4 | **No DNS zone export** | Manual export must be documented |
| 5 | **No provider settings backup** | Stripe/Resend/Xero config must be documented |
| 6 | **Recovery assets not in database** | Assets are hardcoded in recovery page — migrate to `recovery_assets` table |

---

## 14. Next Actions

1. **Verify PITR status** in Supabase Dashboard > Database > Backups
2. **Implement automated Storage backup** — priority (current manual process is insufficient)
3. **Run an isolated restore test** — this is the single biggest launch blocker
4. **Export DNS zone** and store securely off-platform
5. **Document provider settings** (Stripe product IDs, Resend config, Xero app registration)
6. **Migrate recovery assets** from hardcoded page data to `recovery_assets` database table
7. **Schedule quarterly restore tests** in operational calendar
8. **Add Resend API key** to Supabase Edge Function Secrets for alert delivery