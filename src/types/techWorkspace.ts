// Technician mobile workspace types — Phase 7S.

export type InspectionCondition = 'pass' | 'advisory' | 'urgent' | 'not_checked' | 'not_applicable';

export type TechActivityType =
  | 'diagnosis'
  | 'inspection'
  | 'repair'
  | 'service'
  | 'road_test'
  | 'quality_control'
  | 'administration'
  | 'waiting_parts'
  | 'waiting_authorisation';

export type TimeCorrectionStatus = 'pending' | 'approved' | 'rejected';

export const INSPECTION_CONDITIONS: InspectionCondition[] = ['pass', 'advisory', 'urgent', 'not_checked', 'not_applicable'];

export const INSPECTION_CONDITION_LABELS: Record<InspectionCondition, string> = {
  pass: 'Pass',
  advisory: 'Advisory',
  urgent: 'Urgent',
  not_checked: 'Not Checked',
  not_applicable: 'Not Applicable',
};

export const INSPECTION_CONDITION_COLORS: Record<InspectionCondition, string> = {
  pass: 'bg-primary-100 text-primary-800',
  advisory: 'bg-secondary-100 text-secondary-800',
  urgent: 'bg-accent-100 text-accent-800',
  not_checked: 'bg-foreground-100 text-foreground-600',
  not_applicable: 'bg-foreground-100 text-foreground-500',
};

export const ACTIVITY_TYPES: TechActivityType[] = [
  'diagnosis', 'inspection', 'repair', 'service', 'road_test', 'quality_control', 'administration', 'waiting_parts', 'waiting_authorisation',
];

export const ACTIVITY_TYPE_LABELS: Record<TechActivityType, string> = {
  diagnosis: 'Diagnosis',
  inspection: 'Inspection',
  repair: 'Repair',
  service: 'Service',
  road_test: 'Road Test',
  quality_control: 'Quality Control',
  administration: 'Administration',
  waiting_parts: 'Waiting for Parts',
  waiting_authorisation: 'Waiting for Authorisation',
};

export const TIME_CORRECTION_STATUS_LABELS: Record<TimeCorrectionStatus, string> = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
};

export interface TechJobCard {
  id: string;
  garageId: string;
  jobNumber: string | null;
  title: string;
  status: string;
  priority: string;
  customerReportedIssue: string | null;
  currentMileage: number | null;
  bayId: number | null;
  scheduledFor: string | null;
  startedAt: string | null;
  completedAt: string | null;
  customerName: string | null;
  vehicleRegistration: string | null;
  vehicleMake: string | null;
  vehicleModel: string | null;
  vehicleYear: number | null;
  leadTechName: string | null;
}

export interface TechTimer {
  id: string;
  jobId: string;
  memberId: string;
  startedAt: string;
  endedAt: string | null;
  durationMinutes: number | null;
  entryType: string;
  activityType: TechActivityType;
  notes: string | null;
  memberName: string | null;
}

export interface TechTask {
  id: string;
  title: string;
  description: string | null;
  status: string;
  assignedMemberName: string | null;
  sortOrder: number;
}

export interface TechNote {
  id: string;
  noteType: string;
  body: string;
  customerVisible: boolean;
  authorName: string | null;
  createdAt: string;
}

export interface TechInspection {
  id: string;
  jobId: string;
  templateId: string;
  status: string;
  mileage: number | null;
  customerShareStatus: string;
  versionNumber: number;
  startedAt: string;
  completedAt: string | null;
  templateName: string | null;
}

export interface TechFinding {
  id: string;
  title: string;
  description: string;
  severity: string;
  recommendedAction: string | null;
  status: string;
  customerVisible: boolean;
  createdAt: string;
}

export interface TechPart {
  id: string;
  partId: string | null;
  descriptionSnapshot: string;
  status: string;
  quantityRequiredMilli: number;
  quantityIssuedMilli: number;
  quantityReturnedMilli: number;
  partSku: string | null;
  partName: string | null;
  supplierName: string | null;
}

export interface TechMedia {
  id: string;
  inspectionId: string;
  jobId: string;
  mediaType: 'photo' | 'video';
  mimeType: string;
  sizeBytes: number;
  caption: string | null;
  customerVisible: boolean;
  createdAt: string;
  signedUrl: string | null;
}

export interface TechTimelineEvent {
  id: string;
  eventType: string;
  fromStatus: string | null;
  toStatus: string | null;
  safeMetadata: Record<string, any> | null;
  createdAt: string;
}

export interface TechCorrection {
  id: string;
  labourEntryId: string;
  status: TimeCorrectionStatus;
  reason: string;
  originalDurationMinutes: number | null;
  requestedDurationMinutes: number;
  originalActivityType: TechActivityType;
  requestedActivityType: TechActivityType;
  reviewNote: string | null;
  createdAt: string;
}

export interface TechWorkspaceData {
  jobs: TechJobCard[];
  todayJobs: TechJobCard[];
  inProgress: TechJobCard[];
  awaitingParts: TechJobCard[];
  awaitingAuth: TechJobCard[];
  inspectionsNeeded: TechJobCard[];
  recentlyCompleted: TechJobCard[];
  activeTimer: TechTimer | null;
  announcements: Array<{ id: string; title: string; body: string; createdAt: string }>;
  stats: {
    today: number;
    inProgress: number;
    awaitingParts: number;
    awaitingAuth: number;
    inspections: number;
  };
}

export interface TechJobWorkspace {
  job: TechJobCard;
  tasks: TechTask[];
  labour: TechTimer[];
  notes: TechNote[];
  inspections: TechInspection[];
  findings: TechFinding[];
  parts: TechPart[];
  media: TechMedia[];
  timeline: TechTimelineEvent[];
  corrections: TechCorrection[];
}

export interface TechInspectionResponse {
  id: string;
  templateItemId: string;
  condition: InspectionCondition | null;
  technicianNote: string | null;
  recommendedWork: string | null;
  estimatedLabourMinutes: number | null;
  estimatedPartsMinor: number | null;
  itemLabel: string | null;
  itemSection: string | null;
  itemResponseType: string | null;
  itemIsRequired: boolean;
  itemHelpText: string | null;
}

export interface TechInspectionDetail {
  inspection: TechInspection;
  responses: TechInspectionResponse[];
  media: TechMedia[];
}

export interface TechTemplateItem {
  id: string;
  templateId: string;
  sectionId: string | null;
  sectionName: string;
  label: string;
  helpText: string | null;
  responseType: string;
  isRequired: boolean;
  sortOrder: number;
}

export interface TechTemplateSection {
  id: string;
  templateId: string;
  name: string;
  sortOrder: number;
}

export interface TechTemplate {
  id: string;
  name: string;
  description: string | null;
  isDefault: boolean;
  createdAt: string;
}

export interface TechTemplateData {
  templates: TechTemplate[];
  sections: TechTemplateSection[];
  items: TechTemplateItem[];
}

export interface CustomerInspectionReport {
  garage: { name: string; phone: string | null; address: string | null } | null;
  vehicle: { registration: string | null; make: string | null; model: string | null; year: number | null };
  jobNumber: string | null;
  customerName: string | null;
  mileage: number | null;
  inspectionDate: string;
  templateName: string | null;
  summary: { total: number; advisory: number; urgent: number };
  advisoryItems: Array<{ label: string | null; section: string | null; note: string | null; recommendedWork: string | null }>;
  urgentItems: Array<{ label: string | null; section: string | null; note: string | null; recommendedWork: string | null }>;
  media: TechMedia[];
}