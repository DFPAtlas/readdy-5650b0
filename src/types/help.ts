// ============================================================
// Phase 7D + 7F — Help Centre, Guided Tours, Feedback & Health Types
// ============================================================

// — HELP ARTICLES —————————————————————————————————

export interface HelpArticle {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: HelpCategory;
  intendedRoles: string[];
  featureRoute: string;
  searchKeywords: string[];
  readingTimeMinutes: number;
  status: 'draft' | 'published' | 'archived';
  version: number;
  lastReviewed: string;
  relatedSlugs: string[];
  sections: HelpArticleSection[];
}

export interface HelpArticleSection {
  heading: string;
  body: string;
  warningNote?: string;
  tipNote?: string;
}

export type HelpCategory =
  | 'getting-started'
  | 'customers-vehicles'
  | 'bookings-diary'
  | 'workshop-job-cards'
  | 'estimates-approvals'
  | 'parts-stock'
  | 'invoices-payments'
  | 'customer-comms'
  | 'staff-permissions'
  | 'reports'
  | 'imports-integrations'
  | 'account-security';

export const HELP_CATEGORIES: { key: HelpCategory; label: string; icon: string; description: string }[] = [
  { key: 'getting-started', label: 'Getting Started', icon: 'ri-rocket-line', description: 'First steps with GarageFlow' },
  { key: 'customers-vehicles', label: 'Customers & Vehicles', icon: 'ri-user-line', description: 'Manage customers and their vehicles' },
  { key: 'bookings-diary', label: 'Bookings & Diary', icon: 'ri-calendar-line', description: 'Workshop calendar and appointment booking' },
  { key: 'workshop-job-cards', label: 'Workshop & Job Cards', icon: 'ri-tools-line', description: 'Digital job cards and workshop workflows' },
  { key: 'estimates-approvals', label: 'Estimates & Approvals', icon: 'ri-file-list-3-line', description: 'Quotes, estimates and customer approvals' },
  { key: 'parts-stock', label: 'Parts & Stock', icon: 'ri-stack-line', description: 'Inventory, suppliers and purchase orders' },
  { key: 'invoices-payments', label: 'Invoices & Payments', icon: 'ri-bank-card-line', description: 'Invoicing, payments and credit notes' },
  { key: 'customer-comms', label: 'Customer Communications', icon: 'ri-chat-3-line', description: 'Reminders, messages and templates' },
  { key: 'staff-permissions', label: 'Staff & Permissions', icon: 'ri-team-line', description: 'Team management and roles' },
  { key: 'reports', label: 'Reports', icon: 'ri-bar-chart-line', description: 'Business reports and analytics' },
  { key: 'imports-integrations', label: 'Imports & Integrations', icon: 'ri-plug-line', description: 'Data imports and external connections' },
  { key: 'account-security', label: 'Account & Security', icon: 'ri-shield-line', description: 'Protecting your GarageFlow account' },
];

// — TOUR DEFINITIONS ——————————————————————————————

export interface TourStep {
  step: number;
  title: string;
  description: string;
  targetSelector: string;
  placement: 'top' | 'bottom' | 'left' | 'right';
}

export interface GuidedTour {
  id: string;
  title: string;
  description: string;
  featureRoute: string;
  requiredRole: string[];
  steps: TourStep[];
}

// — MILESTONES —————————————————————————————————————

export type MilestoneKey =
  | 'garage_setup'
  | 'first_staff_invited'
  | 'first_customer'
  | 'first_vehicle'
  | 'first_booking'
  | 'first_job_card'
  | 'first_estimate'
  | 'first_approval'
  | 'first_job_completed'
  | 'first_invoice'
  | 'first_payment'
  | 'first_stock_item'
  | 'reminder_configured'
  | 'first_import';

export const MILESTONE_DEFINITIONS: { key: MilestoneKey; label: string; description: string; icon: string }[] = [
  { key: 'garage_setup', label: 'Garage Setup Complete', description: 'Onboarding wizard completed', icon: 'ri-check-double-line' },
  { key: 'first_staff_invited', label: 'First Staff Invited', description: 'At least one team member invited', icon: 'ri-user-add-line' },
  { key: 'first_customer', label: 'First Customer', description: 'First customer record created', icon: 'ri-user-line' },
  { key: 'first_vehicle', label: 'First Vehicle', description: 'First vehicle linked to a customer', icon: 'ri-car-line' },
  { key: 'first_booking', label: 'First Booking', description: 'First workshop booking created', icon: 'ri-calendar-check-line' },
  { key: 'first_job_card', label: 'First Job Card', description: 'First digital job card started', icon: 'ri-clipboard-line' },
  { key: 'first_estimate', label: 'First Estimate', description: 'First estimate or quote created', icon: 'ri-file-list-3-line' },
  { key: 'first_approval', label: 'First Customer Approval', description: 'First estimate approved by customer', icon: 'ri-thumb-up-line' },
  { key: 'first_job_completed', label: 'First Job Completed', description: 'First job marked as complete', icon: 'ri-check-line' },
  { key: 'first_invoice', label: 'First Invoice', description: 'First invoice raised', icon: 'ri-bill-line' },
  { key: 'first_payment', label: 'First Payment', description: 'First payment recorded', icon: 'ri-money-pound-circle-line' },
  { key: 'first_stock_item', label: 'First Stock Item', description: 'First part or stock item added', icon: 'ri-stack-line' },
  { key: 'reminder_configured', label: 'Reminder Configured', description: 'First customer reminder rule set', icon: 'ri-notification-3-line' },
  { key: 'first_import', label: 'First Import', description: 'First data import completed or confirmed empty', icon: 'ri-upload-cloud-2-line' },
];

// — FEEDBACK (Phase 7F expanded) ————————————————————

export type FeedbackType =
  | 'general'
  | 'feature_request'
  | 'bug_report'
  | 'usability'
  | 'integration_request'
  | 'data_import'
  | 'billing'
  | 'onboarding'
  | 'support_request'
  | 'check_in_response';

export type FeedbackImpact = 'low' | 'medium' | 'high' | 'blocking';

export type FeedbackStatus =
  | 'new'
  | 'under_review'
  | 'needs_information'
  | 'planned'
  | 'in_progress'
  | 'resolved'
  | 'closed'
  | 'not_planned'
  | 'duplicate';

export type FeedbackSentiment = 'positive' | 'neutral' | 'negative' | 'frustrated';

export const FEEDBACK_TYPE_LABELS: Record<FeedbackType, string> = {
  general: 'General Feedback',
  feature_request: 'Feature Request',
  bug_report: 'Bug Report',
  usability: 'Usability Problem',
  integration_request: 'Integration Request',
  data_import: 'Data Import Problem',
  billing: 'Billing Feedback',
  onboarding: 'Onboarding Feedback',
  support_request: 'Support Request',
  check_in_response: 'Check-in Response',
};

export const FEEDBACK_TYPE_ICONS: Record<FeedbackType, string> = {
  general: 'ri-chat-3-line',
  feature_request: 'ri-lightbulb-line',
  bug_report: 'ri-bug-line',
  usability: 'ri-emotion-unhappy-line',
  integration_request: 'ri-plug-line',
  data_import: 'ri-upload-cloud-2-line',
  billing: 'ri-bank-card-line',
  onboarding: 'ri-rocket-line',
  support_request: 'ri-question-line',
  check_in_response: 'ri-clipboard-line',
};

export const FEEDBACK_IMPACT_LABELS: Record<FeedbackImpact, string> = {
  low: 'Low — nice to have',
  medium: 'Medium — causing friction',
  high: 'High — slowing us down',
  blocking: 'Blocking — cannot work',
};

export const FEEDBACK_STATUS_LABELS: Record<FeedbackStatus, string> = {
  new: 'New',
  under_review: 'Under Review',
  needs_information: 'Needs Information',
  planned: 'Planned',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  closed: 'Closed',
  not_planned: 'Not Planned',
  duplicate: 'Duplicate',
};

export const FEEDBACK_STATUS_COLORS: Record<FeedbackStatus, string> = {
  new: 'bg-secondary-100 text-secondary-700',
  under_review: 'bg-secondary-100 text-secondary-700',
  needs_information: 'bg-secondary-200 text-secondary-800',
  planned: 'bg-primary-50 text-primary-700',
  in_progress: 'bg-primary-100 text-primary-700',
  resolved: 'bg-primary-200 text-primary-800',
  closed: 'bg-foreground-100 text-foreground-600',
  not_planned: 'bg-foreground-100 text-foreground-500',
  duplicate: 'bg-secondary-100 text-secondary-700',
};

export const FEATURE_AREAS = [
  'Dashboard', 'Customers', 'Vehicles', 'Bookings', 'Workshop Diary',
  'Job Cards', 'Estimates', 'Quotes', 'Parts & Stock', 'Suppliers',
  'Purchase Orders', 'Invoices', 'Payments', 'Reminders', 'Communications',
  'Documents', 'Reports', 'Staff', 'Settings', 'AI Receptionist',
  'Fleet', 'Network', 'Compliance', 'Safety', 'Imports', 'Integrations',
  'Help Centre', 'Account', 'Other',
];

// — FEEDBACK COMMENT ——————————————————————————————

export interface FeedbackComment {
  id: string;
  feedbackId: string;
  authorUserId: string | null;
  comment: string;
  isInternal: boolean;
  createdAt: string;
  updatedAt: string | null;
}

// — FEEDBACK ATTACHMENT ——————————————————————————

export interface FeedbackAttachment {
  id: string;
  feedbackId: string;
  garageId: string;
  storagePath: string;
  originalFilename: string;
  mimeType: string;
  fileSize: number;
  createdAt: string;
}

// — FEATURE REQUESTS ——————————————————————————————

export type RoadmapStatus =
  | 'submitted'
  | 'under_consideration'
  | 'planned'
  | 'in_progress'
  | 'delivered'
  | 'not_currently_planned';

export const ROADMAP_STATUS_LABELS: Record<RoadmapStatus, string> = {
  submitted: 'Submitted',
  under_consideration: 'Under Consideration',
  planned: 'Planned',
  in_progress: 'In Progress',
  delivered: 'Delivered',
  not_currently_planned: 'Not Currently Planned',
};

export const ROADMAP_STATUS_COLORS: Record<RoadmapStatus, string> = {
  submitted: 'bg-foreground-100 text-foreground-600',
  under_consideration: 'bg-secondary-100 text-secondary-700',
  planned: 'bg-secondary-100 text-secondary-700',
  in_progress: 'bg-primary-100 text-primary-700',
  delivered: 'bg-primary-200 text-primary-800',
  not_currently_planned: 'bg-foreground-100 text-foreground-500',
};

export interface FeatureRequest {
  id: string;
  title: string;
  publicSummary: string | null;
  productArea: string | null;
  requestingGarageCount: number;
  supporterCount: number;
  roadmapStatus: RoadmapStatus;
  targetRelease: string | null;
  submittedByGarageId: string | null;
  createdAt: string;
  updatedAt: string | null;
  completedAt: string | null;
  userHasSupported?: boolean;
}

// — GARAGE CHECK-INS —————————————————————————————————

export interface GarageCheckIn {
  id: string;
  garageId: string;
  checkInPeriod: string;
  overallSatisfaction: number | null;
  easeOfUseScore: number | null;
  valueScore: number | null;
  recommendationScore: number | null;
  mostUsefulFeature: string | null;
  biggestProblem: string | null;
  missingFeature: string | null;
  supportRequested: boolean;
  supportDetails: string | null;
  submittedBy: string | null;
  submittedAt: string;
  remindedAt: string | null;
  dismissedAt: string | null;
}

// — CUSTOMER SUCCESS ACTIONS ———————————————————————

export type SuccessActionType =
  | 'follow_up'
  | 'support_escalation'
  | 'check_in_call'
  | 'training_session'
  | 'bug_fix_notification'
  | 'onboarding_help'
  | 'retention_outreach'
  | 'other';

export const SUCCESS_ACTION_TYPE_LABELS: Record<SuccessActionType, string> = {
  follow_up: 'Follow Up',
  support_escalation: 'Support Escalation',
  check_in_call: 'Check-in Call',
  training_session: 'Training Session',
  bug_fix_notification: 'Bug Fix Notification',
  onboarding_help: 'Onboarding Help',
  retention_outreach: 'Retention Outreach',
  other: 'Other',
};

export interface CustomerSuccessAction {
  id: string;
  garageId: string;
  relatedFeedbackId: string | null;
  relatedCheckInId: string | null;
  actionType: SuccessActionType;
  ownerUserId: string | null;
  dueDate: string | null;
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  notes: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string | null;
}

// — GARAGE HEALTH ————————————————————————————————————

export type HealthBand = 'healthy' | 'needs_attention' | 'at_risk';

export const HEALTH_BAND_LABELS: Record<HealthBand, string> = {
  healthy: 'Healthy',
  needs_attention: 'Needs Attention',
  at_risk: 'At Risk',
};

export const HEALTH_BAND_COLORS: Record<HealthBand, string> = {
  healthy: 'bg-primary-100 text-primary-700',
  needs_attention: 'bg-secondary-100 text-secondary-700',
  at_risk: 'bg-accent-100 text-accent-700',
};

export interface GarageHealthSnapshot {
  id: string;
  garageId: string;
  snapshotDate: string;
  healthScore: number;
  healthBand: HealthBand;
  adoptionComponent: number | null;
  onboardingComponent: number | null;
  supportComponent: number | null;
  feedbackComponent: number | null;
  billingComponent: number | null;
  riskReasons: string[];
  calculationVersion: string;
}

// — ANNOUNCEMENTS ———————————————————————————————————

export interface GarageAnnouncement {
  id: string;
  title: string;
  shortSummary: string;
  releaseVersion?: string;
  featureArea?: string;
  intendedRoles?: string[];
  linkArticleSlug?: string;
  publishAt?: string;
  expireAt?: string;
  status: 'draft' | 'scheduled' | 'published' | 'archived';
}

// — USER PROGRESS ——————————————————————————————————

export interface UserHelpProgress {
  id: string;
  userId: string;
  garageId: string;
  progressKey: string;
  progressType: 'article_view' | 'tour_step' | 'tour_complete' | 'search';
  status: 'not_started' | 'in_progress' | 'completed' | 'dismissed';
  currentStep: number;
  totalSteps: number;
}

// — SUCCESS MILESTONE —————————————————————————————————

export interface GarageSuccessMilestone {
  id: string;
  garageId: string;
  milestoneKey: MilestoneKey;
  status: 'not_achieved' | 'achieved';
  firstAchievedAt?: string;
  achievedByUserId?: string;
}

// — ADOPTION EVENT (privacy-safe) ————————————————————

export type AdoptionEventType =
  | 'help_centre_opened'
  | 'article_viewed'
  | 'search_performed'
  | 'search_no_results'
  | 'tour_started'
  | 'tour_completed'
  | 'tour_dismissed'
  | 'milestone_achieved'
  | 'feedback_submitted'
  | 'support_requested'
  | 'announcement_viewed';