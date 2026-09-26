// Core domain types for GarageFlow.

export type Role = 'owner' | 'manager' | 'staff' | 'accountant' | 'customer';
export type GarageRole = 'owner' | 'manager' | 'service_advisor' | 'technician' | 'reception' | 'accountant' | 'read_only';
export type MemberStatus = 'invited' | 'active' | 'suspended' | 'removed' | 'expired';
export type InvitationStatus = 'pending' | 'sent' | 'accepted' | 'expired' | 'revoked' | 'superseded' | 'failed';

export interface Garage {
  id: string;
  name: string;
  slug: string;
  address?: string;
  phone?: string;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  garageId: string | null;
  garageRole?: GarageRole;
}

export interface GarageMember {
  id: string;
  garageId: string;
  userId: string;
  role: GarageRole;
  status: MemberStatus;
  displayName: string;
  jobTitle?: string;
  phone?: string;
  invitedAt?: string;
  joinedAt?: string;
  temporaryAccessExpiry?: string;
  lastRoleChangedAt?: string;
  suspendedAt?: string;
  suspendedByUserId?: string;
  suspensionReason?: string;
  removedAt?: string;
  removedByUserId?: string;
  removedReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GarageMemberInvitation {
  id: string;
  garageId: string;
  emailNormalized: string;
  displayName: string;
  role: GarageRole;
  jobTitle?: string;
  status: InvitationStatus;
  expiresAt: string;
  createdByUserId: string;
  sendCount: number;
  sentAt?: string;
  firstViewedAt?: string;
  acceptedAt?: string;
  revokedAt?: string;
  revokedByUserId?: string;
  supersededById?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Vehicle {
  id: string;
  garageId: string;
  customerId: string;
  registration: string;
  make?: string;
  model?: string;
  engineSize?: string;
  motDueDate?: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  garageId: string;
  name: string;
  email?: string;
  phone?: string;
  createdAt: string;
}

export interface JobStatus {
  value:
    | 'booked'
    | 'draft'
    | 'ready_to_start'
    | 'in_progress'
    | 'paused'
    | 'awaiting_approval'
    | 'awaiting_parts'
    | 'quality_check'
    | 'ready'
    | 'invoiced'
    | 'completed'
    | 'cancelled';
  label: string;
}

export const JOB_STATUSES: JobStatus['value'][] = [
  'booked',
  'draft',
  'ready_to_start',
  'in_progress',
  'paused',
  'awaiting_approval',
  'awaiting_parts',
  'quality_check',
  'ready',
  'invoiced',
  'completed',
  'cancelled',
];

export interface Job {
  id: string;
  garageId: string;
  vehicleId: string;
  customerId: string;
  title: string;
  status: JobStatus['value'];
  scheduledFor?: string;
  partsCostPence?: number;
  labourCostPence?: number;
  invoiceAmountPence?: number;
  createdAt: string;
  // Digital job card fields
  jobNumber?: string;
  bookingId?: string | null;
  customerReportedIssue?: string | null;
  diagnosisSummary?: string | null;
  internalSummary?: string | null;
  priority?: string;
  currentMileage?: number | null;
  bayId?: number | null;
  leadTechnicianMemberId?: string | null;
  startedAt?: string | null;
  pausedAt?: string | null;
  readyAt?: string | null;
  completedAt?: string | null;
  cancelledAt?: string | null;
  cancellationReason?: string | null;
  createdByUserId?: string;
  updatedByUserId?: string | null;
  updatedAt?: string;
  // Joined
  customerName?: string;
  vehicleRegistration?: string;
  vehicleMake?: string;
  vehicleModel?: string;
  leadTechName?: string;
}

// ---- Digital Job Card Types ----

export type JobCardStatus = 'draft' | 'ready_to_start' | 'in_progress' | 'paused' | 'awaiting_approval' | 'awaiting_parts' | 'quality_check' | 'ready' | 'completed' | 'cancelled';

export type TaskStatus = 'pending' | 'in_progress' | 'blocked' | 'completed' | 'cancelled';

export type LabourEntryType = 'timer' | 'manual' | 'corrected';

export type NoteType = 'general' | 'diagnosis' | 'technician' | 'manager' | 'customer_update' | 'quality_check';

export type AttachmentType = 'photo' | 'video' | 'voice_note' | 'document';

export type InspectionStatus = 'not_started' | 'in_progress' | 'completed' | 'reopened';

export type ResponseType = 'condition' | 'pass_fail' | 'text' | 'number';

export type FindingSeverity = 'advisory' | 'attention' | 'urgent' | 'safety_critical';

export type FindingStatus = 'reported' | 'manager_review' | 'ready_for_quote' | 'approved' | 'declined' | 'resolved' | 'deferred';

export type ConditionValue = 'green' | 'amber' | 'red' | 'not_applicable';

export const JOB_CARD_STATUSES: JobCardStatus[] = ['draft','ready_to_start','in_progress','paused','awaiting_approval','awaiting_parts','quality_check','ready','completed','cancelled'];

export const JOB_CARD_TRANSITIONS: Record<JobCardStatus, JobCardStatus[]> = {
  draft: ['ready_to_start','cancelled'],
  ready_to_start: ['in_progress','cancelled'],
  in_progress: ['paused','awaiting_approval','awaiting_parts','quality_check','cancelled'],
  paused: ['in_progress','cancelled'],
  awaiting_approval: ['in_progress','cancelled'],
  awaiting_parts: ['in_progress','cancelled'],
  quality_check: ['in_progress','ready','cancelled'],
  ready: ['completed','cancelled'],
  completed: [],
  cancelled: [],
};

export const JOB_CARD_STATUS_LABELS: Record<JobCardStatus, string> = {
  draft: 'Draft', ready_to_start: 'Ready to Start', in_progress: 'In Progress',
  paused: 'Paused', awaiting_approval: 'Awaiting Approval', awaiting_parts: 'Awaiting Parts',
  quality_check: 'Quality Check', ready: 'Ready', completed: 'Completed', cancelled: 'Cancelled',
};

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  pending: 'Pending', in_progress: 'In Progress', blocked: 'Blocked', completed: 'Completed', cancelled: 'Cancelled',
};

export const NOTE_TYPE_LABELS: Record<NoteType, string> = {
  general: 'General', diagnosis: 'Diagnosis', technician: 'Technician', manager: 'Manager', customer_update: 'Customer Update', quality_check: 'Quality Check',
};

export const FINDING_SEVERITY_LABELS: Record<FindingSeverity, string> = {
  advisory: 'Advisory', attention: 'Attention', urgent: 'Urgent', safety_critical: 'Safety Critical',
};

export const FINDING_STATUS_LABELS: Record<FindingStatus, string> = {
  reported: 'Reported', manager_review: 'Manager Review', ready_for_quote: 'Ready for Quote', approved: 'Approved', declined: 'Declined', resolved: 'Resolved', deferred: 'Deferred',
};

export const CONDITION_LABELS: Record<ConditionValue, string> = {
  green: 'Good', amber: 'Monitor', red: 'Requires Attention', not_applicable: 'N/A',
};

export interface JobTask {
  id: string;
  garageId: string;
  jobId: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  assignedMemberId?: string | null;
  estimatedMinutes?: number | null;
  sortOrder: number;
  completedAt?: string | null;
  completedByUserId?: string | null;
  createdAt: string;
  updatedAt: string;
  assignedMemberName?: string;
}

export interface JobLabourEntry {
  id: string;
  garageId: string;
  jobId: string;
  taskId?: string | null;
  memberId: string;
  startedAt: string;
  endedAt?: string | null;
  durationMinutes?: number | null;
  entryType: LabourEntryType;
  notes?: string | null;
  correctedAt?: string | null;
  correctedByUserId?: string | null;
  correctionReason?: string | null;
  createdAt: string;
  updatedAt: string;
  memberName?: string;
}

export interface JobNote {
  id: string;
  garageId: string;
  jobId: string;
  authorUserId: string;
  noteType: NoteType;
  body: string;
  customerVisible: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
  deletedByUserId?: string | null;
  authorName?: string;
}

export interface JobAttachment {
  id: string;
  garageId: string;
  jobId: string;
  uploadedByUserId: string;
  attachmentType: AttachmentType;
  storagePath: string;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  caption?: string | null;
  customerVisible: boolean;
  createdAt: string;
  deletedAt?: string | null;
  uploaderName?: string;
}

export interface JobStatusEvent {
  id: string;
  garageId: string;
  jobId: string;
  actorUserId?: string | null;
  eventType: string;
  fromStatus?: string | null;
  toStatus?: string | null;
  safeMetadata?: Record<string, any> | null;
  createdAt: string;
}

export interface InspectionTemplate {
  id: string;
  garageId: string;
  name: string;
  description?: string | null;
  isActive: boolean;
  isDefault: boolean;
  createdByUserId: string;
  createdAt: string;
  updatedAt: string;
  itemCount?: number;
}

export interface InspectionTemplateItem {
  id: string;
  garageId: string;
  templateId: string;
  sectionName: string;
  label: string;
  helpText?: string | null;
  responseType: ResponseType;
  isRequired: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface JobInspection {
  id: string;
  garageId: string;
  jobId: string;
  templateId: string;
  status: InspectionStatus;
  startedByUserId: string;
  completedByUserId?: string | null;
  startedAt: string;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  templateName?: string;
}

export interface JobInspectionResponse {
  id: string;
  garageId: string;
  inspectionId: string;
  templateItemId: string;
  condition?: ConditionValue | null;
  responseText?: string | null;
  responseNumber?: number | null;
  technicianNote?: string | null;
  updatedByUserId?: string | null;
  updatedAt?: string;
  itemLabel?: string;
  itemSection?: string;
  itemResponseType?: string;
}

export interface JobFinding {
  id: string;
  garageId: string;
  jobId: string;
  inspectionResponseId?: string | null;
  reportedByUserId: string;
  title: string;
  description: string;
  severity: FindingSeverity;
  recommendedAction?: string | null;
  status: FindingStatus;
  customerVisible: boolean;
  createdAt: string;
  updatedAt: string;
  reporterName?: string;
}

// Plan member limits
export const PLAN_MEMBER_LIMITS: Record<string, number> = {
  starter: 2,
  workshop: 8,
  workshop_founding: 8,
  pro: 999,
  network: 999,
};

// ---- Workshop Booking Types ----

export type BookingStatus = 'provisional' | 'confirmed' | 'arrived' | 'in_progress' | 'awaiting_parts' | 'ready' | 'completed' | 'cancelled' | 'no_show';

export type ServiceType = 'mot' | 'interim_service' | 'full_service' | 'major_service' | 'diagnostic' | 'repair' | 'tyres' | 'air_con' | 'electrical' | 'inspection' | 'recall_warranty' | 'other';

export type BookingPriority = 'normal' | 'urgent' | 'vehicle_off_road';

export type BookingSource = 'staff' | 'customer_portal' | 'online_booking' | 'ai_receptionist' | 'imported';

export type ClosureType = 'full_garage' | 'workshop_only' | 'training' | 'holiday' | 'maintenance' | 'other';

export const BOOKING_STATUSES: BookingStatus[] = ['provisional', 'confirmed', 'arrived', 'in_progress', 'awaiting_parts', 'ready', 'completed', 'cancelled', 'no_show'];

export const ACTIVE_BOOKING_STATUSES: BookingStatus[] = ['provisional', 'confirmed', 'arrived', 'in_progress', 'awaiting_parts', 'ready'];

export const SERVICE_TYPES: ServiceType[] = ['mot', 'interim_service', 'full_service', 'major_service', 'diagnostic', 'repair', 'tyres', 'air_con', 'electrical', 'inspection', 'recall_warranty', 'other'];

export const BOOKING_PRIORITIES: BookingPriority[] = ['normal', 'urgent', 'vehicle_off_road'];

export const BOOKING_SOURCES: BookingSource[] = ['staff', 'customer_portal', 'online_booking', 'ai_receptionist', 'imported'];

export const CLOSURE_TYPES: ClosureType[] = ['full_garage', 'workshop_only', 'training', 'holiday', 'maintenance', 'other'];

export const STATUS_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  provisional: ['confirmed', 'cancelled'],
  confirmed: ['arrived', 'cancelled', 'no_show'],
  arrived: ['in_progress', 'cancelled'],
  in_progress: ['awaiting_parts', 'ready'],
  awaiting_parts: ['in_progress'],
  ready: ['completed'],
  completed: [],
  cancelled: [],
  no_show: [],
};

export const SERVICE_TYPE_LABELS: Record<ServiceType, string> = {
  mot: 'MOT', interim_service: 'Interim Service', full_service: 'Full Service',
  major_service: 'Major Service', diagnostic: 'Diagnostic', repair: 'Repair',
  tyres: 'Tyres', air_con: 'Air Conditioning', electrical: 'Electrical',
  inspection: 'Inspection', recall_warranty: 'Recall / Warranty', other: 'Other',
};

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  provisional: 'Provisional', confirmed: 'Confirmed', arrived: 'Arrived',
  in_progress: 'In Progress', awaiting_parts: 'Awaiting Parts', ready: 'Ready',
  completed: 'Completed', cancelled: 'Cancelled', no_show: 'No Show',
};

export const PRIORITY_LABELS: Record<BookingPriority, string> = {
  normal: 'Normal', urgent: 'Urgent', vehicle_off_road: 'Vehicle Off Road',
};

export const SOURCE_LABELS: Record<BookingSource, string> = {
  staff: 'Staff', customer_portal: 'Customer Portal', online_booking: 'Online Booking',
  ai_receptionist: 'AI Receptionist', imported: 'Imported',
};

export interface WorkshopBooking {
  id: string;
  garageId: string;
  customerId: string;
  vehicleId: string | null;
  title: string;
  serviceType: ServiceType;
  customerDescription: string | null;
  internalNotes: string | null;
  status: BookingStatus;
  priority: BookingPriority;
  startsAt: string;
  endsAt: string;
  durationMinutes: number;
  bayId: number | null;
  leadTechnicianMemberId: string | null;
  additionalTechnicianMemberId: string | null;
  waitingCustomer: boolean;
  courtesyCarRequested: boolean;
  collectionRequired: boolean;
  diagnosisAuthorised: boolean;
  source: BookingSource;
  createdByUserId: string;
  updatedByUserId: string | null;
  confirmedAt: string | null;
  arrivedAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
  jobId: string | null;
  createdAt: string;
  updatedAt: string;
  // Joined fields
  customerName?: string;
  customerPhone?: string;
  vehicleRegistration?: string;
  vehicleMake?: string;
  vehicleModel?: string;
  leadTechName?: string;
}

export interface WorkshopBookingEvent {
  id: string;
  garageId: string;
  bookingId: string;
  actorUserId: string;
  eventType: string;
  fromStatus: string | null;
  toStatus: string | null;
  safeMetadata: Record<string, any> | null;
  createdAt: string;
}

export interface GarageClosure {
  id: string;
  garageId: string;
  title: string;
  startsAt: string;
  endsAt: string;
  closureType: ClosureType;
  notes: string | null;
  createdByUserId: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkshopDayStats {
  bookingsToday: number;
  confirmed: number;
  awaitingConfirmation: number;
  arrived: number;
  inProgress: number;
  ready: number;
  cancelled: number;
  availableBays: number;
  unassigned: number;
}

export const DURATION_OPTIONS = [
  { label: '30 minutes', minutes: 30 },
  { label: '1 hour', minutes: 60 },
  { label: '1.5 hours', minutes: 90 },
  { label: '2 hours', minutes: 120 },
  { label: 'Half day', minutes: 240 },
  { label: 'Full day', minutes: 480 },
  { label: 'Custom', minutes: 0 },
];

export const GARAGE_ROLE_LABELS: Record<GarageRole, string> = {
  owner: 'Owner',
  manager: 'Manager',
  service_advisor: 'Service Adviser',
  technician: 'Technician',
  reception: 'Reception',
  accountant: 'Accountant',
  read_only: 'Read-only',
};

export const GARAGE_ROLE_SUMMARIES: Record<GarageRole, string> = {
  owner: 'Full garage access, team management, billing, and settings.',
  manager: 'Operational dashboard access, can manage customers, vehicles, jobs, and invite technicians and service advisers.',
  service_advisor: 'Customer-facing access to bookings, quotes, invoices and vehicle records.',
  technician: 'Workshop access to view assigned jobs, add notes and progress updates.',
  reception: 'Bookings, customer contact and vehicle arrival management.',
  accountant: 'Read-only access to invoices, payment summaries and financial exports.',
  read_only: 'Can view authorised information but cannot make changes.',
};

// Permission keys for server-side enforcement
export const PERMISSION_KEYS = {
  TEAM_VIEW: 'team.view',
  TEAM_INVITE: 'team.invite',
  TEAM_CHANGE_ROLE: 'team.change_role',
  TEAM_SUSPEND: 'team.suspend',
  TEAM_REMOVE: 'team.remove',
  OWNERSHIP_TRANSFER: 'ownership.transfer',
  BILLING_VIEW: 'billing.view',
  BILLING_MANAGE: 'billing.manage',
  CUSTOMERS_MANAGE: 'customers.manage',
  VEHICLES_MANAGE: 'vehicles.manage',
  JOBS_VIEW_ALL: 'jobs.view_all',
  JOBS_VIEW_ASSIGNED: 'jobs.view_assigned',
  JOBS_MANAGE: 'jobs.manage',
  PARTS_MANAGE: 'parts.manage',
  REPORTS_OPERATIONAL: 'reports.operational',
  REPORTS_FINANCIAL: 'reports.financial',
  INTEGRATIONS_MANAGE: 'integrations.manage',
  SETTINGS_MANAGE: 'settings.manage',
  DATA_EXPORT: 'data.export',
  GARAGE_CLOSE: 'garage.close',
} as const;

export type PermissionKey = typeof PERMISSION_KEYS[keyof typeof PERMISSION_KEYS];

// Role-to-permission mapping
export const ROLE_PERMISSIONS: Record<GarageRole, PermissionKey[]> = {
  owner: Object.values(PERMISSION_KEYS),
  manager: [
    PERMISSION_KEYS.TEAM_VIEW, PERMISSION_KEYS.TEAM_INVITE,
    PERMISSION_KEYS.TEAM_SUSPEND, PERMISSION_KEYS.CUSTOMERS_MANAGE,
    PERMISSION_KEYS.VEHICLES_MANAGE, PERMISSION_KEYS.JOBS_VIEW_ALL,
    PERMISSION_KEYS.JOBS_MANAGE, PERMISSION_KEYS.PARTS_MANAGE,
    PERMISSION_KEYS.REPORTS_OPERATIONAL, PERMISSION_KEYS.SETTINGS_MANAGE,
    PERMISSION_KEYS.DATA_EXPORT,
  ],
  service_advisor: [
    PERMISSION_KEYS.CUSTOMERS_MANAGE, PERMISSION_KEYS.VEHICLES_MANAGE,
    PERMISSION_KEYS.JOBS_VIEW_ALL,
  ],
  technician: [
    PERMISSION_KEYS.JOBS_VIEW_ASSIGNED,
  ],
  reception: [
    PERMISSION_KEYS.CUSTOMERS_MANAGE, PERMISSION_KEYS.VEHICLES_MANAGE,
    PERMISSION_KEYS.JOBS_VIEW_ALL,
  ],
  accountant: [
    PERMISSION_KEYS.REPORTS_FINANCIAL, PERMISSION_KEYS.DATA_EXPORT,
    PERMISSION_KEYS.BILLING_VIEW,
  ],
  read_only: [],
};

export function hasPermission(role: GarageRole, permission: PermissionKey): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

// ---- Quote and Approval Types ----

export type QuoteStatus = 'draft' | 'ready_to_send' | 'sent' | 'viewed' | 'partially_approved' | 'approved' | 'declined' | 'expired' | 'superseded' | 'cancelled' | 'converted_to_invoice';
export type QuoteApprovalMode = 'whole' | 'item_selectable';
export type QuoteLineType = 'labour' | 'part' | 'service' | 'fee' | 'discount';
export type QuoteLineCategory = 'required' | 'recommended' | 'optional';
export type QuoteCustomerChoice = 'mandatory' | 'selectable';
export type QuoteLineUnit = 'hours' | 'each' | 'set' | 'litre' | 'fixed';
export type QuoteDecision = 'approved' | 'declined';
export type QuoteTokenStatus = 'active' | 'responded' | 'expired' | 'revoked' | 'superseded';

export const QUOTE_STATUSES: QuoteStatus[] = ['draft','ready_to_send','sent','viewed','partially_approved','approved','declined','expired','superseded','cancelled','converted_to_invoice'];

export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  draft: 'Draft', ready_to_send: 'Ready to Send', sent: 'Sent', viewed: 'Viewed',
  partially_approved: 'Partially Approved', approved: 'Approved', declined: 'Declined',
  expired: 'Expired', superseded: 'Superseded', cancelled: 'Cancelled', converted_to_invoice: 'Converted to Invoice',
};

export const QUOTE_LINE_TYPE_LABELS: Record<QuoteLineType, string> = {
  labour: 'Labour', part: 'Part', service: 'Service', fee: 'Fee', discount: 'Discount',
};

export const QUOTE_LINE_CATEGORY_LABELS: Record<QuoteLineCategory, string> = {
  required: 'Required', recommended: 'Recommended', optional: 'Optional',
};

export const QUOTE_LINE_UNIT_LABELS: Record<QuoteLineUnit, string> = {
  hours: 'hrs', each: 'each', set: 'set', litre: 'L', fixed: 'fixed',
};

export const VAT_RATES = [
  { label: 'Standard (20%)', rate: 2000 },
  { label: 'Reduced (5%)', rate: 500 },
  { label: 'Zero (0%)', rate: 0 },
];

export interface Quote {
  id: string;
  garageId: string;
  quoteNumber: string;
  jobId: string | null;
  customerId: string;
  vehicleId: string;
  status: QuoteStatus;
  approvalMode: QuoteApprovalMode;
  title: string;
  customerMessage: string | null;
  internalNotes: string | null;
  versionNumber: number;
  parentQuoteId: string | null;
  currency: string;
  netTotalMinor: number;
  vatTotalMinor: number;
  grossTotalMinor: number;
  approvedTotalMinor: number | null;
  depositRequiredMinor: number | null;
  issuedAt: string | null;
  expiresAt: string | null;
  viewedAt: string | null;
  respondedAt: string | null;
  createdByUserId: string;
  updatedByUserId: string | null;
  createdAt: string;
  updatedAt: string;
  // Joined
  customerName?: string;
  customerEmail?: string;
  vehicleRegistration?: string;
  vehicleMake?: string;
  vehicleModel?: string;
  jobNumber?: string;
}

export interface QuoteLineItem {
  id: string;
  garageId: string;
  quoteId: string;
  findingId: string | null;
  lineType: QuoteLineType;
  category: QuoteLineCategory;
  customerChoice: QuoteCustomerChoice;
  description: string;
  quantityMilli: number;
  unit: QuoteLineUnit;
  unitPriceMinor: number;
  vatRateBasisPoints: number;
  netTotalMinor: number;
  vatTotalMinor: number;
  grossTotalMinor: number;
  estimatedMinutes: number | null;
  partNumber: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  // Joined
  findingTitle?: string;
}

export interface QuoteCustomerDecision {
  id: string;
  garageId: string;
  quoteId: string;
  lineItemId: string | null;
  decision: QuoteDecision;
  customerName: string;
  customerComment: string | null;
  termsVersion: string;
  decidedAt: string;
  createdAt: string;
}

export interface QuoteAccessToken {
  id: string;
  garageId: string;
  quoteId: string;
  tokenHash: string;
  status: QuoteTokenStatus;
  expiresAt: string;
  createdAt: string;
  firstViewedAt: string | null;
  respondedAt: string | null;
}

export interface QuoteEvent {
  id: string;
  garageId: string;
  quoteId: string;
  actorUserId: string | null;
  eventType: string;
  safeMetadata: Record<string, any> | null;
  createdAt: string;
}

export interface CustomerQuoteData {
  valid: boolean;
  reason?: string;
  quote?: {
    id: string;
    quoteNumber: string;
    title: string;
    customerMessage: string | null;
    approvalMode: QuoteApprovalMode;
    status: string;
    netTotalMinor: number;
    vatTotalMinor: number;
    grossTotalMinor: number;
    versionNumber: number;
    expiresAt: string | null;
  };
  garage?: {
    name: string;
    phone: string | null;
    address: string | null;
    email: string | null;
  };
  customer?: {
    name: string;
    emailMasked: string;
  };
  vehicle?: {
    registration: string;
    make: string;
    model: string;
    year: number | null;
  };
  jobNumber?: string | null;
  lines?: Array<{
    id: string;
    lineType: string;
    category: string;
    customerChoice: string;
    description: string;
    quantityMilli: number;
    unit: string;
    unitPriceMinor: number;
    vatRateBasisPoints: number;
    netTotalMinor: number;
    vatTotalMinor: number;
    grossTotalMinor: number;
    estimatedMinutes: number | null;
    partNumber: string | null;
    sortOrder: number;
  }>;
}

// ---- Parts, Stock and Supplier Types ----

export type PartCategory = 'service' | 'brakes' | 'suspension' | 'steering' | 'engine' | 'cooling' | 'electrical' | 'exhaust' | 'transmission' | 'tyres' | 'fluids' | 'filters' | 'bulbs' | 'consumables' | 'body' | 'other';
export type PartUnit = 'each' | 'set' | 'pair' | 'litre' | 'metre' | 'pack' | 'fixed';
export type StockLocationType = 'main_store' | 'workshop' | 'van' | 'returns' | 'quarantine' | 'other';
export type StockMovementType = 'opening_balance' | 'purchase_receipt' | 'job_reservation' | 'job_issue' | 'reservation_release' | 'job_return' | 'supplier_return' | 'transfer_out' | 'transfer_in' | 'adjustment_in' | 'adjustment_out' | 'damaged' | 'written_off';
export type JobPartStatus = 'requested' | 'approved' | 'reserved' | 'ordered' | 'part_received' | 'issued' | 'fitted' | 'returned' | 'cancelled';
export type PurchaseOrderStatus = 'draft' | 'pending_approval' | 'approved' | 'ordered' | 'part_received' | 'received' | 'cancelled';
export type PartUrgency = 'normal' | 'needed_today' | 'vehicle_blocked' | 'safety_critical';
export type DeliveryCondition = 'accepted' | 'damaged' | 'incorrect' | 'back_ordered';

export const PART_CATEGORIES: PartCategory[] = ['service','brakes','suspension','steering','engine','cooling','electrical','exhaust','transmission','tyres','fluids','filters','bulbs','consumables','body','other'];

export const PART_CATEGORY_LABELS: Record<PartCategory, string> = {
  service: 'Service', brakes: 'Brakes', suspension: 'Suspension', steering: 'Steering',
  engine: 'Engine', cooling: 'Cooling', electrical: 'Electrical', exhaust: 'Exhaust',
  transmission: 'Transmission', tyres: 'Tyres', fluids: 'Fluids', filters: 'Filters',
  bulbs: 'Bulbs', consumables: 'Consumables', body: 'Body', other: 'Other',
};

export const PART_UNIT_LABELS: Record<PartUnit, string> = {
  each: 'each', set: 'set', pair: 'pair', litre: 'L', metre: 'm', pack: 'pack', fixed: 'fixed',
};

export const STOCK_LOCATION_TYPE_LABELS: Record<StockLocationType, string> = {
  main_store: 'Main Store', workshop: 'Workshop', van: 'Van', returns: 'Returns', quarantine: 'Quarantine', other: 'Other',
};

export const JOB_PART_STATUS_LABELS: Record<JobPartStatus, string> = {
  requested: 'Requested', approved: 'Approved', reserved: 'Reserved', ordered: 'Ordered',
  part_received: 'Part Received', issued: 'Issued', fitted: 'Fitted', returned: 'Returned', cancelled: 'Cancelled',
};

export const PO_STATUS_LABELS: Record<PurchaseOrderStatus, string> = {
  draft: 'Draft', pending_approval: 'Pending Approval', approved: 'Approved',
  ordered: 'Ordered', part_received: 'Part Received', received: 'Received', cancelled: 'Cancelled',
};

export const PART_URGENCY_LABELS: Record<PartUrgency, string> = {
  normal: 'Normal', needed_today: 'Needed Today', vehicle_blocked: 'Vehicle Blocked', safety_critical: 'Safety Critical',
};

export const STOCK_MOVEMENT_LABELS: Record<StockMovementType, string> = {
  opening_balance: 'Opening Balance', purchase_receipt: 'Purchase Receipt', job_reservation: 'Job Reservation',
  job_issue: 'Job Issue', reservation_release: 'Reservation Release', job_return: 'Job Return',
  supplier_return: 'Supplier Return', transfer_out: 'Transfer Out', transfer_in: 'Transfer In',
  adjustment_in: 'Adjustment In', adjustment_out: 'Adjustment Out', damaged: 'Damaged', written_off: 'Written Off',
};

export interface Part {
  id: string;
  garageId: string;
  sku: string;
  name: string;
  description?: string | null;
  manufacturer?: string | null;
  manufacturerPartNumber?: string | null;
  barcode?: string | null;
  category: PartCategory;
  unit: PartUnit;
  trackStock: boolean;
  defaultSupplierId?: string | null;
  currentCostMinor: number;
  defaultSalePriceMinor: number;
  vatRateBasisPoints: number;
  reorderLevelMilli: number;
  reorderQuantityMilli: number;
  isActive: boolean;
  createdByUserId?: string | null;
  createdAt: string;
  updatedAt: string;
  // Joined
  defaultSupplierName?: string;
  onHand?: number;
  reserved?: number;
  available?: number;
}

export interface StockLocation {
  id: string;
  garageId: string;
  name: string;
  locationType: StockLocationType;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  bins?: StockBin[];
}

export interface StockBin {
  id: string;
  garageId: string;
  stockLocationId: string;
  code: string;
  name?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StockBalance {
  id: string;
  garageId: string;
  partId: string;
  stockLocationId: string;
  stockBinId?: string | null;
  onHandMilli: number;
  reservedMilli: number;
  availableMilli: number;
  averageCostMinor: number;
  updatedAt: string;
  // Joined
  partSku?: string;
  partName?: string;
  partCategory?: string;
  partUnit?: string;
  partReorderLevelMilli?: number;
  partReorderQuantityMilli?: number;
  partCurrentCostMinor?: number;
  partDefaultSalePriceMinor?: number;
  partIsActive?: boolean;
  partTrackStock?: boolean;
  locationName?: string;
  locationType?: string;
  binCode?: string;
  binName?: string;
}

export interface StockMovement {
  id: string;
  garageId: string;
  partId: string;
  stockLocationId: string;
  stockBinId?: string | null;
  jobId?: string | null;
  purchaseOrderId?: string | null;
  movementType: StockMovementType;
  quantityMilli: number;
  unitCostMinor?: number | null;
  reference?: string | null;
  reason?: string | null;
  actorUserId?: string | null;
  createdAt: string;
  // Joined
  partSku?: string;
  partName?: string;
  locationName?: string;
}

export interface Supplier {
  id: string;
  garageId: string;
  name: string;
  accountNumber?: string | null;
  contactName?: string | null;
  email?: string | null;
  phone?: string | null;
  website?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  postcode?: string | null;
  country?: string | null;
  paymentTermsDays?: number | null;
  deliveryNotes?: string | null;
  isActive: boolean;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SupplierPart {
  id: string;
  garageId: string;
  supplierId: string;
  partId: string;
  supplierPartNumber: string;
  lastCostMinor: number;
  standardDeliveryDays?: number | null;
  isPreferred: boolean;
  lastOrderedAt?: string | null;
  updatedAt: string;
}

export interface JobPart {
  id: string;
  garageId: string;
  jobId: string;
  partId?: string | null;
  quoteLineItemId?: string | null;
  findingId?: string | null;
  descriptionSnapshot: string;
  status: JobPartStatus;
  quantityRequiredMilli: number;
  quantityReservedMilli: number;
  quantityIssuedMilli: number;
  quantityReturnedMilli: number;
  unitCostMinor: number;
  unitSalePriceMinor: number;
  vatRateBasisPoints: number;
  supplierId?: string | null;
  purchaseOrderLineId?: string | null;
  requestedByUserId?: string | null;
  approvedByUserId?: string | null;
  createdAt: string;
  updatedAt: string;
  // Joined
  partSku?: string;
  partName?: string;
  supplierName?: string;
}

export interface PurchaseOrder {
  id: string;
  garageId: string;
  poNumber: string;
  supplierId: string;
  status: PurchaseOrderStatus;
  currency: string;
  netTotalMinor: number;
  vatTotalMinor: number;
  grossTotalMinor: number;
  expectedAt?: string | null;
  supplierReference?: string | null;
  deliveryLocationId?: string | null;
  internalNotes?: string | null;
  createdByUserId?: string | null;
  approvedByUserId?: string | null;
  approvedAt?: string | null;
  orderedAt?: string | null;
  receivedAt?: string | null;
  cancelledAt?: string | null;
  cancellationReason?: string | null;
  createdAt: string;
  updatedAt: string;
  // Joined
  supplierName?: string;
  supplier?: { name?: string } | null;
  rejectionReason?: string | null;
  lines?: PurchaseOrderLine[];
}

export interface PurchaseOrderLine {
  id: string;
  garageId: string;
  purchaseOrderId: string;
  partId?: string | null;
  jobId?: string | null;
  jobPartId?: string | null;
  description: string;
  supplierPartNumber?: string | null;
  quantityOrderedMilli: number;
  quantityReceivedMilli: number;
  unitCostMinor: number;
  vatRateBasisPoints: number;
  netTotalMinor: number;
  vatTotalMinor: number;
  grossTotalMinor: number;
  createdAt: string;
  updatedAt: string;
  // Joined
  partSku?: string;
  partName?: string;
  partCategory?: string;
  jobNumber?: string;
}

export interface PartsDashboardData {
  totalActiveParts: number;
  stockValueAtCost: number;
  lowStockItems: number;
  outOfStockItems: number;
  reservedForJobs: number;
  posAwaitingApproval: number;
  ordersAwaitingDelivery: number;
  partialDeliveries: number;
}

// ---- Invoicing & Payment Types ----

export type InvoiceStatus = 'draft' | 'issued' | 'sent' | 'partially_paid' | 'paid' | 'overdue' | 'voided' | 'credited';
export type InvoiceLineType = 'labour' | 'part' | 'service' | 'fee' | 'discount';
export type PaymentMethod = 'cash' | 'bank_transfer' | 'card' | 'cheque' | 'stripe' | 'other';
export type PaymentProvider = 'manual' | 'stripe';
export type PaymentStatus = 'pending' | 'confirmed' | 'failed' | 'refunded' | 'partially_refunded';
export type CreditNoteStatus = 'draft' | 'issued' | 'voided' | 'applied';

export const INVOICE_STATUSES: InvoiceStatus[] = ['draft','issued','sent','partially_paid','paid','overdue','voided','credited'];

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  draft: 'Draft', issued: 'Issued', sent: 'Sent', partially_paid: 'Partially Paid',
  paid: 'Paid', overdue: 'Overdue', voided: 'Voided', credited: 'Credited',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'Cash', bank_transfer: 'Bank Transfer', card: 'Card', cheque: 'Cheque', stripe: 'Stripe', other: 'Other',
};

export interface Invoice {
  id: string;
  garageId: string;
  invoiceNumber: string;
  jobId?: string | null;
  quoteId?: string | null;
  customerId?: string | null;
  vehicleId?: string | null;
  status: InvoiceStatus;
  currency: string;
  issueDate?: string | null;
  taxPointDate?: string | null;
  dueDate?: string | null;
  customerNameSnapshot?: string | null;
  customerEmailSnapshot?: string | null;
  customerPhoneSnapshot?: string | null;
  billingAddressSnapshot?: string | null;
  vehicleSnapshot?: string | null;
  garageDetailsSnapshot?: string | null;
  netTotalMinor: number;
  vatTotalMinor: number;
  grossTotalMinor: number;
  amountPaidMinor: number;
  balanceDueMinor: number;
  description?: string | null;
  customerNotes?: string | null;
  internalNotes?: string | null;
  issuedAt?: string | null;
  paidAt?: string | null;
  voidedAt?: string | null;
  voidReason?: string | null;
  createdBy?: string | null;
  createdAt: string;
  updatedAt: string;
  // Joined
  customerName?: string;
  vehicleRegistration?: string;
  jobNumber?: string;
  quoteNumber?: string;
}

export interface InvoiceLineItem {
  id: string;
  garageId: string;
  invoiceId: string;
  lineType: InvoiceLineType;
  sourceLabourId?: string | null;
  sourcePartId?: string | null;
  sourceQuoteLineId?: string | null;
  description: string;
  quantity: number;
  unit: string;
  unitPriceMinor: number;
  discountMinor: number;
  vatRateBasisPoints: number;
  netTotalMinor: number;
  vatTotalMinor: number;
  grossTotalMinor: number;
  displayOrder: number;
  createdAt: string;
}

export interface Payment {
  id: string;
  garageId: string;
  customerId?: string | null;
  provider: PaymentProvider;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  currency: string;
  externalPaymentId?: string | null;
  externalEventId?: string | null;
  reference?: string | null;
  notes?: string | null;
  receivedAt?: string | null;
  recordedBy?: string | null;
  refundedAmountMinor: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentAllocation {
  id: string;
  garageId: string;
  paymentId: string;
  invoiceId: string;
  amountMinor: number;
  createdAt: string;
}

export interface CreditNote {
  id: string;
  garageId: string;
  creditNumber: string;
  invoiceId: string;
  customerId?: string | null;
  vehicleId?: string | null;
  reasonCode: string;
  reason: string;
  status: CreditNoteStatus;
  amount: number;
  netTotalMinor: number;
  vatTotalMinor: number;
  grossTotalMinor: number;
  currency: string;
  notes?: string | null;
  issuedBy?: string | null;
  issuedAt?: string | null;
  voidedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreditNoteLineItem {
  id: string;
  garageId: string;
  creditNoteId: string;
  invoiceLineId?: string | null;
  description: string;
  quantityMilli: number;
  unitPriceMinor: number;
  discountMinor: number;
  vatRateBasisPoints: number;
  netTotalMinor: number;
  vatTotalMinor: number;
  grossTotalMinor: number;
  displayOrder: number;
  createdAt: string;
}

export interface InvoiceAccessToken {
  id: string;
  garageId: string;
  invoiceId: string;
  tokenHash: string;
  status: string;
  expiresAt: string;
  createdAt: string;
  firstViewedAt?: string | null;
}

export interface InvoiceEvent {
  id: string;
  garageId: string;
  invoiceId: string;
  actorUserId?: string | null;
  eventType: string;
  safeMetadata?: Record<string, any> | null;
  createdAt: string;
}

export interface GaragePaymentAccount {
  id: string;
  garageId: string;
  stripeConnectedAccountId?: string | null;
  stripeOnboardingComplete: boolean;
  stripeChargesEnabled: boolean;
  stripePayoutsEnabled: boolean;
  onlinePaymentsEnabled: boolean;
  partialPaymentsEnabled: boolean;
  defaultPaymentTermsDays: number;
  bankTransferInstructions?: string | null;
  invoiceFooter?: string | null;
  vatRegistered: boolean;
  vatNumber?: string | null;
  invoicePrefix: string;
  nextNumber: number;
  testMode: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProcessedWebhookEvent {
  id: string;
  garageId: string;
  provider: string;
  eventId: string;
  eventType: string;
  paymentId?: string | null;
  invoiceId?: string | null;
  receivedAt: string;
  processedAt: string;
}

export interface CustomerInvoiceData {
  valid: boolean;
  reason?: string;
  invoice?: {
    id: string;
    invoiceNumber: string;
    status: string;
    issueDate?: string | null;
    dueDate?: string | null;
    description?: string | null;
    customerNote?: string | null;
    netTotalMinor: number;
    vatTotalMinor: number;
    grossTotalMinor: number;
    amountPaidMinor: number;
    balanceDueMinor: number;
    currency: string;
  };
  garage?: { name: string; phone?: string | null; address?: string | null } | null;
  customer?: { name?: string; email?: string; phone?: string } | null;
  vehicle?: { registration?: string; make?: string; model?: string } | null;
  lines?: Array<{
    description: string;
    quantity: number;
    unit: string;
    unitPriceMinor: number;
    discountMinor: number;
    vatRateBasisPoints: number;
    netTotalMinor: number;
    vatTotalMinor: number;
    grossTotalMinor: number;
    lineType: string;
  }>;
  onlinePayable: boolean;
}

export interface InvoiceSummary {
  totalInvoiced: number;
  totalCollected: number;
  outstanding: number;
  overdue: number;
  draftCount: number;
  issuedCount: number;
  overdueCount: number;
  paidCount: number;
  voidedCount: number;
  creditedCount: number;
}

// Helper to format minor units to display currency
export function formatMinorCurrency(minorUnits: number, currency?: string): string {
  const symbol = currency === 'GBP' ? '£' : '£';
  return `${symbol}${(minorUnits / 100).toFixed(2)}`;
}

export function formatVatRate(basisPoints: number): string {
  return `${(basisPoints / 100).toFixed(1)}%`;
}

// ---- Customer Portal Types ----

export type PortalUserStatus = 'active' | 'revoked';

export const PORTAL_USER_STATUS_LABELS: Record<PortalUserStatus, string> = {
  active: 'Active', revoked: 'Revoked',
};

export interface CustomerPortalUser {
  id: string;
  garageId: string;
  customerId: string;
  authUserId: string;
  status: PortalUserStatus;
  invitedAt?: string | null;
  activatedAt?: string | null;
  revokedAt?: string | null;
  createdAt: string;
}

export interface CustomerPortalInvitation {
  id: string;
  garageId: string;
  customerId: string;
  tokenHash: string;
  emailSnapshot: string;
  expiresAt: string;
  acceptedAt?: string | null;
  revokedAt?: string | null;
  invitedBy?: string | null;
  createdAt: string;
}

export interface PortalData {
  garages: Array<{ id: string; name: string; phone?: string; address?: string; email?: string }>;
  vehicles: Vehicle[];
  bookings: any[];
  quotes: any[];
  invoices: any[];
  preferences: CustomerCommunicationPreference[];
  documents: any[];
  unreadMessages?: number;
  activeJobs?: any[];
}

export interface PortalInviteResult {
  token: string;
  email: string;
  name: string;
}

// ---- Reminder Types ----

export type ReminderType = 'mot' | 'service' | 'booking_reminder' | 'quote_response' | 'invoice_due' | 'post_service' | 'vehicle_ready';

export type ReminderCycleStatus = 'pending' | 'sent' | 'completed' | 'suppressed' | 'cancelled';

export const REMINDER_TYPES: ReminderType[] = ['mot','service','booking_reminder','quote_response','invoice_due','post_service','vehicle_ready'];

export const REMINDER_TYPE_LABELS: Record<ReminderType, string> = {
  mot: 'MOT', service: 'Service', booking_reminder: 'Booking Reminder',
  quote_response: 'Quote Response', invoice_due: 'Invoice Due',
  post_service: 'Post-Service Check-in', vehicle_ready: 'Vehicle Ready',
};

export const REMINDER_CYCLE_STATUS_LABELS: Record<ReminderCycleStatus, string> = {
  pending: 'Pending', sent: 'Sent', completed: 'Completed',
  suppressed: 'Suppressed', cancelled: 'Cancelled',
};

export interface ReminderRule {
  id: string;
  garageId: string;
  reminderType: ReminderType;
  name: string;
  enabled: boolean;
  triggerOffsetDays: number;
  channel: string;
  templateId?: string | null;
  sendWindowStart?: string | null;
  sendWindowEnd?: string | null;
  pauseWhenBooked: boolean;
  maxAttempts: number;
  createdBy?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface VehicleReminderCycle {
  id: string;
  garageId: string;
  vehicleId: string;
  reminderType: ReminderType;
  targetDate?: string | null;
  targetMileage?: number | null;
  status: ReminderCycleStatus;
  completedAt?: string | null;
  suppressedUntil?: string | null;
  createdAt: string;
  updatedAt: string;
  vehicleRegistration?: string;
  vehicleMake?: string;
  vehicleModel?: string;
  vehicleMotExpiry?: string;
  vehicleServiceDue?: string;
}

export interface ReminderRun {
  id: string;
  garageId: string;
  startedAt: string;
  completedAt?: string | null;
  status: string;
  examinedCount: number;
  queuedCount: number;
  skippedCount: number;
  failedCount: number;
  errorSummary?: string | null;
}

// ---- Communication Types ----

export type CommunicationChannel = 'email' | 'sms';
export type CommunicationQueueStatus = 'queued' | 'processing' | 'sent' | 'failed' | 'cancelled';
export type CommunicationDeliveryStatus = 'sent' | 'delivered' | 'opened' | 'clicked' | 'bounced' | 'failed';
export type CommunicationTemplateType = 'portal_invitation' | 'mot_reminder' | 'service_reminder' | 'booking_confirmation' | 'booking_reminder' | 'booking_change' | 'vehicle_ready' | 'quote_reminder' | 'invoice_reminder' | 'post_service' | 'marketing' | 'other';

export const COMM_TEMPLATE_TYPES: CommunicationTemplateType[] = ['portal_invitation','mot_reminder','service_reminder','booking_confirmation','booking_reminder','booking_change','vehicle_ready','quote_reminder','invoice_reminder','post_service','marketing','other'];

export const COMM_TEMPLATE_TYPE_LABELS: Record<CommunicationTemplateType, string> = {
  portal_invitation: 'Portal Invitation', mot_reminder: 'MOT Reminder',
  service_reminder: 'Service Reminder', booking_confirmation: 'Booking Confirmation',
  booking_reminder: 'Booking Reminder', booking_change: 'Booking Change',
  vehicle_ready: 'Vehicle Ready', quote_reminder: 'Quote Reminder',
  invoice_reminder: 'Invoice Reminder', post_service: 'Post-Service Follow-up',
  marketing: 'Marketing', other: 'Other',
};

export const CHANNEL_LABELS: Record<CommunicationChannel, string> = { email: 'Email', sms: 'SMS' };

export const QUEUE_STATUS_LABELS: Record<CommunicationQueueStatus, string> = {
  queued: 'Queued', processing: 'Processing', sent: 'Sent',
  failed: 'Failed', cancelled: 'Cancelled',
};

export interface CommunicationTemplate {
  id: string;
  garageId: string;
  templateType: CommunicationTemplateType;
  channel: CommunicationChannel;
  name: string;
  subject?: string | null;
  body: string;
  enabled: boolean;
  isSystemTemplate: boolean;
  createdBy?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CommunicationQueue {
  id: string;
  garageId: string;
  customerId?: string | null;
  vehicleId?: string | null;
  bookingId?: string | null;
  quoteId?: string | null;
  invoiceId?: string | null;
  reminderCycleId?: string | null;
  templateId?: string | null;
  channel: CommunicationChannel;
  recipient: string;
  subjectSnapshot?: string | null;
  bodySnapshot?: string | null;
  scheduledFor: string;
  status: CommunicationQueueStatus;
  attemptCount: number;
  idempotencyKey?: string | null;
  lastErrorCode?: string | null;
  claimedAt?: string | null;
  sentAt?: string | null;
  cancelledAt?: string | null;
  createdAt: string;
  // Joined
  customerName?: string;
  customerEmail?: string;
  vehicleRegistration?: string;
}

export interface CommunicationDelivery {
  id: string;
  garageId: string;
  queueId: string;
  provider: string;
  providerMessageId?: string | null;
  status: CommunicationDeliveryStatus;
  providerEventId?: string | null;
  deliveredAt?: string | null;
  openedAt?: string | null;
  clickedAt?: string | null;
  bouncedAt?: string | null;
  failedAt?: string | null;
  failureReason?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerCommunicationPreference {
  id: string;
  garageId: string;
  customerId: string;
  emailServiceUpdates: boolean;
  smsServiceUpdates: boolean;
  emailMarketing: boolean;
  smsMarketing: boolean;
  preferredChannel: CommunicationChannel;
  legalBasis?: string | null;
  source?: string | null;
  capturedAt: string;
  updatedAt: string;
}

export interface CommunicationSuppression {
  id: string;
  garageId: string;
  customerId?: string | null;
  channel: CommunicationChannel;
  normalisedDestinationHash: string;
  reason?: string | null;
  source?: string | null;
  suppressedAt: string;
  liftedAt?: string | null;
}

// Extend Vehicle type with new fields
export interface VehicleExtended extends Vehicle {
  derivative?: string;
  year?: number;
  colour?: string;
  fuelType?: string;
  vin?: string;
  mileage?: number;
  taxStatus?: string;
  motExpiryDate?: string;
  motStatus?: string;
  motLastCheckedAt?: string;
  motDataSource?: string;
  motTestNumber?: string;
  serviceDueDate?: string;
  serviceDueMileage?: number;
  serviceIntervalMonths?: number;
  serviceIntervalMiles?: number;
  lastServiceDate?: string;
  lastServiceMileage?: number;
  reminderStatus?: string;
  reminderSuppressedUntil?: string;
}

// ---- AI Receptionist Types ----

export type ReceptionistOperatingMode = 'off' | 'out_of_hours' | 'overflow' | 'always_answer' | 'message_only' | 'booking_request' | 'controlled_auto_booking';
export type ReceptionistBookingMode = 'off' | 'booking_request' | 'controlled_auto_booking';
export type CallDirection = 'inbound' | 'outbound';
export type CallStatus = 'initiated' | 'ringing' | 'in_progress' | 'completed' | 'failed' | 'busy' | 'no_answer' | 'cancelled';
export type CallOutcome = 'completed' | 'booking_created' | 'booking_requested' | 'message_left' | 'escalated' | 'transferred' | 'voicemail' | 'missed' | 'failed' | 'hangup' | 'spam' | 'wrong_number';
export type EscalationPriority = 'normal' | 'high' | 'urgent';
export type EscalationStatus = 'open' | 'assigned' | 'resolved' | 'closed';
export type KnowledgeCategory = 'services' | 'hours' | 'location' | 'parking' | 'mot' | 'courtesy_cars' | 'collection_delivery' | 'payments' | 'warranty' | 'faq' | 'not_offered' | 'escalation' | 'other';
export type KnowledgeStatus = 'draft' | 'pending_review' | 'approved' | 'archived';
export type EntitlementStatus = 'active' | 'trial' | 'suspended' | 'revoked' | 'expired';
export type ActionType = 'get_garage_public_information' | 'get_supported_services' | 'get_opening_hours' | 'find_available_booking_slots' | 'create_booking_request' | 'confirm_booking_slot' | 'create_customer_message' | 'request_human_transfer' | 'send_secure_quote_link' | 'send_secure_invoice_payment_link' | 'send_booking_confirmation' | 'update_call_summary';
export type ActionStatus = 'pending' | 'completed' | 'failed' | 'requires_review';
export type RecordingStatus = 'pending' | 'processing' | 'ready' | 'failed' | 'deleted';

export const OPERATING_MODE_LABELS: Record<ReceptionistOperatingMode, string> = {
  off: 'Off',
  out_of_hours: 'Out of Hours Only',
  overflow: 'Overflow (After Staff No Answer)',
  always_answer: 'Always Answer',
  message_only: 'Message Taking Only',
  booking_request: 'Booking Request Mode',
  controlled_auto_booking: 'Controlled Auto-Booking',
};

export const BOOKING_MODE_LABELS: Record<ReceptionistBookingMode, string> = {
  off: 'Off',
  booking_request: 'Booking Request (Staff Approve)',
  controlled_auto_booking: 'Auto-Book (Confirmed Slots)',
};

export const CALL_STATUS_LABELS: Record<CallStatus, string> = {
  initiated: 'Initiated', ringing: 'Ringing', in_progress: 'In Progress',
  completed: 'Completed', failed: 'Failed', busy: 'Busy',
  no_answer: 'No Answer', cancelled: 'Cancelled',
};

export const CALL_OUTCOME_LABELS: Record<CallOutcome, string> = {
  completed: 'Completed', booking_created: 'Booking Created', booking_requested: 'Booking Requested',
  message_left: 'Message Left', escalated: 'Escalated', transferred: 'Transferred',
  voicemail: 'Voicemail', missed: 'Missed', failed: 'Failed',
  hangup: 'Hang Up', spam: 'Spam', wrong_number: 'Wrong Number',
};

export const ESCALATION_PRIORITY_LABELS: Record<EscalationPriority, string> = {
  normal: 'Normal', high: 'High', urgent: 'Urgent',
};

export const KNOWLEDGE_CATEGORY_LABELS: Record<KnowledgeCategory, string> = {
  services: 'Services Offered', hours: 'Opening Hours', location: 'Location & Directions',
  parking: 'Parking & Drop-off', mot: 'MOT Information', courtesy_cars: 'Courtesy Cars',
  collection_delivery: 'Collection & Delivery', payments: 'Accepted Payments',
  warranty: 'Warranty Process', faq: 'Common Questions', not_offered: 'Services Not Offered',
  escalation: 'Escalation Instructions', other: 'Other',
};

export const RECEPTIONIST_STATUS_LABELS: Record<string, string> = {
  ready: 'Ready',
  setup_incomplete: 'Setup Incomplete',
  provider_disconnected: 'Provider Disconnected',
  outside_hours: 'Outside Operating Hours',
  suspended: 'Suspended',
  trial_expired: 'Trial Expired',
  system_degraded: 'System Degraded',
};

export interface GarageEntitlement {
  id: string;
  garageId: string;
  featureKey: string;
  status: EntitlementStatus;
  startsAt?: string | null;
  trialEndsAt?: string | null;
  endsAt?: string | null;
  grantedBy?: string | null;
  reason?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AIReceptionistSettings {
  id: string;
  garageId: string;
  enabled: boolean;
  operatingMode: ReceptionistOperatingMode;
  assistantName: string;
  voiceKey?: string | null;
  openingScript?: string | null;
  disclosureText?: string | null;
  recordCalls: boolean;
  transcriptRetentionDays: number;
  recordingRetentionDays: number;
  transferNumber?: string | null;
  overflowDelaySeconds: number;
  maxCallSeconds: number;
  bookingMode: ReceptionistBookingMode;
  supportedServices?: string[];
  bookingDurationMinutes: number;
  minBookingNoticeHours: number;
  maxAdvanceBookingDays: number;
  courtesyCarEnabled: boolean;
  collectionDeliveryEnabled: boolean;
  emergencyEscalationNumber?: string | null;
  voicemailEnabled: boolean;
  followUpChannel: string;
  callSummaryEnabled: boolean;
  phone_number_configured?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GaragePhoneNumber {
  id: string;
  garageId: string;
  provider: string;
  providerNumberId?: string | null;
  phoneNumber: string;
  status: string;
  capabilities?: string[];
  verifiedAt?: string | null;
  createdAt: string;
}

export interface CallSession {
  id: string;
  garageId: string;
  provider: string;
  providerCallId?: string | null;
  direction: CallDirection;
  callerNumberNormalised?: string | null;
  matchedCustomerId?: string | null;
  status: CallStatus;
  startedAt?: string | null;
  answeredAt?: string | null;
  endedAt?: string | null;
  durationSeconds?: number | null;
  outcome?: CallOutcome | null;
  bookingId?: string | null;
  bookingRequestId?: string | null;
  escalationRequired: boolean;
  summary?: string | null;
  sentimentLabel?: string | null;
  providerCostMinor: number;
  aiCostMinor: number;
  createdAt: string;
  updatedAt: string;
  // Joined
  matchedCustomerName?: string;
  matchedVehicleRegistration?: string;
  bookingTitle?: string;
}

export interface CallEvent {
  id: string;
  garageId: string;
  callSessionId: string;
  provider: string;
  providerEventId?: string | null;
  eventType: string;
  eventTime: string;
  safePayload?: Record<string, any> | null;
  createdAt: string;
}

export interface CallTranscriptSegment {
  id: string;
  garageId: string;
  callSessionId: string;
  speaker: 'caller' | 'assistant' | 'system';
  sequenceNumber: number;
  text: string;
  confidence: number;
  startedOffsetMs?: number | null;
  endedOffsetMs?: number | null;
  createdAt: string;
}

export interface CallRecording {
  id: string;
  garageId: string;
  callSessionId: string;
  privateStoragePath?: string | null;
  providerRecordingId?: string | null;
  durationSeconds?: number | null;
  status: RecordingStatus;
  expiresAt?: string | null;
  deletedAt?: string | null;
  createdAt: string;
}

export interface ReceptionistAction {
  id: string;
  garageId: string;
  callSessionId: string;
  actionType: ActionType;
  status: ActionStatus;
  trustedInput?: Record<string, any> | null;
  trustedResult?: Record<string, any> | null;
  idempotencyKey?: string | null;
  requiresReview: boolean;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
}

export interface ReceptionistEscalation {
  id: string;
  garageId: string;
  callSessionId: string;
  priority: EscalationPriority;
  reason: string;
  status: EscalationStatus;
  assignedTo?: string | null;
  resolvedAt?: string | null;
  resolutionNote?: string | null;
  createdAt: string;
  // Joined
  callerNumber?: string;
  callSummary?: string;
}

export interface AIUsageLedgerEntry {
  id: string;
  garageId: string;
  callSessionId?: string | null;
  provider: string;
  usageType: string;
  units: number;
  estimatedCostMinor: number;
  providerReference?: string | null;
  recordedAt: string;
}

export interface ReceptionistKnowledgeEntry {
  id: string;
  garageId: string;
  category: KnowledgeCategory;
  title: string;
  approvedContent: string;
  status: KnowledgeStatus;
  version: number;
  effectiveFrom?: string | null;
  approvedBy?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReceptionistDashboardData {
  settings: AIReceptionistSettings | null;
  entitlement: GarageEntitlement | null;
  stats: {
    todayTotal: number;
    answered: number;
    missed: number;
    bookingsCreated: number;
    openEscalations: number;
  };
  recentCalls: CallSession[];
}

export interface CallDetailData {
  call: CallSession;
  transcript: CallTranscriptSegment[];
  actions: ReceptionistAction[];
  escalation: ReceptionistEscalation | null;
  recording: CallRecording | null;
}

export interface SimulationResult {
  opening: string;
  assistantResponse: string;
  toolsRequested: string[];
  needsHumanReview: boolean;
  knowledgeUsed: Array<{ category: string; title: string }>;
  dataThatWouldBeSaved: {
    callSummary: string;
    wouldCreateBooking: boolean;
    wouldEscalate: boolean;
  };
  simulationMode: boolean;
}

// ---- Platform Billing Types ----

export type AccessStatus = 'trial_access' | 'full_access' | 'payment_attention' | 'restricted_read_only' | 'suspended' | 'ended';

export const ACCESS_STATUS_LABELS: Record<AccessStatus, string> = {
  trial_access: 'Free Trial',
  full_access: 'Active',
  payment_attention: 'Payment Required',
  restricted_read_only: 'Read Only',
  suspended: 'Suspended',
  ended: 'Ended',
};

export const ACCESS_STATUS_COLORS: Record<AccessStatus, string> = {
  trial_access: 'bg-secondary-100 text-secondary-800',
  full_access: 'bg-primary-100 text-primary-800',
  payment_attention: 'bg-accent-100 text-accent-800',
  restricted_read_only: 'bg-secondary-200 text-secondary-900',
  suspended: 'bg-accent-100 text-accent-800',
  ended: 'bg-background-200 text-foreground-600',
};

export interface BillingPlan {
  id: string;
  planKey: string;
  name: string;
  description?: string;
  status: string;
  displayOrder: number;
  isPublic: boolean;
  isContactSales: boolean;
  createdAt: string;
  updatedAt: string;
  features?: PlanFeature[];
  prices?: BillingPrice[];
}

export interface BillingPrice {
  id: string;
  billingPlanId: string;
  stripeProductId?: string;
  stripePriceId: string;
  currency: string;
  interval: string;
  unitAmountMinor: number;
  active: boolean;
  environment: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlanFeature {
  id: string;
  billingPlanId: string;
  featureKey: string;
  enabled: boolean;
  limitValue?: number;
  createdAt: string;
  updatedAt: string;
}

export interface AddonProduct {
  id: string;
  addonKey: string;
  name: string;
  stripeProductId?: string;
  stripePriceId?: string;
  currency: string;
  interval: string;
  unitAmountMinor: number;
  active: boolean;
  environment: string;
  createdAt: string;
  updatedAt: string;
}

export interface GarageBillingCustomer {
  id: string;
  garageId: string;
  stripeCustomerId: string;
  environment: string;
  billingEmail?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GarageSubscription {
  id: string;
  garageId: string;
  billingPlanId?: string;
  stripeSubscriptionId?: string;
  stripeCustomerId?: string;
  stripeStatus?: string;
  accessStatus: AccessStatus;
  billingInterval: string;
  currency: string;
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
  trialStart?: string;
  trialEnd?: string;
  cancelAtPeriodEnd: boolean;
  cancelledAt?: string;
  endedAt?: string;
  lastSyncedAt?: string;
  createdAt: string;
  updatedAt: string;
  planKey?: string;
  planName?: string;
}

export interface GarageSubscriptionItem {
  id: string;
  garageId: string;
  garageSubscriptionId: string;
  itemType: string;
  planKey?: string;
  addonKey?: string;
  stripeSubscriptionItemId?: string;
  stripePriceId?: string;
  quantity: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlatformBillingInvoice {
  id: string;
  garageId: string;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  stripeInvoiceId: string;
  invoiceNumber?: string;
  status: string;
  currency: string;
  subtotalMinor: number;
  taxMinor: number;
  totalMinor: number;
  amountPaidMinor: number;
  amountDueMinor: number;
  hostedInvoiceUrl?: string;
  invoicePdfUrl?: string;
  periodStart?: string;
  periodEnd?: string;
  dueAt?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BillingCheckoutSession {
  id: string;
  garageId: string;
  requestedPlanKey: string;
  requestedAddons?: string[];
  stripeCheckoutSessionId?: string;
  status: string;
  idempotencyKey?: string;
  requestedBy?: string;
  expiresAt?: string;
  completedAt?: string;
  createdAt: string;
}

export interface BillingWebhookEvent {
  id: string;
  stripeEventId: string;
  eventType?: string;
  objectId?: string;
  environment: string;
  processingStatus: string;
  attemptCount: number;
  errorCode?: string;
  receivedAt: string;
  processedAt?: string;
}

export interface BillingAuditEvent {
  id: string;
  garageId: string;
  actorUserId?: string;
  eventType: string;
  oldPlanKey?: string;
  newPlanKey?: string;
  safeMetadata?: Record<string, any>;
  createdAt: string;
}

export interface GarageBillingData {
  garage: { id: string; name?: string };
  subscription: GarageSubscription | null;
  stripeCustomer: { stripeCustomerId: string; environment: string } | null;
  stripeBilling: {
    customer: { id: string; email?: string };
    invoices: Array<{
      id: string;
      number?: string;
      status: string;
      currency: string;
      subtotal: number;
      tax: number;
      total: number;
      amount_paid: number;
      amount_due: number;
      hosted_invoice_url?: string;
      invoice_pdf?: string;
      period_start: number;
      period_end: number;
      due_date?: number;
      created: number;
    }>;
  } | null;
  aiReceptionist: { status: string; trialEndsAt?: string; endsAt?: string } | null;
  features: Array<{ key: string; enabled: boolean; limit?: number }>;
  founding: { status: string } | null;
  entitlements?: { status: string; trialEndsAt?: string } | null;
  overrides?: Array<{ id: string; feature_key: string; enabled: boolean; limit_value?: number; reason: string; expires_at?: string }>;
}

export interface AdminBillingDashboard {
  subscriptions: Array<GarageSubscription & { garage?: { name: string } }>;
  entitlements: Array<GarageEntitlement & { garage?: { name: string } }>;
  failedWebhooks: BillingWebhookEvent[];
  summary: {
    activeSubscriptions: number;
    trials: number;
    trialsEndingSoon: number;
    pastDue: number;
    cancelled: number;
    aiReceptionistAddons: number;
    failedWebhooks: number;
    webhookLastSuccess: string | null;
  };
}

export interface GarageBillingDetail {
  subscription: GarageSubscription | null;
  audit: BillingAuditEvent[];
  invoices: PlatformBillingInvoice[];
  stripeCustomer: GarageBillingCustomer | null;
  entitlements: GarageEntitlement[];
  checkoutSessions: BillingCheckoutSession[];
  overrides?: Array<{ id: string; garage_id: string; feature_key: string; enabled: boolean; limit_value?: number; reason: string; approved_by_user_id?: string; starts_at?: string; expires_at?: string; created_at: string }>;
}