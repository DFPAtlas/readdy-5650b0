import type {
  ServiceComponent, ServiceHealthCheck, PlatformIncident, IncidentUpdate,
  MaintenanceWindow, BackupRecord, RestoreDrill, OperationalRunbook, ProviderKillSwitch,
  BackgroundJob, OperationsDashboardData, PublicStatusData,
} from '@/types/operations';
import {
  DEFAULT_SERVICE_COMPONENTS, DEFAULT_KILL_SWITCHES, DEFAULT_RUNBOOK_TITLES,
} from '@/types/operations';

export const mockServiceComponents: ServiceComponent[] = DEFAULT_SERVICE_COMPONENTS.map((c, i) => ({
  id: `comp-${String(i + 1).padStart(2, '0')}`,
  componentKey: c.componentKey,
  name: c.name,
  provider: c.provider,
  category: c.category,
  publicName: c.publicName,
  publicVisible: c.publicVisible,
  currentStatus: ['garageflow_website','supabase_database','supabase_auth','customer_portal','notifications'].includes(c.componentKey)
    ? 'operational'
    : ['scheduled_jobs','email_delivery'].includes(c.componentKey)
      ? 'degraded'
      : 'unknown',
  lastCheckedAt: new Date(Date.now() - Math.floor(Math.random() * 300000)).toISOString(),
  enabled: true,
  createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
  updatedAt: new Date(Date.now() - Math.floor(Math.random() * 600000)).toISOString(),
}));

export const mockHealthChecks: ServiceHealthCheck[] = [
  { id: 'hc-01', componentId: 'comp-01', status: 'operational', checkType: 'api_query', startedAt: new Date(Date.now() - 120000).toISOString(), completedAt: new Date(Date.now() - 119000).toISOString(), responseTimeMs: 234, evidenceSource: 'edge_function', evidenceSummary: 'Website returns 200 OK', safeErrorCode: null, correlationId: 'corr-web-001', createdAt: new Date(Date.now() - 119000).toISOString(), componentName: 'GarageFlow Website' },
  { id: 'hc-02', componentId: 'comp-02', status: 'operational', checkType: 'api_query', startedAt: new Date(Date.now() - 110000).toISOString(), completedAt: new Date(Date.now() - 109000).toISOString(), responseTimeMs: 89, evidenceSource: 'edge_function', evidenceSummary: 'Database query successful', safeErrorCode: null, correlationId: 'corr-db-001', createdAt: new Date(Date.now() - 109000).toISOString(), componentName: 'Supabase Database' },
  { id: 'hc-03', componentId: 'comp-03', status: 'operational', checkType: 'api_query', startedAt: new Date(Date.now() - 100000).toISOString(), completedAt: new Date(Date.now() - 99000).toISOString(), responseTimeMs: 312, evidenceSource: 'edge_function', evidenceSummary: 'Auth admin API accessible', safeErrorCode: null, correlationId: 'corr-auth-001', createdAt: new Date(Date.now() - 99000).toISOString(), componentName: 'Supabase Auth' },
  { id: 'hc-04', componentId: 'comp-05', status: 'operational', checkType: 'api_query', startedAt: new Date(Date.now() - 90000).toISOString(), completedAt: new Date(Date.now() - 89000).toISOString(), responseTimeMs: 156, evidenceSource: 'edge_function', evidenceSummary: 'Edge functions responding', safeErrorCode: null, correlationId: 'corr-fn-001', createdAt: new Date(Date.now() - 89000).toISOString(), componentName: 'Supabase Edge Functions' },
  { id: 'hc-05', componentId: 'comp-06', status: 'degraded', checkType: 'api_query', startedAt: new Date(Date.now() - 300000).toISOString(), completedAt: new Date(Date.now() - 299000).toISOString(), responseTimeMs: 4520, evidenceSource: 'edge_function', evidenceSummary: '3 reminder runs failed in last hour', safeErrorCode: 'JOB_BACKLOG', correlationId: 'corr-jobs-001', createdAt: new Date(Date.now() - 299000).toISOString(), componentName: 'Scheduled Jobs' },
  { id: 'hc-06', componentId: 'comp-07', status: 'degraded', checkType: 'api_query', startedAt: new Date(Date.now() - 240000).toISOString(), completedAt: new Date(Date.now() - 239000).toISOString(), responseTimeMs: 1800, evidenceSource: 'edge_function', evidenceSummary: 'Delivery rate below threshold (87%)', safeErrorCode: 'DELIVERY_DEGRADED', correlationId: 'corr-email-001', createdAt: new Date(Date.now() - 239000).toISOString(), componentName: 'Email Delivery' },
];

export const mockIncidents: PlatformIncident[] = [
  {
    id: 'inc-01', incidentReference: 'INC-2026-0042', title: 'Email delivery delays for some garages',
    severity: 'sev3_medium', status: 'investigating', internalSummary: 'Multiple garages reported invoices not being delivered via email since 09:15 BST. Resend showing elevated bounce rates for the sending domain.',
    publicSummary: 'We are investigating reports of delayed email delivery affecting some garages. Invoice and reminder emails may be delayed.', impactScope: 'Approximately 15% of garages affected', startedAt: new Date(Date.now() - 14400000).toISOString(),
    detectedAt: new Date(Date.now() - 14400000).toISOString(), acknowledgedAt: new Date(Date.now() - 12600000).toISOString(),
    resolvedAt: null, incidentCommanderUserId: null, rootCauseSummary: null, correctiveActions: null,
    publicVisible: true, createdBy: null, createdAt: new Date(Date.now() - 14400000).toISOString(), updatedAt: new Date(Date.now() - 3600000).toISOString(), incidentCommanderName: 'James Wilson',
    affectedComponents: ['Email Delivery'], updateCount: 2,
  },
  {
    id: 'inc-02', incidentReference: 'INC-2026-0041', title: 'Scheduled reminder runs failing intermittently',
    severity: 'sev3_medium', status: 'identified', internalSummary: 'Cron-based reminder runs failing with timeout errors. Root cause identified as connection pool exhaustion during peak hours.',
    publicSummary: 'Some automated MOT and service reminders may be delayed. Our team has identified the cause and is implementing a fix.', impactScope: 'All garages — reminder delivery delayed',
    startedAt: new Date(Date.now() - 86400000).toISOString(), detectedAt: new Date(Date.now() - 86400000).toISOString(),
    acknowledgedAt: new Date(Date.now() - 75600000).toISOString(), resolvedAt: null,
    incidentCommanderUserId: null, rootCauseSummary: 'Connection pool exhaustion in cron job runner — pool size increased from 5 to 20, monitoring added',
    correctiveActions: '1. Increase connection pool size\n2. Add exponential backoff to retry logic\n3. Add monitoring alert at 80% pool utilisation',
    publicVisible: true, createdBy: null, createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 21600000).toISOString(), incidentCommanderName: 'Sarah Chen',
    affectedComponents: ['Scheduled Jobs'], updateCount: 3,
  },
  {
    id: 'inc-03', incidentReference: 'INC-2026-0038', title: 'Stripe webhook processing backlog',
    severity: 'sev4_low', status: 'monitoring', internalSummary: 'Brief webhook backlog resolved within 45 minutes. Root cause: Stripe API latency spike.', publicSummary: null,
    impactScope: 'No customer impact — internal processing delay only',
    startedAt: new Date(Date.now() - 172800000).toISOString(), detectedAt: new Date(Date.now() - 172800000).toISOString(),
    acknowledgedAt: new Date(Date.now() - 172000000).toISOString(), resolvedAt: null,
    incidentCommanderUserId: null, rootCauseSummary: 'Stripe API latency — processed backlog within 45 minutes',
    correctiveActions: 'Added webhook queue depth monitoring', publicVisible: false, createdBy: null,
    createdAt: new Date(Date.now() - 172800000).toISOString(), updatedAt: new Date(Date.now() - 86400000).toISOString(),
    incidentCommanderName: 'James Wilson', affectedComponents: ['Stripe Subscriptions'], updateCount: 1,
  },
  {
    id: 'inc-04', incidentReference: 'INC-2026-0032', title: 'Xero sync failures for 3 garages',
    severity: 'sev4_low', status: 'resolved', internalSummary: 'Three garages experienced Xero sync failures due to expired OAuth tokens.', publicSummary: 'Accounting sync was temporarily unavailable for a small number of garages. This has been resolved.',
    impactScope: '3 garages affected', startedAt: new Date(Date.now() - 345600000).toISOString(),
    detectedAt: new Date(Date.now() - 345600000).toISOString(), acknowledgedAt: new Date(Date.now() - 342000000).toISOString(),
    resolvedAt: new Date(Date.now() - 302400000).toISOString(),
    incidentCommanderUserId: null, rootCauseSummary: 'Token refresh window too narrow — extended from 5 to 30 minutes',
    correctiveActions: '1. Extended OAuth token refresh window\n2. Added preemptive token refresh before expiry\n3. Added monitoring for expired tokens per garage',
    publicVisible: true, createdBy: null, createdAt: new Date(Date.now() - 345600000).toISOString(),
    updatedAt: new Date(Date.now() - 302400000).toISOString(), incidentCommanderName: 'Sarah Chen',
    affectedComponents: ['Xero Synchronisation'], updateCount: 4,
  },
];

export const mockIncidentUpdates: IncidentUpdate[] = [
  { id: 'iu-01', incidentId: 'inc-01', internalMessage: 'Initial detection via monitoring — Resend webhook showing elevated bounce rate.', publicMessage: 'We are investigating reports of delayed email delivery affecting some garages.', publicVisible: true, postedBy: null, postedByName: 'James Wilson', postedAt: new Date(Date.now() - 12600000).toISOString() },
  { id: 'iu-02', incidentId: 'inc-01', internalMessage: 'Resend support confirmed issue on their side. Monitoring recovery.', publicMessage: 'Our email provider has identified the issue and is working on a resolution. We will continue to monitor.', publicVisible: true, postedBy: null, postedByName: 'James Wilson', postedAt: new Date(Date.now() - 7200000).toISOString() },
  { id: 'iu-03', incidentId: 'inc-02', internalMessage: 'Cron job logs show connection timeout errors. Investigating pool configuration.', publicMessage: 'We have identified the cause of delayed reminders and are implementing a fix.', publicVisible: true, postedBy: null, postedByName: 'Sarah Chen', postedAt: new Date(Date.now() - 43200000).toISOString() },
  { id: 'iu-04', incidentId: 'inc-02', internalMessage: 'Pool size increased. Monitoring for 24 hours before closing.', publicMessage: 'The fix has been deployed. We are monitoring to ensure reminders are delivered as expected.', publicVisible: true, postedBy: null, postedByName: 'Sarah Chen', postedAt: new Date(Date.now() - 21600000).toISOString() },
  { id: 'iu-05', incidentId: 'inc-04', internalMessage: 'Incident resolved — tokens refreshed and sync jobs reprocessed.', publicMessage: 'This incident has been resolved. All accounting syncs are operating normally.', publicVisible: true, postedBy: null, postedByName: 'Sarah Chen', postedAt: new Date(Date.now() - 302400000).toISOString() },
];

export const mockMaintenanceWindows: MaintenanceWindow[] = [
  {
    id: 'mw-01', title: 'Database index optimisation',
    internalDescription: 'Adding composite indexes to improve report query performance. Expected 5-10 minute read-only window.',
    publicDescription: 'Scheduled database maintenance on Saturday 16 August 02:00-03:00 BST. Brief read-only period expected.',
    status: 'scheduled', scheduledStartAt: '2026-08-16T01:00:00.000Z', scheduledEndAt: '2026-08-16T02:00:00.000Z',
    actualStartAt: null, actualEndAt: null, expectedImpact: 'degraded', publicVisible: true,
    createdBy: null, approvedBy: null, createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(), createdByName: 'Sarah Chen',
  },
  {
    id: 'mw-02', title: 'Edge function runtime upgrade',
    internalDescription: 'Upgrading Deno runtime for all edge functions. Individual functions will be migrated with canary deployment.',
    publicDescription: 'Planned infrastructure upgrade on Sunday 24 August 01:00-04:00 BST. Brief interruptions possible.',
    status: 'scheduled', scheduledStartAt: '2026-08-24T00:00:00.000Z', scheduledEndAt: '2026-08-24T03:00:00.000Z',
    actualStartAt: null, actualEndAt: null, expectedImpact: 'partial_outage', publicVisible: true,
    createdBy: null, approvedBy: null, createdAt: new Date(Date.now() - 43200000).toISOString(),
    updatedAt: new Date(Date.now() - 43200000).toISOString(), createdByName: 'James Wilson',
  },
];

export const mockBackupRecords: BackupRecord[] = [
  {
    id: 'backup-01', backupScope: 'full_database', provider: 'supabase', backupType: 'automated',
    environment: 'production', status: 'successful',
    startedAt: new Date(Date.now() - 3600000).toISOString(), completedAt: new Date(Date.now() - 3500000).toISOString(),
    providerReference: 'pg-backup-2026-08-08-0600', evidenceSource: 'supabase_dashboard',
    evidenceCheckedAt: new Date(Date.now() - 3000000).toISOString(),
    retentionUntil: new Date(Date.now() + 2592000000).toISOString(),
    lastVerifiedAt: new Date(Date.now() - 1800000).toISOString(),
    safeNotes: 'Automated daily backup — verified via Supabase dashboard',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'backup-02', backupScope: 'full_database', provider: 'supabase', backupType: 'manual',
    environment: 'production', status: 'successful',
    startedAt: new Date(Date.now() - 90000000).toISOString(), completedAt: new Date(Date.now() - 89900000).toISOString(),
    providerReference: 'pg-backup-2026-08-07-0600', evidenceSource: 'supabase_dashboard',
    evidenceCheckedAt: new Date(Date.now() - 89000000).toISOString(),
    retentionUntil: new Date(Date.now() + 2505600000).toISOString(),
    lastVerifiedAt: new Date(Date.now() - 88000000).toISOString(),
    safeNotes: 'Daily backup — verified manually',
    createdAt: new Date(Date.now() - 90000000).toISOString(),
  },
  {
    id: 'backup-03', backupScope: 'storage', provider: 'supabase', backupType: 'manual',
    environment: 'production', status: 'successful',
    startedAt: new Date(Date.now() - 86400000).toISOString(), completedAt: new Date(Date.now() - 86300000).toISOString(),
    providerReference: 'storage-sync-2026-08-07', evidenceSource: 'manual_verification',
    evidenceCheckedAt: new Date(Date.now() - 86200000).toISOString(),
    retentionUntil: new Date(Date.now() + 2505600000).toISOString(),
    lastVerifiedAt: new Date(Date.now() - 86000000).toISOString(),
    safeNotes: 'Manually verified — Supabase does not include Storage files in database backups',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'backup-04', backupScope: 'full_database', provider: 'supabase', backupType: 'automated',
    environment: 'production', status: 'failed',
    startedAt: new Date(Date.now() - 180000000).toISOString(), completedAt: new Date(Date.now() - 179900000).toISOString(),
    providerReference: 'pg-backup-2026-08-06-0600', evidenceSource: null,
    evidenceCheckedAt: null,
    retentionUntil: null,
    lastVerifiedAt: null,
    safeNotes: 'Automated backup failed — connection timeout. Manual backup performed instead (backup-02).',
    createdAt: new Date(Date.now() - 180000000).toISOString(),
  },
];

export const mockRestoreDrills: RestoreDrill[] = [
  {
    id: 'rd-01', drillReference: 'RDR-2026-0003', backupRecordId: 'backup-01',
    environment: 'staging', status: 'completed',
    plannedAt: new Date(Date.now() - 604800000).toISOString(),
    startedAt: new Date(Date.now() - 604700000).toISOString(),
    completedAt: new Date(Date.now() - 604200000).toISOString(),
    performedBy: null, approvedBy: null,
    databaseResult: 'pass', storageResult: 'pass', applicationResult: 'pass',
    recoveryTimeMinutes: 18, recoveryPointGapMinutes: 5,
    evidenceSummary: 'Full restore drill completed successfully. Database schema verified, auth tested, tenant isolation confirmed, storage files independently checked.',
    issuesFound: null, correctiveActions: null,
    createdAt: new Date(Date.now() - 604800000).toISOString(),
    updatedAt: new Date(Date.now() - 604200000).toISOString(),
    performedByName: 'James Wilson',
  },
  {
    id: 'rd-02', drillReference: 'RDR-2026-0002', backupRecordId: null,
    environment: 'staging', status: 'completed',
    plannedAt: new Date(Date.now() - 1209600000).toISOString(),
    startedAt: new Date(Date.now() - 1209500000).toISOString(),
    completedAt: new Date(Date.now() - 1209000000).toISOString(),
    performedBy: null, approvedBy: null,
    databaseResult: 'pass', storageResult: 'fail', applicationResult: 'pass',
    recoveryTimeMinutes: 22, recoveryPointGapMinutes: 8,
    evidenceSummary: 'Database restored successfully but storage verification failed — signed URL access returned 403 for some files. Permissions corrected.',
    issuesFound: 'Storage bucket RLS policy mismatch after restore — corrected by reapplying policy.',
    correctiveActions: '1. Added storage RLS verification to restore drill checklist\n2. Created runbook for storage permission recovery',
    createdAt: new Date(Date.now() - 1209600000).toISOString(),
    updatedAt: new Date(Date.now() - 1209000000).toISOString(),
    performedByName: 'Sarah Chen',
  },
];

export const mockRunbooks: OperationalRunbook[] = DEFAULT_RUNBOOK_TITLES.map((r, i) => ({
  id: `rb-${String(i + 1).padStart(2, '0')}`,
  title: r.title,
  componentId: r.componentKey ? `comp-${String(DEFAULT_SERVICE_COMPONENTS.findIndex(c => c.componentKey === r.componentKey) + 1).padStart(2, '0')}` : null,
  severity: r.severity,
  ownerUserId: null,
  status: i < 6 ? 'active' : i < 10 ? 'draft' : 'review_due',
  steps: '1. Verify the incident through monitoring dashboards\n2. Assess severity and impact scope\n3. Assign incident commander\n4. Open incident in GarageFlow Operations\n5. Execute provider-specific recovery steps\n6. Post public status update if applicable\n7. Monitor recovery\n8. Document root cause and corrective actions',
  escalationNotes: i < 3 ? 'Escalate to on-call engineer within 15 minutes if not resolved.\nNotify CTO if duration exceeds 1 hour.' : null,
  lastReviewedAt: i < 6 ? new Date(Date.now() - 2592000000).toISOString() : null,
  nextReviewAt: new Date(Date.now() + (i < 6 ? 7776000000 : -86400000)).toISOString(),
  version: 1,
  createdAt: new Date(Date.now() - 5184000000).toISOString(),
  updatedAt: new Date(Date.now() - 2592000000).toISOString(),
  componentName: r.componentKey ? DEFAULT_SERVICE_COMPONENTS.find(c => c.componentKey === r.componentKey)?.name : null,
  ownerName: 'Sarah Chen',
}));

export const mockKillSwitches: ProviderKillSwitch[] = DEFAULT_KILL_SWITCHES.map((ks, i) => ({
  id: `ks-${String(i + 1).padStart(2, '0')}`,
  providerKey: ks.providerKey,
  featureKey: ks.featureKey,
  displayName: ks.displayName,
  enabled: true,
  disabledReason: null,
  disabledAt: null,
  disabledBy: null,
  updatedAt: new Date(Date.now() - 86400000).toISOString(),
}));

export const mockBackgroundJobs: BackgroundJob[] = [
  { id: 'job-01', jobType: 'reminder_run', jobName: 'MOT Reminder Run', status: 'failed', queuedAt: new Date(Date.now() - 3600000).toISOString(), startedAt: new Date(Date.now() - 3500000).toISOString(), lastAttemptAt: new Date(Date.now() - 3400000).toISOString(), completedAt: null, attemptCount: 3, maxAttempts: 3, idempotencyKey: 'rem-20260808-0600', lastErrorCode: 'TIMEOUT', lastErrorMessage: 'Connection pool exhausted', correlationId: 'corr-rem-001', safePayload: null, createdAt: new Date(Date.now() - 3600000).toISOString() },
  { id: 'job-02', jobType: 'reminder_run', jobName: 'Service Reminder Run', status: 'queued', queuedAt: new Date(Date.now() - 600000).toISOString(), startedAt: null, lastAttemptAt: null, completedAt: null, attemptCount: 0, maxAttempts: 3, idempotencyKey: 'rem-20260808-0900', lastErrorCode: null, lastErrorMessage: null, correlationId: null, safePayload: null, createdAt: new Date(Date.now() - 600000).toISOString() },
  { id: 'job-03', jobType: 'communication', jobName: 'Invoice Email (GF-2026-001234)', status: 'failed', queuedAt: new Date(Date.now() - 7200000).toISOString(), startedAt: new Date(Date.now() - 7100000).toISOString(), lastAttemptAt: new Date(Date.now() - 7000000).toISOString(), completedAt: null, attemptCount: 1, maxAttempts: 3, idempotencyKey: 'comm-inv-001234', lastErrorCode: 'BOUNCE_RATE_HIGH', lastErrorMessage: 'Sending domain reputation degraded', correlationId: 'corr-email-002', safePayload: null, createdAt: new Date(Date.now() - 7200000).toISOString() },
  { id: 'job-04', jobType: 'webhook_event', jobName: 'Stripe Webhook (evt_abc123)', status: 'failed', queuedAt: new Date(Date.now() - 14400000).toISOString(), startedAt: new Date(Date.now() - 14300000).toISOString(), lastAttemptAt: new Date(Date.now() - 14200000).toISOString(), completedAt: null, attemptCount: 3, maxAttempts: 3, idempotencyKey: 'wh-evtabc123', lastErrorCode: 'SIGNATURE_VERIFY_FAILED', lastErrorMessage: 'Webhook signature verification failed', correlationId: 'corr-stripe-001', safePayload: null, createdAt: new Date(Date.now() - 14400000).toISOString() },
  { id: 'job-05', jobType: 'accounting_sync', jobName: 'Xero Sync (sync-042)', status: 'completed', queuedAt: new Date(Date.now() - 86400000).toISOString(), startedAt: new Date(Date.now() - 86300000).toISOString(), lastAttemptAt: new Date(Date.now() - 86300000).toISOString(), completedAt: new Date(Date.now() - 86200000).toISOString(), attemptCount: 1, maxAttempts: 3, idempotencyKey: 'xero-sync-042', lastErrorCode: null, lastErrorMessage: null, correlationId: null, safePayload: null, createdAt: new Date(Date.now() - 86400000).toISOString() },
];

export const mockOperationsDashboard: OperationsDashboardData = {
  overallStatus: 'degraded',
  summary: {
    activeIncidents: 2,
    degradedServices: 2,
    failedJobs: 3,
    webhookFailures: 1,
    staleHealthChecks: 5,
    disabledProviders: 0,
    upcomingMaintenance: 2,
  },
  latestBackup: mockBackupRecords[0],
  latestStorageBackup: mockBackupRecords[2],
  latestRestoreDrill: mockRestoreDrills[0],
  components: mockServiceComponents,
  activeIncidentsList: mockIncidents.filter(i => ['investigating','identified','monitoring'].includes(i.status)),
  recentChecks: mockHealthChecks,
};

export const mockPublicStatus: PublicStatusData = {
  overallStatus: 'degraded',
  components: mockServiceComponents.filter(c => c.publicVisible).map(c => ({ name: c.publicName, status: c.currentStatus })),
  activeIncidents: mockIncidents.filter(i => i.publicVisible && i.status !== 'resolved').map(i => ({
    title: i.title,
    severity: i.severity,
    status: i.status,
    publicSummary: i.publicSummary,
    updates: mockIncidentUpdates.filter(u => u.incidentId === i.id && u.publicVisible).map(u => ({ publicMessage: u.publicMessage, postedAt: u.postedAt })),
    startedAt: i.startedAt,
    resolvedAt: i.resolvedAt,
  })),
  scheduledMaintenance: mockMaintenanceWindows.filter(m => m.publicVisible).map(m => ({
    title: m.title,
    publicDescription: m.publicDescription,
    scheduledStartAt: m.scheduledStartAt,
    scheduledEndAt: m.scheduledEndAt,
    status: m.status,
  })),
  lastUpdated: new Date().toISOString(),
};