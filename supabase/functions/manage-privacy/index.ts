import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" };
const PRIVACY_ROLES = ["owner", "manager"];
const OWNER_ROLES = ["owner"];
const REQUEST_TYPES = ["access", "rectification", "erasure", "restriction", "portability", "objection", "marketing_opt_out", "other"];
const REQUEST_STATUSES = ["received", "identity_check", "searching", "review", "response_ready", "completed", "paused_for_clarification", "refused", "cancelled"];
const IDENTITY_STATUSES = ["pending", "in_progress", "verified", "failed"];
const ERASURE_ACTIONS = ["retain", "anonymise", "delete"];
const RETENTION_RULE_STATUSES = ["draft", "active", "paused", "retired"];
const INCIDENT_TYPES = ["unauthorised_access", "accidental_loss", "data_breach", "ransomware", "theft", "human_error", "system_failure", "third_party", "other"];
const CONSENT_CHANNELS = ["email", "sms", "telephone"];
const CONSENT_PURPOSES = ["service_messages", "mot_reminders", "estimate_updates", "feedback", "marketing"];

function ok(data: unknown) { return new Response(JSON.stringify({ code: "OK", data }), { status: 200, headers: corsHeaders }); }
function fail(message: string, status = 400) { return new Response(JSON.stringify({ code: "ServerError", message }), { status, headers: corsHeaders }); }
function addMonths(d: Date, n: number): Date { const res = new Date(d); const day = res.getDate(); res.setMonth(res.getMonth() + n); if (res.getDate() < day) res.setDate(0); return res; }
function addDays(d: Date, n: number): Date { const res = new Date(d); res.setDate(res.getDate() + n); return res; }
function decodeBase64(input: string): Uint8Array { let c = input; if (c.includes(",")) c = c.split(",")[1]; const bin = atob(c); const bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); return bytes; }

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
  if (req.method !== "POST") return fail("POST only", 405);
  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const supabase = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_ANON_KEY") ?? "", { global: { headers: { Authorization: authHeader } } });
    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) return fail("Unauthenticated", 401);
    const body = await req.json();
    const action: string = body.action ?? "";
    const { data: membership } = await supabase.from("garage_members").select("*").eq("user_id", user.id).eq("status", "active").maybeSingle();
    if (!membership) return fail("No active garage membership", 403);
    const garageId: string = membership.garage_id;
    const role: string = membership.role;
    const iso = new Date().toISOString();
    const isPrivacy = PRIVACY_ROLES.includes(role);
    const isOwner = OWNER_ROLES.includes(role);
    function requirePrivacy() { if (!isPrivacy) throw new Error("Privacy & Data access requires owner or manager role"); }
    function requireOwner() { if (!isOwner) throw new Error("This action requires owner role"); }
    async function audit(eventType: string, metadata: Record<string, unknown> = {}) { try { await supabase.from("garage_audit_events").insert({ garage_id: garageId, actor_user_id: user.id, event_type: eventType, safe_metadata: metadata, created_at: iso }); } catch { /* best-effort */ } }
    async function nextReference(prefix: string, table: string): Promise<string> { const year = new Date().getFullYear(); const { count } = await supabase.from(table).select("id", { count: "exact", head: true }).eq("garage_id", garageId); return `${prefix}-${year}-${((count ?? 0) + 1).toString().padStart(6, "0")}`; }

    if (action === "get_dashboard") {
      requirePrivacy();
      const now = new Date(); const soon = addDays(now, 7);
      const [open, idPending, delReview, retentionJobs, incidents, policyLatest, consentRows, dataMap] = await Promise.all([
        supabase.from("gf_privacy_requests").select("*").eq("garage_id", garageId).in("status", ["received", "identity_check", "searching", "review", "response_ready", "paused_for_clarification"]).order("due_date", { ascending: true }),
        supabase.from("gf_privacy_requests").select("*").eq("garage_id", garageId).eq("identity_verification_status", "pending"),
        supabase.from("gf_erasure_reviews").select("*").eq("garage_id", garageId).eq("action", "retain"),
        supabase.from("gf_retention_runs").select("*").eq("garage_id", garageId).eq("status", "pending"),
        supabase.from("gf_privacy_incidents").select("*").eq("garage_id", garageId).eq("status", "open").order("awareness_at", { ascending: false }),
        supabase.from("gf_privacy_policy_versions").select("*").eq("garage_id", garageId).eq("status", "published").order("published_at", { ascending: false }).limit(1),
        supabase.from("customer_communication_preferences").select("*").eq("garage_id", garageId),
        supabase.from("gf_privacy_data_map").select("status").eq("garage_id", garageId),
      ]);
      const reqs = (open.data ?? []);
      const overdue = reqs.filter((r: any) => r.due_date && new Date(r.due_date) < now).length;
      const approaching = reqs.filter((r: any) => r.due_date && new Date(r.due_date) >= now && new Date(r.due_date) <= soon).length;
      const prefs = (consentRows.data ?? []);
      return ok({
        openRequests: reqs.length, approachingDeadline: approaching, overdue, pendingIdentityChecks: (idPending.data ?? []).length,
        pendingDeletionReviews: (delReview.data ?? []).length, retentionJobsAwaitingApproval: (retentionJobs.data ?? []).length,
        openIncidents: (incidents.data ?? []).length, consentSummary: { total: prefs.length, marketingOn: prefs.filter((p: any) => p.email_marketing || p.sms_marketing).length },
        lastPolicyReview: policyLatest.data?.[0] ?? null,
        dataMapStatus: { total: (dataMap.data ?? []).length, draft: (dataMap.data ?? []).filter((d: any) => d.status === "draft").length, reviewed: (dataMap.data ?? []).filter((d: any) => d.status === "reviewed").length, retired: (dataMap.data ?? []).filter((d: any) => d.status === "retired").length },
        recentRequests: reqs.slice(0, 8), openIncidentList: (incidents.data ?? []).slice(0, 8),
      });
    }

    if (action === "list_data_map") { requirePrivacy(); const { data } = await supabase.from("gf_privacy_data_map").select("*").eq("garage_id", garageId).order("system_feature"); return ok(data ?? []); }
    if (action === "upsert_data_map_entry") {
      requirePrivacy();
      const fields: Record<string, unknown> = { system_feature: body.systemFeature, data_category: body.dataCategory, data_subjects: body.dataSubjects ?? null, purpose: body.purpose ?? null, lawful_basis: body.lawfulBasis ?? null, source: body.source ?? null, internal_recipients: body.internalRecipients ?? null, external_processor: body.externalProcessor ?? null, storage_location: body.storageLocation ?? null, retention_rule: body.retentionRule ?? null, security_classification: body.securityClassification ?? null, owner: body.owner ?? null, review_date: body.reviewDate ?? null, notes: body.notes ?? null, updated_at: iso };
      if (!fields.system_feature || !fields.data_category) throw new Error("systemFeature and dataCategory required");
      if (body.id) { const { data: u } = await supabase.from("gf_privacy_data_map").update(fields).eq("id", body.id).eq("garage_id", garageId).select().single(); await audit("privacy_data_map_updated", { entry_id: body.id }); return ok(u); }
      const { data: c } = await supabase.from("gf_privacy_data_map").insert({ ...fields, garage_id: garageId, status: "draft", created_at: iso }).select().single(); await audit("privacy_data_map_created", { entry_id: c.id }); return ok(c);
    }
    if (action === "update_data_map_status") { requirePrivacy(); const { data: u } = await supabase.from("gf_privacy_data_map").update({ status: body.status, updated_at: iso }).eq("id", body.id).eq("garage_id", garageId).select().single(); await audit("privacy_data_map_status_changed", { entry_id: body.id, status: body.status }); return ok(u); }
    if (action === "seed_data_map") {
      requirePrivacy();
      const { count } = await supabase.from("gf_privacy_data_map").select("id", { count: "exact", head: true }).eq("garage_id", garageId);
      if ((count ?? 0) > 0) return ok({ seeded: false, message: "Data map already has entries" });
      const starter = [
        ["Customer records", "Identity + contact", "Customers", "Provide services and manage jobs", "Contract / legitimate interest", "Bookings & sign-up", "Workshop staff", "None", "Supabase DB", "Customer profile rule", "Confidential", null],
        ["Vehicle records", "Vehicle identity + MOT/service", "Customers", "Diagnose and service vehicles", "Contract", "Bookings & DVLA lookup", "Workshop staff", "None", "Supabase DB", "Vehicle rule", "Confidential", null],
        ["Job cards & inspections", "Repair history + media", "Customers", "Perform and evidence repairs", "Contract", "Technician entry", "Workshop staff", "None", "Supabase DB + private storage", "Job rule", "Confidential", null],
        ["Invoices & payments", "Financial + contact", "Customers", "Billing and accounting", "Legal obligation", "Job → invoice", "Owner/accountant", "Stripe, Xero", "Supabase DB", "Financial records rule", "Confidential", null],
        ["Customer portal", "Login + activity", "Customers", "Self-service access", "Consent / contract", "Invitation", "Workshop staff", "None", "Supabase DB + Auth", "Portal rule", "Confidential", null],
        ["Communications & reminders", "Contact + preferences", "Customers", "Service and marketing messages", "Consent", "Consent capture", "Workshop staff", "Email/SMS provider", "Supabase DB", "Communication rule", "Confidential", null],
        ["Call recordings", "Voice + transcript", "Customers", "AI receptionist bookings", "Legitimate interest", "Telephony", "Owner/manager", "Telephony provider", "Supabase DB + storage", "Call rule", "Confidential", null],
        ["Staff accounts", "Identity + role", "Staff", "System administration", "Contract", "Invitation", "Owner", "None", "Supabase DB + Auth", "Staff rule", "Confidential", null],
      ];
      const rows = starter.map((s) => ({ garage_id: garageId, system_feature: s[0], data_category: s[1], data_subjects: s[2], purpose: s[3], lawful_basis: s[4], source: s[5], internal_recipients: s[6], external_processor: s[7], storage_location: s[8], retention_rule: s[9], security_classification: s[10], owner: s[11], status: "draft", created_at: iso, updated_at: iso }));
      const { data } = await supabase.from("gf_privacy_data_map").insert(rows).select("id"); await audit("privacy_data_map_seeded", { count: (data ?? []).length }); return ok({ seeded: true, count: (data ?? []).length });
    }

    if (action === "list_requests") {
      requirePrivacy();
      let q = supabase.from("gf_privacy_requests").select("*, assignee:garage_members!gf_privacy_requests_assigned_to_fkey(display_name)").eq("garage_id", garageId);
      if (body.status) q = q.eq("status", body.status);
      if (body.requestType) q = q.eq("request_type", body.requestType);
      if (body.search) q = q.or(`reference.ilike.%${body.search}%,requester_name.ilike.%${body.search}%,subject_name.ilike.%${body.search}%`);
      q = q.order("created_at", { ascending: false });
      const { data } = await q;
      return ok((data ?? []).map((r: any) => ({ id: r.id, reference: r.reference, requestType: r.request_type, requesterName: r.requester_name, requesterContact: r.requester_contact, requesterKind: r.requester_kind, subjectCustomerId: r.subject_customer_id, subjectName: r.subject_name, identityVerificationStatus: r.identity_verification_status, status: r.status, receivedAt: r.received_at, dueDate: r.due_date, extensionDays: r.extension_days, assignedTo: r.assigned_to, completionDate: r.completion_date, assigneeName: r.assignee?.display_name ?? null })));
    }
    if (action === "create_request") {
      requirePrivacy();
      if (!body.requestType || !REQUEST_TYPES.includes(body.requestType)) throw new Error("Valid requestType required");
      const receivedAt = body.receivedAt ?? iso;
      const reference = await nextReference("GF-PR", "gf_privacy_requests");
      const dueDate = addMonths(new Date(receivedAt), 1).toISOString();
      const { data: c } = await supabase.from("gf_privacy_requests").insert({ garage_id: garageId, reference, request_type: body.requestType, requester_name: body.requesterName ?? null, requester_contact: body.requesterContact ?? null, requester_kind: body.requesterKind ?? "individual", subject_customer_id: body.subjectCustomerId ?? null, subject_name: body.subjectName ?? null, scope: body.scope ?? null, assigned_to: body.assignedTo ?? null, status: "received", received_at: receivedAt, due_date: dueDate, created_at: iso, updated_at: iso }).select().single();
      await audit("privacy_request_created", { request_id: c.id, reference, request_type: body.requestType }); return ok(c);
    }
    if (action === "get_request") {
      requirePrivacy();
      const requestId = body.requestId; if (!requestId) throw new Error("requestId required");
      const { data: req } = await supabase.from("gf_privacy_requests").select("*").eq("id", requestId).eq("garage_id", garageId).maybeSingle();
      if (!req) return fail("Request not found", 404);
      const [records, exports, evidence, rectifications, erasureReviews] = await Promise.all([
        supabase.from("gf_privacy_request_records").select("*").eq("garage_id", garageId).eq("request_id", requestId).order("created_at"),
        supabase.from("gf_privacy_exports").select("*").eq("garage_id", garageId).eq("request_id", requestId).order("generated_at", { ascending: false }),
        supabase.from("gf_identity_evidence").select("*").eq("garage_id", garageId).eq("request_id", requestId).order("created_at", { ascending: false }),
        supabase.from("gf_privacy_rectifications").select("*").eq("garage_id", garageId).eq("request_id", requestId).order("created_at"),
        supabase.from("gf_erasure_reviews").select("*").eq("garage_id", garageId).eq("request_id", requestId).order("created_at"),
      ]);
      return ok({ request: req, records: records.data ?? [], exports: exports.data ?? [], evidence: evidence.data ?? [], rectifications: rectifications.data ?? [], erasureReviews: erasureReviews.data ?? [] });
    }
    if (action === "update_request") {
      requirePrivacy();
      const requestId = body.requestId; if (!requestId) throw new Error("requestId required");
      const { data: req } = await supabase.from("gf_privacy_requests").select("*").eq("id", requestId).eq("garage_id", garageId).maybeSingle();
      if (!req) return fail("Request not found", 404);
      const updates: Record<string, unknown> = { updated_at: iso };
      if (body.status !== undefined) { if (!REQUEST_STATUSES.includes(body.status)) throw new Error("Invalid status"); if (["refused", "cancelled"].includes(body.status) && !body.reason) throw new Error("A reason is required for refused/cancelled"); updates.status = body.status; if (body.status === "refused") updates.refusal_reason = body.reason ?? null; if (body.status === "completed") updates.completion_date = iso; }
      if (body.assignedTo !== undefined) updates.assigned_to = body.assignedTo;
      if (body.scope !== undefined) updates.scope = body.scope;
      if (body.subjectCustomerId !== undefined) updates.subject_customer_id = body.subjectCustomerId;
      if (body.subjectName !== undefined) updates.subject_name = body.subjectName;
      if (body.searchNotes !== undefined) updates.search_notes = body.searchNotes;
      if (body.exemptionsNotes !== undefined) updates.exemptions_notes = body.exemptionsNotes;
      if (body.responseRecord !== undefined) updates.response_record = body.responseRecord;
      const { data: u } = await supabase.from("gf_privacy_requests").update(updates).eq("id", requestId).eq("garage_id", garageId).select().single();
      await audit("privacy_request_updated", { request_id: requestId, updates: Object.keys(updates) }); return ok(u);
    }
    if (action === "record_extension") {
      requirePrivacy();
      const requestId = body.requestId; const days = body.extensionDays; const reason = body.reason;
      if (!requestId || !days || !reason) throw new Error("requestId, extensionDays and reason required");
      const { data: req } = await supabase.from("gf_privacy_requests").select("*").eq("id", requestId).eq("garage_id", garageId).maybeSingle();
      if (!req) return fail("Request not found", 404);
      const base = req.due_date ? new Date(req.due_date) : new Date();
      const newDue = addDays(base, Number(days));
      const { data: u } = await supabase.from("gf_privacy_requests").update({ extension_days: (req.extension_days ?? 0) + Number(days), extension_reason: reason, extension_notified_at: iso, due_date: newDue.toISOString(), updated_at: iso }).eq("id", requestId).eq("garage_id", garageId).select().single();
      await audit("privacy_request_extended", { request_id: requestId, days, reason }); return ok(u);
    }
    if (action === "verify_identity") {
      requirePrivacy();
      const requestId = body.requestId; const status = body.status ?? "verified";
      if (!requestId || !IDENTITY_STATUSES.includes(status)) throw new Error("requestId and valid status required");
      const { data: req } = await supabase.from("gf_privacy_requests").select("*").eq("id", requestId).eq("garage_id", garageId).maybeSingle();
      if (!req) return fail("Request not found", 404);
      const verifiedAt = status === "verified" ? iso : null;
      const updates: Record<string, unknown> = { identity_verification_status: status, updated_at: iso };
      if (verifiedAt) { updates.identity_verified_by = user.id; updates.identity_verified_at = verifiedAt; updates.due_date = addMonths(new Date(verifiedAt), 1).toISOString(); }
      const { data: u } = await supabase.from("gf_privacy_requests").update(updates).eq("id", requestId).eq("garage_id", garageId).select().single();
      await audit("privacy_identity_verified", { request_id: requestId, status }); return ok(u);
    }
    if (action === "upload_identity_evidence") {
      requirePrivacy();
      const requestId = body.requestId; const fileBase64 = body.fileBase64; const mimeType = body.mimeType; const evidenceType = body.evidenceType ?? "document"; const notes = body.notes ?? null;
      if (!requestId || !fileBase64 || !mimeType) throw new Error("requestId, fileBase64 and mimeType required");
      if (!["image/jpeg", "image/png", "application/pdf"].includes(mimeType)) throw new Error("Unsupported evidence file type");
      const bytes = decodeBase64(fileBase64); if (bytes.length > 10 * 1024 * 1024) throw new Error("Evidence too large (max 10MB)");
      const ext = mimeType === "application/pdf" ? "pdf" : mimeType === "image/png" ? "png" : "jpg";
      const path = `${garageId}/${requestId}/evidence-${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("identity-evidence").upload(path, bytes, { contentType: mimeType, upsert: false });
      if (upErr) throw new Error("Upload failed: " + upErr.message);
      const retentionUntil = addMonths(new Date(), 6).toISOString();
      const { data: c } = await supabase.from("gf_identity_evidence").insert({ garage_id: garageId, request_id: requestId, evidence_type: evidenceType, storage_path: path, evidence_notes: notes, retention_until: retentionUntil, created_at: iso }).select().single();
      await audit("privacy_identity_evidence_uploaded", { request_id: requestId, evidence_id: c.id }); return ok(c);
    }
    if (action === "get_evidence_download") {
      requirePrivacy();
      const evidenceId = body.evidenceId;
      const { data: ev } = await supabase.from("gf_identity_evidence").select("*").eq("id", evidenceId).eq("garage_id", garageId).maybeSingle();
      if (!ev) return fail("Evidence not found", 404);
      const { data } = await supabase.storage.from("identity-evidence").createSignedUrl(ev.storage_path, 300);
      await audit("privacy_identity_evidence_viewed", { evidence_id: evidenceId }); return ok({ url: data?.signedUrl ?? null });
    }
    if (action === "run_search") {
      requirePrivacy();
      const requestId = body.requestId; if (!requestId) throw new Error("requestId required");
      const { data: req } = await supabase.from("gf_privacy_requests").select("*").eq("id", requestId).eq("garage_id", garageId).maybeSingle();
      if (!req) return fail("Request not found", 404);
      if (req.identity_verification_status !== "verified") throw new Error("Identity must be verified before searching");
      const subjectId = req.subject_customer_id; if (!subjectId) throw new Error("No subject customer linked to this request");
      const { data: customer } = await supabase.from("customers").select("*").eq("id", subjectId).eq("garage_id", garageId).maybeSingle();
      if (!customer) throw new Error("Subject customer not found in this garage");
      await supabase.from("gf_privacy_request_records").delete().eq("garage_id", garageId).eq("request_id", requestId);
      const results: Array<{ record_type: string; record_reference: string | null; record_summary: string | null; third_party_flag: boolean }> = [];
      results.push({ record_type: "customer", record_reference: customer.name, record_summary: "Customer profile: " + [customer.name, customer.email, customer.phone].filter(Boolean).join(", "), third_party_flag: false });
      const collect = (rows: any[], type: string, refFn: (r: any) => string, sumFn: (r: any) => string, thirdParty = false) => { for (const r of rows) results.push({ record_type: type, record_reference: refFn(r), record_summary: sumFn(r), third_party_flag: thirdParty }); };
      const [vehicles, bookings, jobs, quotes, invoices, payments, portal, comms, calls, fleetContacts] = await Promise.all([
        supabase.from("vehicles").select("id,registration,make,model,vin").eq("garage_id", garageId).eq("customer_id", subjectId),
        supabase.from("workshop_bookings").select("id,title,status,starts_at").eq("garage_id", garageId).eq("customer_id", subjectId),
        supabase.from("jobs").select("id,job_number,title,status").eq("garage_id", garageId).eq("customer_id", subjectId),
        supabase.from("quotes").select("id,quote_number,status,gross_total_minor").eq("garage_id", garageId).eq("customer_id", subjectId),
        supabase.from("invoices").select("id,invoice_number,status,gross_total_minor,balance_due_minor").eq("garage_id", garageId).eq("customer_id", subjectId),
        supabase.from("payments").select("id,provider,method,status,amount").eq("garage_id", garageId).eq("customer_id", subjectId),
        supabase.from("customer_portal_users").select("id,status").eq("garage_id", garageId).eq("customer_id", subjectId),
        supabase.from("communication_queue").select("id,channel,recipient,subject_snapshot,status").eq("garage_id", garageId).eq("customer_id", subjectId),
        supabase.from("call_sessions").select("id,caller_phone,started_at,summary").eq("garage_id", garageId).eq("matched_customer_id", subjectId),
        customer.email ? supabase.from("fleet_contacts").select("id,name,email,phone").eq("garage_id", garageId).eq("email", customer.email) : Promise.resolve({ data: [], error: null }),
      ]);
      collect(vehicles.data ?? [], "vehicle", (r) => r.registration, (r) => `${r.make ?? ""} ${r.model ?? ""}`.trim() || r.registration, false);
      collect(bookings.data ?? [], "booking", (r) => r.title, (r) => `${r.status} ${r.starts_at ?? ""}`.trim(), false);
      collect(jobs.data ?? [], "job", (r) => r.job_number, (r) => `${r.title} (${r.status})`, false);
      collect(quotes.data ?? [], "quote", (r) => r.quote_number, (r) => `Quote ${r.status}`, false);
      collect(invoices.data ?? [], "invoice", (r) => r.invoice_number, (r) => `Invoice ${r.status}, balance ${r.balance_due_minor}`, false);
      collect(payments.data ?? [], "payment", (r) => r.id?.slice(0, 8) ?? "payment", (r) => `${r.provider ?? r.method} ${r.amount}`, false);
      collect(portal.data ?? [], "portal", (r) => "Portal account", (r) => `Status ${r.status}`, false);
      collect(comms.data ?? [], "communication", (r) => r.subject_snapshot ?? r.channel, (r) => `${r.channel} ${r.recipient ?? ""}`.trim(), false);
      collect(calls.data ?? [], "call", (r) => r.caller_phone ?? "call", (r) => r.summary ?? "Call record", true);
      collect(fleetContacts.data ?? [], "fleet_contact", (r) => r.name, (r) => `Fleet contact ${r.email ?? ""}`.trim(), true);
      const jobIds = (jobs.data ?? []).map((j: any) => j.id);
      if (jobIds.length) {
        const [inspections, attachments] = await Promise.all([
          supabase.from("job_inspections").select("id,status,started_at").eq("garage_id", garageId).in("job_id", jobIds),
          supabase.from("job_attachments").select("id,original_filename,caption").eq("garage_id", garageId).in("job_id", jobIds).is("deleted_at", null),
        ]);
        collect(inspections.data ?? [], "inspection", (r) => "Inspection", (r) => `Inspection ${r.status} ${r.started_at ?? ""}`.trim(), false);
        collect(attachments.data ?? [], "media", (r) => r.original_filename, (r) => r.caption ?? "Job attachment", false);
      }
      const insertRows = results.map((r) => ({ garage_id: garageId, request_id: requestId, record_type: r.record_type, record_reference: r.record_reference, record_summary: r.record_summary, include_decision: "include", third_party_flag: r.third_party_flag, created_at: iso }));
      const { data: inserted } = await supabase.from("gf_privacy_request_records").insert(insertRows).select("id");
      await supabase.from("gf_privacy_requests").update({ status: "review", updated_at: iso }).eq("id", requestId).eq("garage_id", garageId);
      await audit("privacy_search_executed", { request_id: requestId, records_found: (inserted ?? []).length }); return ok({ recordsFound: (inserted ?? []).length });
    }
    if (action === "update_request_record") {
      requirePrivacy();
      const recordId = body.recordId; const decision = body.includeDecision;
      if (!recordId || !["include", "exclude", "redact"].includes(decision)) throw new Error("recordId and valid includeDecision required");
      const { data: u } = await supabase.from("gf_privacy_request_records").update({ include_decision: decision, decision_reason: body.decisionReason ?? null, third_party_flag: body.thirdPartyFlag ?? false, decided_by: user.id, decided_at: iso }).eq("id", recordId).eq("garage_id", garageId).select().single();
      await audit("privacy_record_decision", { record_id: recordId, decision }); return ok(u);
    }
    if (action === "generate_export") {
      requirePrivacy();
      const requestId = body.requestId; if (!requestId) throw new Error("requestId required");
      const { data: req } = await supabase.from("gf_privacy_requests").select("*").eq("id", requestId).eq("garage_id", garageId).maybeSingle();
      if (!req) return fail("Request not found", 404);
      const { data: records } = await supabase.from("gf_privacy_request_records").select("*").eq("garage_id", garageId).eq("request_id", requestId).eq("include_decision", "include").order("record_type");
      const { data: customer } = req.subject_customer_id ? await supabase.from("customers").select("*").eq("id", req.subject_customer_id).eq("garage_id", garageId).maybeSingle() : { data: null };
      const expiresAt = addDays(new Date(), 7).toISOString();
      const manifest = { request_reference: req.reference, request_type: req.request_type, generated_at: iso, expires_at: expiresAt, purposes: "Responding to a data-subject rights request under UK GDPR", retention_note: "This export must be deleted after the request is fulfilled", record_count: (records ?? []).length };
      const exportPayload = { manifest, requester: { name: req.requester_name, contact: req.requester_contact, kind: req.requester_kind }, subject: customer ? { name: customer.name, email: customer.email, phone: customer.phone, address: customer.address, notes: customer.notes } : null, records: (records ?? []).map((r: any) => ({ type: r.record_type, reference: r.record_reference, summary: r.record_summary, thirdPartyFlagged: r.third_party_flag })) };
      const jsonStr = JSON.stringify(exportPayload, null, 2);
      const htmlStr = buildExportHtml(req, customer, records ?? []);
      const stamp = Date.now();
      const jsonPath = `${garageId}/${requestId}/export-${stamp}.json`;
      const htmlPath = `${garageId}/${requestId}/export-${stamp}.html`;
      await supabase.storage.from("privacy-exports").upload(jsonPath, jsonStr, { contentType: "application/json", upsert: false });
      await supabase.storage.from("privacy-exports").upload(htmlPath, htmlStr, { contentType: "text/html", upsert: false });
      const [jsonExp, htmlExp] = await Promise.all([
        supabase.from("gf_privacy_exports").insert({ garage_id: garageId, request_id: requestId, format: "json", storage_path: jsonPath, manifest, expires_at: expiresAt, status: "ready", generated_at: iso, created_at: iso }).select().single(),
        supabase.from("gf_privacy_exports").insert({ garage_id: garageId, request_id: requestId, format: "html", storage_path: htmlPath, manifest, expires_at: expiresAt, status: "ready", generated_at: iso, created_at: iso }).select().single(),
      ]);
      await audit("privacy_export_generated", { request_id: requestId, export_ids: [jsonExp.data?.id, htmlExp.data?.id].filter(Boolean) }); return ok({ exports: [jsonExp.data, htmlExp.data].filter(Boolean), expiresAt });
    }
    if (action === "get_export_download") {
      requirePrivacy();
      const exportId = body.exportId;
      const { data: exp } = await supabase.from("gf_privacy_exports").select("*").eq("id", exportId).eq("garage_id", garageId).maybeSingle();
      if (!exp) return fail("Export not found", 404);
      if (exp.expires_at && new Date(exp.expires_at) < new Date()) return fail("Export has expired", 410);
      const { data } = await supabase.storage.from("privacy-exports").createSignedUrl(exp.storage_path, 3600);
      await supabase.from("gf_privacy_exports").update({ download_count: (exp.download_count ?? 0) + 1, downloaded_at: iso }).eq("id", exportId).eq("garage_id", garageId);
      await audit("privacy_export_downloaded", { export_id: exportId }); return ok({ url: data?.signedUrl ?? null });
    }
    if (action === "record_rectification") {
      requirePrivacy();
      const requestId = body.requestId; if (!requestId) throw new Error("requestId required");
      const { data: c } = await supabase.from("gf_privacy_rectifications").insert({ garage_id: garageId, request_id: requestId, record_type: body.recordType ?? null, record_id: body.recordId ?? null, field_name: body.fieldName ?? null, current_value: body.currentValue ?? null, requested_value: body.requestedValue ?? null, evidence: body.evidence ?? null, decision: body.decision ?? "pending", decision_reason: body.decisionReason ?? null, amendment_note: body.amendmentNote ?? null, reviewer: body.decision ? user.id : null, decided_at: body.decision ? iso : null, created_at: iso }).select().single();
      await audit("privacy_rectification_recorded", { request_id: requestId, rectification_id: c.id, decision: body.decision ?? "pending" }); return ok(c);
    }
    if (action === "decide_rectification") {
      requirePrivacy();
      const rectificationId = body.rectificationId; const decision = body.decision;
      if (!rectificationId || !["approved", "rejected", "amended"].includes(decision)) throw new Error("rectificationId and valid decision required");
      const { data: u } = await supabase.from("gf_privacy_rectifications").update({ decision, decision_reason: body.decisionReason ?? null, amendment_note: body.amendmentNote ?? null, reviewer: user.id, decided_at: iso }).eq("id", rectificationId).eq("garage_id", garageId).select().single();
      await audit("privacy_rectification_decided", { rectification_id: rectificationId, decision }); return ok(u);
    }
    if (action === "build_erasure_review") {
      requirePrivacy();
      const requestId = body.requestId; if (!requestId) throw new Error("requestId required");
      const { data: req } = await supabase.from("gf_privacy_requests").select("*").eq("id", requestId).eq("garage_id", garageId).maybeSingle();
      if (!req) return fail("Request not found", 404);
      const { data: existing } = await supabase.from("gf_erasure_reviews").select("*").eq("garage_id", garageId).eq("request_id", requestId);
      if ((existing ?? []).length > 0) return ok({ reviews: existing, alreadyBuilt: true });
      const { data: records } = await supabase.from("gf_privacy_request_records").select("*").eq("garage_id", garageId).eq("request_id", requestId);
      const { data: holds } = await supabase.from("gf_retention_holds").select("record_type, record_id").eq("garage_id", garageId).is("released_date", null);
      const holdKeys = new Set((holds ?? []).map((h: any) => `${h.record_type}:${h.record_id ?? ""}`));
      const reviews = (records ?? []).map((r: any) => {
        const hasHold = holdKeys.has(`${r.record_type}:`) || holdKeys.has(`${r.record_type}:${r.record_reference}`);
        let defaultAction = "retain";
        if (["customer", "portal", "communication", "call"].includes(r.record_type)) defaultAction = hasHold ? "retain" : "anonymise";
        if (r.record_type === "portal") defaultAction = "delete";
        return { garage_id: garageId, request_id: requestId, record_type: r.record_type, record_id: null, record_reference: r.record_reference, action: defaultAction, has_active_hold: hasHold, created_at: iso };
      });
      const { data: inserted } = await supabase.from("gf_erasure_reviews").insert(reviews).select("*");
      await audit("privacy_erasure_review_built", { request_id: requestId, review_count: (inserted ?? []).length }); return ok({ reviews: inserted, alreadyBuilt: false });
    }
    if (action === "decide_erasure_review") {
      requirePrivacy();
      const reviewId = body.reviewId; const actionVal = body.decision; const reason = body.reason;
      if (!reviewId || !ERASURE_ACTIONS.includes(actionVal)) throw new Error("reviewId and valid action required");
      const { data: u } = await supabase.from("gf_erasure_reviews").update({ action: actionVal, reason: reason ?? null, decided_by: user.id, decided_at: iso }).eq("id", reviewId).eq("garage_id", garageId).select().single();
      await audit("privacy_erasure_review_decided", { review_id: reviewId, action: actionVal }); return ok(u);
    }
    if (action === "approve_erasure") {
      requireOwner();
      const requestId = body.requestId; if (!requestId) throw new Error("requestId required");
      const { data: req } = await supabase.from("gf_privacy_requests").select("*").eq("id", requestId).eq("garage_id", garageId).maybeSingle();
      if (!req) return fail("Request not found", 404);
      const { data: reviews } = await supabase.from("gf_erasure_reviews").select("*").eq("garage_id", garageId).eq("request_id", requestId).in("action", ["anonymise", "delete"]).eq("has_active_hold", false);
      const manifestRows: Array<Record<string, unknown>> = [];
      const subjectId = req.subject_customer_id;
      for (const rev of (reviews ?? [])) {
        if (rev.record_type === "customer" && subjectId) {
          await supabase.from("customers").update({ name: "Anonymised customer", first_name: null, last_name: null, email: null, phone: null, address: null, preferred_contact: null, notes: null, updated_at: iso }).eq("id", subjectId).eq("garage_id", garageId);
          manifestRows.push({ garage_id: garageId, request_id: requestId, record_type: "customer", record_ids: [subjectId], action: "anonymise", approver: user.id, executed_at: iso, created_at: iso });
        } else if (rev.record_type === "portal" && subjectId) {
          await supabase.from("customer_portal_users").update({ status: "revoked", revoked_at: iso }).eq("garage_id", garageId).eq("customer_id", subjectId);
          manifestRows.push({ garage_id: garageId, request_id: requestId, record_type: "portal", record_ids: [subjectId], action: "revoke", approver: user.id, executed_at: iso, created_at: iso });
        } else if (rev.record_type === "communication" && subjectId) {
          const { data: commIds } = await supabase.from("communication_queue").select("id").eq("garage_id", garageId).eq("customer_id", subjectId);
          await supabase.from("communication_queue").delete().eq("garage_id", garageId).eq("customer_id", subjectId);
          manifestRows.push({ garage_id: garageId, request_id: requestId, record_type: "communication", record_ids: (commIds ?? []).map((c: any) => c.id), action: "delete", approver: user.id, executed_at: iso, created_at: iso });
        } else if (rev.record_type === "call" && subjectId) {
          const { data: callIds } = await supabase.from("call_sessions").select("id").eq("garage_id", garageId).eq("matched_customer_id", subjectId);
          await supabase.from("call_sessions").update({ caller_phone: null, caller_number_normalised: null, matched_customer_id: null, summary: null, conversation_history: null, updated_at: iso }).eq("garage_id", garageId).eq("matched_customer_id", subjectId);
          manifestRows.push({ garage_id: garageId, request_id: requestId, record_type: "call", record_ids: (callIds ?? []).map((c: any) => c.id), action: "anonymise", approver: user.id, executed_at: iso, created_at: iso });
        } else if (rev.record_type === "vehicle" && subjectId) {
          const { data: vehIds } = await supabase.from("vehicles").select("id").eq("garage_id", garageId).eq("customer_id", subjectId);
          await supabase.from("vehicles").update({ vin: null, updated_at: iso }).eq("garage_id", garageId).eq("customer_id", subjectId);
          manifestRows.push({ garage_id: garageId, request_id: requestId, record_type: "vehicle", record_ids: (vehIds ?? []).map((v: any) => v.id), action: "anonymise", approver: user.id, executed_at: iso, created_at: iso });
        }
      }
      if (manifestRows.length) await supabase.from("gf_deletion_manifests").insert(manifestRows);
      await supabase.from("gf_privacy_requests").update({ status: "completed", completion_date: iso, updated_at: iso }).eq("id", requestId).eq("garage_id", garageId);
      await audit("privacy_erasure_executed", { request_id: requestId, actions: manifestRows.map((m: any) => m.record_type) });
      return ok({ executed: manifestRows.length, types: manifestRows.map((m: any) => m.record_type) });
    }

    if (action === "list_retention_rules") { requirePrivacy(); const { data } = await supabase.from("gf_retention_rules").select("*").eq("garage_id", garageId).order("category"); return ok(data ?? []); }
    if (action === "upsert_retention_rule") {
      requirePrivacy();
      const fields: Record<string, unknown> = { category: body.category, description: body.description ?? null, retention_days: body.retentionDays ?? null, retention_unit: body.retentionUnit ?? "months", tables_affected: body.tablesAffected ?? null, files_affected: body.filesAffected ?? null, purpose: body.purpose ?? null, justification: body.justification ?? null, review_date: body.reviewDate ?? null, updated_at: iso };
      if (!fields.category) throw new Error("category required");
      if (body.id) { const { data: u } = await supabase.from("gf_retention_rules").update(fields).eq("id", body.id).eq("garage_id", garageId).select().single(); await audit("privacy_retention_rule_updated", { rule_id: body.id, category: body.category }); return ok(u); }
      const { data: c } = await supabase.from("gf_retention_rules").insert({ ...fields, garage_id: garageId, status: "draft", created_at: iso }).select().single(); await audit("privacy_retention_rule_created", { rule_id: c.id, category: body.category }); return ok(c);
    }
    if (action === "update_retention_rule_status") {
      requirePrivacy();
      const ruleId = body.ruleId; const status = body.status;
      if (!ruleId || !RETENTION_RULE_STATUSES.includes(status)) throw new Error("ruleId and valid status required");
      if (status === "active") requireOwner();
      const updates: Record<string, unknown> = { status, updated_at: iso };
      if (status === "active") { updates.activated_by = user.id; updates.activated_at = iso; }
      const { data: u } = await supabase.from("gf_retention_rules").update(updates).eq("id", ruleId).eq("garage_id", garageId).select().single();
      await audit("privacy_retention_rule_status_changed", { rule_id: ruleId, status }); return ok(u);
    }
    if (action === "list_retention_holds") { requirePrivacy(); const { data } = await supabase.from("gf_retention_holds").select("*").eq("garage_id", garageId).order("created_at", { ascending: false }); return ok(data ?? []); }
    if (action === "create_retention_hold") {
      requirePrivacy();
      const { data: c } = await supabase.from("gf_retention_holds").insert({ garage_id: garageId, scope: body.scope ?? null, record_type: body.recordType, record_id: body.recordId ?? null, record_reference: body.recordReference ?? null, reason_category: body.reasonCategory ?? null, reason: body.reason, requested_by: user.id, start_date: iso, review_date: body.reviewDate ?? null, created_at: iso, updated_at: iso }).select().single();
      await audit("privacy_retention_hold_created", { hold_id: c.id, record_type: body.recordType }); return ok(c);
    }
    if (action === "release_retention_hold") { requirePrivacy(); const holdId = body.holdId; const { data: u } = await supabase.from("gf_retention_holds").update({ released_date: iso, updated_at: iso }).eq("id", holdId).eq("garage_id", garageId).select().single(); await audit("privacy_retention_hold_released", { hold_id: holdId }); return ok(u); }
    const RETENTION_TARGETS: Record<string, { table: string; op: "delete" | "anonymise"; ageColumn: string; note: string }> = {
      privacy_exports: { table: "gf_privacy_exports", op: "delete", ageColumn: "generated_at", note: "Expired data-rights export packages" },
      identity_evidence: { table: "gf_identity_evidence", op: "delete", ageColumn: "created_at", note: "Identity verification evidence past retention" },
      communication_queue: { table: "communication_queue", op: "delete", ageColumn: "created_at", note: "Communication queue records" },
      call_sessions: { table: "call_sessions", op: "anonymise", ageColumn: "created_at", note: "Call records (caller identity anonymised)" },
    };
    if (action === "preview_retention") {
      requirePrivacy();
      const ruleId = body.ruleId;
      const { data: rule } = await supabase.from("gf_retention_rules").select("*").eq("id", ruleId).eq("garage_id", garageId).maybeSingle();
      if (!rule) return fail("Rule not found", 404);
      const days = retentionToDays(rule.retention_days, rule.retention_unit);
      const cutoff = addDays(new Date(), -days).toISOString();
      const tables: string[] = rule.tables_affected ?? [];
      const { data: holds } = await supabase.from("gf_retention_holds").select("record_type, record_id").eq("garage_id", garageId).is("released_date", null);
      const perTable: Record<string, { eligible: number; sample: string[]; executable: boolean; note: string }> = {};
      for (const t of tables) {
        const target = RETENTION_TARGETS[t];
        if (!target) { perTable[t] = { eligible: 0, sample: [], executable: false, note: "Not auto-executed — manual review required" }; continue; }
        const { data: rows, error } = await supabase.from(target.table).select("id").eq("garage_id", garageId).lt(target.ageColumn, cutoff).limit(500);
        if (error) { perTable[t] = { eligible: 0, sample: [], executable: true, note: "Query error: " + error.message }; continue; }
        perTable[t] = { eligible: (rows ?? []).length, sample: (rows ?? []).slice(0, 5).map((r: any) => r.id), executable: true, note: target.note };
      }
      const idempotencyKey = crypto.randomUUID();
      const { data: run } = await supabase.from("gf_retention_runs").insert({ garage_id: garageId, rule_id: ruleId, mode: "dry_run", eligible_count: Object.values(perTable).reduce((s, v) => s + v.eligible, 0), affected_record_ids: perTable, status: "pending", idempotency_key: idempotencyKey, run_by: user.id, created_at: iso }).select().single();
      await audit("privacy_retention_preview", { run_id: run.id, rule_id: ruleId, eligible: run.eligible_count });
      return ok({ runId: run.id, cutoff, perTable, holdsCount: (holds ?? []).length });
    }
    if (action === "approve_retention_run") {
      requireOwner();
      const runId = body.runId; if (!runId) throw new Error("runId required");
      const { data: run } = await supabase.from("gf_retention_runs").select("*").eq("id", runId).eq("garage_id", garageId).maybeSingle();
      if (!run) return fail("Run not found", 404);
      if (run.status !== "pending") throw new Error("Run already processed");
      await supabase.from("gf_retention_runs").update({ status: "processing", approved_by: user.id, started_at: iso }).eq("id", runId).eq("garage_id", garageId);
      const perTable = run.affected_record_ids ?? {};
      const manifest: Record<string, unknown> = {};
      const failures: string[] = [];
      for (const [t, info] of Object.entries(perTable)) {
        const target = RETENTION_TARGETS[t as string];
        if (!target) { manifest[t] = { skipped: "manual review required" }; continue; }
        try {
          if (target.op === "delete") {
            const { data: ids } = await supabase.from(target.table).select("id").eq("garage_id", garageId).lt(target.ageColumn, run.created_at).limit(500);
            const idList = (ids ?? []).map((r: any) => r.id);
            if (idList.length) await supabase.from(target.table).delete().eq("garage_id", garageId).in("id", idList);
            manifest[t] = { deleted: idList.length, ids: idList };
          } else {
            const { data: ids } = await supabase.from(target.table).select("id").eq("garage_id", garageId).lt(target.ageColumn, run.created_at).limit(500);
            const idList = (ids ?? []).map((r: any) => r.id);
            if (idList.length) await supabase.from(target.table).update({ caller_phone: null, caller_number_normalised: null, summary: null, conversation_history: null, updated_at: iso }).eq("garage_id", garageId).in("id", idList);
            manifest[t] = { anonymised: idList.length, ids: idList };
          }
        } catch (e: unknown) { failures.push(`${t}: ${e instanceof Error ? e.message : "error"}`); }
      }
      const finalStatus = failures.length ? "partial" : "completed";
      await supabase.from("gf_retention_runs").update({ status: finalStatus, manifest, failure_summary: failures.length ? failures.join("; ") : null, completed_at: iso }).eq("id", runId).eq("garage_id", garageId);
      await audit("privacy_retention_executed", { run_id: runId, status: finalStatus, manifest_keys: Object.keys(manifest) });
      return ok({ status: finalStatus, manifest, failures });
    }
    if (action === "list_retention_runs") { requirePrivacy(); const { data } = await supabase.from("gf_retention_runs").select("*, rule:gf_retention_rules(category)").eq("garage_id", garageId).order("created_at", { ascending: false }); return ok((data ?? []).map((r: any) => ({ ...r, category: r.rule?.category ?? null }))); }

    if (action === "get_consent_summary") {
      requirePrivacy();
      const [prefs, events] = await Promise.all([
        supabase.from("customer_communication_preferences").select("*").eq("garage_id", garageId).order("updated_at", { ascending: false }),
        supabase.from("gf_consent_events").select("*").eq("garage_id", garageId).order("created_at", { ascending: false }).limit(100),
      ]);
      return ok({ preferences: prefs.data ?? [], events: events.data ?? [] });
    }
    if (action === "list_consent_events") { requirePrivacy(); const { data } = await supabase.from("gf_consent_events").select("*, customer:customers(name)").eq("garage_id", garageId).order("created_at", { ascending: false }).limit(200); return ok((data ?? []).map((r: any) => ({ ...r, customerName: r.customer?.name ?? null }))); }
    if (action === "update_consent_preference") {
      requirePrivacy();
      const customerId = body.customerId; const channel = body.channel; const purpose = body.purpose; const newValue = body.newValue;
      if (!customerId || !CONSENT_CHANNELS.includes(channel) || !CONSENT_PURPOSES.includes(purpose) || typeof newValue !== "boolean") throw new Error("customerId, valid channel, valid purpose and boolean newValue required");
      const { data: pref } = await supabase.from("customer_communication_preferences").select("*").eq("garage_id", garageId).eq("customer_id", customerId).maybeSingle();
      const col = consentColumn(channel, purpose);
      const previousValue = pref?.[col] ?? false;
      const updates: Record<string, unknown> = { updated_at: iso }; updates[col] = newValue;
      if (pref) { await supabase.from("customer_communication_preferences").update(updates).eq("id", pref.id).eq("garage_id", garageId); }
      else { const base = { garage_id: garageId, customer_id: customerId, legal_basis: "consent", source: "staff_update", captured_at: iso, updated_at: iso }; await supabase.from("customer_communication_preferences").insert({ ...base, ...updates }); }
      await supabase.from("gf_consent_events").insert({ garage_id: garageId, customer_id: customerId, person_kind: "customer", channel, purpose, previous_value: String(previousValue), new_value: String(newValue), source: body.source ?? "staff_update", policy_version: body.policyVersion ?? null, actor_user_id: user.id, created_at: iso });
      await audit("privacy_consent_changed", { customer_id: customerId, channel, purpose, new_value: newValue });
      return ok({ updated: true, channel, purpose, previousValue, newValue });
    }

    if (action === "list_policy_versions") { requirePrivacy(); const { data } = await supabase.from("gf_privacy_policy_versions").select("*").eq("garage_id", garageId).order("published_at", { ascending: false }); return ok(data ?? []); }
    if (action === "publish_policy_version") {
      requirePrivacy();
      const { data: c } = await supabase.from("gf_privacy_policy_versions").insert({ garage_id: garageId, version: body.version, title: body.title ?? "Privacy Notice", published_at: iso, effective_at: body.effectiveAt ?? iso, status: "published", content_ref: body.contentRef ?? null, change_summary: body.changeSummary ?? null, created_at: iso, updated_at: iso }).select().single();
      await audit("privacy_policy_published", { policy_id: c.id, version: body.version }); return ok(c);
    }

    if (action === "list_incidents") { requirePrivacy(); const { data } = await supabase.from("gf_privacy_incidents").select("*").eq("garage_id", garageId).order("awareness_at", { ascending: false }); return ok(data ?? []); }
    if (action === "get_incident") {
      requirePrivacy();
      const incidentId = body.incidentId;
      const { data: inc } = await supabase.from("gf_privacy_incidents").select("*").eq("id", incidentId).eq("garage_id", garageId).maybeSingle();
      if (!inc) return fail("Incident not found", 404);
      const hoursElapsed = Math.max(0, Math.round((Date.now() - new Date(inc.awareness_at).getTime()) / 3600000));
      return ok({ incident: inc, hoursSinceAwareness: hoursElapsed, timer72: Math.max(0, 72 - hoursElapsed) });
    }
    if (action === "create_incident") {
      requirePrivacy();
      if (!body.incidentType || !INCIDENT_TYPES.includes(body.incidentType)) throw new Error("Valid incidentType required");
      const reference = await nextReference("GF-INC", "gf_privacy_incidents");
      const { data: c } = await supabase.from("gf_privacy_incidents").insert({ garage_id: garageId, reference, title: body.title ?? null, description: body.description ?? null, awareness_at: body.awarenessAt ?? iso, reporter: user.id, incident_type: body.incidentType, systems_affected: body.systemsAffected ?? null, data_categories: body.dataCategories ?? null, approx_people_affected: body.approxPeopleAffected ?? null, containment_actions: body.containmentActions ?? null, status: "open", created_at: iso, updated_at: iso }).select().single();
      await audit("privacy_incident_created", { incident_id: c.id, reference, incident_type: body.incidentType }); return ok(c);
    }
    if (action === "update_incident") {
      requirePrivacy();
      const incidentId = body.incidentId;
      const { data: inc } = await supabase.from("gf_privacy_incidents").select("*").eq("id", incidentId).eq("garage_id", garageId).maybeSingle();
      if (!inc) return fail("Incident not found", 404);
      const updates: Record<string, unknown> = { updated_at: iso };
      const mappable: Record<string, string> = { title: "title", description: "description", incidentType: "incident_type", containmentActions: "containment_actions", riskAssessment: "risk_assessment", notificationDecision: "notification_decision", icoNotificationStatus: "ico_notification_status", individualNotificationStatus: "individual_notification_status", lessonsLearned: "lessons_learned", status: "status" };
      for (const [k, col] of Object.entries(mappable)) if (body[k] !== undefined) updates[col] = body[k];
      if (body.systemsAffected !== undefined) updates.systems_affected = body.systemsAffected;
      if (body.dataCategories !== undefined) updates.data_categories = body.dataCategories;
      if (body.approxPeopleAffected !== undefined) updates.approx_people_affected = body.approxPeopleAffected;
      if (body.decisionMaker !== undefined) updates.decision_maker = body.decisionMaker;
      if (body.icoNotifiedAt !== undefined) updates.ico_notified_at = body.icoNotifiedAt;
      if (body.closureDate !== undefined) updates.closure_date = body.closureDate;
      if (body.status === "closed" && !updates.closure_date) updates.closure_date = iso;
      const { data: u } = await supabase.from("gf_privacy_incidents").update(updates).eq("id", incidentId).eq("garage_id", garageId).select().single();
      await audit("privacy_incident_updated", { incident_id: incidentId, keys: Object.keys(updates) }); return ok(u);
    }

    if (action === "get_closure_status") { requireOwner(); const { data } = await supabase.from("gf_tenant_closures").select("*").eq("garage_id", garageId).order("created_at", { ascending: false }).limit(1); return ok(data?.[0] ?? null); }
    if (action === "request_closure") {
      requireOwner();
      const { count: openJobs } = await supabase.from("jobs").select("id", { count: "exact", head: true }).eq("garage_id", garageId).in("status", ["booked", "in_progress", "awaiting_parts", "awaiting_approval", "ready"]);
      const { count: openInvoices } = await supabase.from("invoices").select("id", { count: "exact", head: true }).eq("garage_id", garageId).in("status", ["issued", "sent", "partially_paid"]);
      const { count: openPrivacy } = await supabase.from("gf_privacy_requests").select("id", { count: "exact", head: true }).eq("garage_id", garageId).in("status", ["received", "identity_check", "searching", "review", "response_ready", "paused_for_clarification"]);
      const coolingOffUntil = addDays(new Date(), 30).toISOString();
      const { data: c } = await supabase.from("gf_tenant_closures").insert({ garage_id: garageId, requested_by: user.id, status: "cooling_off", reason: body.reason ?? null, export_requested: body.exportRequested ?? false, cooling_off_until: coolingOffUntil, unresolved_summary: { open_jobs: openJobs ?? 0, open_invoices: openInvoices ?? 0, open_privacy_requests: openPrivacy ?? 0 }, created_at: iso, updated_at: iso }).select().single();
      await audit("privacy_tenant_closure_requested", { closure_id: c.id, cooling_off_until: coolingOffUntil }); return ok(c);
    }
    if (action === "cancel_closure") {
      requireOwner();
      const { data: latest } = await supabase.from("gf_tenant_closures").select("*").eq("garage_id", garageId).order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (!latest || ["completed", "cancelled"].includes(latest.status)) return fail("No active closure to cancel", 400);
      const { data: u } = await supabase.from("gf_tenant_closures").update({ status: "cancelled", cancelled_at: iso, updated_at: iso }).eq("id", latest.id).eq("garage_id", garageId).select().single();
      await audit("privacy_tenant_closure_cancelled", { closure_id: latest.id }); return ok(u);
    }
    if (action === "approve_closure") {
      requireOwner();
      const { data: latest } = await supabase.from("gf_tenant_closures").select("*").eq("garage_id", garageId).order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (!latest || latest.status !== "cooling_off") return fail("No closure in cooling-off period", 400);
      const scheduledDeletion = addDays(new Date(), 30).toISOString();
      const closureManifest = { approved_at: iso, approved_by: user.id, scheduled_deletion_at: scheduledDeletion, actions: ["revoke_staff_sessions", "disable_portal_access", "apply_retention_policy", "preserve_approved_records"] };
      await supabase.from("gf_tenant_closures").update({ status: "scheduled", approved_by: user.id, scheduled_deletion_at: scheduledDeletion, closure_manifest: closureManifest, updated_at: iso }).eq("id", latest.id).eq("garage_id", garageId);
      await supabase.from("customer_portal_users").update({ status: "revoked", revoked_at: iso }).eq("garage_id", garageId).neq("status", "revoked");
      await audit("privacy_tenant_closure_approved", { closure_id: latest.id, scheduled_deletion_at: scheduledDeletion });
      return ok({ status: "scheduled", scheduledDeletionAt: scheduledDeletion });
    }

    if (action === "list_audit_events") {
      requirePrivacy();
      let q = supabase.from("garage_audit_events").select("*").eq("garage_id", garageId).like("event_type", "privacy_%").order("created_at", { ascending: false }).limit(200);
      if (body.requestId) q = q.contains("safe_metadata", { request_id: body.requestId });
      const { data } = await q;
      return ok(data ?? []);
    }

    return fail("Unknown action: " + action);
  } catch (e: unknown) {
    return fail(e instanceof Error ? e.message : "Server error");
  }
});

function retentionToDays(value: number | null, unit: string): number { const v = value ?? 365; if (unit === "days") return v; if (unit === "weeks") return v * 7; if (unit === "years") return v * 365; return v * 30; }
function consentColumn(channel: string, purpose: string): string { const p = purpose === "mot_reminders" || purpose === "service_messages" ? "service_updates" : purpose; if (channel === "sms") return p === "marketing" ? "sms_marketing" : "sms_service_updates"; if (channel === "email") return p === "marketing" ? "email_marketing" : "email_service_updates"; return "preferred_channel"; }
function buildExportHtml(req: any, customer: any, records: any[]): string {
  const rows = (records ?? []).map((r: any) => `<tr><td>${escapeHtml(r.record_type)}</td><td>${escapeHtml(r.record_reference ?? "")}</td><td>${escapeHtml(r.record_summary ?? "")}</td></tr>`).join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Data Subject Access Export</title><style>body{font-family:-apple-system,system-ui,sans-serif;margin:40px;color:#111}h1{font-size:20px}table{border-collapse:collapse;width:100%;margin-top:16px}td,th{border:1px solid #ddd;padding:8px;text-align:left;font-size:14px}th{background:#f5f5f5}</style></head><body><h1>Data Subject Access Export</h1><p><strong>Reference:</strong> ${escapeHtml(req.reference)} &nbsp; <strong>Type:</strong> ${escapeHtml(req.request_type)}</p><p><strong>Subject:</strong> ${escapeHtml(customer?.name ?? "Unknown")} &nbsp; ${escapeHtml(customer?.email ?? "")}</p><p><strong>Generated:</strong> ${new Date().toISOString()}</p><p>This export was generated in response to a data-rights request and must be deleted once the request is fulfilled.</p><table><thead><tr><th>Type</th><th>Reference</th><th>Summary</th></tr></thead><tbody>${rows}</tbody></table></body></html>`;
}
function escapeHtml(s: string): string { return (s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }