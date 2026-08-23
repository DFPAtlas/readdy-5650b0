// GarageFlow Operations — Platform monitoring, incident response, backups

export type ServiceComponentCategory = 'infrastructure' | 'application' | 'integration' | 'scheduled_jobs' | 'communication';
export type ServiceComponentStatus = 'operational' | 'degraded' | 'partial_outage' | 'major_outage' | 'maintenance' | 'unknown';
export type HealthCheckType = 'ping' | 'api_query' | 'webhook_probe' | 'manual';
export type IncidentSeverity = 'sev1_critical' | 'sev2_high' | 'sev3_medium' | 'sev4_low';
export type IncidentStatus = 'investigating' | 'identified' | 'monitoring' | 'resolved' | 'post_incident_review';
export type MaintenanceStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
export type MaintenanceImpact = 'none' | 'degraded' | 'partial_outage' | 'full_outage';
export type BackupScope = 'full_database' | 'partial_database' | 'storage' | 'configuration';
export type BackupType = 'automated' | 'manual' | 'pre_restore';
export type BackupStatus = 'pending' | 'in_progress' | 'successful' | 'failed' | 'expired';
export type RestoreDrillStatus = 'planned' | 'in_progress' | 'completed' | 'failed' | 'cancelled';
export type RunbookStatus = 'draft' | 'active' | 'review_due' | 'archived';
export type JobMonitorStatus = 'queued' | 'running' | 'retrying' | 'failed' | 'exhausted' | 'dead_letter' | 'stale' | 'completed';

export const COMPONENT_CATEGORIES: ServiceComponentCategory[] = ['infrastructure', 'application', 'integration', 'scheduled_jobs', 'communication'];

export const COMPONENT_CATEGORY_LABELS: Record<ServiceComponentCategory, string> = {
  infrastructure: 'Infrastructure',
  application: 'Application',
  integration: 'Integration',
  scheduled_jobs: 'Scheduled Jobs',
  communication: 'Communication',
};

export const SERVICE_STATUS_LABELS: Record<ServiceComponentStatus, string> = {
  operational: 'Operational',
  degraded: 'Degraded',
  partial_outage: 'Partial Outage',
  major_outage: 'Major Outage',
  maintenance: 'Maintenance',
  unknown: 'Unknown',
};

export const SERVICE_STATUS_COLORS: Record<ServiceComponentStatus, string> = {
  operational: 'bg-primary-100 text-primary-800',
  degraded: 'bg-secondary-100 text-secondary-800',
  partial_outage: 'bg-secondary-200 text-secondary-900',
  major_outage: 'bg-accent-100 text-accent-800',
  maintenance: 'bg-accent-100 text-accent-800',
  unknown: 'bg-background-200 text-foreground-600',
};

export const SERVICE_STATUS_DOT_COLORS: Record<ServiceComponentStatus, string> = {
  operational: 'bg-primary-500',
  degraded: 'bg-secondary-400',
  partial_outage: 'bg-secondary-500',
  major_outage: 'bg-accent-500',
  maintenance: 'bg-accent-500',
  unknown: 'bg-foreground-300',
};

export const INCIDENT_SEVERITY_LABELS: Record<IncidentSeverity, string> = {
  sev1_critical: 'SEV1 — Critical',
  sev2_high: 'SEV2 — High',
  sev3_medium: 'SEV3 — Medium',
  sev4_low: 'SEV4 — Low',
};

export const INCIDENT_SEVERITY_COLORS: Record<IncidentSeverity, string> = {
  sev1_critical: 'bg-accent-100 text-accent-800 border-accent-300',
  sev2_high: 'bg-secondary-200 text-secondary-900 border-secondary-400',
  sev3_medium: 'bg-secondary-100 text-secondary-800 border-secondary-200',
  sev4_low: 'bg-accent-100 text-accent-800 border-accent-300',
};

export const INCIDENT_STATUS_LABELS: Record<IncidentStatus, string> = {
  investigating: 'Investigating',
  identified: 'Identified',
  monitoring: 'Monitoring',
  resolved: 'Resolved',
  post_incident_review: 'Post-Incident Review',
};

export const INCIDENT_STATUS_COLORS: Record<IncidentStatus, string> = {
  investigating: 'bg-accent-100 text-accent-800',
  identified: 'bg-secondary-200 text-secondary-900',
  monitoring: 'bg-secondary-100 text-secondary-800',
  resolved: 'bg-primary-100 text-primary-800',
  post_incident_review: 'bg-accent-100 text-accent-800',
};

export const MAINTENANCE_STATUS_LABELS: Record<MaintenanceStatus, string> = {
  scheduled: 'Scheduled',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const MAINTENANCE_IMPACT_LABELS: Record<MaintenanceImpact, string> = {
  none: 'No Impact',
  degraded: 'Degraded Performance',
  partial_outage: 'Partial Outage',
  full_outage: 'Full Outage',
};

export const BACKUP_STATUS_LABELS: Record<BackupStatus, string> = {
  pending: 'Pending',
  in_progress: 'In Progress',
  successful: 'Successful',
  failed: 'Failed',
  expired: 'Expired',
};

export const BACKUP_SCOPE_LABELS: Record<BackupScope, string> = {
  full_database: 'Full Database',
  partial_database: 'Partial Database',
  storage: 'Storage Files',
  configuration: 'Configuration',
};

export const RESTORE_DRILL_STATUS_LABELS: Record<RestoreDrillStatus, string> = {
  planned: 'Planned',
  in_progress: 'In Progress',
  completed: 'Completed',
  failed: 'Failed',
  cancelled: 'Cancelled',
};

export const RUNBOOK_STATUS_LABELS: Record<RunbookStatus, string> = {
  draft: 'Draft',
  active: 'Active',
  review_due: 'Review Due',
  archived: 'Archived',
};

export const JOB_MONITOR_STATUS_LABELS: Record<JobMonitorStatus, string> = {
  queued: 'Queued',
  running: 'Running',
  retrying: 'Retrying',
  failed: 'Failed',
  exhausted: 'Exhausted',
  dead_letter: 'Dead Letter',
  stale: 'Stale',
  completed: 'Completed',
};

export const JOB_MONITOR_STATUS_COLORS: Record<JobMonitorStatus, string> = {
  queued: 'bg-background-200 text-foreground-700',
  running: 'bg-accent-100 text-accent-800',
  retrying: 'bg-secondary-100 text-secondary-800',
  failed: 'bg-accent-100 text-accent-800',
  exhausted: 'bg-accent-100 text-accent-800',
  dead_letter: 'bg-secondary-200 text-secondary-900',
  stale: 'bg-secondary-100 text-secondary-800',
  completed: 'bg-primary-100 text-primary-800',
};

// ---- Interfaces ----

export interface ServiceComponent {
  id: string;
  componentKey: string;
  name: string;
  provider: string;
  category: ServiceComponentCategory;
  publicName: string;
  publicVisible: boolean;
  currentStatus: ServiceComponentStatus;
  lastCheckedAt: string | null;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceHealthCheck {
  id: string;
  componentId: string;
  status: ServiceComponentStatus;
  checkType: HealthCheckType;
  startedAt: string;
  completedAt: string | null;
  responseTimeMs: number | null;
  evidenceSource: string | null;
  evidenceSummary: string | null;
  safeErrorCode: string | null;
  correlationId: string | null;
  createdAt: string;
  componentName?: string;
  componentKey?: string;
}

export interface PlatformIncident {
  id: string;
  incidentReference: string;
  title: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  internalSummary: string;
  publicSummary: string | null;
  impactScope: string | null;
  startedAt: string;
  detectedAt: string;
  acknowledgedAt: string | null;
  resolvedAt: string | null;
  incidentCommanderUserId: string | null;
  rootCauseSummary: string | null;
  correctiveActions: string | null;
  publicVisible: boolean;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
  incidentCommanderName?: string;
  affectedComponents?: string[];
  updateCount?: number;
}

export interface IncidentUpdate {
  id: string;
  incidentId: string;
  internalMessage: string;
  publicMessage: string | null;
  publicVisible: boolean;
  postedBy: string | null;
  postedByName?: string;
  postedAt: string;
}

export interface MaintenanceWindow {
  id: string;
  title: string;
  internalDescription: string;
  publicDescription: string | null;
  status: MaintenanceStatus;
  scheduledStartAt: string;
  scheduledEndAt: string;
  actualStartAt: string | null;
  actualEndAt: string | null;
  expectedImpact: MaintenanceImpact;
  publicVisible: boolean;
  createdBy: string | null;
  approvedBy: string | null;
  createdAt: string;
  updatedAt: string;
  createdByName?: string;
  affectedComponentNames?: string[];
}

export interface BackupRecord {
  id: string;
  backupScope: BackupScope;
  provider: string;
  backupType: BackupType;
  environment: string;
  status: BackupStatus;
  startedAt: string;
  completedAt: string | null;
  providerReference: string | null;
  evidenceSource: string | null;
  evidenceCheckedAt: string | null;
  retentionUntil: string | null;
  lastVerifiedAt: string | null;
  safeNotes: string | null;
  createdAt: string;
}

export interface RestoreDrill {
  id: string;
  drillReference: string;
  backupRecordId: string | null;
  environment: string;
  status: RestoreDrillStatus;
  plannedAt: string;
  startedAt: string | null;
  completedAt: string | null;
  performedBy: string | null;
  approvedBy: string | null;
  databaseResult: string | null;
  storageResult: string | null;
  applicationResult: string | null;
  recoveryTimeMinutes: number | null;
  recoveryPointGapMinutes: number | null;
  evidenceSummary: string | null;
  issuesFound: string | null;
  correctiveActions: string | null;
  createdAt: string;
  updatedAt: string;
  performedByName?: string;
  backupProviderRef?: string;
}

export interface OperationalRunbook {
  id: string;
  title: string;
  componentId: string | null;
  severity: IncidentSeverity;
  ownerUserId: string | null;
  status: RunbookStatus;
  steps: string;
  escalationNotes: string | null;
  lastReviewedAt: string | null;
  nextReviewAt: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
  componentName?: string;
  ownerName?: string;
}

export interface ProviderKillSwitch {
  id: string;
  providerKey: string;
  featureKey: string;
  displayName: string;
  enabled: boolean;
  disabledReason: string | null;
  disabledAt: string | null;
  disabledBy: string | null;
  updatedAt: string;
}

export interface BackgroundJob {
  id: string;
  jobType: string;
  jobName: string;
  status: JobMonitorStatus;
  queuedAt: string | null;
  startedAt: string | null;
  lastAttemptAt: string | null;
  completedAt: string | null;
  attemptCount: number;
  maxAttempts: number;
  idempotencyKey: string | null;
  lastErrorCode: string | null;
  lastErrorMessage: string | null;
  correlationId: string | null;
  safePayload: Record<string, unknown> | null;
  createdAt: string;
}

export interface OperationalAuditEvent {
  id: string;
  eventType: string;
  entityType: string;
  entityId: string | null;
  actorUserId: string | null;
  safeMetadata: Record<string, unknown> | null;
  correlationId: string | null;
  createdAt: string;
  actorName?: string;
}

export interface OperationsDashboardData {
  overallStatus: ServiceComponentStatus;
  summary: {
    activeIncidents: number;
    degradedServices: number;
    failedJobs: number;
    webhookFailures: number;
    staleHealthChecks: number;
    disabledProviders: number;
    upcomingMaintenance: number;
  };
  latestBackup: BackupRecord | null;
  latestStorageBackup: BackupRecord | null;
  latestRestoreDrill: RestoreDrill | null;
  components: ServiceComponent[];
  activeIncidentsList: PlatformIncident[];
  recentChecks: ServiceHealthCheck[];
}

export interface PublicStatusData {
  overallStatus: ServiceComponentStatus;
  components: Array<{
    name: string;
    status: ServiceComponentStatus;
  }>;
  activeIncidents: Array<{
    title: string;
    severity: IncidentSeverity;
    status: IncidentStatus;
    publicSummary: string | null;
    updates: Array<{
      publicMessage: string | null;
      postedAt: string;
    }>;
    startedAt: string;
    resolvedAt: string | null;
  }>;
  scheduledMaintenance: Array<{
    title: string;
    publicDescription: string | null;
    scheduledStartAt: string;
    scheduledEndAt: string;
    status: MaintenanceStatus;
  }>;
  lastUpdated: string;
}

// ---- Default components for seeding ----

export const DEFAULT_SERVICE_COMPONENTS: Array<{
  componentKey: string;
  name: string;
  provider: string;
  category: ServiceComponentCategory;
  publicName: string;
  publicVisible: boolean;
}> = [
  { componentKey: 'garageflow_website', name: 'GarageFlow Website', provider: 'Readdy', category: 'application', publicName: 'Website', publicVisible: true },
  { componentKey: 'supabase_database', name: 'Supabase Database', provider: 'Supabase', category: 'infrastructure', publicName: 'Database', publicVisible: true },
  { componentKey: 'supabase_auth', name: 'Supabase Auth', provider: 'Supabase', category: 'infrastructure', publicName: 'Authentication', publicVisible: true },
  { componentKey: 'supabase_storage', name: 'Supabase Storage', provider: 'Supabase', category: 'infrastructure', publicName: 'File Storage', publicVisible: true },
  { componentKey: 'supabase_edge_functions', name: 'Supabase Edge Functions', provider: 'Supabase', category: 'infrastructure', publicName: 'Edge Functions', publicVisible: true },
  { componentKey: 'scheduled_jobs', name: 'Scheduled Jobs', provider: 'Internal', category: 'scheduled_jobs', publicName: 'Scheduled Jobs', publicVisible: true },
  { componentKey: 'email_delivery', name: 'Email Delivery', provider: 'Resend', category: 'communication', publicName: 'Email Delivery', publicVisible: true },
  { componentKey: 'stripe_subscriptions', name: 'Stripe Subscriptions', provider: 'Stripe', category: 'integration', publicName: 'Billing & Subscriptions', publicVisible: true },
  { componentKey: 'stripe_connect_payments', name: 'Stripe Connect Payments', provider: 'Stripe', category: 'integration', publicName: 'Garage Payments', publicVisible: true },
  { componentKey: 'xero_sync', name: 'Xero Synchronisation', provider: 'Xero', category: 'integration', publicName: 'Accounting Sync', publicVisible: true },
  { componentKey: 'ai_receptionist', name: 'AI Receptionist', provider: 'GarageFlow', category: 'application', publicName: 'AI Receptionist', publicVisible: true },
  { componentKey: 'telephony', name: 'Telephony', provider: 'External', category: 'integration', publicName: 'Phone System', publicVisible: true },
  { componentKey: 'customer_portal', name: 'Customer Portal', provider: 'GarageFlow', category: 'application', publicName: 'Customer Portal', publicVisible: true },
  { componentKey: 'notifications', name: 'Notifications', provider: 'GarageFlow', category: 'communication', publicName: 'Notifications', publicVisible: true },
];

export const DEFAULT_KILL_SWITCHES: Array<{
  providerKey: string;
  featureKey: string;
  displayName: string;
}> = [
  { providerKey: 'email', featureKey: 'outbound_email', displayName: 'Outbound Email' },
  { providerKey: 'reminders', featureKey: 'automated_reminders', displayName: 'Automated Reminders' },
  { providerKey: 'stripe', featureKey: 'stripe_event_processing', displayName: 'Stripe Event Processing' },
  { providerKey: 'stripe', featureKey: 'stripe_connect_actions', displayName: 'Stripe Connect Actions' },
  { providerKey: 'xero', featureKey: 'xero_sync', displayName: 'Xero Synchronisation' },
  { providerKey: 'receptionist', featureKey: 'ai_receptionist', displayName: 'AI Receptionist' },
  { providerKey: 'telephony', featureKey: 'telephony', displayName: 'Telephony' },
  { providerKey: 'communications', featureKey: 'automated_follow_ups', displayName: 'Automated Customer Follow-ups' },
];

export const DEFAULT_RUNBOOK_TITLES: Array<{
  title: string;
  componentKey: string | null;
  severity: IncidentSeverity;
}> = [
  { title: 'Website Outage Response', componentKey: 'garageflow_website', severity: 'sev1_critical' },
  { title: 'Database Outage Response', componentKey: 'supabase_database', severity: 'sev1_critical' },
  { title: 'Authentication Failure', componentKey: 'supabase_auth', severity: 'sev1_critical' },
  { title: 'Storage Failure', componentKey: 'supabase_storage', severity: 'sev2_high' },
  { title: 'Edge Function Failure', componentKey: 'supabase_edge_functions', severity: 'sev2_high' },
  { title: 'Failed Scheduled Jobs', componentKey: 'scheduled_jobs', severity: 'sev3_medium' },
  { title: 'Email Outage', componentKey: 'email_delivery', severity: 'sev2_high' },
  { title: 'Stripe Webhook Backlog', componentKey: 'stripe_subscriptions', severity: 'sev3_medium' },
  { title: 'Stripe Connect Incident', componentKey: 'stripe_connect_payments', severity: 'sev2_high' },
  { title: 'Xero Sync Failure', componentKey: 'xero_sync', severity: 'sev3_medium' },
  { title: 'AI Receptionist or Telephony Outage', componentKey: 'ai_receptionist', severity: 'sev2_high' },
  { title: 'Data Integrity Incident', componentKey: null, severity: 'sev1_critical' },
  { title: 'Restore Coordination', componentKey: null, severity: 'sev1_critical' },
];

// ---- Recovery Asset Types ----

export type RecoveryAssetType = 'source_code' | 'database_schema' | 'database_data' | 'auth_data' | 'storage_objects' | 'storage_metadata' | 'database_migrations' | 'environment_config' | 'edge_functions' | 'email_templates' | 'payment_mapping' | 'dns_records' | 'deployment_config' | 'legal_documents' | 'monitoring_config' | 'incident_config';

export type RecoveryAssetStatus = 'protected' | 'warning' | 'failed' | 'not_configured' | 'not_verified' | 'restore_overdue';

export const RECOVERY_ASSET_TYPE_LABELS: Record<RecoveryAssetType, string> = {
  source_code: 'Source Code',
  database_schema: 'Database Schema',
  database_data: 'Database Data',
  auth_data: 'Authentication Data',
  storage_objects: 'Storage Objects',
  storage_metadata: 'Storage Metadata',
  database_migrations: 'Database Migrations',
  environment_config: 'Environment Configuration',
  edge_functions: 'Edge/Backend Functions',
  email_templates: 'Email Templates',
  payment_mapping: 'Payment Product/Price Mapping',
  dns_records: 'Domain & DNS Records',
  deployment_config: 'Deployment Configuration',
  legal_documents: 'Legal Documents',
  monitoring_config: 'Monitoring & Incident Configuration',
  incident_config: 'Incident Configuration',
};

export const RECOVERY_ASSET_STATUS_LABELS: Record<RecoveryAssetStatus, string> = {
  protected: 'Protected',
  warning: 'Warning',
  failed: 'Failed',
  not_configured: 'Not Configured',
  not_verified: 'Not Verified',
  restore_overdue: 'Restore Overdue',
};

export const RECOVERY_ASSET_STATUS_COLORS: Record<RecoveryAssetStatus, string> = {
  protected: 'bg-primary-100 text-primary-700',
  warning: 'bg-secondary-100 text-secondary-700',
  failed: 'bg-accent-100 text-accent-700',
  not_configured: 'bg-background-200 text-foreground-500',
  not_verified: 'bg-secondary-200 text-secondary-800',
  restore_overdue: 'bg-accent-100 text-accent-700',
};

export interface RecoveryAsset {
  id: string;
  assetName: string;
  assetType: RecoveryAssetType;
  productionLocation: string | null;
  backupMethod: string | null;
  backupLocation: string | null;
  backupFrequency: string | null;
  retention: string | null;
  encryptionStatus: string | null;
  lastSuccessfulBackup: string | null;
  lastVerifiedRestore: string | null;
  recoveryOwner: string | null;
  rpoMinutes: number | null;
  rtoMinutes: number | null;
  currentStatus: RecoveryAssetStatus;
  notes: string | null;
  blockers: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RecoveryDashboardData {
  overallReadiness: RecoveryAssetStatus;
  assets: RecoveryAsset[];
  latestDbBackup: BackupRecord | null;
  latestStorageBackup: BackupRecord | null;
  latestRestoreDrill: RestoreDrill | null;
  pitrEnabled: boolean | null;
  latestRecoverablePoint: string | null;
  assetsMissingOwner: number;
  assetsOutsideRpo: number;
  overdueRestoreTests: number;
  openBlockers: number;
}