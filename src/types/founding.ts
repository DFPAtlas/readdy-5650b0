// Founding Garage CRM types for GarageFlow.

export type ApplicationStatus =
  | 'submitted'
  | 'reviewing'
  | 'needs_information'
  | 'waitlisted'
  | 'approved'
  | 'invited'
  | 'activated'
  | 'onboarding'
  | 'active'
  | 'rejected'
  | 'withdrawn'
  | 'expired';

export type ApplicationPriority = 'low' | 'medium' | 'high' | 'critical';

export type InvitationStatus = 'pending' | 'sent' | 'accepted' | 'expired' | 'revoked' | 'superseded';

export type TaskType = 'review' | 'follow_up' | 'send_invitation' | 'onboarding_check' | 'feedback_request' | 'other';

export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

export type ScorecardValue = 'positive' | 'neutral' | 'concern' | 'not_assessed';

export type RejectionCategory =
  | 'not_product_fit'
  | 'outside_capacity'
  | 'feature_unavailable'
  | 'cannot_verify'
  | 'duplicate'
  | 'withdrew'
  | 'other';

export interface ReviewScorecard {
  operationalNeed?: { value: ScorecardValue; note: string };
  featureFit?: { value: ScorecardValue; note: string };
  feedbackWillingness?: { value: ScorecardValue; note: string };
  onboardingTimeframe?: { value: ScorecardValue; note: string };
  pilotSize?: { value: ScorecardValue; note: string };
  decisionMakerInvolvement?: { value: ScorecardValue; note: string };
  dataMigrationComplexity?: { value: ScorecardValue; note: string };
  trainingSupportRequirement?: { value: ScorecardValue; note: string };
  productLearningValue?: { value: ScorecardValue; note: string };
}

export interface FoundingApplication {
  id: string;
  reference_number: string;
  garage_trading_name: string;
  contact_first_name: string;
  contact_last_name: string;
  job_title: string;
  business_email: string;
  telephone_number: string;
  garage_website?: string | null;
  address_line_1: string;
  address_line_2?: string | null;
  town_city: string;
  county?: string | null;
  postcode: string;
  uk_nation: string;
  business_type: string;
  business_type_other?: string | null;
  num_locations: number;
  num_bays: number;
  num_mot_bays: number;
  num_owners_managers: number;
  num_technicians: number;
  num_service_advisors: number;
  jobs_per_week: string;
  calls_per_weekday: string;
  services_offered: string[];
  current_tools: string[];
  current_system_name?: string | null;
  current_system_duration?: string | null;
  considering_replacing?: string | null;
  workflow_problems: string;
  workflow_what_works: string;
  team_software_comfort: string;
  can_import_data: string;
  important_areas: string[];
  selected_plan: string;
  ai_interest: string;
  ai_coverage?: string | null;
  ai_call_minutes?: string | null;
  ai_telephone_setup?: string | null;
  pilot_success_definition: string;
  readiness: string;
  willing_to_provide_feedback: string;
  status: ApplicationStatus;
  priority: ApplicationPriority;
  source: string;
  marketing_consent: boolean;
  terms_version: string;
  privacy_version: string;
  submitted_at: string;
  created_at: string;
  updated_at: string;
  reviewed_at?: string | null;
  accepted_at?: string | null;
  internal_notes?: string | null;
  assigned_admin_user_id?: string | null;
  converted_garage_id?: string | null;
  idempotency_key?: string | null;
  notification_status?: string | null;
  review_scorecard?: ReviewScorecard | null;
  rejection_category?: RejectionCategory | null;
  rejection_reason?: string | null;
  waitlist_reason?: string | null;
  waitlist_priority?: string | null;
  review_due_date?: string | null;
  how_heard?: string | null;
  // Joined
  assigned_admin_name?: string;
  converted_garage_name?: string;
}

export interface ApplicationEvent {
  id: string;
  application_id: string;
  event_type: string;
  from_status?: string | null;
  to_status?: string | null;
  actor_user_id?: string | null;
  safe_metadata?: Record<string, any> | null;
  created_at: string;
  // Joined
  actor_name?: string;
}

export interface ApplicationNote {
  id: string;
  application_id: string;
  body: string;
  author_user_id: string;
  pinned: boolean;
  created_at: string;
  updated_at: string;
  // Joined
  author_name?: string;
}

export interface FoundingInvitation {
  id: string;
  application_id: string;
  garage_id?: string | null;
  email_normalised: string;
  token_hash: string;
  status: InvitationStatus;
  expires_at: string;
  sent_at?: string | null;
  accepted_at?: string | null;
  revoked_at?: string | null;
  superseded_by_id?: string | null;
  created_by_user_id: string;
  attempt_count: number;
  last_attempted_at?: string | null;
  created_at: string;
}

export interface FollowUpTask {
  id: string;
  application_id: string;
  task_type: TaskType;
  assigned_user_id?: string | null;
  due_date?: string | null;
  status: TaskStatus;
  notes?: string | null;
  completed_at?: string | null;
  completed_by_user_id?: string | null;
  created_at: string;
  updated_at: string;
  // Joined
  assigned_user_name?: string;
}

export interface FoundingDashboardData {
  applications: FoundingApplication[];
  summary: {
    totalActive: number;
    needsReview: number;
    needsInformation: number;
    approvedNotInvited: number;
    invitationsExpiringSoon: number;
    activated: number;
    overdueTasks: number;
    foundingCapacity: number;
    remainingPlaces: number;
  };
}

export interface ApplicationDetailData {
  application: FoundingApplication;
  events: ApplicationEvent[];
  notes: ApplicationNote[];
  tasks: FollowUpTask[];
  invitations: FoundingInvitation[];
  linkedGarage?: { id: string; name: string } | null;
}

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  submitted: 'Submitted',
  reviewing: 'Reviewing',
  needs_information: 'Needs Information',
  waitlisted: 'Waitlisted',
  approved: 'Approved',
  invited: 'Invited',
  activated: 'Activated',
  onboarding: 'Onboarding',
  active: 'Active',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
  expired: 'Expired',
};

export const APPLICATION_STATUS_COLORS: Record<ApplicationStatus, string> = {
  submitted: 'bg-secondary-100 text-secondary-800',
  reviewing: 'bg-secondary-100 text-secondary-800',
  needs_information: 'bg-secondary-200 text-secondary-900',
  waitlisted: 'bg-secondary-100 text-secondary-700',
  approved: 'bg-primary-100 text-primary-800',
  invited: 'bg-primary-100 text-primary-700',
  activated: 'bg-primary-100 text-primary-700',
  onboarding: 'bg-primary-50 text-primary-700',
  active: 'bg-primary-100 text-primary-800',
  rejected: 'bg-accent-100 text-accent-800',
  withdrawn: 'bg-foreground-100 text-foreground-600',
  expired: 'bg-foreground-100 text-foreground-500',
};

export const PRIORITY_LABELS: Record<ApplicationPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
};

export const PRIORITY_COLORS: Record<ApplicationPriority, string> = {
  low: 'bg-foreground-100 text-foreground-700',
  medium: 'bg-secondary-100 text-secondary-700',
  high: 'bg-secondary-200 text-secondary-800',
  critical: 'bg-accent-100 text-accent-700',
};

export const VALID_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  submitted: ['reviewing', 'rejected', 'withdrawn'],
  reviewing: ['needs_information', 'waitlisted', 'approved', 'rejected', 'withdrawn'],
  needs_information: ['reviewing', 'withdrawn'],
  waitlisted: ['reviewing', 'approved', 'rejected', 'expired', 'withdrawn'],
  approved: ['invited', 'rejected', 'withdrawn'],
  invited: ['activated', 'expired', 'withdrawn'],
  activated: ['onboarding', 'withdrawn'],
  onboarding: ['active', 'withdrawn'],
  active: [],
  rejected: [],
  withdrawn: [],
  expired: [],
};

export const REJECTION_CATEGORY_LABELS: Record<RejectionCategory, string> = {
  not_product_fit: 'Not currently a product fit',
  outside_capacity: 'Outside pilot capacity',
  feature_unavailable: 'Required feature unavailable',
  cannot_verify: 'Unable to verify business',
  duplicate: 'Duplicate application',
  withdrew: 'Applicant withdrew',
  other: 'Other',
};

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  review: 'Review Application',
  follow_up: 'Follow Up',
  send_invitation: 'Send Invitation',
  onboarding_check: 'Onboarding Check',
  feedback_request: 'Feedback Request',
  other: 'Other',
};

export const SCORECARD_LABELS: Record<ScorecardValue, string> = {
  positive: 'Positive',
  neutral: 'Neutral',
  concern: 'Concern',
  not_assessed: 'Not Assessed',
};

export const SCORECARD_COLORS: Record<ScorecardValue, string> = {
  positive: 'bg-primary-100 text-primary-800',
  neutral: 'bg-foreground-100 text-foreground-700',
  concern: 'bg-secondary-100 text-secondary-800',
  not_assessed: 'bg-foreground-50 text-foreground-400',
};