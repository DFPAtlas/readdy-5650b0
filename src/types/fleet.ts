// Fleet & Trade Account Management types for GarageFlow.

export type FleetAccountStatus = 'prospect' | 'active' | 'on_hold' | 'suspended' | 'closed';

export type FleetContactType = 'owner' | 'manager' | 'accountant' | 'fleet_coordinator' | 'workshop_contact' | 'driver' | 'other' | 'booking_contact' | 'estimate_authoriser' | 'accounts_payable' | 'fleet_manager';

export type FleetDriverStatus = 'active' | 'inactive' | 'suspended';

export type FleetVehicleStatus = 'active' | 'booked' | 'in_workshop' | 'vehicle_off_road' | 'temporarily_inactive' | 'disposed' | 'archived';

export type FleetServiceAgreementStatus = 'active' | 'superseded' | 'ended' | 'cancelled';

export type FleetAuthRequestStatus = 'draft' | 'awaiting_approval' | 'viewed' | 'approved' | 'partially_approved' | 'rejected' | 'expired' | 'withdrawn' | 'superseded';

export type FleetDefectSeverity = 'low' | 'medium' | 'high' | 'safety_critical';

export type FleetDefectCategory = 'engine' | 'brakes' | 'steering' | 'suspension' | 'transmission' | 'electrical' | 'tyres' | 'body' | 'glass' | 'lights' | 'cooling' | 'exhaust' | 'fuel_system' | 'interior' | 'other';

export type FleetDefectStatus = 'submitted' | 'acknowledged' | 'awaiting_information' | 'booking_requested' | 'booked' | 'under_inspection' | 'resolved' | 'closed' | 'rejected';

export type FleetStatementStatus = 'draft' | 'issued' | 'voided';

export type FleetPortalRole = 'fleet_owner' | 'fleet_admin' | 'fleet_manager' | 'work_approver' | 'fleet_accountant' | 'driver' | 'read_only';

export type FleetPortalInvitationStatus = 'pending' | 'accepted' | 'expired' | 'revoked';

export type FleetPortalMembershipStatus = 'active' | 'suspended' | 'revoked';

export const FLEET_ACCOUNT_STATUS_LABELS: Record<FleetAccountStatus, string> = {
  prospect: 'Prospect', active: 'Active', on_hold: 'On Hold', suspended: 'Suspended', closed: 'Closed',
};

export const FLEET_CONTACT_TYPE_LABELS: Record<FleetContactType, string> = {
  owner: 'Owner', manager: 'Manager', accountant: 'Accountant', fleet_coordinator: 'Fleet Coordinator', workshop_contact: 'Workshop Contact', driver: 'Driver', other: 'Other', booking_contact: 'Booking Contact', estimate_authoriser: 'Estimate Authoriser', accounts_payable: 'Accounts Payable', fleet_manager: 'Fleet Manager',
};

export const FLEET_DRIVER_STATUS_LABELS: Record<FleetDriverStatus, string> = {
  active: 'Active', inactive: 'Inactive', suspended: 'Suspended',
};

export const FLEET_VEHICLE_STATUS_LABELS: Record<FleetVehicleStatus, string> = {
  active: 'Active', booked: 'Booked', in_workshop: 'In Workshop', vehicle_off_road: 'Vehicle Off Road', temporarily_inactive: 'Temporarily Inactive', disposed: 'Disposed', archived: 'Archived',
};

export const FLEET_SERVICE_AGREEMENT_STATUS_LABELS: Record<FleetServiceAgreementStatus, string> = {
  active: 'Active', superseded: 'Superseded', ended: 'Ended', cancelled: 'Cancelled',
};

export const FLEET_AUTH_REQUEST_STATUS_LABELS: Record<FleetAuthRequestStatus, string> = {
  draft: 'Draft', awaiting_approval: 'Awaiting Approval', viewed: 'Viewed', approved: 'Approved', partially_approved: 'Partially Approved', rejected: 'Rejected', expired: 'Expired', withdrawn: 'Withdrawn', superseded: 'Superseded',
};

export const FLEET_DEFECT_SEVERITY_LABELS: Record<FleetDefectSeverity, string> = {
  low: 'Low', medium: 'Medium', high: 'High', safety_critical: 'Safety Critical',
};

export const FLEET_DEFECT_CATEGORY_LABELS: Record<FleetDefectCategory, string> = {
  engine: 'Engine', brakes: 'Brakes', steering: 'Steering', suspension: 'Suspension', transmission: 'Transmission', electrical: 'Electrical', tyres: 'Tyres', body: 'Body', glass: 'Glass', lights: 'Lights', cooling: 'Cooling', exhaust: 'Exhaust', fuel_system: 'Fuel System', interior: 'Interior', other: 'Other',
};

export const FLEET_DEFECT_STATUS_LABELS: Record<FleetDefectStatus, string> = {
  submitted: 'Submitted', acknowledged: 'Acknowledged', awaiting_information: 'Awaiting Info', booking_requested: 'Booking Requested', booked: 'Booked', under_inspection: 'Under Inspection', resolved: 'Resolved', closed: 'Closed', rejected: 'Rejected',
};

export const FLEET_STATEMENT_STATUS_LABELS: Record<FleetStatementStatus, string> = {
  draft: 'Draft', issued: 'Issued', voided: 'Voided',
};

export const FLEET_PORTAL_ROLE_LABELS: Record<FleetPortalRole, string> = {
  fleet_owner: 'Fleet Owner', fleet_admin: 'Fleet Administrator', fleet_manager: 'Fleet Manager', work_approver: 'Work Approver', fleet_accountant: 'Fleet Accountant', driver: 'Driver', read_only: 'Read Only',
};

export const FLEET_STATUS_COLORS: Record<string, string> = {
  prospect: 'bg-secondary-100 text-secondary-800',
  active: 'bg-primary-100 text-primary-800',
  on_hold: 'bg-secondary-200 text-secondary-900',
  suspended: 'bg-accent-100 text-accent-800',
  closed: 'bg-background-200 text-foreground-600',
};

export const FLEET_DEFECT_SEVERITY_COLORS: Record<FleetDefectSeverity, string> = {
  low: 'bg-background-100 text-foreground-600',
  medium: 'bg-secondary-100 text-secondary-800',
  high: 'bg-secondary-200 text-secondary-900',
  safety_critical: 'bg-accent-100 text-accent-800',
};

export const FLEET_AUTH_STATUS_COLORS: Record<FleetAuthRequestStatus, string> = {
  draft: 'bg-background-100 text-foreground-600',
  awaiting_approval: 'bg-secondary-100 text-secondary-800',
  viewed: 'bg-primary-50 text-primary-700',
  approved: 'bg-primary-100 text-primary-800',
  partially_approved: 'bg-primary-100 text-primary-800',
  rejected: 'bg-accent-100 text-accent-800',
  expired: 'bg-background-200 text-foreground-600',
  withdrawn: 'bg-background-200 text-foreground-600',
  superseded: 'bg-background-200 text-foreground-600',
};

export interface FleetAccount {
  id: string;
  garageId: string;
  organisationId?: string | null;
  accountReference: string;
  businessName: string;
  legalName?: string | null;
  companyNumber?: string | null;
  vatNumber?: string | null;
  billingAddress?: string | null;
  tradingAddress?: string | null;
  phone?: string | null;
  email?: string | null;
  billingEmail?: string | null;
  status: FleetAccountStatus;
  paymentTermsDays: number;
  poRequired: boolean;
  authorisationRequired: boolean;
  authorisationThresholdMinor: number;
  creditWarningLimitMinor: number;
  creditLimitMinor?: number;
  defaultCostCentreId?: string | null;
  xeroContactId?: string | null;
  primaryContactId?: string | null;
  labourDiscountBasisPoints: number;
  partsDiscountBasisPoints: number;
  preferredGarageId?: string | null;
  accountManagerUserId?: string | null;
  notes?: string | null;
  createdBy?: string | null;
  createdAt: string;
  updatedAt: string;
  // Joined
  vehicleCount?: number;
  outstandingBalance?: number;
  accountManagerName?: string;
}

export interface FleetAccountLocation {
  id: string;
  fleetAccountId: string;
  garageId: string;
  status: string;
  localAccountReference?: string | null;
  locationDiscountOverride: number;
  joinedAt: string;
  createdAt: string;
}

export interface FleetContact {
  id: string;
  garageId: string;
  fleetAccountId: string;
  name: string;
  jobTitle?: string | null;
  email?: string | null;
  phone?: string | null;
  contactType: FleetContactType;
  isPrimary: boolean;
  canApproveWork: boolean;
  approvalLimitMinor: number;
  canViewFinancials: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface FleetDriver {
  id: string;
  garageId: string;
  fleetAccountId: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  employeeReference?: string | null;
  status: FleetDriverStatus;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FleetVehicle {
  id: string;
  garageId: string;
  fleetAccountId: string;
  vehicleId: string;
  fleetNumber?: string | null;
  costCentre?: string | null;
  costCentreId?: string | null;
  department?: string | null;
  assignedDriverId?: string | null;
  homeLocation?: string | null;
  inServiceDate?: string | null;
  outOfServiceDate?: string | null;
  serviceDueDate?: string | null;
  serviceDueMileage?: number | null;
  motExpiryDate?: string | null;
  currentMileage?: number | null;
  status: FleetVehicleStatus;
  createdAt: string;
  updatedAt: string;
  // Joined
  registration?: string;
  make?: string;
  model?: string;
  year?: number;
  driverName?: string;
  fleetNumberDisplay?: string;
}

export interface FleetServiceAgreement {
  id: string;
  garageId: string;
  fleetAccountId: string;
  name: string;
  status: FleetServiceAgreementStatus;
  effectiveFrom?: string | null;
  effectiveTo?: string | null;
  paymentTermsDays: number;
  poRequired: boolean;
  authorisationThresholdMinor: number;
  labourRateMinor: number;
  labourDiscountBasisPoints: number;
  partsDiscountBasisPoints: number;
  includedServices?: string[] | null;
  excludedServices?: string[] | null;
  createdBy?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FleetAuthorisationRequest {
  id: string;
  garageId: string;
  fleetAccountId: string;
  vehicleId?: string | null;
  jobId?: string | null;
  quoteId?: string | null;
  requestedAmountMinor: number;
  poNumber?: string | null;
  status: FleetAuthRequestStatus;
  reason?: string | null;
  requestedBy?: string | null;
  requestedAt: string;
  decisionByContactId?: string | null;
  decisionByPortalUserId?: string | null;
  approvedAmountMinor?: number | null;
  decisionNote?: string | null;
  decidedAt?: string | null;
  expiresAt?: string | null;
  createdAt: string;
  updatedAt: string;
  // Joined
  businessName?: string;
  vehicleRegistration?: string;
  quoteNumber?: string;
  jobNumber?: string;
  requestedByName?: string;
  decidedByName?: string;
}

export interface FleetDefectReport {
  id: string;
  garageId: string;
  fleetAccountId: string;
  vehicleId: string;
  reportedByDriverId?: string | null;
  reportedByPortalUserId?: string | null;
  severity: FleetDefectSeverity;
  category: FleetDefectCategory;
  description: string;
  vehicleDriveableAnswer: boolean;
  status: FleetDefectStatus;
  bookingRequestId?: string | null;
  jobId?: string | null;
  reportedAt: string;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  // Joined
  registration?: string;
  fleetNumber?: string;
  businessName?: string;
  reporterName?: string;
}

export interface FleetStatement {
  id: string;
  garageId: string;
  fleetAccountId: string;
  statementNumber: string;
  periodStart: string;
  periodEnd: string;
  status: FleetStatementStatus;
  openingBalanceMinor: number;
  invoicesMinor: number;
  creditNotesMinor: number;
  paymentsMinor: number;
  refundsMinor: number;
  closingBalanceMinor: number;
  issuedAt?: string | null;
  privatePdfPath?: string | null;
  createdBy?: string | null;
  createdAt: string;
  // Joined
  businessName?: string;
}

export interface FleetStatementItem {
  id: string;
  garageId: string;
  fleetStatementId: string;
  recordType: string;
  invoiceId?: string | null;
  creditNoteId?: string | null;
  paymentId?: string | null;
  recordDate: string;
  reference: string;
  debitMinor: number;
  creditMinor: number;
  balanceMinor: number;
  createdAt: string;
}

export interface FleetPortalInvitation {
  id: string;
  garageId: string;
  fleetAccountId: string;
  tokenHash: string;
  emailSnapshot: string;
  role: FleetPortalRole;
  status: FleetPortalInvitationStatus;
  expiresAt: string;
  acceptedAt?: string | null;
  revokedAt?: string | null;
  invitedBy?: string | null;
  createdAt: string;
  // Joined
  businessName?: string;
  invitedByName?: string;
}

export interface FleetPortalMembership {
  id: string;
  garageId: string;
  fleetAccountId: string;
  authUserId: string;
  role: FleetPortalRole;
  status: FleetPortalMembershipStatus;
  contactId?: string | null;
  driverId?: string | null;
  vehicleRestrictions?: string[] | null;
  invitedAt?: string | null;
  activatedAt?: string | null;
  suspendedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  // Joined
  displayName?: string;
  email?: string;
}

export interface FleetAuditEvent {
  id: string;
  garageId: string;
  fleetAccountId?: string | null;
  actorUserId?: string | null;
  eventType: string;
  safeMetadata?: Record<string, any> | null;
  createdAt: string;
}

export interface FleetDashboardData {
  account: FleetAccount | null;
  vehicleCount: number;
  vehiclesOffRoad: number;
  motDueCount: number;
  servicesDue: number;
  bookingsCount: number;
  jobsInProgress: number;
  quotesAwaitingApproval: number;
  outstandingBalance: number;
  overdueBalance: number;
  recentDefects: FleetDefectReport[];
  contacts: FleetContact[];
}

export interface FleetPortalDashboardData {
  vehicles: FleetVehicle[];
  vehiclesOffRoad: number;
  motDue: number;
  serviceDue: number;
  openDefects: number;
  upcomingBookings: number;
  workAwaitingApproval: number;
  jobsInProgress: number;
  vehiclesReadyForCollection: number;
  outstandingInvoices: number;
  latestStatement: FleetStatement | null;
}

export interface FleetBookingRequest {
  id: string;
  garageId: string;
  fleetAccountId: string;
  vehicleId: string;
  currentMileage?: number | null;
  serviceRequired: string;
  relatedDefectId?: string | null;
  preferredGarageId?: string | null;
  preferredDateFrom?: string | null;
  preferredDateTo?: string | null;
  dropOffOrCollection: string;
  courtesyCarRequested: boolean;
  poNumber?: string | null;
  notes?: string | null;
  status: string;
  requestedByPortalUserId?: string | null;
  bookingId?: string | null;
  createdAt: string;
  updatedAt: string;
  // Joined
  registration?: string;
}

export type FleetCostCentreStatus = 'active' | 'inactive';
export type FleetAuthorisationRuleScope = 'all' | 'cost_centre' | 'vehicle';
export type FleetPurchaseOrderStatus = 'open' | 'used' | 'cancelled' | 'expired';
export type FleetPurchaseOrderSource = 'booking' | 'estimate' | 'job' | 'invoice';

export const FLEET_COST_CENTRE_STATUS_LABELS: Record<FleetCostCentreStatus, string> = { active: 'Active', inactive: 'Inactive' };
export const FLEET_AUTH_RULE_SCOPE_LABELS: Record<FleetAuthorisationRuleScope, string> = { all: 'All vehicles', cost_centre: 'Cost centre', vehicle: 'Specific vehicle' };
export const FLEET_PO_STATUS_LABELS: Record<FleetPurchaseOrderStatus, string> = { open: 'Open', used: 'Used', cancelled: 'Cancelled', expired: 'Expired' };
export const FLEET_PO_SOURCE_LABELS: Record<FleetPurchaseOrderSource, string> = { booking: 'Booking', estimate: 'Estimate', job: 'Job', invoice: 'Invoice' };

export const FLEET_PO_STATUS_COLORS: Record<FleetPurchaseOrderStatus, string> = {
  open: 'bg-primary-100 text-primary-800', used: 'bg-background-100 text-foreground-600', cancelled: 'bg-accent-100 text-accent-800', expired: 'bg-secondary-100 text-secondary-800',
};

export interface FleetCostCentre {
  id: string;
  garageId: string;
  fleetAccountId: string;
  name: string;
  code?: string | null;
  description?: string | null;
  isDefault: boolean;
  status: FleetCostCentreStatus;
  createdAt: string;
  updatedAt: string;
}

export interface FleetAuthorisationRule {
  id: string;
  garageId: string;
  fleetAccountId: string;
  name: string;
  description?: string | null;
  approverContactId?: string | null;
  approvalLimitMinor: number;
  requiresPo: boolean;
  requiresApprovalAboveMinor: number;
  vehicleScope: FleetAuthorisationRuleScope;
  costCentreId?: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  approverName?: string | null;
}

export interface FleetPurchaseOrder {
  id: string;
  garageId: string;
  fleetAccountId: string;
  poNumber: string;
  description?: string | null;
  amountMinor: number;
  sourceType: FleetPurchaseOrderSource;
  sourceId?: string | null;
  status: FleetPurchaseOrderStatus;
  issuedDate?: string | null;
  expiryDate?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FleetAgeingBands {
  current: number;
  days30: number;
  days60: number;
  days90: number;
  days90plus: number;
}

export interface FleetCreditSummary {
  account: FleetAccount;
  outstandingBalance: number;
  overdueBalance: number;
  invoicedMinor: number;
  paidMinor: number;
  oldestOverdueDate: string | null;
  creditLimitMinor: number;
  availableCreditMinor: number | null;
}

export interface FleetRevenueByVehicle {
  vehicleId: string;
  fleetNumber: string | null;
  costCentreId: string | null;
  invoicedMinor: number;
  paidMinor: number;
  count: number;
}

export interface FleetCostCentreSpend {
  costCentreId: string;
  invoicedMinor: number;
  vehicleCount: number;
}

export interface FleetReportData {
  account: FleetAccount;
  outstandingMinor: number;
  overdueMinor: number;
  ageing: FleetAgeingBands;
  revenueByVehicle: FleetRevenueByVehicle[];
  costCentreSpend: FleetCostCentreSpend[];
  awaitingApprovalCount: number;
  missingPoInvoices: { invoiceId: string; balanceDueMinor: number; dueDate: string | null; jobId: string | null }[];
}

export function formatFleetMinorCurrency(minorUnits: number): string {
  return `£${(minorUnits / 100).toFixed(2)}`;
}

export function formatFleetBasisPoints(bp: number): string {
  return `${(bp / 100).toFixed(1)}%`;
}