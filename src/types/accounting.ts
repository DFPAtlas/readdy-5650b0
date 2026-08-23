// Accounting integration types for GarageFlow — Xero first, QuickBooks + Sage later.

export type AccountingProvider = 'xero' | 'quickbooks_online' | 'sage';

export type ConnectionStatus =
  | 'not_connected'
  | 'authorising'
  | 'connected'
  | 'reauthorisation_required'
  | 'token_refresh_failed'
  | 'configuration_incomplete'
  | 'sync_paused'
  | 'connection_error'
  | 'disconnected';

export type SyncJobStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
export type SyncDirection = 'to_provider';
export type SyncItemStatus = 'pending' | 'processing' | 'success' | 'skipped' | 'failed' | 'attention_required';
export type SyncItemOperation = 'create_invoice' | 'create_credit_note' | 'create_payment' | 'create_contact' | 'reconcile';
export type MappingType = 'sales_account' | 'bank_account' | 'tax_rate' | 'tracking_category' | 'discount_account';
export type WebhookProcessingStatus = 'received' | 'processed' | 'failed' | 'skipped';
export type ContactMatchMethod = 'manual' | 'exact_id' | 'confirmed' | 'auto_created';

export const PROVIDER_LABELS: Record<AccountingProvider, string> = {
  xero: 'Xero',
  quickbooks_online: 'QuickBooks Online',
  sage: 'Sage',
};

export const PROVIDER_STATUS_LABELS: Record<ConnectionStatus, string> = {
  not_connected: 'Not Connected',
  authorising: 'Authorisation in Progress',
  connected: 'Connected',
  reauthorisation_required: 'Reauthorisation Required',
  token_refresh_failed: 'Token Refresh Failed',
  configuration_incomplete: 'Configuration Incomplete',
  sync_paused: 'Sync Paused',
  connection_error: 'Connection Error',
  disconnected: 'Disconnected',
};

export const PROVIDER_STATUS_COLORS: Record<ConnectionStatus, string> = {
  not_connected: 'bg-background-200 text-foreground-700',
  authorising: 'bg-accent-100 text-accent-800',
  connected: 'bg-primary-100 text-primary-800',
  reauthorisation_required: 'bg-secondary-100 text-secondary-800',
  token_refresh_failed: 'bg-accent-100 text-accent-800',
  configuration_incomplete: 'bg-secondary-200 text-secondary-900',
  sync_paused: 'bg-secondary-100 text-secondary-800',
  connection_error: 'bg-accent-100 text-accent-800',
  disconnected: 'bg-background-200 text-foreground-600',
};

export const SYNC_JOB_STATUS_LABELS: Record<SyncJobStatus, string> = {
  pending: 'Pending',
  processing: 'Processing',
  completed: 'Completed',
  failed: 'Failed',
  cancelled: 'Cancelled',
};

export const SYNC_ITEM_STATUS_LABELS: Record<SyncItemStatus, string> = {
  pending: 'Pending',
  processing: 'Processing',
  success: 'Synced',
  skipped: 'Skipped',
  failed: 'Failed',
  attention_required: 'Attention Required',
};

export const SYNC_ITEM_OPERATION_LABELS: Record<SyncItemOperation, string> = {
  create_invoice: 'Create Invoice',
  create_credit_note: 'Create Credit Note',
  create_payment: 'Create Payment',
  create_contact: 'Create Contact',
  reconcile: 'Reconciliation',
};

export const CONTACT_MATCH_LABELS: Record<ContactMatchMethod, string> = {
  manual: 'Manually Matched',
  exact_id: 'Exact ID Match',
  confirmed: 'Confirmed Match',
  auto_created: 'Auto-Created',
};

export const ERROR_CLASS_LABELS: Record<string, string> = {
  configuration: 'Configuration Error',
  authentication: 'Authentication Error',
  permission: 'Permission Error',
  mapping: 'Missing Mapping',
  validation: 'Validation Error',
  duplicate: 'Duplicate Record',
  rate_limited: 'Rate Limited',
  provider_unavailable: 'Provider Unavailable',
  local_data_changed: 'Data Changed',
  unknown: 'Unknown Error',
};

export interface AccountingConnection {
  id: string;
  garageId: string;
  provider: AccountingProvider;
  environment: string;
  status: ConnectionStatus;
  externalOrganisationId: string | null;
  externalOrganisationName: string | null;
  connectedBy: string | null;
  connectedAt: string | null;
  lastRefreshedAt: string | null;
  lastSuccessfulSyncAt: string | null;
  lastAttemptedSyncAt: string | null;
  lastErrorCode: string | null;
  disconnectedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AccountingOAuthState {
  id: string;
  garageId: string;
  provider: AccountingProvider;
  userId: string;
  stateHash: string;
  returnPath: string;
  expiresAt: string;
  consumedAt: string | null;
  createdAt: string;
}

export interface AccountingMapping {
  id: string;
  garageId: string;
  connectionId: string;
  mappingType: MappingType;
  localKey: string;
  externalId: string | null;
  externalCode: string | null;
  externalNameSnapshot: string | null;
  status: string;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AccountingContactLink {
  id: string;
  garageId: string;
  connectionId: string;
  customerId: string | null;
  fleetAccountId: string | null;
  externalContactId: string | null;
  externalContactNameSnapshot: string | null;
  matchMethod: ContactMatchMethod;
  confirmedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AccountingRecordLink {
  id: string;
  garageId: string;
  connectionId: string;
  localRecordType: string;
  localRecordId: string;
  externalRecordType: string | null;
  externalRecordId: string | null;
  externalReference: string | null;
  localVersion: number;
  externalStatus: string | null;
  lastSyncedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AccountingSyncJob {
  id: string;
  garageId: string;
  connectionId: string;
  syncType: string;
  direction: SyncDirection;
  status: SyncJobStatus;
  requestedBy: string | null;
  idempotencyKey: string | null;
  totalRecords: number;
  processedRecords: number;
  successfulRecords: number;
  skippedRecords: number;
  failedRecords: number;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

export interface AccountingSyncItem {
  id: string;
  garageId: string;
  syncJobId: string;
  localRecordType: string;
  localRecordId: string;
  operation: SyncItemOperation;
  status: SyncItemStatus;
  attemptCount: number;
  nextAttemptAt: string | null;
  externalRecordId: string | null;
  externalReference: string | null;
  errorCode: string | null;
  safeErrorMessage: string | null;
  requestFingerprint: string | null;
  createdAt: string;
  updatedAt: string;
  // joined
  localReference?: string;
  providerName?: string;
}

export interface AccountingWebhookEvent {
  id: string;
  provider: AccountingProvider;
  providerEventId: string;
  externalOrganisationId: string | null;
  eventType: string;
  objectId: string | null;
  processingStatus: WebhookProcessingStatus;
  receivedAt: string;
  processedAt: string | null;
  errorCode: string | null;
}

// Provider account/tax rate types from Xero API
export interface ProviderAccount {
  id: string;
  code: string;
  name: string;
  type: string;
  status: string;
  description?: string;
  taxType?: string;
  enablePaymentsToAccount: boolean;
  showInExpenseClaims: boolean;
  class: string;
  systemAccount?: string;
}

export interface ProviderTaxRate {
  id: string;
  name: string;
  taxType: string;
  status: string;
  effectiveRate: number;
  displayTaxRate: number;
  taxComponents: Array<{
    name: string;
    rate: number;
    isCompound: boolean;
  }>;
}

export interface ProviderContact {
  id: string;
  name: string;
  accountNumber?: string;
  emailAddress?: string;
  phones?: Array<{ phoneNumber: string; phoneType: string }>;
  addresses?: Array<{
    addressType: string;
    addressLine1?: string;
    city?: string;
    region?: string;
    postalCode?: string;
    country?: string;
  }>;
  isCustomer: boolean;
  isSupplier: boolean;
  status?: string;
}

// Sync eligibility types
export interface SyncEligibleInvoice {
  id: string;
  invoiceNumber: string;
  customerName: string;
  vehicleRegistration: string | null;
  issueDate: string | null;
  netTotalMinor: number;
  vatTotalMinor: number;
  grossTotalMinor: number;
  status: string;
  contactMatched: boolean;
  eligibility: string;
  eligibilityReason?: string;
}

export interface SyncEligibleCreditNote {
  id: string;
  creditNumber: string;
  invoiceNumber: string;
  customerName: string;
  issueDate: string | null;
  netTotalMinor: number;
  vatTotalMinor: number;
  grossTotalMinor: number;
  status: string;
  eligibility: string;
  eligibilityReason?: string;
}

export interface SyncEligiblePayment {
  id: string;
  method: string;
  amount: number;
  reference: string | null;
  receivedAt: string | null;
  invoiceNumber: string;
  customerName: string;
  eligibility: string;
  eligibilityReason?: string;
}

export interface SyncPreviewData {
  contactsToCreate: number;
  contactsRequiringMatching: number;
  invoicesReady: number;
  invoicesBlocked: number;
  creditNotesReady: number;
  paymentsReady: number;
  missingMappings: string[];
  vatMappingWarnings: string[];
  estimatedApiOperations: number;
  selectedOrganisation: string;
}

export interface MappingFormData {
  labourSalesAccount: string;
  partsSalesAccount: string;
  serviceFeeAccount: string;
  discountAccount: string;
  standardVatRate: string;
  reducedVatRate: string | null;
  zeroRatedTax: string;
  exemptTreatment: string | null;
  outsideScopeTreatment: string | null;
  defaultCustomerAccount: string;
  bankClearingAccount: string | null;
  creditNoteAccountBehaviour: string;
}

export interface ReconciliationResult {
  recordType: string;
  localId: string;
  localReference: string;
  externalId: string;
  externalReference: string;
  externalStatus: string;
  externalBalance: number | null;
  lastCheckedAt: string;
  difference?: {
    field: string;
    local: string;
    external: string;
  };
}

export interface SyncCentreFilters {
  status?: SyncItemStatus;
  search?: string;
  syncJobId?: string;
  recordType?: string;
}

export interface ProviderCardStatus {
  provider: AccountingProvider;
  status: ConnectionStatus;
  organisationName: string | null;
  connectedAt: string | null;
  lastSuccessfulSync: string | null;
  lastAttemptedSync: string | null;
  autoSyncActive: boolean;
  pendingRecords: number;
  failedRecords: number;
  reconciliationIssues?: number;
  accountingModel?: string;
  connectedBy: string | null;
  isAvailable: boolean;
  unavailableReason?: string;
}

// New Phase 7M types
export type ReconciliationIssueType =
  | 'invoice_missing_garageflow' | 'invoice_missing_xero' | 'total_mismatch' | 'vat_mismatch'
  | 'contact_mismatch' | 'payment_mismatch' | 'missing_refund' | 'missing_credit_note'
  | 'duplicate_export' | 'external_change' | 'invalid_mapping' | 'locked_period_conflict'
  | 'supplier_bill_mismatch' | 'other';

export type ReconciliationSeverity = 'open' | 'investigating' | 'mapping_required' | 'correction_required' | 'accepted_difference' | 'resolved';

export type SyncAttemptStatus = 'pending' | 'in_progress' | 'success' | 'failed' | 'rate_limited' | 'throttled';

export type AccountingModel = 'single_organisation' | 'per_branch';

export const RECON_ISSUE_TYPE_LABELS: Record<ReconciliationIssueType, string> = {
  invoice_missing_garageflow: 'Invoice Missing (GarageFlow)',
  invoice_missing_xero: 'Invoice Missing (Xero)',
  total_mismatch: 'Total Mismatch',
  vat_mismatch: 'VAT Mismatch',
  contact_mismatch: 'Contact Mismatch',
  payment_mismatch: 'Payment Mismatch',
  missing_refund: 'Missing Refund',
  missing_credit_note: 'Missing Credit Note',
  duplicate_export: 'Duplicate Export',
  external_change: 'External Xero Change',
  invalid_mapping: 'Invalid/Archived Mapping',
  locked_period_conflict: 'Locked Period Conflict',
  supplier_bill_mismatch: 'Supplier Bill Mismatch',
  other: 'Other',
};

export const RECON_SEVERITY_LABELS: Record<ReconciliationSeverity, string> = {
  open: 'Open',
  investigating: 'Investigating',
  mapping_required: 'Mapping Required',
  correction_required: 'Correction Required',
  accepted_difference: 'Accepted Difference',
  resolved: 'Resolved',
};

export const RECON_SEVERITY_COLORS: Record<ReconciliationSeverity, string> = {
  open: 'bg-accent-100 text-accent-800',
  investigating: 'bg-secondary-100 text-secondary-800',
  mapping_required: 'bg-secondary-200 text-secondary-900',
  correction_required: 'bg-secondary-200 text-secondary-900',
  accepted_difference: 'bg-background-200 text-foreground-700',
  resolved: 'bg-primary-100 text-primary-800',
};

export const ACCOUNTING_MODEL_LABELS: Record<AccountingModel, string> = {
  single_organisation: 'Single Organisation (with branch tracking)',
  per_branch: 'Separate Organisations per Branch',
};

export const SYNC_ATTEMPT_STATUS_LABELS: Record<SyncAttemptStatus, string> = {
  pending: 'Pending',
  in_progress: 'In Progress',
  success: 'Success',
  failed: 'Failed',
  rate_limited: 'Rate Limited',
  throttled: 'Throttled',
};

export interface ReconciliationIssue {
  id: string;
  garageId: string;
  connectionId: string;
  branchId: string | null;
  issueType: ReconciliationIssueType;
  severity: ReconciliationSeverity;
  localRecordType: string | null;
  localRecordId: string | null;
  externalRecordType: string | null;
  externalRecordId: string | null;
  localValue: string | null;
  externalValue: string | null;
  description: string;
  resolutionNotes: string | null;
  resolvedBy: string | null;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SyncAttempt {
  id: string;
  garageId: string;
  syncItemId: string;
  attemptNumber: number;
  status: SyncAttemptStatus;
  httpStatus: number | null;
  providerRequestId: string | null;
  providerResponseSummary: string | null;
  errorCode: string | null;
  safeErrorBody: string | null;
  retryAfterSeconds: number | null;
  durationMs: number | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

export interface InitialSyncPreview {
  totalEligible: number;
  unmappedCustomers: number;
  totalGrossMinor: number;
  currency: string;
  dateRange: string;
  missingMappings: string[];
  canProceed: boolean;
}

export interface SupplierBillExport {
  id: string;
  garageId: string;
  connectionId: string;
  supplierInvoiceNumber: string;
  supplierId: string;
  purchaseOrderReference: string;
  goodsReceiptReference: string;
  netTotalMinor: number;
  vatTotalMinor: number;
  grossTotalMinor: number;
  issueDate: string;
  dueDate: string;
  lines: SupplierBillLine[];
}

export interface SupplierBillLine {
  description: string;
  quantity: number;
  unitPriceMinor: number;
  netTotalMinor: number;
  vatRateId: string;
  accountCode: string;
}

export interface XeroOrganisation {
  id: string;
  tenantId: string;
  organisationId?: string;
  authEventId?: string;
  tenantName?: string;
  tenantType?: string;
  createdDateUtc?: string;
}

export interface AccountingHealthData {
  totalConnections: number;
  activeConnections: number;
  erroredConnections: number;
  pausedConnections: number;
  totalSyncJobs: number;
  pendingSyncItems: number;
  failedSyncItems: number;
  openReconciliationIssues: number;
  providers: { xero: number; quickbooks_online: number; sage: number };
}

export interface AdminConnectionSummary {
  id: string;
  garageId: string;
  garageName: string | null;
  provider: string;
  status: string;
  externalOrganisationName: string | null;
  failedItems: number;
  openIssues: number;
}