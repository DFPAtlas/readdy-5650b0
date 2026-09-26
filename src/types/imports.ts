export type ImportType = 'customers' | 'vehicles' | 'suppliers' | 'stock';

export type BatchStatus =
  | 'uploaded'
  | 'parsing'
  | 'mapping_required'
  | 'validating'
  | 'ready'
  | 'importing'
  | 'completed'
  | 'failed'
  | 'cancelled'
  | 'rollback_partial'
  | 'rolled_back'
  | 'expired';

export type RowValidationStatus = 'pending' | 'valid' | 'warning' | 'error' | 'duplicate' | 'skipped';

export type ProposedAction = 'create' | 'link' | 'update' | 'skip' | 'needs_review';

export type ImportEventType =
  | 'uploaded'
  | 'parsed'
  | 'mapping_saved'
  | 'validated'
  | 'duplicate_resolved'
  | 'approved'
  | 'import_started'
  | 'import_completed'
  | 'import_failed'
  | 'rollback_requested'
  | 'rollback_completed'
  | 'source_file_deleted'
  | 'batch_cancelled'
  | 'batch_expired';

export interface ImportBatch {
  id: string;
  garage_id: string;
  import_type: ImportType;
  status: BatchStatus;
  original_filename: string;
  storage_path: string;
  file_checksum: string | null;
  file_size_bytes: number | null;
  uploaded_by_user_id: string | null;
  total_rows: number;
  valid_rows: number;
  warning_rows: number;
  invalid_rows: number;
  duplicate_rows: number;
  imported_rows: number;
  skipped_rows: number;
  created_records: number;
  linked_records: number;
  updated_records: number;
  started_at: string;
  validated_at: string | null;
  committed_at: string | null;
  failed_at: string | null;
  rolled_back_at: string | null;
  failure_category: string | null;
  failure_summary: string | null;
  mapping_config: Record<string, string> | null;
  parser_version: string;
  idempotency_key: string | null;
  created_at: string;
  updated_at: string;
  last_activity_at?: string | null;
}

export interface ImportRow {
  id: string;
  batch_id: string;
  garage_id: string;
  source_row_number: number;
  raw_data: Record<string, string>;
  normalised_data: Record<string, any> | null;
  validation_status: RowValidationStatus;
  warning_codes: string[];
  error_codes: string[];
  duplicate_match: any | null;
  proposed_action: ProposedAction;
  resolved_record_id: string | null;
  imported_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ImportEvent {
  id: string;
  batch_id: string;
  garage_id: string;
  event_type: ImportEventType;
  actor_user_id: string | null;
  safe_metadata: Record<string, any> | null;
  created_at: string;
}

export interface ImportDashboardData {
  batches: ImportBatch[];
  recentBatch: ImportBatch | null;
}

export interface BatchDetailData {
  batch: ImportBatch;
  rows: ImportRow[];
  events: ImportEvent[];
  summary: {
    total: number;
    valid: number;
    warning: number;
    error: number;
    duplicate: number;
    skipped: number;
    toCreate: number;
    toLink: number;
    toUpdate: number;
    toSkip: number;
  };
}

export interface ColumnMapping {
  sourceColumn: string;
  sampleValue: string;
  targetField: string | null;
  required: boolean;
  detectedType: string;
  mappingError: string | null;
}

export const IMPORT_TYPE_LABELS: Record<ImportType, string> = {
  customers: 'Customers',
  vehicles: 'Vehicles',
  suppliers: 'Suppliers',
  stock: 'Parts & Stock',
};

export const IMPORT_TYPE_ICONS: Record<ImportType, string> = {
  customers: 'ri-team-line',
  vehicles: 'ri-car-line',
  suppliers: 'ri-store-2-line',
  stock: 'ri-tools-line',
};

export const BATCH_STATUS_LABELS: Record<BatchStatus, string> = {
  uploaded: 'Uploaded',
  parsing: 'Parsing',
  mapping_required: 'Needs Mapping',
  validating: 'Validating',
  ready: 'Ready',
  importing: 'Importing',
  completed: 'Completed',
  failed: 'Failed',
  cancelled: 'Cancelled',
  rollback_partial: 'Partially Rolled Back',
  rolled_back: 'Rolled Back',
  expired: 'Expired',
};

export const BATCH_STATUS_COLORS: Record<BatchStatus, string> = {
  uploaded: 'bg-foreground-100 text-foreground-700',
  parsing: 'bg-secondary-100 text-secondary-700',
  mapping_required: 'bg-secondary-100 text-secondary-700',
  validating: 'bg-secondary-100 text-secondary-700',
  ready: 'bg-primary-100 text-primary-700',
  importing: 'bg-sky-100 text-sky-700',
  completed: 'bg-primary-500 text-background-50',
  failed: 'bg-accent-100 text-accent-700',
  cancelled: 'bg-foreground-200 text-foreground-600',
  rollback_partial: 'bg-secondary-100 text-secondary-700',
  rolled_back: 'bg-accent-500 text-background-50',
  expired: 'bg-foreground-200 text-foreground-500',
};

export const VALIDATION_STATUS_LABELS: Record<RowValidationStatus, string> = {
  pending: 'Pending',
  valid: 'Valid',
  warning: 'Warning',
  error: 'Error',
  duplicate: 'Duplicate',
  skipped: 'Skipped',
};

export const VALIDATION_STATUS_COLORS: Record<RowValidationStatus, string> = {
  pending: 'bg-foreground-100 text-foreground-600',
  valid: 'bg-primary-100 text-primary-700',
  warning: 'bg-secondary-100 text-secondary-700',
  error: 'bg-accent-100 text-accent-700',
  duplicate: 'bg-secondary-100 text-secondary-700',
  skipped: 'bg-foreground-200 text-foreground-500',
};

export const PROPOSED_ACTION_LABELS: Record<ProposedAction, string> = {
  create: 'Create New',
  link: 'Link to Existing',
  update: 'Update',
  skip: 'Skip',
  needs_review: 'Needs Review',
};

// ---- CSV Templates ----

export interface CsvTemplateField {
  name: string;
  required: boolean;
  description: string;
  example: string;
  type: string;
}

export interface CsvTemplate {
  type: ImportType;
  label: string;
  description: string;
  guidance: string[];
  fields: CsvTemplateField[];
}

export const CSV_TEMPLATES: Record<ImportType, CsvTemplate> = {
  customers: {
    type: 'customers',
    label: 'Customers',
    description: 'Import your existing customers into GarageFlow.',
    guidance: [
      'Use UTF-8 encoding.',
      'Remove the example row (row 2) before importing.',
      'For individual customers, provide First Name and Last Name. For business customers, provide Business Name.',
      'Email addresses will be normalised (lowercased) for duplicate detection.',
      'Postcodes will be normalised for display consistency.',
      'Date format: YYYY-MM-DD (e.g. 2025-06-15).',
      'For Yes/No fields, use: yes, no, true, false, y, n, 1, 0.',
      'Max 5000 rows per import. Max file size: 10MB.',
    ],
    fields: [
      { name: 'external_reference', required: false, description: 'Your existing reference/code for this customer', example: 'CUST-001', type: 'text' },
      { name: 'customer_type', required: true, description: 'individual or business', example: 'individual', type: 'text' },
      { name: 'title', required: false, description: 'Mr, Mrs, Ms, Dr etc.', example: 'Mr', type: 'text' },
      { name: 'first_name', required: false, description: 'First name (required for individuals)', example: 'John', type: 'text' },
      { name: 'last_name', required: false, description: 'Last name (required for individuals)', example: 'Smith', type: 'text' },
      { name: 'business_name', required: false, description: 'Business name (required for business customers)', example: 'ABC Logistics Ltd', type: 'text' },
      { name: 'email', required: false, description: 'Email address', example: 'john@example.com', type: 'text' },
      { name: 'telephone', required: false, description: 'Main telephone number', example: '020 7946 0000', type: 'text' },
      { name: 'mobile', required: false, description: 'Mobile number', example: '07700 900000', type: 'text' },
      { name: 'address_line1', required: false, description: 'Street address', example: '42 High Street', type: 'text' },
      { name: 'address_line2', required: false, description: 'Address line 2 (optional)', example: '', type: 'text' },
      { name: 'town_city', required: false, description: 'Town or city', example: 'Manchester', type: 'text' },
      { name: 'county', required: false, description: 'County', example: 'Greater Manchester', type: 'text' },
      { name: 'postcode', required: false, description: 'UK postcode', example: 'M1 1AA', type: 'text' },
      { name: 'notes', required: false, description: 'Internal notes', example: 'Regular customer since 2022', type: 'text' },
      { name: 'marketing_consent', required: false, description: 'Marketing consent (yes/no). Only include if you have valid evidence.', example: 'no', type: 'text' },
      { name: 'created_date', required: false, description: 'Date first added to your system (YYYY-MM-DD)', example: '2024-03-15', type: 'text' },
    ],
  },
  vehicles: {
    type: 'vehicles',
    label: 'Vehicles',
    description: 'Import vehicles linked to your existing or newly imported customers.',
    guidance: [
      'Use UTF-8 encoding.',
      'Remove the example row (row 2) before importing.',
      'A valid UK registration number OR VIN is required for each vehicle.',
      'The customer_external_reference must match an existing customer\'s external_reference in your garage or an external_reference in the same import file (customers are processed first).',
      'Registrations will be normalised (uppercase, no spaces) for matching.',
      'Date format: YYYY-MM-DD.',
      'Mileage must be a non-negative whole number.',
      'Year should be a 4-digit year (e.g. 2019).',
      'For Yes/No fields: yes, no, true, false, y, n, 1, 0.',
      'Max 5000 rows per import. Max file size: 10MB.',
    ],
    fields: [
      { name: 'external_reference', required: false, description: 'Your existing reference for this vehicle', example: 'VEH-001', type: 'text' },
      { name: 'customer_external_reference', required: true, description: 'Matches the customer external_reference field', example: 'CUST-001', type: 'text' },
      { name: 'registration', required: false, description: 'UK registration plate (required if no VIN)', example: 'AB12 CDE', type: 'text' },
      { name: 'vin', required: false, description: 'Vehicle Identification Number (required if no registration)', example: 'WVWZZZ3CZ8E123456', type: 'text' },
      { name: 'make', required: false, description: 'Vehicle manufacturer', example: 'Ford', type: 'text' },
      { name: 'model', required: false, description: 'Vehicle model', example: 'Focus', type: 'text' },
      { name: 'variant', required: false, description: 'Trim level or variant', example: 'Zetec', type: 'text' },
      { name: 'fuel_type', required: false, description: 'petrol, diesel, electric, hybrid, plug_in_hybrid, other', example: 'petrol', type: 'text' },
      { name: 'transmission', required: false, description: 'manual, automatic, semi_automatic', example: 'manual', type: 'text' },
      { name: 'colour', required: false, description: 'Vehicle colour', example: 'Silver', type: 'text' },
      { name: 'year', required: false, description: '4-digit year of manufacture', example: '2019', type: 'number' },
      { name: 'mileage', required: false, description: 'Current mileage (if known)', example: '45000', type: 'number' },
      { name: 'mot_due_date', required: false, description: 'MOT expiry date (YYYY-MM-DD)', example: '2025-08-15', type: 'text' },
      { name: 'service_due_date', required: false, description: 'Next service due date (YYYY-MM-DD)', example: '2025-06-01', type: 'text' },
      { name: 'notes', required: false, description: 'Internal notes', example: 'Fleet vehicle - Sales dept', type: 'text' },
    ],
  },
  suppliers: {
    type: 'suppliers',
    label: 'Suppliers',
    description: 'Import your parts and service suppliers.',
    guidance: [
      'Use UTF-8 encoding.',
      'Remove the example row (row 2) before importing.',
      'Supplier name is required.',
      'Account reference and telephone numbers are stored as text — leading zeros are preserved.',
      'Duplicate detection uses normalised supplier name, account reference, and email.',
      'For Yes/No fields: yes, no, true, false, y, n, 1, 0.',
      'Max 2000 rows per import. Max file size: 5MB.',
    ],
    fields: [
      { name: 'external_reference', required: false, description: 'Your existing reference for this supplier', example: 'SUP-001', type: 'text' },
      { name: 'supplier_name', required: true, description: 'Supplier business name', example: 'AutoParts UK Ltd', type: 'text' },
      { name: 'contact_name', required: false, description: 'Primary contact person', example: 'Sarah Jones', type: 'text' },
      { name: 'email', required: false, description: 'Contact email address', example: 'orders@autopartsuk.co.uk', type: 'text' },
      { name: 'telephone', required: false, description: 'Contact telephone', example: '0161 496 0000', type: 'text' },
      { name: 'account_reference', required: false, description: 'Your account number with this supplier', example: 'ACC-0042', type: 'text' },
      { name: 'address_line1', required: false, description: 'Street address', example: '3 Trading Estate', type: 'text' },
      { name: 'address_line2', required: false, description: 'Address line 2', example: '', type: 'text' },
      { name: 'town_city', required: false, description: 'Town or city', example: 'Birmingham', type: 'text' },
      { name: 'postcode', required: false, description: 'UK postcode', example: 'B2 4QA', type: 'text' },
      { name: 'website', required: false, description: 'Supplier website', example: 'www.autopartsuk.co.uk', type: 'text' },
      { name: 'notes', required: false, description: 'Internal notes', example: 'Preferred supplier for OEM parts', type: 'text' },
    ],
  },
  stock: {
    type: 'stock',
    label: 'Parts & Stock',
    description: 'Import your parts catalogue and current stock levels.',
    guidance: [
      'Use UTF-8 encoding.',
      'Remove the example row (row 2) before importing.',
      'SKU/Part Number is required and must be unique within your garage.',
      'The supplier_external_reference is optional — leave blank if the part has no preferred supplier.',
      'If supplier_external_reference is provided, it must match an existing supplier\'s external_reference in your garage or in the same import file (suppliers are processed first).',
      'Cost price and sale price are in GBP (£). Do not include currency symbols.',
      'Quantity should be a whole number. Decimal quantities (e.g. 2.5 for litres) are not supported — enter quantity in your smallest stock unit.',
      'For active status: yes, no, true, false, y, n, 1, 0.',
      'Max 5000 rows per import. Max file size: 10MB.',
    ],
    fields: [
      { name: 'external_reference', required: false, description: 'Your existing reference for this part', example: 'PRT-001', type: 'text' },
      { name: 'sku', required: true, description: 'Part number or SKU (unique in your garage)', example: 'OIL-5W30-5L', type: 'text' },
      { name: 'description', required: true, description: 'Part description/name', example: '5W30 Fully Synthetic Oil 5L', type: 'text' },
      { name: 'supplier_external_reference', required: false, description: 'Matches the supplier external_reference field', example: 'SUP-001', type: 'text' },
      { name: 'manufacturer', required: false, description: 'Part manufacturer', example: 'Castrol', type: 'text' },
      { name: 'location_bin', required: false, description: 'Storage location/bin code', example: 'A-03-02', type: 'text' },
      { name: 'quantity_on_hand', required: false, description: 'Current stock quantity', example: '24', type: 'number' },
      { name: 'reorder_level', required: false, description: 'Minimum stock level before reorder', example: '5', type: 'number' },
      { name: 'cost_price', required: false, description: 'Unit cost price in GBP (excl. VAT)', example: '12.50', type: 'number' },
      { name: 'sale_price', required: false, description: 'Unit sale price in GBP (excl. VAT)', example: '24.99', type: 'number' },
      { name: 'vat_rate', required: false, description: 'VAT rate: standard, reduced, zero, exempt', example: 'standard', type: 'text' },
      { name: 'barcode', required: false, description: 'Barcode or EAN', example: '5012345678900', type: 'text' },
      { name: 'active', required: false, description: 'Active status (yes/no)', example: 'yes', type: 'text' },
    ],
  },
};

export function generateCsvContent(template: CsvTemplate): string {
  const header = template.fields.map(f => f.name).join(',');
  const example = template.fields.map(f => `"${f.example}"`).join(',');
  return `${header}\n${example}`;
}

export function generateCsvFilename(type: ImportType): string {
  return `garageflow_${type}_import_template.csv`;
}

// ---- MAPPING DEFAULTS ----

export const TARGET_FIELDS: Record<ImportType, { field: string; label: string; required: boolean; type: string }[]> = {
  customers: [
    { field: 'external_reference', label: 'External Reference', required: false, type: 'text' },
    { field: 'customer_type', label: 'Customer Type', required: true, type: 'select:individual,business' },
    { field: 'title', label: 'Title', required: false, type: 'text' },
    { field: 'first_name', label: 'First Name', required: false, type: 'text' },
    { field: 'last_name', label: 'Last Name', required: false, type: 'text' },
    { field: 'business_name', label: 'Business Name', required: false, type: 'text' },
    { field: 'email', label: 'Email', required: false, type: 'text' },
    { field: 'telephone', label: 'Telephone', required: false, type: 'text' },
    { field: 'mobile', label: 'Mobile', required: false, type: 'text' },
    { field: 'address_line1', label: 'Address Line 1', required: false, type: 'text' },
    { field: 'address_line2', label: 'Address Line 2', required: false, type: 'text' },
    { field: 'town_city', label: 'Town/City', required: false, type: 'text' },
    { field: 'county', label: 'County', required: false, type: 'text' },
    { field: 'postcode', label: 'Postcode', required: false, type: 'text' },
    { field: 'notes', label: 'Notes', required: false, type: 'text' },
    { field: 'marketing_consent', label: 'Marketing Consent', required: false, type: 'boolean' },
    { field: 'created_date', label: 'Created Date', required: false, type: 'date' },
  ],
  vehicles: [
    { field: 'external_reference', label: 'External Reference', required: false, type: 'text' },
    { field: 'customer_external_reference', label: 'Customer External Reference', required: true, type: 'text' },
    { field: 'registration', label: 'Registration', required: false, type: 'text' },
    { field: 'vin', label: 'VIN', required: false, type: 'text' },
    { field: 'make', label: 'Make', required: false, type: 'text' },
    { field: 'model', label: 'Model', required: false, type: 'text' },
    { field: 'variant', label: 'Variant', required: false, type: 'text' },
    { field: 'fuel_type', label: 'Fuel Type', required: false, type: 'select:petrol,diesel,electric,hybrid,plug_in_hybrid,other' },
    { field: 'transmission', label: 'Transmission', required: false, type: 'select:manual,automatic,semi_automatic' },
    { field: 'colour', label: 'Colour', required: false, type: 'text' },
    { field: 'year', label: 'Year', required: false, type: 'number' },
    { field: 'mileage', label: 'Mileage', required: false, type: 'number' },
    { field: 'mot_due_date', label: 'MOT Due Date', required: false, type: 'date' },
    { field: 'service_due_date', label: 'Service Due Date', required: false, type: 'date' },
    { field: 'notes', label: 'Notes', required: false, type: 'text' },
  ],
  suppliers: [
    { field: 'external_reference', label: 'External Reference', required: false, type: 'text' },
    { field: 'supplier_name', label: 'Supplier Name', required: true, type: 'text' },
    { field: 'contact_name', label: 'Contact Name', required: false, type: 'text' },
    { field: 'email', label: 'Email', required: false, type: 'text' },
    { field: 'telephone', label: 'Telephone', required: false, type: 'text' },
    { field: 'account_reference', label: 'Account Reference', required: false, type: 'text' },
    { field: 'address_line1', label: 'Address Line 1', required: false, type: 'text' },
    { field: 'address_line2', label: 'Address Line 2', required: false, type: 'text' },
    { field: 'town_city', label: 'Town/City', required: false, type: 'text' },
    { field: 'postcode', label: 'Postcode', required: false, type: 'text' },
    { field: 'website', label: 'Website', required: false, type: 'text' },
    { field: 'notes', label: 'Notes', required: false, type: 'text' },
  ],
  stock: [
    { field: 'external_reference', label: 'External Reference', required: false, type: 'text' },
    { field: 'sku', label: 'SKU / Part Number', required: true, type: 'text' },
    { field: 'description', label: 'Description', required: true, type: 'text' },
    { field: 'supplier_external_reference', label: 'Supplier External Reference', required: false, type: 'text' },
    { field: 'manufacturer', label: 'Manufacturer', required: false, type: 'text' },
    { field: 'location_bin', label: 'Location / Bin', required: false, type: 'text' },
    { field: 'quantity_on_hand', label: 'Quantity On Hand', required: false, type: 'number' },
    { field: 'reorder_level', label: 'Reorder Level', required: false, type: 'number' },
    { field: 'cost_price', label: 'Cost Price (£)', required: false, type: 'number' },
    { field: 'sale_price', label: 'Sale Price (£)', required: false, type: 'number' },
    { field: 'vat_rate', label: 'VAT Rate', required: false, type: 'select:standard,reduced,zero,exempt' },
    { field: 'barcode', label: 'Barcode', required: false, type: 'text' },
    { field: 'active', label: 'Active', required: false, type: 'boolean' },
  ],
};