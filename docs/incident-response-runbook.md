# GarageFlow — Incident Response Runbook

## Severity definitions

| Severity | Definition | Response time | Update frequency |
|---|---|---|---|
| **SEV1 — Critical** | Widespread outage, confirmed data exposure, or payment/security-critical failure. All customers affected. | Immediate (within 15 minutes) | Every 30 minutes |
| **SEV2 — High** | Major customer journey unavailable with no acceptable workaround. Significant portion of users affected. | Within 30 minutes | Every 1 hour |
| **SEV3 — Medium** | Degraded feature with a workaround. Limited user impact. | Within 2 hours | Every 4 hours |
| **SEV4 — Low** | Limited non-critical issue. Minimal or no user impact. | Within 1 business day | On resolution |

A suspected data or security incident must not be publicly described in detail until reviewed by an authorised owner.

## Incident lifecycle

```
investigating → identified → monitoring → resolved
```

1. **investigating** — The incident has been detected and is being actively investigated. Root cause is not yet known.
2. **identified** — Root cause has been identified. A fix or mitigation is being implemented.
3. **monitoring** — The fix has been deployed. Monitoring to confirm recovery and ensure no regression.
4. **resolved** — The incident is confirmed resolved. Post-incident review to follow.

Only incidents explicitly marked `publicVisible: true` appear on the `/status` page.

## Incident response workflow

### 1. Confirm the alert is genuine
- Check the monitoring dashboard at `/admin/operations/monitoring`
- Verify the health check endpoint: `GET /functions/v1/health-check`
- Check the readiness endpoint: `GET /functions/v1/health-check/ready`
- Review recent deployments at `/admin/release`
- Check the public status page at `/status`

### 2. Identify affected production components
- Check service health at `/admin/operations/health`
- Review the affected component category (infrastructure, application, integration, scheduled_jobs, communication)
- Check kill switches at `/admin/operations/providers` — ensure no provider has been accidentally disabled

### 3. Assign an incident owner
- The incident commander is responsible for coordinating the response
- Record the commander in the incident record at `/admin/operations/incidents`

### 4. Set severity
- Use the severity definitions above
- Severity can be adjusted as more information becomes available

### 5. Create an incident record
- Navigate to `/admin/operations/incidents`
- Create a new incident with:
  - Title (clear, descriptive)
  - Severity
  - Internal summary (all known details)
  - Affected components
  - Started time and detected time

### 6. Publish a safe status update when customers are affected
- If the incident is `publicVisible`, add a public update
- Keep public messages factual and calm
- Never include internal diagnostic information, stack traces, or customer data in public updates
- Never speculate about root cause before it is confirmed
- Do not promise a resolution time unless it is genuinely known

### 7. Mitigate or roll back the failing deployment
- Check if the incident correlates with a recent deployment (check `/admin/release`)
- If a deployment is the likely cause, roll back to the previous stable version
- Use kill switches (`/admin/operations/providers`) to disable problematic provider integrations if needed
- The rollback procedure:
  1. Identify the previous stable build version from release records
  2. Deploy the previous version through the normal deployment pipeline
  3. Verify recovery via health checks
  4. Update the incident record

### 8. Monitor recovery
- Watch the monitoring dashboard for error rate reduction
- Verify health checks return healthy
- Test affected customer journeys
- Keep the incident status as `monitoring` until confident of full recovery

### 9. Resolve the incident
- Set status to `resolved`
- Add a resolution summary
- Add a public update if the incident was visible on the status page
- Record root cause (if known) and corrective actions

### 10. Complete a short post-incident review
- Document: what happened, why it happened, how it was detected, how it was resolved, and what prevents recurrence
- Add preventive actions as tasks or create a release issue at `/admin/release/issues`
- Update relevant runbooks at `/admin/operations/runbooks`

## Alert handling

### What alerts cover
- Production website unavailable for consecutive checks
- Readiness endpoint failing
- Significant increase in frontend errors
- Repeated authentication callback failures
- Public application or support forms failing
- Payment journey failures above safe threshold
- Critical backend error
- TLS certificate approaching expiry (< 14 days)
- Monitoring data becoming stale (> 15 minutes without refresh)
- Alert delivery itself failing

### Deduplication rules
- Open one incident per continuing issue — do not create duplicates
- Update the existing incident while the issue continues
- Send a recovery notification when service returns
- Avoid one email per repeated error
- Use the idempotency key system to prevent duplicate records
- Add a 30-minute cooldown before repeating unresolved alerts

### Alert message format
- Severity level
- Affected component(s)
- First detected time
- Most recent detection time
- Environment (production/staging)
- Build version
- Safe reference ID
- Link to the monitoring page
- Recommended first action

Never include secrets, tokens, personal data, or full stack traces in alerts.

## Rollback procedure

1. Open the release dashboard at `/admin/release`
2. Identify the current version and the previous stable version
3. Deploy the previous version through the normal deployment pipeline
4. Verify recovery:
   - Run `GET /functions/v1/health-check` — expect 200
   - Run `GET /functions/v1/health-check/ready` — expect 200
   - Load the homepage and verify it renders correctly
   - Test a representative customer journey
5. Update the incident record with the rollback confirmation
6. Create a release issue for the failed deployment

## Contact escalation

| Escalation level | When | Action |
|---|---|---|
| SEV4 | During business hours | Resolve via normal workflow |
| SEV3 | Any time | Notify owner within 2 hours if unresolved |
| SEV2 | Any time | Notify owner within 30 minutes. Escalate to CTO if unresolved after 1 hour |
| SEV1 | Immediate | All-hands response. Notify owner immediately. Escalate to CTO within 15 minutes. Consider external communication if customer data is affected |

## Health check endpoints

| Endpoint | Purpose | Expected response |
|---|---|---|
| `GET /functions/v1/health-check` | Liveness — confirms the function is responding | 200 with `{ status: "healthy" }` |
| `GET /functions/v1/health-check/ready` | Readiness — confirms critical dependencies | 200 if healthy, 503 if database or config unavailable |

Both endpoints return build version and timestamp. Neither exposes credentials, connection strings, or internal hostnames.

## Post-incident review template

1. **Incident reference**: INC-YYYY-NNNN
2. **Title**: [Brief description]
3. **Severity**: [SEV1/SEV2/SEV3/SEV4]
4. **Duration**: [Start] to [Resolved] ([X] hours [Y] minutes)
5. **What happened**: [Factual description of the incident]
6. **Why it happened**: [Root cause analysis]
7. **How it was detected**: [Alert, customer report, monitoring dashboard, etc.]
8. **How it was resolved**: [Steps taken to resolve]
9. **Customer impact**: [Who was affected and how]
10. **What prevents recurrence**:
    - [Preventive action 1]
    - [Preventive action 2]
11. **Related issues/releases**: [Links]
12. **Review completed by**: [Name]
13. **Review date**: [Date]

---

*This runbook is maintained as part of the GarageFlow operational documentation. Review at least quarterly or after any SEV1/SEV2 incident.*