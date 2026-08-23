// ---- Network / Multi-Location Types ----

export type OrganisationStatus = 'active' | 'suspended' | 'ended';
export type OrgMembershipRole = 'network_owner' | 'network_admin' | 'regional_manager' | 'location_manager' | 'network_accountant' | 'location_staff';
export type OrgMembershipStatus = 'active' | 'suspended' | 'removed';
export type OrgMemberLocationAccess = 'full' | 'read_only' | 'financial_only';
export type LocationStatus = 'active' | 'suspended' | 'removed';
export type ReferralStatus = 'draft' | 'sent' | 'accepted' | 'declined' | 'booking_requested' | 'booked' | 'completed' | 'cancelled';
export type TransferStatus = 'draft' | 'requested' | 'approved' | 'rejected' | 'dispatched' | 'partially_received' | 'received' | 'cancelled';

export const ORG_ROLE_LABELS: Record<OrgMembershipRole, string> = {
  network_owner: 'Network Owner',
  network_admin: 'Network Administrator',
  regional_manager: 'Regional Manager',
  location_manager: 'Location Manager',
  network_accountant: 'Network Accountant',
  location_staff: 'Location Staff',
};

export const ORG_ROLE_SUMMARIES: Record<OrgMembershipRole, string> = {
  network_owner: 'Complete organisation control, all locations, network reporting, team and location management, group settings.',
  network_admin: 'Operational network management, location setup, team access, consolidated reporting.',
  regional_manager: 'Access only to assigned locations. Compare assigned locations. Manage authorised operations.',
  location_manager: 'Manage one or more assigned locations. No automatic access to every location.',
  network_accountant: 'Consolidated financial reports and exports. No workshop or call-recording access unless separately granted.',
  location_staff: 'Existing location role and permissions only.',
};

export const REFERRAL_STATUS_LABELS: Record<ReferralStatus, string> = {
  draft: 'Draft', sent: 'Sent', accepted: 'Accepted', declined: 'Declined',
  booking_requested: 'Booking Requested', booked: 'Booked', completed: 'Completed', cancelled: 'Cancelled',
};

export const TRANSFER_STATUS_LABELS: Record<TransferStatus, string> = {
  draft: 'Draft', requested: 'Requested', approved: 'Approved', rejected: 'Rejected',
  dispatched: 'Dispatched', partially_received: 'Partially Received', received: 'Received', cancelled: 'Cancelled',
};

export const TRANSFER_STATUS_COLORS: Record<TransferStatus, string> = {
  draft: 'bg-background-200 text-foreground-600',
  requested: 'bg-secondary-100 text-secondary-800',
  approved: 'bg-primary-100 text-primary-800',
  rejected: 'bg-accent-100 text-accent-800',
  dispatched: 'bg-primary-50 text-primary-700',
  partially_received: 'bg-secondary-200 text-secondary-900',
  received: 'bg-primary-200 text-primary-900',
  cancelled: 'bg-background-200 text-foreground-600',
};

// ---- Core Entities ----

export interface GarageOrganisation {
  id: string;
  name: string;
  legalName?: string;
  status: OrganisationStatus;
  primaryContactName?: string;
  primaryContactEmail?: string;
  billingReference?: string;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
  locationCount?: number;
  memberCount?: number;
}

export interface OrganisationLocation {
  id: string;
  organisationId: string;
  garageId: string;
  locationCode?: string;
  displayName?: string;
  status: LocationStatus;
  isHeadOffice: boolean;
  joinedAt: string;
  removedAt?: string;
  createdAt: string;
  garageName?: string;
  garageSlug?: string;
}

export interface OrganisationMembership {
  id: string;
  organisationId: string;
  authUserId: string;
  role: OrgMembershipRole;
  status: OrgMembershipStatus;
  invitedBy?: string;
  joinedAt: string;
  suspendedAt?: string;
  createdAt: string;
  updatedAt: string;
  locations?: OrganisationMemberLocation[];
}

export interface OrganisationMemberLocation {
  id: string;
  organisationMembershipId: string;
  garageId: string;
  accessLevel: OrgMemberLocationAccess;
  createdAt: string;
  garageName?: string;
  garageSlug?: string;
}

export interface OrganisationInvitation {
  id: string;
  organisationId: string;
  emailSnapshot: string;
  role: OrgMembershipRole;
  tokenHash: string;
  expiresAt: string;
  acceptedAt?: string;
  revokedAt?: string;
  invitedBy?: string;
  createdAt: string;
}

export interface OrganisationAuditEvent {
  id: string;
  organisationId: string;
  garageId?: string;
  actorUserId?: string;
  eventType: string;
  safeMetadata?: Record<string, any>;
  createdAt: string;
}

// ---- Customer/Vehicle Linking ----

export interface OrganisationCustomerLink {
  id: string;
  organisationId: string;
  primaryReference?: string;
  status: string;
  createdBy?: string;
  createdAt: string;
  members?: OrganisationCustomerMember[];
}

export interface OrganisationCustomerMember {
  id: string;
  organisationCustomerLinkId: string;
  garageId: string;
  customerId: string;
  matchMethod?: string;
  confirmedBy?: string;
  createdAt: string;
}

export interface OrganisationVehicleLink {
  id: string;
  organisationId: string;
  registrationNormalised: string;
  status: string;
  createdAt: string;
  members?: OrganisationVehicleMember[];
}

export interface OrganisationVehicleMember {
  id: string;
  organisationVehicleLinkId: string;
  garageId: string;
  vehicleId: string;
  confirmedBy?: string;
  createdAt: string;
}

// ---- Referrals ----

export interface LocationReferral {
  id: string;
  organisationId: string;
  sourceGarageId: string;
  targetGarageId: string;
  sourceCustomerId?: string;
  sourceVehicleId?: string;
  reason?: string;
  customerPermissionRecorded: boolean;
  status: ReferralStatus;
  requestedDate: string;
  sourceNotes?: string;
  targetBookingId?: string;
  createdBy?: string;
  acceptedBy?: string;
  createdAt: string;
  updatedAt: string;
}

// ---- Stock Transfers ----

export interface StockTransfer {
  id: string;
  organisationId: string;
  sourceGarageId: string;
  destinationGarageId: string;
  transferNumber: string;
  status: TransferStatus;
  requestedBy?: string;
  approvedBy?: string;
  dispatchedBy?: string;
  receivedBy?: string;
  requestedAt: string;
  approvedAt?: string;
  dispatchedAt?: string;
  receivedAt?: string;
  cancelledAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  sourceGarageName?: string;
  destinationGarageName?: string;
  items?: StockTransferItem[];
}

export interface StockTransferItem {
  id: string;
  stockTransferId: string;
  sourceStockItemId?: string;
  destinationStockItemId?: string;
  partNumberSnapshot?: string;
  descriptionSnapshot?: string;
  quantityRequested: number;
  quantityDispatched: number;
  quantityReceived: number;
  unitCostMinorSnapshot: number;
  createdAt: string;
  updatedAt: string;
}

// ---- Dashboard Data ----

export interface NetworkDashboardData {
  organisations: GarageOrganisation[];
  locations: OrganisationLocation[];
  stats: NetworkDashboardStats;
}

export interface NetworkDashboardStats {
  openJobs: number;
  bookingsToday: number;
  vehiclesReady: number;
  netInvoicedRevenue: number;
  paymentsCollected: number;
  outstandingBalance: number;
  stockValue: number;
  locationCount: number;
}

export interface NetworkDiaryData {
  bookings: Array<{
    id: string;
    garageId: string;
    title: string;
    serviceType: string;
    status: string;
    startsAt: string;
    endsAt: string;
    bayId?: number;
    leadTechnicianMemberId?: string;
    customers?: { name: string };
    vehicles?: { registration: string; make?: string; model?: string };
  }>;
  locations: OrganisationLocation[];
}

export interface NetworkReportLocation {
  garageId: string;
  displayName: string;
  name: string;
  revenue: number;
  payments: number;
  outstanding: number;
  jobsCompleted: number;
  bookingsCount: number;
}

export interface NetworkReportsData {
  locations: NetworkReportLocation[];
  totalLocations: number;
}

// ---- Search ----

export interface NetworkCustomerSearchResult {
  id: string;
  garageId: string;
  name: string;
  email?: string;
  phone?: string;
  createdAt: string;
  garages?: { name: string };
}

export interface NetworkVehicleSearchResult {
  id: string;
  garageId: string;
  registration: string;
  make?: string;
  model?: string;
  createdAt: string;
  garages?: { name: string };
}

// ---- Location Wizard ----

export interface LocationWizardData {
  step: number;
  name: string;
  address?: string;
  postcode?: string;
  phone?: string;
  openingHours?: Record<string, { open: string; close: string }>;
  bayCount: number;
  vatRegistered: boolean;
  vatNumber?: string;
  staffIds: string[];
  services: string[];
  copyFromGarageId?: string;
}