// ---- Multi-Site Branch Types for GarageFlow ----

export type BranchStatus = 'active' | 'inactive' | 'archived';
export type BranchAccessLevel = 'full' | 'read_only' | 'financial_only' | 'reporting_only';

export const BRANCH_STATUS_LABELS: Record<BranchStatus, string> = {
  active: 'Active',
  inactive: 'Inactive',
  archived: 'Archived',
};

export const BRANCH_ACCESS_LABELS: Record<BranchAccessLevel, string> = {
  full: 'Full Access',
  read_only: 'Read Only',
  financial_only: 'Financial Only',
  reporting_only: 'Reporting Only',
};

export interface Branch {
  id: string;
  groupId: string;
  garageId: string;
  branchCode: string;
  displayName: string;
  address?: string;
  phone?: string;
  email?: string;
  timezone: string;
  vatNumber?: string;
  openingHours?: Record<string, { open: string; close: string }>;
  status: BranchStatus;
  isHeadOffice: boolean;
  bayCount?: number;
  joinedAt: string;
  removedAt?: string;
  createdAt: string;
  garageName?: string;
}

export interface BranchAccess {
  id: string;
  groupMembershipId: string;
  branchId: string;
  garageId: string;
  accessLevel: BranchAccessLevel;
  temporaryExpiry?: string;
  grantedBy?: string;
  createdAt: string;
  branchName?: string;
}

export interface BranchGroup {
  id: string;
  name: string;
  legalName?: string;
  status: 'active' | 'suspended' | 'ended';
  primaryContactName?: string;
  primaryContactEmail?: string;
  billingReference?: string;
  locationCount: number;
  memberCount: number;
  createdAt: string;
  branches?: Branch[];
}

export interface BranchContextState {
  currentBranchId: string | null;
  availableBranches: Branch[];
  currentGroup: BranchGroup | null;
  switchBranch: (branchId: string) => void;
  loading: boolean;
  error: string | null;
}

export interface GroupReportingData {
  groupId: string;
  groupName: string;
  branches: BranchReportEntry[];
  totals: GroupReportTotals;
  periodStart: string;
  periodEnd: string;
}

export interface BranchReportEntry {
  branchId: string;
  branchName: string;
  revenueMinor: number;
  paymentsMinor: number;
  outstandingMinor: number;
  jobsCompleted: number;
  bookingsCount: number;
  utilisationPercent: number;
  avgInvoiceValueMinor: number;
  stockValueMinor: number;
  lowStockItems: number;
  activeTechnicians: number;
}

export interface GroupReportTotals {
  revenueMinor: number;
  paymentsMinor: number;
  outstandingMinor: number;
  jobsCompleted: number;
  bookingsCount: number;
  avgUtilisationPercent: number;
  stockValueMinor: number;
  lowStockItems: number;
}

export interface JobTransferRequest {
  jobId: string;
  sourceBranchId: string;
  targetBranchId: string;
  reason: string;
  transferBooking: boolean;
  transferTechnician: boolean;
  transferParts: boolean;
  notifyCustomer: boolean;
}

export interface AdminGroupOverview {
  groups: AdminGroupEntry[];
  stats: AdminGroupStats;
}

export interface AdminGroupEntry {
  id: string;
  name: string;
  status: string;
  branchCount: number;
  memberCount: number;
  planKey?: string;
  subscriptionStatus?: string;
  hasOwner: boolean;
  hasDefaultBranch: boolean;
  orphanedRecords: number;
  lastActivity?: string;
  createdAt: string;
}

export interface AdminGroupStats {
  totalGroups: number;
  totalBranches: number;
  activeGroups: number;
  suspendedGroups: number;
  networksWithoutOwner: number;
  archivedBranchesWithActiveWork: number;
  orphanedRecordCount: number;
}