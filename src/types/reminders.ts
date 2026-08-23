// Reminder types for Phase 7K — MOT/service reminders, declined-work follow-ups, campaigns, preferences

export type DueSource = 'manual' | 'import' | 'calculated_from_job' | 'calculated_from_interval' | 'copied_from_inspection' | 'integration' | 'customer_supplied' | 'migrated';
export type DueConfidence = 'verified' | 'estimated' | 'unverified' | 'conflict';
export type DuePriority = 'low' | 'normal' | 'high' | 'urgent';
export type DueItemType = 'mot' | 'annual_service' | 'interim_service' | 'mileage_service' | 'manufacturer_maintenance' | 'advisory_follow_up' | 'declined_repair_follow_up' | 'warranty_check' | 'reinspection' | 'seasonal_check' | 'tyre_check' | 'air_con_service' | 'custom';

export const DUE_SOURCE_LABELS: Record<DueSource, string> = {
  manual: 'Entered manually',
  import: 'Imported from CSV',
  calculated_from_job: 'Calculated from completed job',
  calculated_from_interval: 'Calculated from service interval',
  copied_from_inspection: 'Copied from inspection',
  integration: 'Supplied by integration',
  customer_supplied: 'Supplied by customer',
  migrated: 'Migrated from legacy data',
};

export const DUE_CONFIDENCE_LABELS: Record<DueConfidence, string> = {
  verified: 'Verified',
  estimated: 'Estimated',
  unverified: 'Unverified',
  conflict: 'Conflict — needs review',
};

export const DUE_PRIORITY_LABELS: Record<DuePriority, string> = {
  low: 'Low',
  normal: 'Normal',
  high: 'High',
  urgent: 'Urgent',
};

export const DUE_ITEM_TYPE_LABELS: Record<DueItemType, string> = {
  mot: 'MOT',
  annual_service: 'Annual Service',
  interim_service: 'Interim Service',
  mileage_service: 'Mileage-Based Service',
  manufacturer_maintenance: 'Manufacturer Maintenance',
  advisory_follow_up: 'Advisory Follow-up',
  declined_repair_follow_up: 'Declined Repair Follow-up',
  warranty_check: 'Warranty Check',
  reinspection: 'Reinspection',
  seasonal_check: 'Seasonal Check',
  tyre_check: 'Tyre Check',
  air_con_service: 'Air Conditioning Service',
  custom: 'Custom Reminder',
};

export type DeclinedFollowUpPriority = 'low' | 'normal' | 'high' | 'critical';
export type DeclinedFollowUpStatus = 'pending' | 'sent' | 'customer_viewed' | 'customer_responded' | 'booked' | 'completed_elsewhere' | 'dismissed' | 'closed';

export const DFU_PRIORITY_LABELS: Record<DeclinedFollowUpPriority, string> = {
  low: 'Low', normal: 'Normal', high: 'High', critical: 'Critical',
};

export const DFU_STATUS_LABELS: Record<DeclinedFollowUpStatus, string> = {
  pending: 'Pending', sent: 'Sent', customer_viewed: 'Customer Viewed',
  customer_responded: 'Customer Responded', booked: 'Booked',
  completed_elsewhere: 'Completed Elsewhere', dismissed: 'Dismissed', closed: 'Closed',
};

export type CampaignStatus = 'draft' | 'review' | 'approved' | 'scheduled' | 'queuing' | 'in_progress' | 'paused' | 'completed' | 'cancelled';

export const CAMPAIGN_STATUS_LABELS: Record<CampaignStatus, string> = {
  draft: 'Draft', review: 'In Review', approved: 'Approved', scheduled: 'Scheduled',
  queuing: 'Queuing', in_progress: 'In Progress', paused: 'Paused',
  completed: 'Completed', cancelled: 'Cancelled',
};

export type TokenScope = 'preferences' | 'unsubscribe_all' | 'single_reminder';

export const TOKEN_SCOPE_LABELS: Record<TokenScope, string> = {
  preferences: 'Communication Preferences',
  unsubscribe_all: 'Unsubscribe from All',
  single_reminder: 'Single Reminder Unsubscribe',
};

// ---- Extended Vehicle Reminder Cycle ----
export interface VehicleReminderCycleExtended {
  id: string;
  garageId: string;
  branchId?: string | null;
  customerId?: string | null;
  vehicleId: string;
  reminderType: DueItemType;
  targetDate?: string | null;
  targetMileage?: number | null;
  currentMileage?: number | null;
  dueSource: DueSource;
  sourceReference?: string | null;
  confidence: DueConfidence;
  priority: DuePriority;
  customerDescription?: string | null;
  internalNotes?: string | null;
  lastVerifiedAt?: string | null;
  conflictIds?: string[] | null;
  supersededBy?: string | null;
  status: string;
  completedAt?: string | null;
  cancelledAt?: string | null;
  cancelledReason?: string | null;
  suppressedUntil?: string | null;
  createdAt: string;
  updatedAt: string;
  // Joined
  vehicleRegistration?: string;
  vehicleMake?: string;
  vehicleModel?: string;
  customerName?: string;
  customerEmail?: string;
}

// ---- Reminder Rule Step ----
export interface ReminderRuleStep {
  id: string;
  ruleId: string;
  garageId: string;
  stepName: string;
  stepOrder: number;
  daysOffset: number;
  emailEnabled: boolean;
  smsEnabled: boolean;
  portalNotificationEnabled: boolean;
  templateId?: string | null;
  active: boolean;
  stopOnResponse: boolean;
  maxAttempts: number;
  createdAt: string;
  updatedAt: string;
}

export interface ReminderRuleExtended {
  id: string;
  garageId: string;
  reminderType: DueItemType;
  name: string;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
  steps: ReminderRuleStep[];
}

// ---- Declined Work Follow-Up ----
export interface DeclinedWorkFollowUp {
  id: string;
  garageId: string;
  branchId?: string | null;
  customerId: string;
  vehicleId: string;
  jobId?: string | null;
  quoteId?: string | null;
  inspectionId?: string | null;
  findingId?: string | null;
  declinedItemDescription: string;
  customerSafeReason?: string | null;
  priority: DeclinedFollowUpPriority;
  safetyClassification?: string | null;
  recommendedFollowUpDate?: string | null;
  originalQuotedAmountMinor?: number | null;
  customerDecision?: string | null;
  decisionRecordedAt?: string | null;
  followUpStatus: DeclinedFollowUpStatus;
  completedElsewhere: boolean;
  dismissedAt?: string | null;
  dismissedReason?: string | null;
  createdBy?: string | null;
  createdAt: string;
  updatedAt: string;
  // Joined
  customerName?: string;
  vehicleRegistration?: string;
  vehicleMake?: string;
  vehicleModel?: string;
}

// ---- Campaign ----
export interface ReminderCampaign {
  id: string;
  garageId: string;
  branchId?: string | null;
  campaignName: string;
  reminderType: DueItemType;
  dateRangeStart?: string | null;
  dateRangeEnd?: string | null;
  templateId?: string | null;
  channel: string;
  status: CampaignStatus;
  totalEligible: number;
  totalQueued: number;
  totalSent: number;
  totalFailed: number;
  approvedBy?: string | null;
  approvedAt?: string | null;
  scheduledAt?: string | null;
  startedAt?: string | null;
  completedAt?: string | null;
  pausedAt?: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignRecipient {
  id: string;
  campaignId: string;
  garageId: string;
  customerId: string;
  vehicleId?: string | null;
  cycleId?: string | null;
  recipientEmail?: string | null;
  recipientPhone?: string | null;
  channel: string;
  status: string;
  queueId?: string | null;
  sentAt?: string | null;
  failedAt?: string | null;
  failureReason?: string | null;
  bookingCreated: boolean;
  createdAt: string;
}

export interface CampaignDetail extends ReminderCampaign {
  recipients: CampaignRecipient[];
  templateName?: string;
}

// ---- Preference Token ----
export interface PreferenceToken {
  id: string;
  garageId: string;
  customerId: string;
  tokenHash: string;
  scope: TokenScope;
  expiresAt?: string | null;
  maxUses: number;
  useCount: number;
  revokedAt?: string | null;
  createdAt: string;
}

export interface CustomerPreferencesData {
  garageName: string;
  customerId: string;
  emailServiceUpdates: boolean;
  smsServiceUpdates: boolean;
  emailMarketing: boolean;
  smsMarketing: boolean;
  portalNotificationEnabled: boolean;
  legalBasis?: string | null;
  lastUpdatedAt?: string;
}

export interface PreferenceUpdateResult {
  success: boolean;
  message: string;
}

// ---- Reminder Ops (Admin) ----
export interface ReminderOpsData {
  queueDepth: number;
  oldestQueuedAt?: string | null;
  processingFailures24h: number;
  deliveryFailureRate: number;
  stuckJobs: number;
  duplicatePreventionEvents: number;
  garagesWithConfigErrors: number;
  branchesWithDisabledReminders: number;
  activeCampaigns: number;
  systemPaused: boolean;
  pausedProviders: string[];
  pausedGarages: string[];
}

// ---- Due Date Conflict ----
export interface DueDateConflict {
  cycleId: string;
  vehicleId: string;
  vehicleRegistration: string;
  existingSource: DueSource;
  existingDate?: string | null;
  newSource: DueSource;
  newDate?: string | null;
}