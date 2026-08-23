// ---- Analytics & KPI Types ----

export type MetricPermission =
  | 'view_operational_analytics'
  | 'view_finance_analytics'
  | 'view_costs'
  | 'view_margins'
  | 'compare_branches'
  | 'view_technician_metrics'
  | 'export_reports'
  | 'manage_targets';

export interface KpiDefinition {
  key: string;
  name: string;
  description: string;
  formula: string;
  sourceTables: string[];
  includedStatuses: string[];
  excludedStatuses: string[];
  dateField: string;
  updateFrequency: string;
  permissionRequired: MetricPermission;
}

export type TargetPeriodType = 'monthly' | 'quarterly';

export interface AnalyticsTarget {
  id: string;
  garage_id: string;
  branch_id?: string | null;
  target_name: string;
  target_description?: string | null;
  metric_key: string;
  target_value: number;
  currency?: string;
  period_type: TargetPeriodType;
  period_start: string;
  period_end: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface TargetWithProgress extends AnalyticsTarget {
  currentValue: number;
  percentComplete: number;
}

// ---- Dashboard data types ----

export interface OwnerDashboardData {
  period: { preset: string; start: string; end: string };
  branchId: string | null;
  kpis: {
    netRevenueMinor: number;
    netRevenueDelta: number | null;
    paymentsCollectedMinor: number;
    paymentsDelta: number | null;
    outstandingBalanceMinor: number;
    overdueBalanceMinor: number;
    jobsCompleted: number;
    jobsCompletedDelta: number | null;
    quotesCreated: number;
    quoteConversion: number;
    newCustomers: number;
    motVehiclesDue: number;
    serviceVehiclesDue: number;
    workshopUtilisation: number;
    averageInvoiceMinor: number;
  };
  weeklyTrend: Array<{
    week: string;
    label: string;
    netRevenueMinor: number;
    invoiceCount: number;
  }>;
  stockAlerts: { lowStock: number; outOfStock: number };
  reminders: { motDue: number; serviceDue: number };
  xeroSync: {
    connected: boolean;
    status: string;
    lastSyncAt: string | null;
    pendingItems: number;
    failedItems: number;
    openReconciliationIssues: number;
  };
  warnings: string[];
}

export interface WorkshopDashboardData {
  period: { preset: string; start: string; end: string };
  statusCounts: {
    bookedToday: number;
    checkedIn: number;
    inProgress: number;
    awaitingParts: number;
    awaitingApproval: number;
    overdue: number;
    readyForCollection: number;
    completedToday: number;
  };
  bayUtilisationPercent: number;
  bookedHours: number;
  availableHours: number;
  averageCycleHours: number;
  jobsOpened: number;
  jobsCompleted: number;
  jobs: Array<{
    id: string;
    jobNumber: string;
    title: string;
    status: string;
    openedAt: string;
    completedAt?: string;
  }>;
}

export interface FinanceDashboardData {
  period: { preset: string; start: string; end: string };
  summary: {
    issuedInvoiceValueMinor: number;
    netInvoiceValueMinor: number;
    vatChargedMinor: number;
    paymentsReceivedMinor: number;
    outstandingBalanceMinor: number;
    refundedValueMinor: number;
    creditNoteCount: number;
    labourSalesMinor: number;
    partsSalesMinor: number;
    partsCostMinor: number;
    grossMarginMinor: number;
    marginPercent: number;
    averageInvoiceMinor: number;
    paidCount: number;
    totalCount: number;
  };
  ageing: {
    currentMinor: number;
    days1to30Minor: number;
    days31to60Minor: number;
    days61to90Minor: number;
    days90PlusMinor: number;
  };
  monthlyTrend: Array<{
    month: string;
    netRevenueMinor: number;
    grossRevenueMinor: number;
    paymentsMinor: number;
    invoiceCount: number;
  }>;
  xeroSync: {
    pendingItems: number;
    openReconciliationIssues: number;
  };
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
  disclaimer: string;
}

export interface CustomerDashboardData {
  period: { preset: string; start: string; end: string };
  summary: {
    totalCustomers: number;
    newCustomers: number;
    returningCustomers: number;
    oneVisitCustomers: number;
    averageCustomerValueMinor: number;
    reminderConversionRate: number;
    dormantCustomers: number;
    communicationOptOuts: number;
  };
  customers: Array<{
    id: string;
    name: string;
    email?: string;
    visitCount: number;
    totalSpentMinor: number;
    lastVisit: string | null;
  }>;
}

export interface StockDashboardData {
  summary: {
    stockValueCostMinor: number;
    retailValueMinor: number;
    potentialMarginMinor: number;
    reservedValueMinor: number;
    lowStockItems: number;
    outOfStockItems: number;
    writeOffs: number;
    adjustments: number;
  };
  valuationMethod: string;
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

export interface BranchComparisonData {
  period: { preset: string; start: string; end: string };
  branches: Array<{
    branchId: string;
    branchName: string;
    bookings: number;
    completedJobs: number;
    invoiceValueMinor: number | null;
    paidValueMinor: number | null;
    averageInvoiceMinor: number | null;
    quoteConversion: number;
    utilisationPercent: number;
    outstandingMinor: number | null;
  }>;
  canSeeFinance: boolean;
  note: string;
}

// ---- Label maps ----

export const PERIOD_PRESETS = [
  'today', 'yesterday', 'this_week', 'last_week',
  'this_month', 'last_month', 'this_quarter', 'last_quarter',
  'this_year', 'last_year', 'last_30_days', 'last_90_days', 'custom',
] as const;
export type PeriodPreset = typeof PERIOD_PRESETS[number];

export const PERIOD_PRESET_LABELS: Record<PeriodPreset, string> = {
  today: 'Today',
  yesterday: 'Yesterday',
  this_week: 'This Week',
  last_week: 'Last Week',
  this_month: 'This Month',
  last_month: 'Last Month',
  this_quarter: 'This Quarter',
  last_quarter: 'Last Quarter',
  this_year: 'This Year',
  last_year: 'Last Year',
  last_30_days: 'Last 30 Days',
  last_90_days: 'Last 90 Days',
  custom: 'Custom',
};

export const TARGET_METRIC_LABELS: Record<string, string> = {
  net_revenue: 'Net Revenue',
  gross_revenue: 'Gross Revenue',
  payments_collected: 'Payments Collected',
  jobs_completed: 'Jobs Completed',
  quote_conversion: 'Quote Conversion Rate',
  average_invoice: 'Average Invoice Value',
  gross_margin: 'Gross Margin',
  customer_retention: 'Customer Retention',
  overdue_reduction: 'Overdue Balance',
  workshop_utilisation: 'Workshop Utilisation',
};

export const TARGET_PERIOD_LABELS: Record<TargetPeriodType, string> = {
  monthly: 'Monthly',
  quarterly: 'Quarterly',
};