export type SupportTicketStatus = 'open' | 'in_progress' | 'waiting_on_customer' | 'resolved' | 'closed';
export type SupportTicketPriority = 'low' | 'normal' | 'high' | 'urgent';
export type SupportTicketCategory =
  | 'general'
  | 'billing'
  | 'technical'
  | 'feature_request'
  | 'account_access'
  | 'data_import'
  | 'integrations'
  | 'other';
export type SupportMessageAuthorType = 'member' | 'staff' | 'system';

export interface SupportTicketMessage {
  id: string;
  ticket_id: string;
  author_type: SupportMessageAuthorType;
  author_id: string | null;
  body: string;
  is_internal_note: boolean;
  created_at: string;
}

export interface SupportTicket {
  id: string;
  ticket_reference: string;
  garage_id: string;
  created_by: string;
  subject: string;
  category: SupportTicketCategory;
  priority: SupportTicketPriority;
  status: SupportTicketStatus;
  assigned_to: string | null;
  first_response_at: string | null;
  resolved_at: string | null;
  closed_at: string | null;
  last_activity_at: string | null;
  created_at: string;
  updated_at: string;
  // Enriched by the edge function
  message_count?: number;
  last_message?: string | null;
  last_message_author_type?: SupportMessageAuthorType | null;
  last_message_at?: string | null;
  garage_name?: string | null;
  member_name?: string | null;
}

export const SUPPORT_STATUS_LABELS: Record<SupportTicketStatus, string> = {
  open: 'Open',
  in_progress: 'In progress',
  waiting_on_customer: 'Waiting on you',
  resolved: 'Resolved',
  closed: 'Closed',
};

export const SUPPORT_STATUS_COLORS: Record<SupportTicketStatus, string> = {
  open: 'bg-primary-100 text-primary-700',
  in_progress: 'bg-secondary-100 text-secondary-700',
  waiting_on_customer: 'bg-accent-100 text-accent-700',
  resolved: 'bg-background-200 text-foreground-700',
  closed: 'bg-background-100 text-foreground-500',
};

export const SUPPORT_CATEGORY_LABELS: Record<SupportTicketCategory, string> = {
  general: 'General',
  billing: 'Billing or subscription',
  technical: 'Technical problem',
  feature_request: 'Feature request',
  account_access: 'Account access',
  data_import: 'Data import',
  integrations: 'Integrations',
  other: 'Other',
};

export const SUPPORT_PRIORITY_LABELS: Record<SupportTicketPriority, string> = {
  low: 'Low',
  normal: 'Normal',
  high: 'High',
  urgent: 'Urgent',
};

export const SUPPORT_CATEGORIES: SupportTicketCategory[] = [
  'general',
  'billing',
  'technical',
  'feature_request',
  'account_access',
  'data_import',
  'integrations',
  'other',
];

export const SUPPORT_PRIORITIES: SupportTicketPriority[] = ['low', 'normal', 'high', 'urgent'];

export const SUPPORT_STATUSES: SupportTicketStatus[] = [
  'open',
  'in_progress',
  'waiting_on_customer',
  'resolved',
  'closed',
];