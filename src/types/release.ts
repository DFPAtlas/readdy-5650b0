// GarageFlow Release Readiness — UAT, Launch Gates, Go/No-Go Decision

export type ReleaseStatus = 'draft' | 'in_testing' | 'uat_complete' | 'ready_for_decision' | 'released' | 'rolled_back' | 'cancelled';
export type TestCasePriority = 'critical' | 'high' | 'medium' | 'low';
export type TestCaseType = 'functional' | 'security' | 'payment' | 'integration' | 'accessibility' | 'performance' | 'compatibility' | 'data_integrity';
export type TestRunStatus = 'not_started' | 'in_progress' | 'completed' | 'cancelled';
export type TestResultStatus = 'not_started' | 'in_progress' | 'passed' | 'failed' | 'blocked' | 'not_applicable';
export type ReleaseIssueSeverity = 'critical' | 'high' | 'medium' | 'low';
export type ReleaseIssueStatus = 'open' | 'triaged' | 'in_progress' | 'ready_for_retest' | 'resolved' | 'closed' | 'accepted_risk';
export type ReleaseGateCategory = 'functional' | 'security' | 'payment' | 'data' | 'integration' | 'accessibility' | 'legal' | 'operational';
export type ReleaseGateStatus = 'not_started' | 'in_progress' | 'passed' | 'failed' | 'blocked' | 'not_applicable';
export type ReleaseDecision = 'GO' | 'CONDITIONAL_GO' | 'NO_GO';

// ---- Labels and Colours ----

export const RELEASE_STATUS_LABELS: Record<ReleaseStatus, string> = {
  draft: 'Draft', in_testing: 'In Testing', uat_complete: 'UAT Complete',
  ready_for_decision: 'Ready for Decision', released: 'Released',
  rolled_back: 'Rolled Back', cancelled: 'Cancelled',
};

export const TEST_CASE_PRIORITY_LABELS: Record<TestCasePriority, string> = {
  critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low',
};

export const TEST_CASE_PRIORITY_COLORS: Record<TestCasePriority, string> = {
  critical: 'bg-accent-100 text-accent-800 border-accent-200',
  high: 'bg-secondary-200 text-secondary-900 border-secondary-300',
  medium: 'bg-secondary-100 text-secondary-800 border-secondary-200',
  low: 'bg-accent-100 text-accent-800 border-accent-200',
};

export const TEST_CASE_TYPE_LABELS: Record<TestCaseType, string> = {
  functional: 'Functional', security: 'Security', payment: 'Payment & Billing',
  integration: 'Integration', accessibility: 'Accessibility',
  performance: 'Performance', compatibility: 'Compatibility',
  data_integrity: 'Data Integrity',
};

export const TEST_RUN_STATUS_LABELS: Record<TestRunStatus, string> = {
  not_started: 'Not Started', in_progress: 'In Progress',
  completed: 'Completed', cancelled: 'Cancelled',
};

export const TEST_RESULT_STATUS_LABELS: Record<TestResultStatus, string> = {
  not_started: 'Not Started', in_progress: 'In Progress', passed: 'Passed',
  failed: 'Failed', blocked: 'Blocked', not_applicable: 'N/A',
};

export const TEST_RESULT_COLORS: Record<TestResultStatus, string> = {
  not_started: 'bg-background-200 text-foreground-600',
  in_progress: 'bg-accent-100 text-accent-800',
  passed: 'bg-primary-100 text-primary-800',
  failed: 'bg-accent-100 text-accent-800',
  blocked: 'bg-secondary-200 text-secondary-900',
  not_applicable: 'bg-background-100 text-foreground-500',
};

export const ISSUE_SEVERITY_LABELS: Record<ReleaseIssueSeverity, string> = {
  critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low',
};

export const ISSUE_SEVERITY_COLORS: Record<ReleaseIssueSeverity, string> = {
  critical: 'bg-accent-100 text-accent-800 border-accent-300',
  high: 'bg-secondary-200 text-secondary-900 border-secondary-400',
  medium: 'bg-secondary-100 text-secondary-800 border-secondary-200',
  low: 'bg-accent-100 text-accent-800 border-accent-300',
};

export const ISSUE_STATUS_LABELS: Record<ReleaseIssueStatus, string> = {
  open: 'Open', triaged: 'Triaged', in_progress: 'In Progress',
  ready_for_retest: 'Ready for Retest', resolved: 'Resolved',
  closed: 'Closed', accepted_risk: 'Accepted Risk',
};

export const ISSUE_STATUS_COLORS: Record<ReleaseIssueStatus, string> = {
  open: 'bg-accent-100 text-accent-800', triaged: 'bg-secondary-100 text-secondary-800',
  in_progress: 'bg-accent-100 text-accent-800',
  ready_for_retest: 'bg-secondary-100 text-secondary-800',
  resolved: 'bg-primary-100 text-primary-800',
  closed: 'bg-background-200 text-foreground-600',
  accepted_risk: 'bg-secondary-200 text-secondary-900',
};

export const GATE_CATEGORY_LABELS: Record<ReleaseGateCategory, string> = {
  functional: 'Functional Testing', security: 'Security & Tenant Isolation',
  payment: 'Payment & Billing', data: 'Data Integrity & Backups',
  integration: 'Integrations & Communications',
  accessibility: 'Accessibility & Compatibility',
  legal: 'Legal & Privacy', operational: 'Operational Readiness',
};

export const GATE_STATUS_LABELS: Record<ReleaseGateStatus, string> = {
  not_started: 'Not Started', in_progress: 'In Progress', passed: 'Passed',
  failed: 'Failed', blocked: 'Blocked', not_applicable: 'N/A',
};

export const GATE_STATUS_COLORS: Record<ReleaseGateStatus, string> = {
  not_started: 'bg-background-200 text-foreground-600',
  in_progress: 'bg-accent-100 text-accent-800',
  passed: 'bg-primary-100 text-primary-800',
  failed: 'bg-accent-100 text-accent-800',
  blocked: 'bg-secondary-200 text-secondary-900',
  not_applicable: 'bg-background-100 text-foreground-500',
};

export const DECISION_LABELS: Record<ReleaseDecision, string> = {
  GO: 'GO — Proceed to Launch',
  CONDITIONAL_GO: 'CONDITIONAL GO — Proceed with Conditions',
  NO_GO: 'NO-GO — Do Not Launch',
};

export const DECISION_COLORS: Record<ReleaseDecision, string> = {
  GO: 'bg-primary-100 text-primary-800 border-primary-300',
  CONDITIONAL_GO: 'bg-secondary-100 text-secondary-800 border-secondary-200',
  NO_GO: 'bg-accent-100 text-accent-800 border-accent-300',
};

// ---- Launch Control Centre Types ----

export type RolloutStage = 'stage_0_internal' | 'stage_1_founding' | 'stage_2_controlled' | 'stage_3_ga';
export type LaunchRecommendation = 'GO' | 'CONDITIONAL_GO' | 'HOLD' | 'ROLLBACK' | 'NO_GO';
export type BlockerCategory =
  | 'critical_issue' | 'blocking_gate' | 'no_go_decision' | 'auth_not_verified'
  | 'forms_broken' | 'payment_unverified' | 'legal_missing' | 'tls_invalid'
  | 'domain_broken' | 'monitoring_unavailable' | 'no_backup' | 'restore_overdue'
  | 'demo_credentials' | 'secrets_exposed' | 'migration_unreviewed' | 'rollback_unavailable';

export const ROLLOUT_STAGE_LABELS: Record<RolloutStage, string> = {
  stage_0_internal: 'Stage 0 — Internal Verification',
  stage_1_founding: 'Stage 1 — Founding Garage Pilot',
  stage_2_controlled: 'Stage 2 — Controlled Public Opening',
  stage_3_ga: 'Stage 3 — General Availability',
};

export const ROLLOUT_STAGE_DESCRIPTIONS: Record<RolloutStage, string> = {
  stage_0_internal: 'Access limited to authorised GarageFlow staff and testers. Verify production configuration, run smoke tests, confirm monitoring and rollback readiness.',
  stage_1_founding: 'Invite a small approved group of founding garages. Validate real workflows, gather feedback, confirm onboarding and billing readiness.',
  stage_2_controlled: 'Allow a configurable number of approved garages to join. Test increasing production usage safely, confirm operational capacity.',
  stage_3_ga: 'Open the normal public acquisition and signup journey. Full general availability.',
};

export const RECOMMENDATION_LABELS: Record<LaunchRecommendation, string> = {
  GO: 'GO — Proceed to Launch',
  CONDITIONAL_GO: 'CONDITIONAL GO — Proceed with Conditions',
  HOLD: 'HOLD — Pending Resolution',
  ROLLBACK: 'ROLLBACK — Return to Previous Stable Version',
  'NO-GO': 'NO-GO — Do Not Launch',
};

export const RECOMMENDATION_COLORS: Record<LaunchRecommendation, string> = {
  GO: 'bg-primary-100 text-primary-800 border-primary-300',
  CONDITIONAL_GO: 'bg-secondary-100 text-secondary-800 border-secondary-200',
  HOLD: 'bg-secondary-200 text-secondary-900 border-secondary-300',
  ROLLBACK: 'bg-accent-100 text-accent-800 border-accent-300',
  'NO-GO': 'bg-accent-100 text-accent-800 border-accent-300',
};

export const BLOCKER_CATEGORY_LABELS: Record<BlockerCategory, string> = {
  critical_issue: 'Unresolved Critical Release Issue',
  blocking_gate: 'Blocking Launch Gate Failed',
  no_go_decision: 'Latest Release Decision Is NO-GO',
  auth_not_verified: 'Production Auth Not Verified',
  forms_broken: 'Production Forms Cannot Store Requests',
  payment_unverified: 'Live Payment Mode Without Verified Config',
  legal_missing: 'Required Legal Pages Missing or Inaccessible',
  tls_invalid: 'Production TLS Invalid',
  domain_broken: 'Canonical Domain Not Working',
  monitoring_unavailable: 'Monitoring Unavailable',
  no_backup: 'No Usable Production Backup',
  restore_overdue: 'Required Restore Test Overdue or Failed',
  demo_credentials: 'Production Contains Demo/Mock Data',
  secrets_exposed: 'Privileged Credentials Exposed to Browser',
  migration_unreviewed: 'Destructive Migration Unreviewed',
  rollback_unavailable: 'Rollback Unavailable for Planned Deployment',
};

export interface LaunchBlocker {
  category: BlockerCategory;
  description: string;
  blocking: boolean;
  riskDescription?: string;
  businessImpact?: string;
  mitigation?: string;
  owner?: string;
  deadline?: string;
}

export interface LaunchOwner {
  role: string;
  name: string | null;
  assigned: boolean;
  description: string;
}

export interface LaunchControls {
  currentStage: RolloutStage;
  publicSignupEnabled: boolean;
  foundingApplicationsEnabled: boolean;
  demoRequestsEnabled: boolean;
  liveCheckoutEnabled: boolean;
  maxNewGarages: number | null;
  maintenanceBanner: string | null;
  incidentMessage: string | null;
  inviteOnly: boolean;
  emergencyWriteRestriction: boolean;
  publicStatusVisibility: boolean;
}

export interface HypercareMetrics {
  availability: number | null;
  errorCount24h: number;
  slowRequests24h: number;
  authSuccessRate: number | null;
  authFailureCount24h: number;
  foundingApplications24h: number;
  approvedInvitations: number;
  onboardingStarts: number;
  onboardingCompletions: number;
  supportRequests24h: number;
  paymentStarts: number;
  paymentSuccesses: number;
  paymentFailures: number;
  activeIncidents: number;
  currentRolloutCapacity: number;
  remainingStageCapacity: number;
  lastUpdated: string | null;
  stale: boolean;
  timeWindow: string;
  environment: string;
}

export interface LaunchDashboardData {
  releaseVersion: string;
  buildId: string;
  currentStage: RolloutStage;
  recommendation: LaunchRecommendation;
  recommendationReason: string;
  readinessScore: number;
  decision: ReleaseDecisionRecord | null;
  criticalIssues: number;
  highIssues: number;
  blockingGates: number;
  totalGates: number;
  backupStatus: string;
  backupVerified: boolean;
  restoreDrillStatus: string;
  restoreDrillVerified: boolean;
  monitoringStatus: string;
  domainStatus: string;
  tlsStatus: string;
  publicFunnels: string;
  paymentMode: string;
  emailStatus: string;
  supportReadiness: string;
  legalPagesPresent: boolean;
  launchOwner: string;
  plannedLaunchTime: string | null;
  elapsedSinceLaunch: string | null;
  nextCheckpoint: string | null;
  blockers: LaunchBlocker[];
  owners: LaunchOwner[];
  controls: LaunchControls;
  hypercare: HypercareMetrics | null;
  stageExitCriteria: Record<RolloutStage, { met: boolean; checks: Array<{ label: string; passed: boolean; note?: string }> }>;
}

// ---- Interfaces ----

export interface ReleaseVersion {
  id: string;
  versionName: string;
  environment: string;
  commitReference: string | null;
  releaseNotes: string | null;
  status: ReleaseStatus;
  targetReleaseAt: string | null;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
  createdByName?: string;
}

export interface UATTestCase {
  id: string;
  reference: string;
  title: string;
  module: string;
  description: string;
  preconditions: string | null;
  testSteps: string;
  expectedResult: string;
  priority: TestCasePriority;
  testType: TestCaseType;
  automated: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UATTestRun {
  id: string;
  releaseVersionId: string;
  environment: string;
  status: TestRunStatus;
  startedAt: string | null;
  completedAt: string | null;
  createdBy: string | null;
  approvedBy: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  createdByName?: string;
  releaseVersionName?: string;
  totalTests?: number;
  passedCount?: number;
  failedCount?: number;
  blockedCount?: number;
}

export interface UATTestResult {
  id: string;
  testRunId: string;
  testCaseId: string;
  testerUserId: string | null;
  status: TestResultStatus;
  actualResult: string | null;
  evidenceNotes: string | null;
  evidenceFilePath: string | null;
  browser: string | null;
  device: string | null;
  testedAt: string | null;
  createdAt: string;
  updatedAt: string;
  testerName?: string;
  testCaseTitle?: string;
  testCaseReference?: string;
  testCaseModule?: string;
  testCasePriority?: TestCasePriority;
  testCaseType?: TestCaseType;
  testCaseSteps?: string;
  testCaseExpected?: string;
  testCasePreconditions?: string | null;
}

export interface ReleaseIssue {
  id: string;
  issueReference: string;
  releaseVersionId: string;
  testResultId: string | null;
  title: string;
  description: string;
  module: string;
  severity: ReleaseIssueSeverity;
  priority: TestCasePriority;
  status: ReleaseIssueStatus;
  assignedTo: string | null;
  reportedBy: string | null;
  reproductionSteps: string | null;
  expectedResult: string | null;
  actualResult: string | null;
  resolutionNotes: string | null;
  fixedAt: string | null;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
  assignedToName?: string;
  reportedByName?: string;
  testCaseReference?: string;
  testCaseTitle?: string;
  releaseVersionName?: string;
}

export interface ReleaseGate {
  id: string;
  releaseVersionId: string;
  gateKey: string;
  title: string;
  category: ReleaseGateCategory;
  status: ReleaseGateStatus;
  blocking: boolean;
  evidenceSummary: string | null;
  verifiedBy: string | null;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
  verifiedByName?: string;
  releaseVersionName?: string;
}

export interface ReleaseDecisionRecord {
  id: string;
  releaseVersionId: string;
  decision: ReleaseDecision;
  readinessScore: number;
  summary: string | null;
  blockingReasons: string | null;
  acceptedRisks: string | null;
  conditions: string | null;
  rollbackReference: string | null;
  decidedBy: string | null;
  decidedAt: string;
  createdAt: string;
  decidedByName?: string;
  releaseVersionName?: string;
}

export interface ReleaseDashboardData {
  currentVersion: ReleaseVersion | null;
  decision: ReleaseDecisionRecord | null;
  readinessScore: number;
  testStats: {
    total: number;
    passed: number;
    failed: number;
    blocked: number;
    untested: number;
    completionPercentage: number;
  };
  openIssuesBySeverity: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  blockingGates: ReleaseGate[];
  securityStatus: ReleaseGateStatus;
  integrationStatus: ReleaseGateStatus;
  coverageByModule: Array<{ module: string; total: number; passed: number; failed: number; blocked: number }>;
  latestBackup: { status: string; verifiedAt: string | null } | null;
  latestRestoreDrill: { status: string; completedAt: string | null } | null;
  rollbackReady: boolean;
}

// ---- Readiness Scoring Weights ----

export const READINESS_WEIGHTS = {
  functional: 30,
  security: 25,
  payment: 15,
  data: 10,
  integration: 10,
  accessibility: 10,
};

// ---- Default Test Cases by Module ----

export interface DefaultTestCaseInput {
  reference: string;
  title: string;
  module: string;
  description: string;
  preconditions: string | null;
  testSteps: string;
  expectedResult: string;
  priority: TestCasePriority;
  testType: TestCaseType;
}

export const DEFAULT_TEST_CASES: DefaultTestCaseInput[] = [
  {
    reference: 'TC-PUB-001', title: 'Public website renders all pages',
    module: 'Public Website & Pricing', description: 'Verify the home page, pricing, about, support, and legal pages load correctly',
    preconditions: 'Production deployment active', priority: 'high', testType: 'functional',
    testSteps: '1. Navigate to /\n2. Verify hero section loads\n3. Navigate to /pricing\n4. Verify plan cards display\n5. Navigate to /privacy, /terms, /cookies, /support\n6. Verify all pages render without errors',
    expectedResult: 'All public pages render correctly with proper content and no console errors',
  },
  {
    reference: 'TC-FND-001', title: 'Founding Garage application submission',
    module: 'Founding Garage Application', description: 'Submit a complete founding garage application through all 5 steps',
    preconditions: 'Founding programme is open', priority: 'critical', testType: 'functional',
    testSteps: '1. Navigate to /founding-application\n2. Complete Step 1: Garage details\n3. Complete Step 2: Workshop details\n4. Complete Step 3: Current workflow\n5. Complete Step 4: GarageFlow needs\n6. Complete Step 5: Review and submit\n7. Verify success page displays',
    expectedResult: 'Application submitted successfully, success page displayed with reference number',
  },
  {
    reference: 'TC-INV-001', title: 'Staff invitation and account creation',
    module: 'Invitation & Account Creation', description: 'Invite a staff member, accept invitation, and verify account',
    preconditions: 'Garage owner logged in, staff email available', priority: 'critical', testType: 'functional',
    testSteps: '1. Owner invites a technician via Team page\n2. Verify invitation email sent\n3. Technician clicks invitation link\n4. Technician completes account setup\n5. Verify technician appears in Team list as active',
    expectedResult: 'Technician account created successfully, appears in team with correct role',
  },
  {
    reference: 'TC-SUB-001', title: 'Subscription checkout and trial start',
    module: 'Subscription & Billing', description: 'Complete subscription checkout with trial and verify access',
    preconditions: 'Stripe test mode configured, new garage created', priority: 'critical', testType: 'payment',
    testSteps: '1. Navigate to billing settings\n2. Select a paid plan\n3. Complete Stripe checkout in test mode\n4. Verify redirect to success page\n5. Verify trial status and expiry date\n6. Verify feature access during trial',
    expectedResult: 'Subscription active in trial, correct plan features available, billing portal accessible',
  },
  {
    reference: 'TC-WKS-001', title: 'Create and manage workshop booking',
    module: 'Workshop Diary & Bookings', description: 'Create a booking, move through statuses, and complete',
    preconditions: 'Garage configured, customer and vehicle created', priority: 'critical', testType: 'functional',
    testSteps: '1. Navigate to workshop calendar\n2. Create new booking for a customer vehicle\n3. Select service type (MOT)\n4. Assign technician and bay\n5. Confirm booking\n6. Mark as arrived\n7. Mark as in progress\n8. Mark as ready\n9. Mark as completed',
    expectedResult: 'Booking flows through all statuses correctly, timeline events recorded',
  },
  {
    reference: 'TC-JOB-001', title: 'Digital job card full workflow',
    module: 'Digital Job Cards', description: 'Create a job card, add tasks, labour, inspections, and findings',
    preconditions: 'Booking exists and can be converted to job', priority: 'critical', testType: 'functional',
    testSteps: '1. Create job card from booking\n2. Add tasks to job\n3. Start timer on a task\n4. Add labour entry\n5. Start an inspection from template\n6. Complete inspection responses\n7. Report a finding from inspection\n8. Add parts to job\n9. Mark job as quality check\n10. Mark job as completed',
    expectedResult: 'Full job card workflow completes, all sub-records created correctly',
  },
  {
    reference: 'TC-QTE-001', title: 'Quote creation and customer approval',
    module: 'Quotes & Customer Approvals', description: 'Create quote with lines, send to customer, receive approval',
    preconditions: 'Customer with email configured, vehicle exists', priority: 'critical', testType: 'functional',
    testSteps: '1. Create new quote for customer/vehicle\n2. Add labour and parts lines\n3. Mark as ready to send\n4. Send to customer\n5. Open customer quote link\n6. Select line items to approve\n7. Submit approval decision\n8. Verify garage sees approval status',
    expectedResult: 'Quote sent, customer approves selected lines, garage sees updated quote status',
  },
  {
    reference: 'TC-PRT-001', title: 'Parts stock tracking end-to-end',
    module: 'Parts & Stock', description: 'Create part, receive stock, reserve for job, issue to job',
    preconditions: 'Supplier created, stock location configured', priority: 'high', testType: 'functional',
    testSteps: '1. Create new part with stock tracking\n2. Create purchase order for supplier\n3. Receive delivery against PO\n4. Verify stock balance updated\n5. Add part to job\n6. Reserve stock for job\n7. Issue stock to job\n8. Verify stock movement records',
    expectedResult: 'Stock levels update correctly through all movements, audit trail complete',
  },
  {
    reference: 'TC-INV-002', title: 'Invoice creation and payment',
    module: 'Invoices & Payments', description: 'Create invoice, issue, record payment, verify status',
    preconditions: 'Payment account configured, customer exists', priority: 'critical', testType: 'payment',
    testSteps: '1. Create invoice for customer\n2. Issue invoice\n3. Verify invoice accessible via token link\n4. Record payment via Stripe test mode\n5. Verify invoice status updates to paid\n6. Verify payment allocation recorded',
    expectedResult: 'Invoice lifecycle complete, payment recorded, balances updated correctly',
  },
  {
    reference: 'TC-SEC-001', title: 'Tenant isolation — cross-garage access denied',
    module: 'Security & Tenant Isolation', description: 'Verify Garage A cannot access Garage B data',
    preconditions: 'Two garages with separate users', priority: 'critical', testType: 'security',
    testSteps: '1. Login as Garage A owner\n2. Attempt to access Garage B customer list via direct API\n3. Attempt to view Garage B job via direct ID\n4. Attempt to access Garage B invoice\n5. Verify all attempts return access denied',
    expectedResult: 'All cross-garage access attempts denied with appropriate error',
  },
  {
    reference: 'TC-SEC-002', title: 'Role-based access — technician restrictions',
    module: 'Security & Tenant Isolation', description: 'Verify technician cannot access owner-only features',
    preconditions: 'Technician user active', priority: 'critical', testType: 'security',
    testSteps: '1. Login as technician\n2. Attempt to access billing settings\n3. Attempt to access garage settings\n4. Attempt to invite staff\n5. Attempt to access admin pages',
    expectedResult: 'All owner-only routes blocked for technician role',
  },
  {
    reference: 'TC-SEC-003', title: 'RLS enabled on all exposed tables',
    module: 'Security & Tenant Isolation', description: 'Verify Row Level Security is active on every public-schema table',
    preconditions: 'Database admin access', priority: 'critical', testType: 'security',
    testSteps: '1. Query pg_tables for public schema\n2. Verify each table has RLS enabled\n3. Verify policies exist for each table\n4. Test anonymous access denied on all tables',
    expectedResult: 'All public tables have RLS enabled with appropriate policies',
  },
  {
    reference: 'TC-SEC-004', title: 'Suspended user loses all access',
    module: 'Security & Tenant Isolation', description: 'Verify suspended users cannot access any garage data',
    preconditions: 'Active user that can be suspended', priority: 'high', testType: 'security',
    testSteps: '1. Login as active user\n2. Owner suspends user\n3. Attempt to access any dashboard page as suspended user\n4. Verify immediate redirect or access denied',
    expectedResult: 'Suspended user blocked from all authenticated routes',
  },
  {
    reference: 'TC-SEC-005', title: 'Private storage signed URL enforcement',
    module: 'Security & Tenant Isolation', description: 'Verify private documents require authorised signed access',
    preconditions: 'Private document uploaded to storage', priority: 'high', testType: 'security',
    testSteps: '1. Upload private document\n2. Attempt direct URL access without auth\n3. Attempt direct URL access as unauthorised user\n4. Access via signed URL as authorised user\n5. Verify signed URL expires',
    expectedResult: 'Unauthorised access denied, signed URLs work with expiry',
  },
  {
    reference: 'TC-PMT-001', title: 'Stripe webhook signature verification',
    module: 'Payment & Billing Verification', description: 'Verify Stripe webhooks are validated with correct signatures',
    preconditions: 'Stripe test mode webhook endpoint configured', priority: 'critical', testType: 'payment',
    testSteps: '1. Send test webhook with valid signature\n2. Verify event processed\n3. Send webhook with invalid signature\n4. Verify event rejected\n5. Send duplicate webhook\n6. Verify idempotency handling',
    expectedResult: 'Valid webhooks processed, invalid signatures rejected, duplicates handled',
  },
  {
    reference: 'TC-PMT-002', title: 'Subscription upgrade/downgrade flow',
    module: 'Payment & Billing Verification', description: 'Verify plan changes are handled correctly',
    preconditions: 'Active subscription on starter plan', priority: 'high', testType: 'payment',
    testSteps: '1. Upgrade from starter to workshop plan\n2. Verify new features available\n3. Verify proration calculated\n4. Downgrade to starter\n5. Verify features adjusted\n6. Verify billing reflects changes',
    expectedResult: 'Plan changes reflected correctly with proper feature access and billing',
  },
  {
    reference: 'TC-PMT-003', title: 'Failed subscription payment handling',
    module: 'Payment & Billing Verification', description: 'Verify system handles failed subscription payments gracefully',
    preconditions: 'Active subscription with payment method that will fail', priority: 'high', testType: 'payment',
    testSteps: '1. Trigger payment failure via Stripe test\n2. Verify access status changes to payment_attention\n3. Verify notification sent to garage owner\n4. Verify restricted access applied\n5. Resolve payment\n6. Verify full access restored',
    expectedResult: 'Payment failure triggers appropriate access restriction and recovery',
  },
  {
    reference: 'TC-DAT-001', title: 'Database backup evidence current',
    module: 'Data Integrity & Backups', description: 'Verify backup records exist and are verified',
    preconditions: 'Backup system configured', priority: 'critical', testType: 'data_integrity',
    testSteps: '1. Check operations dashboard for latest backup\n2. Verify backup status is successful\n3. Verify backup was verified within retention period\n4. Check storage backup separate from database\n5. Verify restore drill completed',
    expectedResult: 'Both database and storage backups verified, restore drill passed',
  },
  {
    reference: 'TC-DAT-002', title: 'Data export functionality',
    module: 'Data Integrity & Backups', description: 'Verify data can be exported for reporting',
    preconditions: 'Garage with active data records', priority: 'medium', testType: 'data_integrity',
    testSteps: '1. Navigate to reports exports\n2. Request workshop report export\n3. Verify export job created\n4. Download completed export\n5. Verify data matches source records',
    expectedResult: 'Export generates correctly with accurate data',
  },
  {
    reference: 'TC-INT-001', title: 'Email delivery verification',
    module: 'Integrations & Communications', description: 'Verify Resend email delivery works',
    preconditions: 'Resend configured with verified domain', priority: 'critical', testType: 'integration',
    testSteps: '1. Trigger portal invitation email\n2. Verify email queued in communications\n3. Verify delivery status updates\n4. Check email received at test address\n5. Verify no real customers received test emails',
    expectedResult: 'Email delivered successfully, no leakage to real customers',
  },
  {
    reference: 'TC-INT-002', title: 'Xero sync test',
    module: 'Integrations & Communications', description: 'Verify Xero synchronisation without production impact',
    preconditions: 'Xero test organisation connected', priority: 'high', testType: 'integration',
    testSteps: '1. Create invoice in GarageFlow\n2. Request sync to Xero\n3. Verify sync job completed\n4. Check Xero for test invoice\n5. Verify record link created\n6. Verify no production Xero data affected',
    expectedResult: 'Invoice synced to Xero test organisation, no production impact',
  },
  {
    reference: 'TC-ACC-001', title: 'Keyboard navigation on key journeys',
    module: 'Accessibility & Compatibility', description: 'Verify all key workflows can be completed via keyboard',
    preconditions: 'Standard browser', priority: 'medium', testType: 'accessibility',
    testSteps: '1. Navigate to workshop calendar using Tab\n2. Create booking using keyboard only\n3. Navigate job card using keyboard\n4. Activate all interactive elements via keyboard\n5. Verify visible focus states throughout',
    expectedResult: 'All key workflows completable via keyboard with visible focus indicators',
  },
  {
    reference: 'TC-ACC-002', title: 'Mobile and tablet responsiveness',
    module: 'Accessibility & Compatibility', description: 'Verify responsive layout on different device sizes',
    preconditions: 'Multiple device emulators', priority: 'medium', testType: 'compatibility',
    testSteps: '1. Test dashboard at 1920px (desktop)\n2. Test at 1024px (tablet landscape)\n3. Test at 768px (tablet portrait)\n4. Test at 375px (mobile)\n5. Verify no horizontal overflow\n6. Verify navigation adapts correctly',
    expectedResult: 'Pages render correctly at all breakpoints without overflow',
  },
  {
    reference: 'TC-ACC-003', title: 'Browser compatibility',
    module: 'Accessibility & Compatibility', description: 'Verify core functionality across supported browsers',
    preconditions: 'Chrome, Firefox, Edge, Safari available', priority: 'medium', testType: 'compatibility',
    testSteps: '1. Login on Chrome and complete booking\n2. Login on Firefox and complete booking\n3. Login on Edge and complete booking\n4. Test on Safari where available\n5. Verify consistent behaviour across browsers',
    expectedResult: 'Core workflows function consistently across supported browsers',
  },
];

// ---- Default Release Gates ----

export const DEFAULT_RELEASE_GATES: Array<{
  gateKey: string;
  title: string;
  category: ReleaseGateCategory;
  blocking: boolean;
}> = [
  { gateKey: 'functional_uat_complete', title: 'All critical and high test cases passed', category: 'functional', blocking: true },
  { gateKey: 'tenant_isolation_verified', title: 'Tenant isolation verified across all roles', category: 'security', blocking: true },
  { gateKey: 'rls_all_tables', title: 'RLS enabled on every exposed table', category: 'security', blocking: true },
  { gateKey: 'no_secrets_exposed', title: 'No service-role or secret keys in browser bundles', category: 'security', blocking: true },
  { gateKey: 'webhook_signatures', title: 'All webhooks verify provider signatures', category: 'security', blocking: true },
  { gateKey: 'stripe_test_mode_passed', title: 'Stripe payment flows tested in test mode', category: 'payment', blocking: true },
  { gateKey: 'subscription_billing_verified', title: 'Subscription checkout, upgrade, downgrade, cancel verified', category: 'payment', blocking: true },
  { gateKey: 'stripe_connect_verified', title: 'Stripe Connect onboarding and payments verified', category: 'payment', blocking: true },
  { gateKey: 'backup_current', title: 'Database and Storage backup evidence current', category: 'data', blocking: true },
  { gateKey: 'restore_drill_passed', title: 'Restore drill completed successfully', category: 'data', blocking: true },
  { gateKey: 'migrations_ordered', title: 'All migrations ordered and repeatable', category: 'data', blocking: true },
  { gateKey: 'email_delivery_verified', title: 'Email delivery verified with Resend', category: 'integration', blocking: true },
  { gateKey: 'xero_sync_tested', title: 'Xero sync tested with test organisation', category: 'integration', blocking: false },
  { gateKey: 'ai_receptionist_tested', title: 'AI receptionist tested without real calls', category: 'integration', blocking: false },
  { gateKey: 'scheduled_jobs_verified', title: 'Scheduled jobs configured and tested', category: 'integration', blocking: true },
  { gateKey: 'keyboard_navigation', title: 'Keyboard navigation verified on key journeys', category: 'accessibility', blocking: false },
  { gateKey: 'mobile_responsive', title: 'Mobile and tablet responsive verified', category: 'accessibility', blocking: false },
  { gateKey: 'browser_compatibility', title: 'Chrome, Firefox, Edge compatibility verified', category: 'accessibility', blocking: false },
  { gateKey: 'legal_pages_present', title: 'Privacy, terms, cookies pages present and correct', category: 'legal', blocking: true },
  { gateKey: 'production_domain_https', title: 'Production domain with HTTPS configured', category: 'operational', blocking: true },
  { gateKey: 'production_supabase', title: 'Production Supabase project configured', category: 'operational', blocking: true },
  { gateKey: 'secrets_configured', title: 'All production secrets and env vars configured', category: 'operational', blocking: true },
  { gateKey: 'monitoring_active', title: 'Monitoring and alerting active', category: 'operational', blocking: true },
  { gateKey: 'status_page_ready', title: 'Public status page configured', category: 'operational', blocking: false },
  { gateKey: 'rollback_plan_ready', title: 'Rollback plan documented and tested', category: 'operational', blocking: true },
];