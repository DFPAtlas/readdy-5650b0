// Customer portal types for GarageFlow Phase 7J

export interface JobTimelineEntry {
  type: 'update' | 'status';
  id: string;
  title?: string;
  description?: string;
  label?: string;
  priority?: 'info' | 'warning' | 'action_required' | 'milestone';
  fromStatus?: string;
  toStatus?: string;
  timestamp: string;
  expectedCompletion?: string;
  metadata?: Record<string, unknown>;
}

export interface PortalJobData {
  job: {
    id: string;
    jobNumber: string;
    title: string;
    status: string;
    customerStatus: string;
    scheduledFor: string;
    startedAt?: string;
    readyAt?: string;
    completedAt?: string;
    issue?: string;
    diagnosis?: string;
  };
  vehicle?: {
    registration: string;
    make: string;
    model: string;
  } | null;
  timeline: JobTimelineEntry[];
  awrs: PortalAWR[];
}

export interface PortalAWR {
  id: string;
  job_id: string;
  title: string;
  description: string;
  reason?: string;
  extraCostMinor: number;
  estimatedExtraMinutes?: number;
  safetyUrgency?: 'low' | 'medium' | 'high' | 'critical';
  status: string;
  decidedAt?: string;
  createdAt: string;
}

export interface VehicleHistoryData {
  vehicle: {
    id: string;
    registration: string;
    make: string;
    model: string;
    year?: number;
    mileage?: number;
    vin?: string;
    fuelType?: string;
    motDueDate?: string;
    serviceDueDate?: string;
    lastServiceDate?: string;
    lastServiceMileage?: number;
    serviceIntervalMonths?: number;
    serviceIntervalMiles?: number;
  };
  jobs: Array<{
    id: string;
    job_number: string;
    title: string;
    status: string;
    completed_at?: string;
    scheduled_for?: string;
    diagnosis_summary?: string;
  }>;
  bookings: Array<{
    id: string;
    title: string;
    status: string;
    starts_at: string;
  }>;
  invoices: Array<{
    id: string;
    invoice_number: string;
    gross_total_minor: number;
    status: string;
    created_at: string;
  }>;
  documents: PortalDocument[];
}

export interface PortalDocument {
  id: string;
  documentType: string;
  displayName: string;
  storagePath?: string;
  mimeType?: string;
  fileSizeBytes?: number;
  createdAt: string;
  downloadCount?: number;
}

export interface PortalMessage {
  id: string;
  senderType: 'customer' | 'garage_staff';
  senderDisplayName?: string;
  body: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export interface PortalProfileData {
  customer: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    address?: string;
  };
  vehicles: Array<{
    id: string;
    registration: string;
    make: string;
    model: string;
  }>;
}

export const CUSTOMER_SAFE_STATUS_LABELS: Record<string, string> = {
  booked: 'Booking confirmed',
  arrived: 'Vehicle checked in',
  inspection: 'Inspection in progress',
  quote_ready: 'Estimate being prepared',
  awaiting_approval: 'Awaiting your approval',
  work_authorised: 'Work authorised',
  in_progress: 'Work in progress',
  additional_work: 'Additional work identified',
  quality_check: 'Quality checks',
  ready: 'Ready for collection',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const AWR_SAFETY_LABELS: Record<string, string> = {
  low: 'Advisory',
  medium: 'Recommended',
  high: 'Important',
  critical: 'Safety critical',
};

export const DOC_TYPE_LABELS: Record<string, string> = {
  estimate: 'Estimate',
  approval_receipt: 'Approval receipt',
  inspection_photo: 'Inspection photo',
  video: 'Video',
  invoice: 'Invoice',
  receipt: 'Receipt',
  service_document: 'Service document',
  job_report: 'Job completion report',
  other: 'Document',
};