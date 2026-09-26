// GarageFlow Onboarding Wizard Types

export type OnboardingStatus = 'not_started' | 'in_progress' | 'blocked' | 'completed';

export type OnboardingStepKey =
  | 'welcome'
  | 'garage_details'
  | 'opening_hours'
  | 'workshop_setup'
  | 'services_labour'
  | 'job_invoice_numbering'
  | 'tax_payments'
  | 'customer_comms'
  | 'staff_setup'
  | 'existing_data'
  | 'integrations'
  | 'review_activate';

export type OnboardingStepStatus = 'not_started' | 'in_progress' | 'completed' | 'skipped' | 'needs_attention';

export interface DayHours {
  open: boolean;
  openTime: string;
  closeTime: string;
  lunchStart?: string;
  lunchEnd?: string;
  notes?: string;
}

export interface OpeningHours {
  monday: DayHours;
  tuesday: DayHours;
  wednesday: DayHours;
  thursday: DayHours;
  friday: DayHours;
  saturday: DayHours;
  sunday: DayHours;
  bankHolidayHandling: 'closed' | 'by_appointment' | 'normal';
}

export interface WorkshopBay {
  id: string;
  name: string;
  isMotBay: boolean;
}

export interface ServiceConfig {
  id: string;
  name: string;
  defaultDuration: number;
  defaultLabourPrice: number;
  vatRate: number;
  customerBookable: boolean;
  active: boolean;
  category: string;
}

export interface NumberingConfig {
  jobNumberPrefix: string;
  jobStartingNumber: number;
  invoiceNumberPrefix: string;
  invoiceStartingNumber: number;
  quoteNumberPrefix: string;
  creditNotePrefix: string;
  numberPadding: number;
  resetAnnually: boolean;
}

export interface TaxPaymentConfig {
  vatRegistered: boolean;
  vatNumber: string;
  defaultVatRate: number;
  labourVatTreatment: 'standard' | 'exempt' | 'zero_rated';
  partsVatTreatment: 'standard' | 'exempt' | 'zero_rated';
  acceptedPaymentMethods: string[];
  paymentTerms: string;
  depositPreference: 'none' | 'percentage' | 'fixed';
  depositValue: number;
  invoiceDueDays: number;
  bankTransferInstructions: string;
  onlinePaymentsEnabled: boolean;
}

export interface CommunicationPref {
  type: string;
  label: string;
  emailEnabled: boolean;
  smsEnabled: boolean;
  defaultTiming: string;
  previewText: string;
}

export interface StaffInvite {
  id: string;
  name: string;
  email: string;
  role: string;
  technicianId?: string;
  locationId?: string;
}

export interface IntegrationCard {
  key: string;
  name: string;
  category: string;
  description: string;
  status: 'available' | 'connected' | 'not_connected' | 'requires_setup' | 'coming_later';
  iconName: string;
  setupPath?: string;
}

export interface GarageOnboardingData {
  id: string;
  garage_id: string;
  current_step: OnboardingStepKey;
  status: OnboardingStatus;
  started_at: string | null;
  last_activity_at: string;
  completed_at: string | null;
  completed_by_user_id: string | null;
  version: number;
  blocked_reason: string | null;
}

export interface GarageOnboardingStep {
  id: string;
  garage_id: string;
  step_key: OnboardingStepKey;
  status: OnboardingStepStatus;
  started_at: string | null;
  completed_at: string | null;
  completed_by_user_id: string | null;
  validation_version: number;
  metadata: Record<string, any> | null;
}

export interface OnboardingEvent {
  id: string;
  garage_id: string;
  event_type: string;
  from_step: string | null;
  to_step: string | null;
  actor_user_id: string | null;
  safe_metadata: Record<string, any> | null;
  created_at: string;
}

// Step data types
export interface GarageDetailsData {
  legalName: string;
  tradingName: string;
  contactFirstName: string;
  contactLastName: string;
  workEmail: string;
  telephone: string;
  website: string;
  companyNumber: string;
  vatRegistered: boolean;
  vatNumber: string;
  addressLine1: string;
  addressLine2: string;
  townCity: string;
  county: string;
  postcode: string;
  timezone: string;
  currency: string;
}

export interface WorkshopSetupData {
  bays: WorkshopBay[];
  numberOfTechnicians: number;
  numberOfServiceAdvisers: number;
  defaultAppointmentDuration: number;
  planningInterval: number;
  maxConcurrentBookings: number;
}

export interface ServicesLabourData {
  hourlyLabourRate: number;
  services: ServiceConfig[];
}

export interface StaffSetupData {
  invites: StaffInvite[];
}

export interface ExistingDataChoice {
  choice: 'empty' | 'import_later' | 'assisted_migration' | 'sample_data';
  hasSampleData: boolean;
}

export interface IntegrationsData {
  integrations: IntegrationCard[];
}

export interface ReviewData {
  steps: { key: OnboardingStepKey; label: string; status: 'complete' | 'skipped' | 'attention' | 'incomplete'; detail: string }[];
}

export interface FullOnboardingState {
  onboarding: GarageOnboardingData | null;
  steps: GarageOnboardingStep[];
  events: OnboardingEvent[];
  garageName: string;
  isFoundingGarage: boolean;
}

// Step configuration
export interface OnboardingStepConfig {
  key: OnboardingStepKey;
  label: string;
  description: string;
  required: boolean;
  estimatedMinutes: number;
}

export const ONBOARDING_STEPS: OnboardingStepConfig[] = [
  { key: 'welcome', label: 'Welcome', description: 'Setup overview', required: true, estimatedMinutes: 1 },
  { key: 'garage_details', label: 'Garage Details', description: 'Business information', required: true, estimatedMinutes: 3 },
  { key: 'opening_hours', label: 'Opening Hours', description: 'Working hours', required: true, estimatedMinutes: 2 },
  { key: 'workshop_setup', label: 'Workshop', description: 'Bays & capacity', required: true, estimatedMinutes: 3 },
  { key: 'services_labour', label: 'Services & Labour', description: 'What you offer', required: true, estimatedMinutes: 5 },
  { key: 'job_invoice_numbering', label: 'Numbering', description: 'Job & invoice numbers', required: true, estimatedMinutes: 2 },
  { key: 'tax_payments', label: 'Tax & Payments', description: 'VAT & payment settings', required: true, estimatedMinutes: 3 },
  { key: 'customer_comms', label: 'Communications', description: 'Customer messaging', required: true, estimatedMinutes: 2 },
  { key: 'staff_setup', label: 'Staff', description: 'Invite your team', required: false, estimatedMinutes: 2 },
  { key: 'existing_data', label: 'Data', description: 'Import or start fresh', required: false, estimatedMinutes: 1 },
  { key: 'integrations', label: 'Integrations', description: 'Connect services', required: false, estimatedMinutes: 2 },
  { key: 'review_activate', label: 'Review & Activate', description: 'Confirm setup', required: true, estimatedMinutes: 2 },
];

export const REQUIRED_STEPS: OnboardingStepKey[] = ONBOARDING_STEPS.filter((step) => step.required).map((step) => step.key);

export const STEP_LABELS: Record<OnboardingStepKey, string> = {
  welcome: 'Welcome',
  garage_details: 'Garage Details',
  opening_hours: 'Opening Hours',
  workshop_setup: 'Workshop Setup',
  services_labour: 'Services & Labour',
  job_invoice_numbering: 'Job & Invoice Numbering',
  tax_payments: 'Tax & Payments',
  customer_comms: 'Customer Communications',
  staff_setup: 'Staff Setup',
  existing_data: 'Existing Data',
  integrations: 'Integrations',
  review_activate: 'Review & Activate',
};

export const ONBOARDING_STATUS_LABELS: Record<OnboardingStatus, string> = {
  not_started: 'Not Started',
  in_progress: 'In Progress',
  blocked: 'Blocked',
  completed: 'Completed',
};

export const ONBOARDING_STATUS_COLORS: Record<OnboardingStatus, string> = {
  not_started: 'bg-foreground-100 text-foreground-600',
  in_progress: 'bg-secondary-100 text-secondary-700',
  blocked: 'bg-accent-100 text-accent-700',
  completed: 'bg-primary-100 text-primary-700',
};

export const STEP_STATUS_COLORS: Record<OnboardingStepStatus, string> = {
  not_started: 'bg-foreground-100 text-foreground-500',
  in_progress: 'bg-secondary-100 text-secondary-700',
  completed: 'bg-primary-100 text-primary-700',
  skipped: 'bg-background-100 text-foreground-500',
  needs_attention: 'bg-accent-100 text-accent-700',
};

export const DEFAULT_SERVICES: ServiceConfig[] = [
  { id: 'srv-1', name: 'Diagnostics', defaultDuration: 60, defaultLabourPrice: 60, vatRate: 20, customerBookable: true, active: true, category: 'diagnostics' },
  { id: 'srv-2', name: 'Interim Service', defaultDuration: 90, defaultLabourPrice: 90, vatRate: 20, customerBookable: true, active: true, category: 'servicing' },
  { id: 'srv-3', name: 'Full Service', defaultDuration: 180, defaultLabourPrice: 180, vatRate: 20, customerBookable: true, active: true, category: 'servicing' },
  { id: 'srv-4', name: 'MOT Preparation', defaultDuration: 30, defaultLabourPrice: 30, vatRate: 20, customerBookable: true, active: true, category: 'mot' },
  { id: 'srv-5', name: 'MOT Test', defaultDuration: 45, defaultLabourPrice: 55, vatRate: 20, customerBookable: true, active: false, category: 'mot' },
  { id: 'srv-6', name: 'Brakes', defaultDuration: 120, defaultLabourPrice: 120, vatRate: 20, customerBookable: true, active: true, category: 'mechanical' },
  { id: 'srv-7', name: 'Tyres', defaultDuration: 60, defaultLabourPrice: 60, vatRate: 20, customerBookable: true, active: true, category: 'mechanical' },
  { id: 'srv-8', name: 'Exhausts', defaultDuration: 90, defaultLabourPrice: 90, vatRate: 20, customerBookable: true, active: true, category: 'mechanical' },
  { id: 'srv-9', name: 'Batteries', defaultDuration: 30, defaultLabourPrice: 30, vatRate: 20, customerBookable: true, active: true, category: 'mechanical' },
  { id: 'srv-10', name: 'Air Conditioning', defaultDuration: 90, defaultLabourPrice: 90, vatRate: 20, customerBookable: true, active: true, category: 'mechanical' },
  { id: 'srv-11', name: 'Electrical Repairs', defaultDuration: 120, defaultLabourPrice: 120, vatRate: 20, customerBookable: true, active: true, category: 'mechanical' },
  { id: 'srv-12', name: 'General Mechanical Repair', defaultDuration: 120, defaultLabourPrice: 120, vatRate: 20, customerBookable: true, active: true, category: 'mechanical' },
];

export const DEFAULT_COMMUNICATION_PREFS: CommunicationPref[] = [
  { type: 'booking_confirmation', label: 'Booking Confirmation', emailEnabled: true, smsEnabled: false, defaultTiming: 'Immediately', previewText: 'Your booking at {garage_name} has been confirmed for {date} at {time}.' },
  { type: 'appointment_reminder', label: 'Appointment Reminder', emailEnabled: true, smsEnabled: false, defaultTiming: '24 hours before', previewText: 'Reminder: Your appointment at {garage_name} is tomorrow at {time}.' },
  { type: 'vehicle_ready', label: 'Vehicle Ready', emailEnabled: true, smsEnabled: false, defaultTiming: 'Immediately', previewText: 'Your vehicle {registration} is ready for collection from {garage_name}.' },
  { type: 'quote_approval', label: 'Quote Approval Request', emailEnabled: true, smsEnabled: false, defaultTiming: 'Immediately', previewText: 'Your quote is ready for review — approve online or contact us.' },
  { type: 'invoice_notification', label: 'Invoice Notification', emailEnabled: true, smsEnabled: false, defaultTiming: 'Immediately', previewText: 'Your invoice #{number} from {garage_name} is now available.' },
  { type: 'payment_receipt', label: 'Payment Receipt', emailEnabled: true, smsEnabled: false, defaultTiming: 'Immediately', previewText: 'Payment of {amount} has been received — thank you.' },
  { type: 'mot_reminder', label: 'MOT Reminder', emailEnabled: true, smsEnabled: false, defaultTiming: '28 days before', previewText: 'Your MOT expires on {date}. Book now at {garage_name}.' },
  { type: 'service_reminder', label: 'Service Reminder', emailEnabled: true, smsEnabled: false, defaultTiming: '14 days before', previewText: 'Your {vehicle} is due a service. Book online at {garage_name}.' },
  { type: 'job_update', label: 'Job Update', emailEnabled: true, smsEnabled: false, defaultTiming: 'On status change', previewText: 'Update on your {vehicle}: {status}.' },
];

export const DEFAULT_INTEGRATIONS: IntegrationCard[] = [
  { key: 'stripe', name: 'Stripe Payments', category: 'Online payments', description: 'Accept card payments online and in-person', status: 'not_connected', iconName: 'ri-bank-card-line', setupPath: '/dashboard/settings/payments' },
  { key: 'xero', name: 'Xero', category: 'Accounting', description: 'Sync invoices and payments with Xero', status: 'not_connected', iconName: 'ri-file-list-3-line', setupPath: '/dashboard/settings/integrations/xero' },
  { key: 'email', name: 'Email Delivery', category: 'Email', description: 'Send transactional and marketing emails', status: 'not_connected', iconName: 'ri-mail-send-line' },
  { key: 'sms', name: 'SMS', category: 'SMS', description: 'Send text reminders to customers', status: 'coming_later', iconName: 'ri-chat-1-line' },
  { key: 'parts_supplier', name: 'Parts Suppliers', category: 'Parts suppliers', description: 'Connect to parts catalogues and ordering', status: 'coming_later', iconName: 'ri-shopping-cart-line' },
  { key: 'dvla', name: 'Vehicle Lookup', category: 'Vehicle/MOT information', description: 'Automatic vehicle details from registration', status: 'coming_later', iconName: 'ri-car-line' },
  { key: 'calendar', name: 'Calendar Sync', category: 'Calendar', description: 'Sync bookings with your calendar app', status: 'coming_later', iconName: 'ri-calendar-line' },
];

export const DEFAULT_CHECKLIST_ITEMS = [
  { id: 'add_customer', label: 'Add your first customer', action: '/dashboard/customers', icon: 'ri-user-add-line' },
  { id: 'add_vehicle', label: 'Add your first vehicle', action: '/dashboard/vehicles', icon: 'ri-car-line' },
  { id: 'create_booking', label: 'Create your first booking', action: '/dashboard/workshop/bookings/new', icon: 'ri-calendar-event-line' },
  { id: 'create_job', label: 'Create your first job card', action: '/dashboard/jobs', icon: 'ri-clipboard-line' },
  { id: 'invite_staff', label: 'Invite your team', action: '/dashboard/team', icon: 'ri-user-shared-line' },
  { id: 'review_services', label: 'Review services & labour rates', action: '/dashboard/settings', icon: 'ri-price-tag-3-line' },
  { id: 'connect_payments', label: 'Connect online payments', action: '/dashboard/settings/payments', icon: 'ri-bank-card-line' },
  { id: 'configure_reminders', label: 'Configure reminders', action: '/dashboard/settings/reminders', icon: 'ri-notification-3-line' },
  { id: 'import_data', label: 'Import existing data', action: '/dashboard/settings/data-import', icon: 'ri-upload-cloud-line' },
  { id: 'contact_support', label: 'Contact founding-garage support', action: '/support', icon: 'ri-customer-service-line' },
];