// Privacy, data-rights and retention control types for GarageFlow.

export type DataMapStatus = 'draft' | 'reviewed' | 'retired';
export type PrivacyRequestType = 'access' | 'rectification' | 'erasure' | 'restriction' | 'portability' | 'objection' | 'marketing_opt_out' | 'other';
export type PrivacyRequestStatus = 'received' | 'identity_check' | 'searching' | 'review' | 'response_ready' | 'completed' | 'paused_for_clarification' | 'refused' | 'cancelled';
export type IdentityVerificationStatus = 'pending' | 'in_progress' | 'verified' | 'failed';
export type ErasureAction = 'retain' | 'anonymise' | 'delete';
export type RetentionRuleStatus = 'draft' | 'active' | 'paused' | 'retired';
export type ConsentChannel = 'email' | 'sms' | 'telephone';
export type ConsentPurpose = 'service_messages' | 'mot_reminders' | 'estimate_updates' | 'feedback' | 'marketing';
export type PrivacyIncidentStatus = 'open' | 'assessing' | 'notifying' | 'resolved' | 'closed';
export type TenantClosureStatus = 'requested' | 'cooling_off' | 'scheduled' | 'completed' | 'cancelled';

export const DATA_MAP_STATUS_LABELS: Record<DataMapStatus, string> = {
  draft: 'Draft', reviewed: 'Reviewed', retired: 'Retired',
};

export const PRIVACY_REQUEST_TYPE_LABELS: Record<PrivacyRequestType, string> = {
  access: 'Access (SAR)', rectification: 'Rectification', erasure: 'Erasure', restriction: 'Restriction',
  portability: 'Portability', objection: 'Objection', marketing_opt_out: 'Marketing opt-out', other: 'Other enquiry',
};

export const PRIVACY_REQUEST_STATUS_LABELS: Record<PrivacyRequestStatus, string> = {
  received: 'Received', identity_check: 'Identity check', searching: 'Searching', review: 'Review',
  response_ready: 'Response ready', completed: 'Completed', paused_for_clarification: 'Paused for clarification',
  refused: 'Refused', cancelled: 'Cancelled',
};

export const IDENTITY_STATUS_LABELS: Record<IdentityVerificationStatus, string> = {
  pending: 'Pending', in_progress: 'In progress', verified: 'Verified', failed: 'Failed',
};

export const ERASURE_ACTION_LABELS: Record<ErasureAction, string> = {
  retain: 'Retain', anonymise: 'Anonymise', delete: 'Delete',
};

export const RETENTION_RULE_STATUS_LABELS: Record<RetentionRuleStatus, string> = {
  draft: 'Draft', active: 'Active', paused: 'Paused', retired: 'Retired',
};

export const CONSENT_CHANNEL_LABELS: Record<ConsentChannel, string> = {
  email: 'Email', sms: 'SMS', telephone: 'Telephone',
};

export const CONSENT_PURPOSE_LABELS: Record<ConsentPurpose, string> = {
  service_messages: 'Service & booking messages', mot_reminders: 'MOT / service reminders',
  estimate_updates: 'Estimate & job updates', feedback: 'Feedback', marketing: 'Marketing',
};

export const INCIDENT_STATUS_LABELS: Record<PrivacyIncidentStatus, string> = {
  open: 'Open', assessing: 'Assessing', notifying: 'Notifying', resolved: 'Resolved', closed: 'Closed',
};

export const CLOSURE_STATUS_LABELS: Record<TenantClosureStatus, string> = {
  requested: 'Requested', cooling_off: 'Cooling off', scheduled: 'Deletion scheduled', completed: 'Completed', cancelled: 'Cancelled',
};

export const PRIVACY_STATUS_COLORS: Record<string, string> = {
  received: 'bg-background-100 text-foreground-700',
  identity_check: 'bg-secondary-100 text-secondary-800',
  searching: 'bg-secondary-200 text-secondary-900',
  review: 'bg-primary-100 text-primary-800',
  response_ready: 'bg-secondary-100 text-secondary-900',
  completed: 'bg-primary-100 text-primary-800',
  paused_for_clarification: 'bg-secondary-100 text-secondary-800',
  refused: 'bg-accent-100 text-accent-800',
  cancelled: 'bg-background-200 text-foreground-600',
  pending: 'bg-secondary-100 text-secondary-800',
  in_progress: 'bg-primary-100 text-primary-800',
  verified: 'bg-primary-100 text-primary-800',
  failed: 'bg-accent-100 text-accent-800',
  draft: 'bg-background-100 text-foreground-600',
  reviewed: 'bg-primary-100 text-primary-800',
  retired: 'bg-background-200 text-foreground-500',
  active: 'bg-primary-100 text-primary-800',
  paused: 'bg-secondary-100 text-secondary-800',
  open: 'bg-accent-100 text-accent-800',
  closed: 'bg-background-200 text-foreground-600',
};

export interface PrivacyDataMapEntry {
  id: string;
  garageId: string;
  systemFeature: string;
  dataCategory: string;
  dataSubjects?: string | null;
  purpose?: string | null;
  lawfulBasis?: string | null;
  source?: string | null;
  internalRecipients?: string | null;
  externalProcessor?: string | null;
  storageLocation?: string | null;
  retentionRule?: string | null;
  securityClassification?: string | null;
  owner?: string | null;
  reviewDate?: string | null;
  notes?: string | null;
  status: DataMapStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PrivacyRequest {
  id: string;
  garageId: string;
  reference: string;
  requestType: PrivacyRequestType;
  requesterName?: string | null;
  requesterContact?: string | null;
  requesterKind: string;
  subjectCustomerId?: string | null;
  subjectName?: string | null;
  identityVerificationStatus: IdentityVerificationStatus;
  identityVerifiedBy?: string | null;
  identityVerifiedAt?: string | null;
  scope?: string | null;
  assignedTo?: string | null;
  status: PrivacyRequestStatus;
  receivedAt: string;
  dueDate?: string | null;
  extensionDays?: number | null;
  extensionReason?: string | null;
  extensionNotifiedAt?: string | null;
  searchNotes?: string | null;
  exemptionsNotes?: string | null;
  responseRecord?: string | null;
  completionDate?: string | null;
  refusalReason?: string | null;
  createdAt: string;
  updatedAt: string;
  assigneeName?: string | null;
}

export interface PrivacyRequestRecord {
  id: string;
  garageId: string;
  requestId: string;
  recordType: string;
  recordReference?: string | null;
  recordSummary?: string | null;
  includeDecision: 'include' | 'exclude' | 'redact';
  decisionReason?: string | null;
  thirdPartyFlag: boolean;
  decidedBy?: string | null;
  decidedAt?: string | null;
  createdAt: string;
}

export interface PrivacyExport {
  id: string;
  garageId: string;
  requestId: string;
  format: string;
  storagePath?: string | null;
  status: string;
  manifest?: Record<string, any> | null;
  expiresAt?: string | null;
  generatedAt: string;
  downloadedAt?: string | null;
  downloadCount: number;
  createdAt: string;
}

export interface IdentityEvidence {
  id: string;
  garageId: string;
  requestId: string;
  evidenceType?: string | null;
  storagePath?: string | null;
  evidenceNotes?: string | null;
  verifiedBy?: string | null;
  verifiedAt?: string | null;
  retentionUntil?: string | null;
  createdAt: string;
}

export interface PrivacyRectification {
  id: string;
  garageId: string;
  requestId: string;
  recordType?: string | null;
  recordId?: string | null;
  fieldName?: string | null;
  currentValue?: string | null;
  requestedValue?: string | null;
  evidence?: string | null;
  decision: string;
  decisionReason?: string | null;
  amendmentNote?: string | null;
  reviewer?: string | null;
  decidedAt?: string | null;
  createdAt: string;
}

export interface ErasureReview {
  id: string;
  garageId: string;
  requestId: string;
  recordType: string;
  recordId?: string | null;
  recordReference?: string | null;
  action: ErasureAction;
  reason?: string | null;
  hasActiveHold: boolean;
  decidedBy?: string | null;
  decidedAt?: string | null;
  createdAt: string;
}

export interface RetentionRule {
  id: string;
  garageId: string;
  category: string;
  description?: string | null;
  retentionDays?: number | null;
  retentionUnit: string;
  tablesAffected?: string[] | null;
  filesAffected?: string[] | null;
  purpose?: string | null;
  justification?: string | null;
  status: RetentionRuleStatus;
  reviewDate?: string | null;
  activatedBy?: string | null;
  activatedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RetentionHold {
  id: string;
  garageId: string;
  scope?: string | null;
  recordType: string;
  recordId?: string | null;
  recordReference?: string | null;
  reasonCategory?: string | null;
  reason?: string | null;
  requestedBy?: string | null;
  approvedBy?: string | null;
  startDate: string;
  reviewDate?: string | null;
  releasedDate?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RetentionRun {
  id: string;
  garageId: string;
  ruleId?: string | null;
  mode: string;
  eligibleCount: number;
  affectedRecordIds?: Record<string, any> | null;
  status: string;
  idempotencyKey?: string | null;
  manifest?: Record<string, any> | null;
  failureSummary?: string | null;
  runBy?: string | null;
  approvedBy?: string | null;
  startedAt?: string | null;
  completedAt?: string | null;
  createdAt: string;
  category?: string | null;
}

export interface ConsentEvent {
  id: string;
  garageId: string;
  customerId?: string | null;
  personKind?: string | null;
  channel: ConsentChannel;
  purpose: ConsentPurpose;
  previousValue?: string | null;
  newValue?: string | null;
  source?: string | null;
  policyVersion?: string | null;
  actorUserId?: string | null;
  createdAt: string;
  customerName?: string | null;
}

export interface PrivacyPolicyVersion {
  id: string;
  garageId: string;
  version: string;
  title?: string | null;
  publishedAt?: string | null;
  effectiveAt?: string | null;
  status: string;
  contentRef?: string | null;
  changeSummary?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PrivacyIncident {
  id: string;
  garageId: string;
  reference: string;
  title?: string | null;
  description?: string | null;
  awarenessAt: string;
  reporter?: string | null;
  incidentType?: string | null;
  systemsAffected?: string[] | null;
  dataCategories?: string[] | null;
  approxPeopleAffected?: number | null;
  containmentActions?: string | null;
  riskAssessment?: string | null;
  notificationDecision?: string | null;
  decisionMaker?: string | null;
  icoNotificationStatus?: string | null;
  icoNotifiedAt?: string | null;
  individualNotificationStatus?: string | null;
  lessonsLearned?: string | null;
  closureDate?: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface TenantClosure {
  id: string;
  garageId: string;
  requestedBy?: string | null;
  status: TenantClosureStatus;
  reason?: string | null;
  exportRequested: boolean;
  exportStoragePath?: string | null;
  unresolvedSummary?: Record<string, any> | null;
  coolingOffUntil?: string | null;
  scheduledDeletionAt?: string | null;
  closureManifest?: Record<string, any> | null;
  approvedBy?: string | null;
  cancelledAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PrivacyDashboardData {
  openRequests: number;
  approachingDeadline: number;
  overdue: number;
  pendingIdentityChecks: number;
  pendingDeletionReviews: number;
  retentionJobsAwaitingApproval: number;
  openIncidents: number;
  consentSummary: { total: number; marketingOn: number };
  lastPolicyReview: PrivacyPolicyVersion | null;
  dataMapStatus: { total: number; draft: number; reviewed: number; retired: number };
  recentRequests: PrivacyRequest[];
  openIncidentList: PrivacyIncident[];
}

export function formatPrivacyDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}