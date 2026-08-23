// Types for Workshop Health, Safety & Compliance Records

// ---- Risk Assessments ----

export type RiskAssessmentStatus = 'draft' | 'in_review' | 'approved' | 'published' | 'superseded' | 'archived';
export type RiskHazardStatus = 'open' | 'controls_improved' | 'accepted' | 'closed';
export type RiskActivityType =
  | 'general_workshop' | 'vehicle_lifts' | 'jacks_axle_stands' | 'tyre_fitting'
  | 'battery_ev' | 'welding_hot_work' | 'grinding_cutting' | 'exhaust_fumes'
  | 'brake_clutch_dust' | 'oils_fuels_coolants' | 'spray_painting' | 'manual_handling'
  | 'slips_trips' | 'working_alone' | 'workplace_transport' | 'customer_areas'
  | 'fire' | 'noise_vibration' | 'pressure_systems' | 'collection_delivery'
  | 'road_testing' | 'other';

export type RiskLikelihood = 'very_unlikely' | 'unlikely' | 'possible' | 'likely' | 'very_likely';
export type RiskSeverity = 'negligible' | 'minor' | 'moderate' | 'major' | 'catastrophic';

export const RISK_ASSESSMENT_STATUSES: RiskAssessmentStatus[] = ['draft','in_review','approved','published','superseded','archived'];
export const RISK_HAZARD_STATUSES: RiskHazardStatus[] = ['open','controls_improved','accepted','closed'];

export const RISK_ASSESSMENT_STATUS_LABELS: Record<RiskAssessmentStatus, string> = {
  draft: 'Draft', in_review: 'In Review', approved: 'Approved', published: 'Published', superseded: 'Superseded', archived: 'Archived',
};

export const RISK_ACTIVITY_LABELS: Record<RiskActivityType, string> = {
  general_workshop: 'General Workshop Activity', vehicle_lifts: 'Vehicle Lifts', jacks_axle_stands: 'Jacks & Axle Stands',
  tyre_fitting: 'Tyre Fitting & Inflation', battery_ev: 'Battery Charging / EV', welding_hot_work: 'Welding & Hot Work',
  grinding_cutting: 'Grinding & Cutting', exhaust_fumes: 'Exhaust Fumes', brake_clutch_dust: 'Brake & Clutch Dust',
  oils_fuels_coolants: 'Oils, Fuels & Coolants', spray_painting: 'Spray Painting / Body Prep', manual_handling: 'Manual Handling',
  slips_trips: 'Slips & Trips', working_alone: 'Working Alone', workplace_transport: 'Workplace Transport',
  customer_areas: 'Customer Areas', fire: 'Fire', noise_vibration: 'Noise & Vibration',
  pressure_systems: 'Pressure Systems', collection_delivery: 'Collection & Delivery', road_testing: 'Road Testing', other: 'Other',
};

export const LIKELIHOOD_LABELS: Record<RiskLikelihood, string> = {
  very_unlikely: 'Very Unlikely', unlikely: 'Unlikely', possible: 'Possible', likely: 'Likely', very_likely: 'Very Likely',
};

export const LIKELIHOOD_SCORES: Record<RiskLikelihood, number> = {
  very_unlikely: 1, unlikely: 2, possible: 3, likely: 4, very_likely: 5,
};

export const SEVERITY_LABELS: Record<RiskSeverity, string> = {
  negligible: 'Negligible', minor: 'Minor', moderate: 'Moderate', major: 'Major', catastrophic: 'Catastrophic',
};

export const SEVERITY_SCORES: Record<RiskSeverity, number> = {
  negligible: 1, minor: 2, moderate: 3, major: 4, catastrophic: 5,
};

export function riskRating(likelihood: RiskLikelihood, severity: RiskSeverity): { score: number; band: 'low' | 'medium' | 'high' | 'very_high' } {
  const score = LIKELIHOOD_SCORES[likelihood] * SEVERITY_SCORES[severity];
  let band: 'low' | 'medium' | 'high' | 'very_high';
  if (score <= 4) band = 'low';
  else if (score <= 8) band = 'medium';
  else if (score <= 15) band = 'high';
  else band = 'very_high';
  return { score, band };
}

export const RISK_BAND_LABELS: Record<string, string> = {
  low: 'Low', medium: 'Medium', high: 'High', very_high: 'Very High',
};

export const RISK_BAND_COLORS: Record<string, string> = {
  low: 'bg-primary-100 text-primary-800', medium: 'bg-secondary-100 text-secondary-800', high: 'bg-secondary-200 text-secondary-900', very_high: 'bg-accent-100 text-accent-800',
};

export interface RiskAssessment {
  id: string;
  garageId: string;
  title: string;
  activityType: RiskActivityType;
  locationDescription?: string | null;
  status: RiskAssessmentStatus;
  version: number;
  assessmentDate?: string | null;
  reviewDate?: string | null;
  createdByUserId?: string | null;
  approvedByUserId?: string | null;
  approvedAt?: string | null;
  supersedesId?: string | null;
  createdAt: string;
  updatedAt: string;
  createdByName?: string;
  approvedByName?: string;
}

export interface RiskAssessmentHazard {
  id: string;
  garageId: string;
  riskAssessmentId: string;
  hazard: string;
  peopleAtRisk?: string | null;
  existingControls?: string | null;
  initialLikelihood: RiskLikelihood;
  initialSeverity: RiskSeverity;
  initialScore: number;
  furtherControls?: string | null;
  responsibleUserId?: string | null;
  targetDate?: string | null;
  residualLikelihood?: RiskLikelihood | null;
  residualSeverity?: RiskSeverity | null;
  residualScore?: number | null;
  status: RiskHazardStatus;
  createdAt: string;
  updatedAt: string;
  responsibleName?: string;
}

// ---- COSHH Register ----

export type COSHHStatus = 'draft' | 'in_review' | 'approved' | 'review_due' | 'archived';
export type COSHHAssessmentStatus = 'not_started' | 'in_progress' | 'completed' | 'review_due';

export const COSHH_STATUS_LABELS: Record<COSHHStatus, string> = {
  draft: 'Draft', in_review: 'In Review', approved: 'Approved', review_due: 'Review Due', archived: 'Archived',
};

export interface COSHHSubstance {
  id: string;
  garageId: string;
  productName: string;
  manufacturer?: string | null;
  productCode?: string | null;
  supplier?: string | null;
  useDescription?: string | null;
  storageLocation?: string | null;
  hazardSummary?: string | null;
  exposureRoutes?: string | null;
  requiredControls?: string | null;
  requiredPPE?: string | null;
  firstAidSummary?: string | null;
  spillResponse?: string | null;
  disposalGuidance?: string | null;
  emergencyAction?: string | null;
  assessmentStatus: COSHHStatus;
  assessmentDate?: string | null;
  reviewDate?: string | null;
  safetyDataSheetDate?: string | null;
  safetyDataSheetPrivatePath?: string | null;
  createdByUserId?: string | null;
  approvedByUserId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface COSHHLocationAssignment {
  id: string;
  garageId: string;
  coshhSubstanceId: string;
  locationDescription: string;
  quantity?: string | null;
  createdAt: string;
}

// ---- Workshop Equipment ----

export type EquipmentType =
  | 'vehicle_lift' | 'jack' | 'axle_stand' | 'crane' | 'tyre_changer' | 'wheel_balancer'
  | 'air_compressor' | 'pressure_vessel' | 'welding_equipment' | 'battery_charger'
  | 'ev_tools' | 'diagnostic_equipment' | 'torque_tool' | 'electrical_tool'
  | 'extraction_equipment' | 'fire_extinguisher' | 'first_aid_kit' | 'ladder'
  | 'workshop_vehicle' | 'other';

export type EquipmentStatus =
  | 'available' | 'inspection_due' | 'maintenance_due' | 'defect_reported'
  | 'isolated' | 'awaiting_repair' | 'awaiting_examination' | 'unavailable'
  | 'disposed' | 'archived';

export type InspectionType =
  | 'pre_use_check' | 'internal_inspection' | 'preventive_maintenance'
  | 'service' | 'statutory_examination' | 'repair' | 'return_to_service';

export type InspectionOutcome = 'pass' | 'pass_with_notes' | 'fail' | 'not_applicable';

export const EQUIPMENT_TYPE_LABELS: Record<EquipmentType, string> = {
  vehicle_lift: 'Vehicle Lift', jack: 'Jack', axle_stand: 'Axle Stand', crane: 'Crane / Lifting Accessory',
  tyre_changer: 'Tyre Changer', wheel_balancer: 'Wheel Balancer', air_compressor: 'Air Compressor',
  pressure_vessel: 'Pressure Vessel', welding_equipment: 'Welding Equipment', battery_charger: 'Battery Charger',
  ev_tools: 'EV Tools', diagnostic_equipment: 'Diagnostic Equipment', torque_tool: 'Torque Tool',
  electrical_tool: 'Electrical Tool', extraction_equipment: 'Extraction Equipment', fire_extinguisher: 'Fire Extinguisher',
  first_aid_kit: 'First Aid Kit', ladder: 'Ladder', workshop_vehicle: 'Workshop Vehicle', other: 'Other',
};

export const EQUIPMENT_STATUS_LABELS: Record<EquipmentStatus, string> = {
  available: 'Available', inspection_due: 'Inspection Due', maintenance_due: 'Maintenance Due',
  defect_reported: 'Defect Reported', isolated: 'Isolated', awaiting_repair: 'Awaiting Repair',
  awaiting_examination: 'Awaiting Examination', unavailable: 'Unavailable', disposed: 'Disposed', archived: 'Archived',
};

export const INSPECTION_TYPE_LABELS: Record<InspectionType, string> = {
  pre_use_check: 'Pre-Use Check', internal_inspection: 'Internal Inspection', preventive_maintenance: 'Preventive Maintenance',
  service: 'Service', statutory_examination: 'Statutory Thorough Examination', repair: 'Repair', return_to_service: 'Return-to-Service Approval',
};

export interface WorkshopEquipment {
  id: string;
  garageId: string;
  assetNumber: string;
  equipmentType: EquipmentType;
  manufacturer?: string | null;
  model?: string | null;
  serialNumber?: string | null;
  location?: string | null;
  commissionedDate?: string | null;
  safeWorkingLoad?: string | null;
  status: EquipmentStatus;
  lastInternalInspectionAt?: string | null;
  nextInternalInspectionAt?: string | null;
  lastStatutoryExaminationAt?: string | null;
  nextStatutoryExaminationAt?: string | null;
  lastServiceAt?: string | null;
  nextServiceAt?: string | null;
  responsibleUserId?: string | null;
  qrReference?: string | null;
  createdAt: string;
  updatedAt: string;
  responsibleName?: string;
}

export interface EquipmentInspection {
  id: string;
  garageId: string;
  equipmentId: string;
  inspectionType: InspectionType;
  status: string;
  templateId?: string | null;
  performedByUserId?: string | null;
  externalExaminerName?: string | null;
  externalCompany?: string | null;
  certificateReference?: string | null;
  inspectionDate: string;
  nextDueDate?: string | null;
  outcome: InspectionOutcome;
  defectSummary?: string | null;
  privateCertificatePath?: string | null;
  completedAt?: string | null;
  createdAt: string;
  performedByName?: string;
  equipmentName?: string;
  equipmentAssetNumber?: string;
}

export interface EquipmentInspectionItem {
  id: string;
  garageId: string;
  inspectionId: string;
  itemLabelSnapshot: string;
  response?: string | null;
  outcome: InspectionOutcome;
  note?: string | null;
  createdAt: string;
}

// ---- Daily Workshop Checks ----

export type ChecklistType = 'opening' | 'closing';
export type ChecklistItemStatus = 'pass' | 'fail' | 'not_applicable';

export interface DailyWorkshopCheck {
  id: string;
  garageId: string;
  checklistType: ChecklistType;
  checkDate: string;
  completedByUserId?: string | null;
  status: 'in_progress' | 'completed';
  notes?: string | null;
  completedAt?: string | null;
  createdAt: string;
  completedByName?: string;
}

export interface DailyCheckItem {
  id: string;
  garageId: string;
  dailyCheckId: string;
  itemLabel: string;
  category?: string | null;
  response: ChecklistItemStatus;
  note?: string | null;
  sortOrder: number;
  createdAt: string;
}

// ---- Training & Competency ----

export type TrainingVerificationStatus = 'unverified' | 'verified' | 'expired' | 'renewal_due';
export type EquipmentAuthorisationStatus = 'active' | 'expired' | 'revoked' | 'suspended';

export const TRAINING_VERIFICATION_LABELS: Record<TrainingVerificationStatus, string> = {
  unverified: 'Unverified', verified: 'Verified', expired: 'Expired', renewal_due: 'Renewal Due',
};

export interface TrainingType {
  id: string;
  garageId: string;
  name: string;
  description?: string | null;
  renewalRequired: boolean;
  defaultValidityMonths?: number | null;
  evidenceRequired: boolean;
  status: string;
  createdAt: string;
}

export interface StaffTrainingRecord {
  id: string;
  garageId: string;
  memberId: string;
  trainingTypeId: string;
  provider?: string | null;
  certificateReference?: string | null;
  completedAt?: string | null;
  expiresAt?: string | null;
  verificationStatus: TrainingVerificationStatus;
  privateEvidencePath?: string | null;
  verifiedByUserId?: string | null;
  verifiedAt?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  memberName?: string;
  trainingTypeName?: string;
  verifiedByName?: string;
}

export interface EquipmentAuthorisation {
  id: string;
  garageId: string;
  memberId: string;
  equipmentType: EquipmentType;
  equipmentId?: string | null;
  status: EquipmentAuthorisationStatus;
  authorisedByUserId?: string | null;
  authorisedAt?: string | null;
  expiresAt?: string | null;
  createdAt: string;
  memberName?: string;
  authorisedByName?: string;
}

// ---- Incidents & Near Misses ----

export type IncidentType =
  | 'accident' | 'injury' | 'near_miss' | 'dangerous_occurrence' | 'occupational_health'
  | 'fire_event' | 'chemical_spill' | 'equipment_failure' | 'vehicle_movement'
  | 'customer_visitor' | 'violence_aggression' | 'environmental' | 'other';

export type IncidentSeverity = 'low' | 'medium' | 'high' | 'critical';
export type IncidentStatus = 'open' | 'under_investigation' | 'investigation_complete' | 'closed';
export type RIDDORReviewStatus =
  | 'not_reviewed' | 'review_required' | 'under_review' | 'considered_not_reportable'
  | 'responsible_person_to_report' | 'reported_externally' | 'further_advice_required';
export type InjuredPersonType = 'staff' | 'customer' | 'visitor' | 'contractor' | 'other';
export type IncidentPersonType = 'injured_person' | 'witness' | 'involved_person' | 'first_aider' | 'other';

export const INCIDENT_TYPE_LABELS: Record<IncidentType, string> = {
  accident: 'Accident', injury: 'Injury', near_miss: 'Near Miss', dangerous_occurrence: 'Dangerous Occurrence',
  occupational_health: 'Occupational Health Concern', fire_event: 'Fire Event', chemical_spill: 'Chemical Spill',
  equipment_failure: 'Equipment Failure', vehicle_movement: 'Vehicle Movement Incident', customer_visitor: 'Customer / Visitor Incident',
  violence_aggression: 'Violence / Aggression', environmental: 'Environmental Incident', other: 'Other',
};

export const INCIDENT_STATUS_LABELS: Record<IncidentStatus, string> = {
  open: 'Open', under_investigation: 'Under Investigation', investigation_complete: 'Investigation Complete', closed: 'Closed',
};

export const RIDDOR_STATUS_LABELS: Record<RIDDORReviewStatus, string> = {
  not_reviewed: 'Not Reviewed', review_required: 'Review Required', under_review: 'Under Review',
  considered_not_reportable: 'Considered Not Reportable', responsible_person_to_report: 'Responsible Person to Report',
  reported_externally: 'Reported Externally', further_advice_required: 'Further Advice Required',
};

export interface SafetyIncident {
  id: string;
  garageId: string;
  incidentNumber: string;
  incidentType: IncidentType;
  severity: IncidentSeverity;
  status: IncidentStatus;
  occurredAt?: string | null;
  reportedAt?: string | null;
  location?: string | null;
  workActivity?: string | null;
  description?: string | null;
  immediateAction?: string | null;
  injuredPersonType?: InjuredPersonType | null;
  assignedInvestigatorId?: string | null;
  riddorReviewStatus: RIDDORReviewStatus;
  responsiblePersonId?: string | null;
  regulatorReference?: string | null;
  insurerReference?: string | null;
  investigationCompletedAt?: string | null;
  closedAt?: string | null;
  createdByUserId?: string | null;
  createdAt: string;
  updatedAt: string;
  createdByName?: string;
  assignedInvestigatorName?: string;
  responsiblePersonName?: string;
}

export interface SafetyIncidentPerson {
  id: string;
  garageId: string;
  incidentId: string;
  personType: IncidentPersonType;
  name: string;
  contactDetails?: string | null;
  role?: string | null;
  injurySummary?: string | null;
  firstAidGiven?: string | null;
  hospitalAnswer?: string | null;
  workAbsenceStart?: string | null;
  workAbsenceEnd?: string | null;
  customerVisible: boolean;
  createdAt: string;
}

export interface SafetyIncidentEvent {
  id: string;
  garageId: string;
  incidentId: string;
  eventType: string;
  confidential: boolean;
  note: string;
  createdByUserId?: string | null;
  createdAt: string;
  createdByName?: string;
}

export interface SafetyIncidentEvidence {
  id: string;
  garageId: string;
  incidentId: string;
  privateStoragePath: string;
  evidenceType: string;
  filename: string;
  uploadedByUserId?: string | null;
  createdAt: string;
}

// ---- Corrective Actions ----

export type SafetyActionSource = 'risk_assessment' | 'coshh' | 'equipment_defect' | 'inspection' | 'incident' | 'fire_check' | 'daily_check' | 'training_gap' | 'other';
export type SafetyActionStatus = 'open' | 'assigned' | 'in_progress' | 'blocked' | 'awaiting_verification' | 'completed' | 'cancelled';
export type SafetyActionPriority = 'low' | 'medium' | 'high' | 'urgent';

export const SAFETY_ACTION_STATUS_LABELS: Record<SafetyActionStatus, string> = {
  open: 'Open', assigned: 'Assigned', in_progress: 'In Progress', blocked: 'Blocked',
  awaiting_verification: 'Awaiting Verification', completed: 'Completed', cancelled: 'Cancelled',
};

export const SAFETY_ACTION_PRIORITY_LABELS: Record<SafetyActionPriority, string> = {
  low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent',
};

export interface SafetyAction {
  id: string;
  garageId: string;
  sourceType: SafetyActionSource;
  sourceId?: string | null;
  title: string;
  description?: string | null;
  priority: SafetyActionPriority;
  status: SafetyActionStatus;
  assignedToUserId?: string | null;
  dueAt?: string | null;
  completedAt?: string | null;
  verifiedByUserId?: string | null;
  verifiedAt?: string | null;
  completionEvidencePath?: string | null;
  createdAt: string;
  updatedAt: string;
  assignedToName?: string;
  verifiedByName?: string;
}

// ---- Safety Documents ----

export type SafetyDocumentType = 'policy' | 'fire_procedures' | 'emergency_plan' | 'coshh_assessment' | 'risk_assessment' | 'inspection_certificate' | 'training_certificate' | 'insurance' | 'contractor' | 'other';
export type SafetyDocumentStatus = 'draft' | 'published' | 'superseded' | 'archived';

export const SAFETY_DOC_TYPE_LABELS: Record<SafetyDocumentType, string> = {
  policy: 'Health & Safety Policy', fire_procedures: 'Fire Procedures', emergency_plan: 'Emergency Plan',
  coshh_assessment: 'COSHH Assessment', risk_assessment: 'Risk Assessment', inspection_certificate: 'Inspection Certificate',
  training_certificate: 'Training Certificate', insurance: 'Insurance Record', contractor: 'Contractor Document', other: 'Other',
};

export interface SafetyDocument {
  id: string;
  garageId: string;
  documentType: SafetyDocumentType;
  title: string;
  version: number;
  ownerUserId?: string | null;
  approvedByUserId?: string | null;
  effectiveDate?: string | null;
  reviewDate?: string | null;
  status: SafetyDocumentStatus;
  privateFilePath?: string | null;
  supersedesId?: string | null;
  staffAcknowledgementRequired: boolean;
  createdAt: string;
  updatedAt: string;
  ownerName?: string;
  approvedByName?: string;
}

// ---- Emergency Information ----

export interface EmergencyInfo {
  id: string;
  garageId: string;
  siteAddress: string;
  what3words?: string | null;
  assemblyPoint?: string | null;
  utilityIsolationInfo?: string | null;
  spillEquipmentLocation?: string | null;
  emergencyContacts?: string | null;
  insurerContact?: string | null;
  equipmentIsolationContacts?: string | null;
  firstAiders?: string | null;
  fireMarshals?: string | null;
  fireExtinguisherLocations?: string | null;
  createdAt: string;
  updatedAt: string;
}

// ---- Safety Dashboard ----

export interface SafetyDashboardData {
  highPriorityRisks: number;
  overdueReviews: number;
  coshhReviewDue: number;
  equipmentUnavailable: number;
  inspectionsDue: number;
  statutoryExamsExpiring: number;
  maintenanceOverdue: number;
  trainingExpiring: number;
  openIncidents: number;
  nearMisses: number;
  actionsOverdue: number;
  fireChecksDue: number;
  firstAidCheckDue: boolean;
  recentActivity: Array<{ type: string; description: string; timestamp: string }>;
}

// ---- Safety Audit ----

export interface SafetyAuditEvent {
  id: string;
  garageId: string;
  actorUserId?: string | null;
  eventType: string;
  safeMetadata?: Record<string, any> | null;
  createdAt: string;
}