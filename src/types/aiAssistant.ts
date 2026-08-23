// ── AI Workshop Assistant Types ──

export type AIProvider = 'openai' | 'anthropic' | 'azure-openai';

export interface AIProviderConfig {
  id: string;
  garage_id: string;
  branch_id: string | null;
  provider: AIProvider;
  model_identifier: string;
  enabled_features: string[];
  monthly_usage_limit: number | null;
  per_request_token_limit: number | null;
  timeout_ms: number;
  active: boolean;
  last_health_check: string | null;
  created_at: string;
  updated_at: string;
}

export type ConversationStatus = 'active' | 'archived' | 'deleted';

export type ContextType = 'job' | 'vehicle' | 'estimate' | 'invoice' | 'customer' | 'stock' | 'knowledge' | 'none';

export interface AIConversation {
  id: string;
  garage_id: string;
  user_id: string;
  title: string;
  context_type: ContextType | null;
  context_record_id: string | null;
  context_summary: string | null;
  status: ConversationStatus;
  retention_days: number;
  created_at: string;
  updated_at: string;
}

export type MessageRole = 'user' | 'assistant' | 'system';
export type MessageFeedback = 'helpful' | 'not_helpful' | 'safety_report' | null;

export interface AIMessage {
  id: string;
  conversation_id: string;
  garage_id: string;
  role: MessageRole;
  content: string;
  tokens_input: number | null;
  tokens_output: number | null;
  provider: string | null;
  model_identifier: string | null;
  feedback: MessageFeedback;
  safety_reported_at: string | null;
  safety_reported_by: string | null;
  created_at: string;
}

export type DraftType =
  | 'estimate_description'
  | 'job_summary'
  | 'customer_message'
  | 'progress_update'
  | 'reminder_message'
  | 'checklist'
  | 'missing_info'
  | 'follow_up_questions'
  | 'report_explanation'
  | 'knowledge_search';

export type DraftReviewState = 'generated' | 'under_review' | 'approved' | 'rejected' | 'inserted' | 'superseded';

export interface AIDraft {
  id: string;
  garage_id: string;
  user_id: string;
  draft_type: DraftType;
  source_record_type: string | null;
  source_record_id: string | null;
  generated_content: string;
  review_state: DraftReviewState;
  reviewed_by: string | null;
  reviewed_at: string | null;
  final_content: string | null;
  provider: string | null;
  model_identifier: string | null;
  prompt_version: string | null;
  source_references: Record<string, any> | null;
  created_at: string;
  updated_at: string;
}

export type KnowledgeDocumentType = 'procedure' | 'script' | 'policy' | 'warranty' | 'help_article' | 'custom';
export type KnowledgeApprovalState = 'draft' | 'approved' | 'replaced' | 'expired';

export interface AIKnowledgeDocument {
  id: string;
  garage_id: string;
  title: string;
  content: string | null;
  document_type: KnowledgeDocumentType;
  version: number;
  approval_state: KnowledgeApprovalState;
  storage_path: string | null;
  indexed_at: string | null;
  expires_at: string | null;
  replaced_by: string | null;
  created_by: string;
  approved_by: string | null;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AIUsageRecord {
  id: string;
  garage_id: string;
  user_id: string;
  branch_id: string | null;
  feature: string;
  provider: string | null;
  model_identifier: string | null;
  request_count: number;
  token_input: number;
  token_output: number;
  estimated_cost_minor: number | null;
  cost_currency: string;
  cost_estimated: boolean;
  duration_ms: number | null;
  success: boolean;
  error_summary: string | null;
  recorded_at: string;
}

export interface AIUsageSummary {
  totalTokens: number;
  totalCostMinor: number;
  totalRequests: number;
  successRate: number;
  byFeature: Record<string, { requests: number; tokens: number }>;
  monthlyLimit: number | null;
  provider: string | null;
  model: string | null;
}

export interface AILimits {
  monthlyLimit: number | null;
  currentUsage: number;
  percentage: number;
  isPaused: boolean;
}

export interface AIAdminHealth {
  providers: number;
  activeGarages: number;
  totalRequests: number;
  successCount: number;
  errorCount: number;
  slowCount: number;
  totalCostMinor: number;
  successRate: number;
  byGarage: Record<string, { requests: number; tokens: number; cost: number; errors: number }>;
}

// ── Label Maps ──

export const DRAFT_TYPE_LABELS: Record<DraftType, string> = {
  estimate_description: 'Estimate Description',
  job_summary: 'Job Summary',
  customer_message: 'Customer Message',
  progress_update: 'Progress Update',
  reminder_message: 'Reminder Message',
  checklist: 'Action Checklist',
  missing_info: 'Missing Information',
  follow_up_questions: 'Follow-up Questions',
  report_explanation: 'Report Explanation',
  knowledge_search: 'Knowledge Search',
};

export const DRAFT_REVIEW_LABELS: Record<DraftReviewState, string> = {
  generated: 'Generated',
  under_review: 'Under Review',
  approved: 'Approved',
  rejected: 'Rejected',
  inserted: 'Inserted',
  superseded: 'Superseded',
};

export const DRAFT_REVIEW_COLORS: Record<DraftReviewState, string> = {
  generated: 'bg-secondary-100 text-secondary-900',
  under_review: 'bg-accent-100 text-accent-900',
  approved: 'bg-primary-100 text-primary-800',
  rejected: 'bg-accent-100 text-accent-800',
  inserted: 'bg-primary-100 text-primary-800',
  superseded: 'bg-foreground-100 text-foreground-600',
};

export const KNOWLEDGE_TYPE_LABELS: Record<KnowledgeDocumentType, string> = {
  procedure: 'Workshop Procedure',
  script: 'Customer Script',
  policy: 'Garage Policy',
  warranty: 'Warranty Process',
  help_article: 'Help Article',
  custom: 'Custom Document',
};

export const KNOWLEDGE_APPROVAL_LABELS: Record<KnowledgeApprovalState, string> = {
  draft: 'Draft',
  approved: 'Approved',
  replaced: 'Replaced',
  expired: 'Expired',
};

export const CONTEXT_TYPE_LABELS: Record<ContextType, string> = {
  job: 'Current Job',
  vehicle: 'Vehicle History',
  estimate: 'Estimate',
  invoice: 'Invoice Summary',
  customer: 'Customer History',
  stock: 'Stock Item',
  knowledge: 'Garage Knowledge',
  none: 'No Context',
};

export const CONVERSATION_STATUS_COLORS: Record<ConversationStatus, string> = {
  active: 'bg-primary-100 text-primary-800',
  archived: 'bg-foreground-100 text-foreground-600',
  deleted: 'bg-accent-100 text-accent-800',
};

export const FEEDBACK_LABELS: Record<string, string> = {
  helpful: 'Helpful',
  not_helpful: 'Not Helpful',
  safety_report: 'Safety Concern',
};