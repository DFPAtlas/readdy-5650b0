// Payment-related types for Phase 7I — Stripe Connect & Customer Payments

export type StripeConnectEnvironment = 'test' | 'live';

export interface GaragePaymentAccountV2 {
  id: string;
  garageId: string;
  stripeConnectedAccountId?: string | null;
  stripeEnvironment: StripeConnectEnvironment;
  stripeOnboardingComplete: boolean;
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
  // Accounts v2 fields
  dashboardConfiguration?: string | null;
  feeCollectionResponsibility?: string | null;
  negativeBalanceLiability?: string | null;
  merchantConfigurationStatus?: string | null;
  cardPaymentCapabilityStatus?: string | null;
  payoutReadinessStatus?: string | null;
  currentlyDueRequirements?: string[] | null;
  disabledReason?: string | null;
  lastStripeSyncAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StripeConnectStatus {
  connected: boolean;
  accountId?: string;
  cardPaymentsActive: boolean;
  payoutsReady: boolean;
  onboardingComplete: boolean;
  currentlyDue: string[];
  disabledReason?: string | null;
  environment: StripeConnectEnvironment;
  chargesEnabled: boolean;
}

export interface StripeOnboardingResult {
  clientSecret: string;
  accountId: string;
}

export interface CustomerCheckoutResult {
  url: string;
  sessionId: string;
  paymentId: string;
  amountMinor: number;
}

export interface PaymentTokenResult {
  token: string;
  expiresAt: string;
}

export interface RefundResult {
  refundId: string;
  amountMinor: number;
  status: string;
}

export interface ReconciliationResult {
  exceptionsFound: number;
}

export type PaymentType = 'full' | 'deposit' | 'part_payment';

export type ReconciliationExceptionType =
  | 'missing_local_payment'
  | 'amount_mismatch'
  | 'status_mismatch'
  | 'refund_mismatch'
  | 'duplicate_reference'
  | 'pending_too_long';

export type ReconciliationExceptionStatus = 'open' | 'resolved' | 'ignored';

export interface ReconciliationException {
  id: string;
  garageId: string;
  exceptionType: ReconciliationExceptionType;
  stripeObjectType?: string | null;
  stripeObjectId?: string | null;
  localReferenceType?: string | null;
  localReferenceId?: string | null;
  expectedAmountMinor?: number | null;
  actualAmountMinor?: number | null;
  expectedStatus?: string | null;
  actualStatus?: string | null;
  description: string;
  status: ReconciliationExceptionStatus;
  assignedTo?: string | null;
  resolvedAt?: string | null;
  resolutionNotes?: string | null;
  lastCheckedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

// Invoice payment timeline entry
export interface PaymentTimelineEntry {
  id: string;
  type: 'payment' | 'refund' | 'dispute' | 'token_generated' | 'token_revoked' | 'token_viewed' | 'checkout_created';
  amountMinor?: number;
  status: string;
  description: string;
  reference?: string;
  createdAt: string;
}

export const RECONCILIATION_EXCEPTION_LABELS: Record<ReconciliationExceptionType, string> = {
  missing_local_payment: 'Missing Local Payment',
  amount_mismatch: 'Amount Mismatch',
  status_mismatch: 'Status Mismatch',
  refund_mismatch: 'Refund Mismatch',
  duplicate_reference: 'Duplicate Reference',
  pending_too_long: 'Pending Too Long',
};

export const RECONCILIATION_EXCEPTION_STATUS_LABELS: Record<ReconciliationExceptionStatus, string> = {
  open: 'Open',
  resolved: 'Resolved',
  ignored: 'Ignored',
};