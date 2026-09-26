// ---- Reporting & Analytics Types ----

export type ReportType =
  | 'financial'
  | 'vat'
  | 'workshop'
  | 'technicians'
  | 'quotes'
  | 'customers'
  | 'stock'
  | 'reminders'
  | 'receptionist'
  | 'exports';

export type DatePreset =
  | 'today'
  | 'this_week'
  | 'this_month'
  | 'last_month'
  | 'this_quarter'
  | 'this_year'
  | 'custom';

export type ExportFormat = 'csv' | 'excel_csv' | 'pdf';

export type ExportType =
  | 'sales_invoices'
  | 'invoice_line_items'
  | 'credit_notes'
  | 'payments'
  | 'payment_allocations'
  | 'refunds'
  | 'vat_summary'
  | 'customers_export'
  | 'suppliers'
  | 'parts_purchases'
  | 'stock_valuation'
  | 'aged_receivables'
  | 'accounting_pack';

export type DataQualitySeverity = 'critical' | 'warning' | 'info';

export type DataQualityStatus = 'open' | 'acknowledged' | 'resolved';

export type DataQualityIssueType =
  | 'missing_part_cost'
  | 'missing_labour_cost'
  | 'invoice_without_customer'
  | 'issued_invoice_invalid_totals'
  | 'payment_allocation_mismatch'
  | 'credit_note_exceeds_balance'
  | 'job_completed_without_invoice'
  | 'fitted_part_not_invoiced'
  | 'non_vat_garage_vat_invoice'
  | 'unknown_payment_method'
  | 'technician_timer_running'
  | 'vehicle_missing_mot_date'
  | 'vehicle_missing_service_date';

export interface DateRange {
  preset: DatePreset;
  startDate: string;
  endDate: string;
  comparisonEnabled: boolean;
  comparisonStartDate?: string;
  comparisonEndDate?: string;
}

// ---- Summary Cards ----

export interface ReportsSummary {
  netInvoicedRevenue: number;
  grossInvoicedRevenue: number;
  paymentsCollected: number;
  outstandingBalance: number;
  overdueBalance: number;
  grossProfitEstimate: number;
  jobsCompleted: number;
  averageInvoiceValue: number;
  quoteConversion: number;
  workshopUtilisation: number;
  // Comparison deltas
  netInvoicedRevenueDelta?: number;
  grossInvoicedRevenueDelta?: number;
  paymentsCollectedDelta?: number;
  outstandingBalanceDelta?: number;
  overdueBalanceDelta?: number;
  grossProfitEstimateDelta?: number;
  jobsCompletedDelta?: number;
  averageInvoiceValueDelta?: number;
  quoteConversionDelta?: number;
  workshopUtilisationDelta?: number;
  periodLabel: string;
  comparisonLabel?: string;
}

// ---- Financial Report ----

export interface FinancialReportData {
  period: DateRange;
  netInvoiceValue: number;
  vatCharged: number;
  grossInvoiceValue: number;
  creditNoteAdjustments: number;
  refundsIssued: number;
  paymentsReceived: number;
  outstandingBalances: number;
  overdueBalances: number;
  averageInvoiceValue: number;
  paidInvoices: number;
  unpaidInvoices: number;
  invoices?: Array<{
    id: string;
    invoiceNumber: string;
    customerName: string;
    issueDate: string;
    dueDate: string;
    netTotalMinor: number;
    vatTotalMinor: number;
    grossTotalMinor: number;
    amountPaidMinor: number;
    balanceDueMinor: number;
    status: string;
  }>;
  revenueByServiceType: Array<{ label: string; value: number; count: number }>;
  revenueByPaymentMethod: Array<{ label: string; value: number; count: number }>;
  revenueByCustomerType: Array<{ label: string; value: number; count: number }>;
  monthlyTrend: Array<{ month: string; net: number; gross: number; payments: number }>;
  comparison?: {
    netInvoiceValue: number;
    grossInvoiceValue: number;
    paymentsReceived: number;
    netInvoiceValueDelta: number;
    grossInvoiceValueDelta: number;
    paymentsReceivedDelta: number;
  };
}

export interface FinancialDrilldown {
  invoices: Array<{
    id: string;
    invoiceNumber: string;
    customerName: string;
    issueDate: string;
    dueDate: string;
    netTotalMinor: number;
    vatTotalMinor: number;
    grossTotalMinor: number;
    amountPaidMinor: number;
    balanceDueMinor: number;
    status: string;
  }>;
  total: number;
  page: number;
  totalPages: number;
}

// ---- VAT Report ----

export interface VATReportData {
  period: DateRange;
  garageVatRegistered: boolean;
  vatNumber?: string;
  netSalesByRate: Array<{
    vatRateBasisPoints: number;
    netTotalMinor: number;
    vatTotalMinor: number;
    grossTotalMinor: number;
    transactionCount: number;
  }>;
  creditNoteAdjustments: Array<{
    vatRateBasisPoints: number;
    netTotalMinor: number;
    vatTotalMinor: number;
  }>;
  totalOutputVAT: number;
  transactionsWithoutVAT: number;
  dataQualityWarnings: string[];
  includedInvoices: Array<{
    id: string;
    invoiceNumber: string;
    issueDate: string;
    netTotalMinor: number;
    vatTotalMinor: number;
    grossTotalMinor: number;
    vatRateBasisPoints: number;
  }>;
}

// ---- Workshop Report ----

export interface WorkshopReportData {
  period: DateRange;
  jobsOpened: number;
  jobsCompleted: number;
  jobsCarriedOver: number;
  averageJobCycleHours: number;
  averageTimeAwaitingApprovalHours: number;
  averageTimeAwaitingPartsHours: number;
  averageActiveLabourHours: number;
  bayUtilisationPercent: number;
  bookedHours: number;
  availableHours: number;
  comebacksCount: number;
  onTimeCompletionPercent: number;
  waitingJobsCount: number;
  vehiclesReadyCount: number;
  dailyWorkload: Array<{ date: string; opened: number; completed: number; booked: number }>;
  jobs: Array<{
    id: string;
    jobNumber: string;
    title: string;
    status: string;
    vehicleRegistration: string;
    customerName: string;
    openedAt: string;
    completedAt?: string;
    totalLabourMinutes: number;
  }>;
}

// ---- Technician Report ----

export interface TechnicianReportData {
  period: DateRange;
  technicians: Array<{
    memberId: string;
    memberName: string;
    assignedJobs: number;
    completedJobs: number;
    clockedProductiveMinutes: number;
    estimatedLabourMinutes: number;
    actualVsEstimatedPercent: number;
    productivityRatio: number;
    firstTimeCompletionPercent: number;
    outstandingJobCards: number;
    inspectionsCompleted: number;
    findingsRaised: number;
    approvedAdditionalWork: number;
    reworkCount: number;
  }>;
  disclaimer: string;
}

// ---- Quote Report ----

export interface QuoteReportData {
  period: DateRange;
  quotesCreated: number;
  quotesSent: number;
  quotesViewed: number;
  quotesApproved: number;
  quotesPartiallyApproved: number;
  quotesRejected: number;
  quotesExpired: number;
  quoteValueMinor: number;
  approvedValueMinor: number;
  conversionRate: number;
  conversionRateDefinition: string;
  averageApprovalHours: number;
  additionalWorkConversion: number;
  topDeclinedServices: Array<{ description: string; count: number }>;
  quotesAwaitingResponse: number;
  quotes: Array<{
    id: string;
    quoteNumber: string;
    title: string;
    status: string;
    customerName: string;
    netTotalMinor: number;
    createdAt: string;
    respondedAt?: string;
  }>;
}

// ---- Customer Report ----

export interface CustomerReportData {
  period: DateRange;
  newCustomers: number;
  returningCustomers: number;
  activeCustomers: number;
  oneVisitCustomers: number;
  repeatVisitRate: number;
  averageCustomerValueMinor: number;
  averageVehicleValueMinor: number;
  customersWithOutstanding: number;
  customersMotDue: number;
  customersServiceDue: number;
  reminderToBookingRate: number;
  dormantCustomers: number;
  portalAdoption: number;
  communicationOptOuts: number;
  customers: Array<{
    id: string;
    name: string;
    email?: string;
    phone?: string;
    visitCount: number;
    totalSpentMinor: number;
    lastVisit?: string;
    vehicleCount: number;
    outstandingBalanceMinor: number;
    motDueCount: number;
    serviceDueCount: number;
    portalActive: boolean;
  }>;
}

// ---- Stock Report ----

export interface StockReportData {
  period: DateRange;
  currentStockValueCostMinor: number;
  retailValueMinor: number;
  potentialMarginMinor: number;
  potentialMarginPercent: number;
  partsFitted: number;
  partsSold: number;
  partsReturned: number;
  stockAdjustments: number;
  wastageCount: number;
  lowStockItems: number;
  outOfStockItems: number;
  deadStockItems: number;
  fastMovingParts: Array<{ partId: string; sku: string; name: string; fittedCount: number; revenueMinor: number }>;
  supplierSpendMinor: number;
  purchaseOrderTotalMinor: number;
  unreceivedPOs: number;
  jobPartsNotInvoiced: number;
  partsWithMissingCost: number;
  partsWithMissingCostValueMinor: number;
  stockItems: Array<{
    partId: string;
    sku: string;
    name: string;
    category: string;
    onHand: number;
    reserved: number;
    available: number;
    costMinor: number;
    salePriceMinor: number;
    stockValueMinor: number;
  }>;
}

// ---- Reminder Report ----

export interface ReminderReportData {
  period: DateRange;
  motRemindersDue: number;
  serviceRemindersDue: number;
  messagesQueued: number;
  messagesDelivered: number;
  bouncesAndFailures: number;
  linksOpened: number;
  bookingRequestsCreated: number;
  confirmedBookings: number;
  reminderToBookingRate: number;
  suppressedContacts: number;
  customerOptOuts: number;
  reminderLinkedRevenueMinor: number;
  reminders: Array<{
    vehicleRegistration: string;
    customerName: string;
    reminderType: string;
    targetDate: string;
    status: string;
    bookingCreated: boolean;
    bookingId?: string;
  }>;
}

// ---- AI Receptionist Report ----

export interface ReceptionistReportData {
  period: DateRange;
  callsAnswered: number;
  callsMissed: number;
  callsTransferred: number;
  messagesTaken: number;
  bookingRequests: number;
  confirmedBookings: number;
  escalationsCount: number;
  averageDurationSeconds: number;
  afterHoursCalls: number;
  unmatchedCallers: number;
  estimatedProviderCostMinor: number;
  estimatedAICostMinor: number;
  commonCallReasons: Array<{ reason: string; count: number }>;
  humanFollowUpCompletion: number;
  calls: Array<{
    id: string;
    callerNumber: string;
    matchedCustomerName?: string;
    startedAt: string;
    durationSeconds: number;
    outcome: string;
    summary?: string;
  }>;
}

// ---- Exports ----

export interface ReportExportJob {
  id: string;
  garageId: string;
  reportType: string;
  format: ExportFormat;
  filterConfiguration: Record<string, any>;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  requestedBy?: string;
  requestedAt: string;
  startedAt?: string;
  completedAt?: string;
  expiresAt?: string;
  privateStoragePath?: string;
  rowCount?: number;
  errorCode?: string;
}

export interface ReportExportDownload {
  id: string;
  garageId: string;
  exportJobId: string;
  downloadedBy?: string;
  downloadedAt: string;
  ipHash?: string;
}

// ---- Saved Reports ----

export interface SavedReport {
  id: string;
  garageId: string;
  name: string;
  reportType: ReportType;
  filterConfiguration: {
    datePreset: DatePreset;
    startDate?: string;
    endDate?: string;
    comparisonEnabled?: boolean;
    statusFilters?: string[];
    technicianFilter?: string;
    serviceFilter?: string;
    paymentMethod?: string;
    chartPreference?: string;
  };
  createdBy?: string;
  isShared: boolean;
  createdAt: string;
  updatedAt: string;
}

// ---- Report Snapshots ----

export interface ReportSnapshot {
  id: string;
  garageId: string;
  reportType: ReportType;
  periodStart: string;
  periodEnd: string;
  calculationVersion: string;
  safeSummary: Record<string, any>;
  createdAt: string;
}

// ---- Data Quality ----

export interface DataQualityIssue {
  id: string;
  garageId: string;
  issueType: DataQualityIssueType;
  sourceTable: string;
  sourceRecordId: string;
  severity: DataQualitySeverity;
  status: DataQualityStatus;
  safeDescription: string;
  detectedAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
}

export const REPORT_TYPE_LABELS: Record<ReportType, string> = {
  financial: 'Financial Performance',
  vat: 'VAT Summary',
  workshop: 'Workshop Performance',
  technicians: 'Technician Productivity',
  quotes: 'Quote Conversion',
  customers: 'Customer Insights',
  stock: 'Stock & Parts',
  reminders: 'Reminder Performance',
  receptionist: 'AI Receptionist',
  exports: 'Accounting Exports',
};

export const DATE_PRESET_LABELS: Record<DatePreset, string> = {
  today: 'Today',
  this_week: 'This Week',
  this_month: 'This Month',
  last_month: 'Last Month',
  this_quarter: 'This Quarter',
  this_year: 'This Year',
  custom: 'Custom Range',
};

export const EXPORT_TYPE_LABELS: Record<ExportType, string> = {
  sales_invoices: 'Sales Invoices',
  invoice_line_items: 'Invoice Line Items',
  credit_notes: 'Credit Notes',
  payments: 'Payments',
  payment_allocations: 'Payment Allocations',
  refunds: 'Refunds',
  vat_summary: 'VAT Summary',
  customers_export: 'Customers',
  suppliers: 'Suppliers',
  parts_purchases: 'Parts Purchases',
  stock_valuation: 'Stock Valuation',
  aged_receivables: 'Aged Receivables',
  accounting_pack: 'Complete Accounting Pack',
};

export const EXPORT_FORMAT_LABELS: Record<ExportFormat, string> = {
  csv: 'CSV',
  excel_csv: 'Excel-ready CSV',
  pdf: 'PDF Summary',
};

export const DATA_QUALITY_ISSUE_LABELS: Record<DataQualityIssueType, string> = {
  missing_part_cost: 'Missing Part Cost',
  missing_labour_cost: 'Missing Labour Cost',
  invoice_without_customer: 'Invoice Without Customer',
  issued_invoice_invalid_totals: 'Issued Invoice Invalid Totals',
  payment_allocation_mismatch: 'Payment Allocation Mismatch',
  credit_note_exceeds_balance: 'Credit Note Exceeds Source Balance',
  job_completed_without_invoice: 'Job Completed Without Invoice',
  fitted_part_not_invoiced: 'Fitted Part Not Invoiced',
  non_vat_garage_vat_invoice: 'VAT on Non-VAT Garage Invoice',
  unknown_payment_method: 'Unknown Payment Method',
  technician_timer_running: 'Technician Timer Still Running',
  vehicle_missing_mot_date: 'Vehicle Missing MOT Date',
  vehicle_missing_service_date: 'Vehicle Missing Service Date',
};

export const SEVERITY_LABELS: Record<DataQualitySeverity, string> = {
  critical: 'Critical',
  warning: 'Warning',
  info: 'Info',
};