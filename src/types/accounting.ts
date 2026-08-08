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
  connected: 'bg-green-100 text-green-800',
  reauthorisation_required: 'bg-amber-100 text-amber-800',
  token_refresh_failed: 'bg-red-100 text-red-800',
  configuration_incomplete: 'bg-orange-100 text-orange-800',
  sync_paused: 'bg-amber-100 text-amber-800',
  connection_error: 'bg-red-100 text-red-800',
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
  connectedBy: string | null;
  isAvailable: boolean;
  unavailableReason?: string;
}