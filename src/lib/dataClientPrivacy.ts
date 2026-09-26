// Privacy, data-rights and retention data client — GarageFlow.
// All requests route through the manage-privacy edge function, which resolves
// the caller's garage + role server-side and enforces tenant isolation.

import { supabase } from '@/lib/supabase';
import type {
  PrivacyDashboardData, PrivacyDataMapEntry, PrivacyRequest, PrivacyRequestRecord, PrivacyExport,
  IdentityEvidence, PrivacyRectification, ErasureReview, RetentionRule, RetentionHold, RetentionRun,
  ConsentEvent, PrivacyPolicyVersion, PrivacyIncident, TenantClosure,
} from '@/types/privacy';

async function callPrivacy(body: Record<string, unknown>) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not authenticated');
  const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-privacy`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok || json.code !== 'OK') throw new Error(json.message || 'Privacy operation failed');
  return json.data;
}

// ---- Dashboard ----
export async function getPrivacyDashboard(): Promise<PrivacyDashboardData> {
  return callPrivacy({ action: 'get_dashboard' });
}

// ---- Data map ----
export async function listPrivacyDataMap(): Promise<PrivacyDataMapEntry[]> {
  return callPrivacy({ action: 'list_data_map' });
}
export async function upsertPrivacyDataMapEntry(input: Record<string, unknown>): Promise<PrivacyDataMapEntry> {
  return callPrivacy({ action: 'upsert_data_map_entry', ...input });
}
export async function updatePrivacyDataMapStatus(id: string, status: string): Promise<PrivacyDataMapEntry> {
  return callPrivacy({ action: 'update_data_map_status', id, status });
}
export async function seedPrivacyDataMap(): Promise<{ seeded: boolean; count: number }> {
  return callPrivacy({ action: 'seed_data_map' });
}

// ---- Requests ----
export async function listPrivacyRequests(filters?: { status?: string; requestType?: string; search?: string }): Promise<PrivacyRequest[]> {
  return callPrivacy({ action: 'list_requests', ...(filters || {}) });
}
export async function createPrivacyRequest(input: Record<string, unknown>): Promise<PrivacyRequest> {
  return callPrivacy({ action: 'create_request', ...input });
}
function toCamelPrivacyRequest(r: any): PrivacyRequest {
  return {
    id: r.id, garageId: r.garage_id, reference: r.reference, requestType: r.request_type,
    requesterName: r.requester_name ?? null, requesterContact: r.requester_contact ?? null,
    requesterKind: r.requester_kind, subjectCustomerId: r.subject_customer_id ?? null,
    subjectName: r.subject_name ?? null, identityVerificationStatus: r.identity_verification_status,
    identityVerifiedBy: r.identity_verified_by ?? null, identityVerifiedAt: r.identity_verified_at ?? null,
    scope: r.scope ?? null, assignedTo: r.assigned_to ?? null, status: r.status,
    receivedAt: r.received_at, dueDate: r.due_date ?? null, extensionDays: r.extension_days ?? null,
    extensionReason: r.extension_reason ?? null, extensionNotifiedAt: r.extension_notified_at ?? null,
    searchNotes: r.search_notes ?? null, exemptionsNotes: r.exemptions_notes ?? null,
    responseRecord: r.response_record ?? null, completionDate: r.completion_date ?? null,
    refusalReason: r.refusal_reason ?? null, createdAt: r.created_at, updatedAt: r.updated_at,
  };
}

function toCamelPrivacyExport(r: any): PrivacyExport {
  return {
    id: r.id, garageId: r.garage_id, requestId: r.request_id, format: r.format,
    storagePath: r.storage_path ?? null, status: r.status, manifest: r.manifest ?? null,
    expiresAt: r.expires_at ?? null, generatedAt: r.generated_at, downloadedAt: r.downloaded_at ?? null,
    downloadCount: r.download_count ?? 0, createdAt: r.created_at,
  };
}

export async function getPrivacyRequest(requestId: string): Promise<{
  request: PrivacyRequest; records: PrivacyRequestRecord[]; exports: PrivacyExport[];
  evidence: IdentityEvidence[]; rectifications: PrivacyRectification[]; erasureReviews: ErasureReview[];
}> {
  const d = await callPrivacy({ action: 'get_request', requestId });
  return {
    ...d,
    request: toCamelPrivacyRequest(d.request),
    exports: (d.exports ?? []).map(toCamelPrivacyExport),
  };
}
export async function updatePrivacyRequest(input: Record<string, unknown>): Promise<PrivacyRequest> {
  return callPrivacy({ action: 'update_request', ...input });
}
export async function recordPrivacyExtension(input: { requestId: string; extensionDays: number; reason: string }): Promise<PrivacyRequest> {
  return callPrivacy({ action: 'record_extension', ...input });
}
export async function verifyPrivacyIdentity(requestId: string, status: string): Promise<PrivacyRequest> {
  return callPrivacy({ action: 'verify_identity', requestId, status });
}
export async function uploadIdentityEvidence(input: { requestId: string; fileBase64: string; mimeType: string; evidenceType?: string; notes?: string }): Promise<IdentityEvidence> {
  return callPrivacy({ action: 'upload_identity_evidence', ...input });
}
export async function getEvidenceDownloadUrl(evidenceId: string): Promise<{ url: string }> {
  return callPrivacy({ action: 'get_evidence_download', evidenceId });
}
export async function runPrivacySearch(requestId: string): Promise<{ recordsFound: number }> {
  return callPrivacy({ action: 'run_search', requestId });
}
export async function updatePrivacyRequestRecord(input: { recordId: string; includeDecision: string; decisionReason?: string; thirdPartyFlag?: boolean }): Promise<PrivacyRequestRecord> {
  return callPrivacy({ action: 'update_request_record', ...input });
}

// ---- Exports ----
export async function generatePrivacyExport(requestId: string): Promise<{ exports: PrivacyExport[]; expiresAt: string }> {
  return callPrivacy({ action: 'generate_export', requestId });
}
export async function getPrivacyExportDownload(exportId: string): Promise<{ url: string }> {
  return callPrivacy({ action: 'get_export_download', exportId });
}

// ---- Rectification ----
export async function recordPrivacyRectification(input: Record<string, unknown>): Promise<PrivacyRectification> {
  return callPrivacy({ action: 'record_rectification', ...input });
}
export async function decidePrivacyRectification(rectificationId: string, decision: string, decisionReason?: string, amendmentNote?: string): Promise<PrivacyRectification> {
  return callPrivacy({ action: 'decide_rectification', rectificationId, decision, decisionReason, amendmentNote });
}

// ---- Erasure ----
export async function buildErasureReview(requestId: string): Promise<{ reviews: ErasureReview[]; alreadyBuilt: boolean }> {
  return callPrivacy({ action: 'build_erasure_review', requestId });
}
export async function decideErasureReview(reviewId: string, action: string, reason?: string): Promise<ErasureReview> {
  return callPrivacy({ action: 'decide_erasure_review', reviewId, decision: action, reason });
}
export async function approveErasure(requestId: string): Promise<{ executed: number; types: string[] }> {
  return callPrivacy({ action: 'approve_erasure', requestId });
}

// ---- Retention ----
export async function listRetentionRules(): Promise<RetentionRule[]> {
  return callPrivacy({ action: 'list_retention_rules' });
}
export async function upsertRetentionRule(input: Record<string, unknown>): Promise<RetentionRule> {
  return callPrivacy({ action: 'upsert_retention_rule', ...input });
}
export async function updateRetentionRuleStatus(ruleId: string, status: string): Promise<RetentionRule> {
  return callPrivacy({ action: 'update_retention_rule_status', ruleId, status });
}
export async function listRetentionHolds(): Promise<RetentionHold[]> {
  return callPrivacy({ action: 'list_retention_holds' });
}
export async function createRetentionHold(input: Record<string, unknown>): Promise<RetentionHold> {
  return callPrivacy({ action: 'create_retention_hold', ...input });
}
export async function releaseRetentionHold(holdId: string): Promise<RetentionHold> {
  return callPrivacy({ action: 'release_retention_hold', holdId });
}
export async function previewRetention(ruleId: string): Promise<{ runId: string; cutoff: string; perTable: Record<string, any>; holdsCount: number }> {
  return callPrivacy({ action: 'preview_retention', ruleId });
}
export async function approveRetentionRun(runId: string): Promise<{ status: string; manifest: Record<string, any>; failures: string[] }> {
  return callPrivacy({ action: 'approve_retention_run', runId });
}
export async function listRetentionRuns(): Promise<RetentionRun[]> {
  return callPrivacy({ action: 'list_retention_runs' });
}

// ---- Consent ----
export async function getConsentSummary(): Promise<{ preferences: any[]; events: ConsentEvent[] }> {
  return callPrivacy({ action: 'get_consent_summary' });
}
export async function listConsentEvents(): Promise<ConsentEvent[]> {
  return callPrivacy({ action: 'list_consent_events' });
}
export async function updateConsentPreference(input: { customerId: string; channel: string; purpose: string; newValue: boolean; source?: string; policyVersion?: string }): Promise<any> {
  return callPrivacy({ action: 'update_consent_preference', ...input });
}

// ---- Policy versions ----
export async function listPolicyVersions(): Promise<PrivacyPolicyVersion[]> {
  return callPrivacy({ action: 'list_policy_versions' });
}
export async function publishPolicyVersion(input: Record<string, unknown>): Promise<PrivacyPolicyVersion> {
  return callPrivacy({ action: 'publish_policy_version', ...input });
}

// ---- Incidents ----
export async function listPrivacyIncidents(): Promise<PrivacyIncident[]> {
  return callPrivacy({ action: 'list_incidents' });
}
export async function getPrivacyIncident(incidentId: string): Promise<{ incident: PrivacyIncident; hoursSinceAwareness: number; timer72: number }> {
  return callPrivacy({ action: 'get_incident', incidentId });
}
export async function createPrivacyIncident(input: Record<string, unknown>): Promise<PrivacyIncident> {
  return callPrivacy({ action: 'create_incident', ...input });
}
export async function updatePrivacyIncident(incidentId: string, input: Record<string, unknown>): Promise<PrivacyIncident> {
  return callPrivacy({ action: 'update_incident', incidentId, ...input });
}

// ---- Tenant closure ----
export async function getClosureStatus(): Promise<TenantClosure | null> {
  return callPrivacy({ action: 'get_closure_status' });
}
export async function requestClosure(input: { reason?: string; exportRequested?: boolean }): Promise<TenantClosure> {
  return callPrivacy({ action: 'request_closure', ...input });
}
export async function cancelClosure(): Promise<TenantClosure> {
  return callPrivacy({ action: 'cancel_closure' });
}
export async function approveClosure(): Promise<{ status: string; scheduledDeletionAt: string }> {
  return callPrivacy({ action: 'approve_closure' });
}

// ---- Audit ----
export async function listPrivacyAuditEvents(requestId?: string): Promise<any[]> {
  return callPrivacy({ action: 'list_audit_events', requestId });
}