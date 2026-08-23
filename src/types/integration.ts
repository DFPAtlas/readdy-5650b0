export type ApiKeyScope =
  | 'customers:read'
  | 'vehicles:read'
  | 'bookings:read'
  | 'bookings:write'
  | 'jobs:read'
  | 'estimates:read'
  | 'invoices:read'
  | 'payments:read'
  | 'stock:read'
  | 'webhooks:manage'
  | 'api:read'
  | 'api:write';

export const API_KEY_SCOPES: ApiKeyScope[] = [
  'customers:read',
  'vehicles:read',
  'bookings:read',
  'bookings:write',
  'jobs:read',
  'estimates:read',
  'invoices:read',
  'payments:read',
  'stock:read',
  'webhooks:manage',
  'api:read',
  'api:write',
];

export const API_KEY_SCOPE_LABELS: Record<ApiKeyScope, string> = {
  'customers:read': 'Customers — View',
  'vehicles:read': 'Vehicles — View',
  'bookings:read': 'Bookings — View',
  'bookings:write': 'Bookings — Create/Update',
  'jobs:read': 'Jobs — View',
  'estimates:read': 'Estimates — View',
  'invoices:read': 'Invoices — View',
  'payments:read': 'Payments — View',
  'stock:read': 'Stock — View',
  'webhooks:manage': 'Webhooks — Manage',
  'api:read': 'API — Read access',
  'api:write': 'API — Write access',
};

export const HIGH_RISK_SCOPES: ApiKeyScope[] = [
  'bookings:write',
  'api:write',
  'webhooks:manage',
];

export type ApiKeyStatus = 'active' | 'revoked' | 'expired' | 'paused';

export interface ApiKey {
  id: string;
  garage_id: string;
  branch_id?: string | null;
  name: string;
  key_hash: string;
  prefix: string;
  last_four: string;
  scopes: ApiKeyScope[];
  permissions: string[];
  status: ApiKeyStatus;
  expires_at?: string | null;
  created_by?: string | null;
  created_at: string;
  updated_at: string;
  last_used_at?: string | null;
  last_used_ip?: string | null;
  usage_count: number;
  rate_limit_rpm?: number | null;
  revoked_at?: string | null;
  revoked_by?: string | null;
}

export interface ApiKeyCreateResponse {
  id: string;
  name: string;
  prefix: string;
  secret: string;
  scopes: ApiKeyScope[];
  expires_at?: string | null;
  created_at: string;
}

export type WebhookEndpointStatus = 'active' | 'paused' | 'failed' | 'revoked';

export type WebhookEventType =
  | 'customer.created'
  | 'customer.updated'
  | 'vehicle.created'
  | 'booking.created'
  | 'booking.updated'
  | 'job.created'
  | 'job.status_changed'
  | 'estimate.issued'
  | 'estimate.approved'
  | 'invoice.issued'
  | 'invoice.paid'
  | 'payment.refunded'
  | 'stock.low'
  | 'purchase_order.created';

export const WEBHOOK_EVENTS: WebhookEventType[] = [
  'customer.created',
  'customer.updated',
  'vehicle.created',
  'booking.created',
  'booking.updated',
  'job.created',
  'job.status_changed',
  'estimate.issued',
  'estimate.approved',
  'invoice.issued',
  'invoice.paid',
  'payment.refunded',
  'stock.low',
  'purchase_order.created',
];

export const WEBHOOK_EVENT_LABELS: Record<WebhookEventType, string> = {
  'customer.created': 'Customer created',
  'customer.updated': 'Customer updated',
  'vehicle.created': 'Vehicle created',
  'booking.created': 'Booking created',
  'booking.updated': 'Booking updated',
  'job.created': 'Job created',
  'job.status_changed': 'Job status changed',
  'estimate.issued': 'Estimate issued',
  'estimate.approved': 'Estimate approved',
  'invoice.issued': 'Invoice issued',
  'invoice.paid': 'Invoice paid',
  'payment.refunded': 'Payment refunded',
  'stock.low': 'Stock low alert',
  'purchase_order.created': 'Purchase order created',
};

export const WEBHOOK_EVENT_CATEGORIES: Record<string, WebhookEventType[]> = {
  Customers: ['customer.created', 'customer.updated'],
  Vehicles: ['vehicle.created'],
  Bookings: ['booking.created', 'booking.updated'],
  Jobs: ['job.created', 'job.status_changed'],
  Estimates: ['estimate.issued', 'estimate.approved'],
  Invoices: ['invoice.issued', 'invoice.paid'],
  Payments: ['payment.refunded'],
  Stock: ['stock.low', 'purchase_order.created'],
};

export interface WebhookEndpoint {
  id: string;
  garage_id: string;
  branch_id?: string | null;
  description?: string | null;
  url: string;
  events: WebhookEventType[];
  signing_secret_hash: string;
  signing_secret_prefix: string;
  status: WebhookEndpointStatus;
  failure_count: number;
  consecutive_failures: number;
  last_success_at?: string | null;
  last_error_at?: string | null;
  last_error_summary?: string | null;
  created_by?: string | null;
  created_at: string;
  updated_at: string;
  paused_at?: string | null;
  paused_reason?: string | null;
}

export interface WebhookEndpointCreateResponse {
  id: string;
  url: string;
  description?: string | null;
  events: WebhookEventType[];
  signing_secret: string;
  signing_secret_prefix: string;
  created_at: string;
}

export type WebhookEventStatus = 'pending' | 'processing' | 'delivered' | 'partially_delivered' | 'failed';

export interface WebhookEvent {
  id: string;
  garage_id: string;
  event_type: WebhookEventType;
  event_payload: Record<string, unknown>;
  source_record_type?: string | null;
  source_record_id?: string | null;
  idempotency_key: string;
  status: WebhookEventStatus;
  created_at: string;
  processed_at?: string | null;
}

export type WebhookDeliveryStatus = 'pending' | 'in_flight' | 'success' | 'failed' | 'permanent_failure' | 'cancelled';

export interface WebhookDelivery {
  id: string;
  webhook_event_id: string;
  webhook_endpoint_id: string;
  garage_id: string;
  attempt_number: number;
  status: WebhookDeliveryStatus;
  http_status?: number | null;
  duration_ms?: number | null;
  response_summary?: string | null;
  request_url: string;
  request_headers?: Record<string, unknown> | null;
  request_body?: Record<string, unknown> | null;
  response_body?: string | null;
  error_message?: string | null;
  retry_after?: string | null;
  next_retry_at?: string | null;
  created_at: string;
  completed_at?: string | null;
}

export interface IntegrationHealthData {
  apiKeys: { active: number; revoked: number; expired: number };
  webhookEndpoints: { active: number; paused: number; failed: number };
  webhookEvents: { pending: number; failed: number; oldestPending?: string | null };
  deliveryStats: { total: number; success: number; failed: number; pending_retry: number };
  rateLimitEvents: number;
  suspiciousActivity: number;
}

export const API_KEY_STATUS_LABELS: Record<ApiKeyStatus, string> = {
  active: 'Active',
  revoked: 'Revoked',
  expired: 'Expired',
  paused: 'Paused',
};

export const API_KEY_STATUS_COLORS: Record<ApiKeyStatus, string> = {
  active: 'bg-primary-100 text-primary-800',
  revoked: 'bg-accent-100 text-accent-800',
  expired: 'bg-secondary-100 text-secondary-800',
  paused: 'bg-foreground-100 text-foreground-700',
};

export const WEBHOOK_ENDPOINT_STATUS_LABELS: Record<WebhookEndpointStatus, string> = {
  active: 'Active',
  paused: 'Paused',
  failed: 'Failed',
  revoked: 'Revoked',
};

export const WEBHOOK_ENDPOINT_STATUS_COLORS: Record<WebhookEndpointStatus, string> = {
  active: 'bg-primary-100 text-primary-800',
  paused: 'bg-secondary-100 text-secondary-800',
  failed: 'bg-accent-100 text-accent-800',
  revoked: 'bg-foreground-100 text-foreground-700',
};

export const WEBHOOK_EVENT_STATUS_LABELS: Record<WebhookEventStatus, string> = {
  pending: 'Pending',
  processing: 'Processing',
  delivered: 'Delivered',
  partially_delivered: 'Partial',
  failed: 'Failed',
};

export const WEBHOOK_DELIVERY_STATUS_LABELS: Record<WebhookDeliveryStatus, string> = {
  pending: 'Pending',
  in_flight: 'In Flight',
  success: 'Success',
  failed: 'Failed',
  permanent_failure: 'Permanent Failure',
  cancelled: 'Cancelled',
};

export const INTEGRATION_PROVIDERS = [
  { key: 'stripe', name: 'Stripe Payments', icon: 'ri-bank-card-line', description: 'Card payments, refunds and payouts' },
  { key: 'xero', name: 'Xero Accounting', icon: 'ri-cloud-line', description: 'Invoice and payment sync' },
  { key: 'email', name: 'Email (Resend)', icon: 'ri-mail-line', description: 'Transactional and marketing email' },
  { key: 'sms', name: 'SMS Notifications', icon: 'ri-chat-1-line', description: 'Customer reminders and alerts' },
  { key: 'webhooks', name: 'Webhooks', icon: 'ri-link', description: 'Real-time event delivery to your systems' },
  { key: 'api', name: 'GarageFlow API', icon: 'ri-code-line', description: 'Programmatic access to your garage data' },
  { key: 'n8n', name: 'n8n Automation', icon: 'ri-flow-chart', description: 'No-code workflow automation' },
] as const;