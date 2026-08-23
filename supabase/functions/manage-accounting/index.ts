import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type, apikey" };

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace("Bearer ", "");
    if (!token) throw new Error("Missing authorization token");

    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) throw new Error("Invalid token");

    const { action, ...params } = await req.json();

    switch (action) {
      case "get_connections": return json(await getConnections(supabase, user.id, params));
      case "get_connection": return json(await getConnection(supabase, user.id, params));
      case "get_provider_status": return json(await getProviderStatus(supabase, user.id, params));
      case "disconnect_provider": return json(await disconnectProvider(supabase, user.id, params));
      case "get_mappings": return json(await getMappings(supabase, user.id, params));
      case "save_mappings": return json(await saveMappings(supabase, user.id, params));
      case "delete_mapping": return json(await deleteMapping(supabase, user.id, params));
      case "get_contact_links": return json(await getContactLinks(supabase, user.id, params));
      case "create_contact_link": return json(await createContactLink(supabase, user.id, params));
      case "update_contact_link": return json(await updateContactLink(supabase, user.id, params));
      case "get_sync_jobs": return json(await getSyncJobs(supabase, user.id, params));
      case "get_sync_job": return json(await getSyncJob(supabase, user.id, params));
      case "get_sync_items": return json(await getSyncItems(supabase, user.id, params));
      case "retry_sync_item": return json(await retrySyncItem(supabase, user.id, params));
      case "skip_sync_item": return json(await skipSyncItem(supabase, user.id, params));
      case "cancel_sync_items": return json(await cancelSyncItems(supabase, user.id, params));
      case "get_sync_preview": return json(await getSyncPreview(supabase, user.id, params));
      case "request_sync": return json(await requestSync(supabase, user.id, params));
      case "request_historical_sync": return json(await requestHistoricalSync(supabase, user.id, params));
      case "request_supplier_bill_sync": return json(await requestSupplierBillSync(supabase, user.id, params));
      case "get_record_links": return json(await getRecordLinks(supabase, user.id, params));
      case "run_reconciliation": return json(await runReconciliation(supabase, user.id, params));
      case "get_reconciliation_issues": return json(await getReconciliationIssues(supabase, user.id, params));
      case "create_reconciliation_issue": return json(await createReconciliationIssue(supabase, user.id, params));
      case "resolve_reconciliation_issue": return json(await resolveReconciliationIssue(supabase, user.id, params));
      case "get_sync_attempts": return json(await getSyncAttempts(supabase, user.id, params));
      case "update_auto_sync": return json(await updateAutoSync(supabase, user.id, params));
      case "update_accounting_model": return json(await updateAccountingModel(supabase, user.id, params));
      case "get_initial_sync_preview": return json(await getInitialSyncPreview(supabase, user.id, params));
      case "admin_get_health": return json(await adminGetHealth(supabase, user.id, params));
      case "admin_get_all_connections": return json(await adminGetAllConnections(supabase, user.id, params));
      case "admin_pause_garage_sync": return json(await adminPauseGarageSync(supabase, user.id, params));
      case "admin_resume_garage_sync": return json(await adminResumeGarageSync(supabase, user.id, params));
      default: throw new Error("Unknown action: " + action);
    }
  } catch (err: any) {
    return new Response(JSON.stringify({ code: "ERROR", message: err.message }), { status: 400, headers: corsHeaders });
  }
});

function json(data: any) { return new Response(JSON.stringify({ code: "OK", data }), { status: 200, headers: corsHeaders }); }

async function getGarageId(supabase: any, userId: string): Promise<string> {
  const { data } = await supabase.from("garage_members").select("garage_id").eq("user_id", userId).eq("status", "active").single();
  if (!data) throw new Error("No active garage membership");
  return data.garage_id;
}

async function verifyRole(supabase: any, userId: string, allowedRoles: string[]): Promise<{ garageId: string; role: string }> {
  const { data } = await supabase.from("garage_members").select("garage_id, role").eq("user_id", userId).eq("status", "active").single();
  if (!data) throw new Error("No active garage membership");
  if (!allowedRoles.includes(data.role)) throw new Error("Insufficient permissions");
  return { garageId: data.garage_id, role: data.role };
}

async function getConnections(supabase: any, userId: string, params: any) {
  const { data } = await supabase.from("garage_members").select("garage_id, role").eq("user_id", userId).eq("status", "active").single();
  if (!data) return [];
  const { data: connections } = await supabase.from("accounting_connections").select("*").eq("garage_id", data.garage_id).order("created_at", { ascending: false });
  return connections || [];
}

async function getConnection(supabase: any, userId: string, params: any) {
  const garageId = await getGarageId(supabase, userId);
  const { data } = await supabase.from("accounting_connections").select("*").eq("garage_id", garageId).eq("provider", params.provider).maybeSingle();
  return data || null;
}

async function getProviderStatus(supabase: any, userId: string, params: any) {
  const garageId = await getGarageId(supabase, userId);
  const providers = ["xero", "quickbooks_online", "sage"];
  const result: any[] = [];

  for (const p of providers) {
    const { data: conn } = await supabase.from("accounting_connections").select("*").eq("garage_id", garageId).eq("provider", p).maybeSingle();
    let pendingCount = 0, failedCount = 0, reconIssues = 0;
    if (conn) {
      const { count: pc } = await supabase.from("accounting_sync_items").select("*", { count: "exact", head: true }).eq("garage_id", garageId).in("status", ["pending","processing"]);
      const { count: fc } = await supabase.from("accounting_sync_items").select("*", { count: "exact", head: true }).eq("garage_id", garageId).eq("status", "failed");
      const { count: rc } = await supabase.from("accounting_reconciliation_issues").select("*", { count: "exact", head: true }).eq("garage_id", garageId).eq("connection_id", conn.id).in("severity", ["open","investigating"]);
      pendingCount = pc || 0;
      failedCount = fc || 0;
      reconIssues = rc || 0;
    }
    result.push({
      provider: p,
      status: conn ? conn.status : "not_connected",
      organisationName: conn?.external_organisation_name || null,
      connectedAt: conn?.connected_at || null,
      lastSuccessfulSync: conn?.last_successful_sync_at || null,
      lastAttemptedSync: conn?.last_attempted_sync_at || null,
      autoSyncActive: conn?.status === "connected",
      pendingRecords: pendingCount,
      failedRecords: failedCount,
      reconciliationIssues: reconIssues,
      accountingModel: conn?.accounting_model || "single_organisation",
      connectedBy: null,
      isAvailable: p === "xero",
      unavailableReason: p !== "xero" ? "Coming soon" : undefined,
    });
  }
  return result;
}

async function disconnectProvider(supabase: any, userId: string, params: any) {
  const { garageId } = await verifyRole(supabase, userId, ["owner"]);
  const { data: conn } = await supabase.from("accounting_connections").select("*").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No active connection");

  const now = new Date().toISOString();
  await supabase.from("accounting_connections").update({ status: "disconnected", disconnected_at: now, updated_at: now }).eq("id", conn.id);
  await supabase.from("accounting_sync_items").update({ status: "skipped", safe_error_message: "Connection disconnected", updated_at: now }).eq("garage_id", garageId).in("status", ["pending","processing"]);

  return { disconnected: true };
}

async function getMappings(supabase: any, userId: string, params: any) {
  const garageId = await getGarageId(supabase, userId);
  const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No connection");
  let q = supabase.from("accounting_mappings").select("*").eq("garage_id", garageId).eq("connection_id", conn.id);
  if (params.mappingType) q = q.eq("mapping_type", params.mappingType);
  const { data } = await q;
  return data || [];
}

async function saveMappings(supabase: any, userId: string, params: any) {
  const { garageId } = await verifyRole(supabase, userId, ["owner", "accountant"]);
  const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No connection");

  const now = new Date().toISOString();
  for (const m of (params.mappings || [])) {
    const { error } = await supabase.from("accounting_mappings").upsert({
      garage_id: garageId, connection_id: conn.id, mapping_type: m.mappingType, local_key: m.localKey,
      external_id: m.externalId, external_code: m.externalCode, external_name_snapshot: m.externalNameSnapshot,
      status: "active", created_by: userId, updated_at: now,
    }, { onConflict: "connection_id,mapping_type,local_key" });
    if (error) throw new Error("Failed to save mapping: " + error.message);
  }

  // If mappings are complete, update connection status
  const { data: allMappings } = await supabase.from("accounting_mappings").select("local_key").eq("garage_id", garageId).eq("connection_id", conn.id).eq("status", "active");
  const mappedKeys = new Set((allMappings || []).map((m: any) => m.local_key));
  const required = ["labour_sales","parts_sales","standard_vat","bank_payments"];
  const complete = required.every(k => mappedKeys.has(k));

  if (complete) {
    await supabase.from("accounting_connections").update({ status: "connected", updated_at: now }).eq("id", conn.id);
  }

  return { saved: true, mappingsComplete: complete };
}

async function deleteMapping(supabase: any, userId: string, params: any) {
  const { garageId } = await verifyRole(supabase, userId, ["owner", "accountant"]);
  await supabase.from("accounting_mappings").delete().eq("id", params.mappingId).eq("garage_id", garageId);
  return { deleted: true };
}

async function getContactLinks(supabase: any, userId: string, params: any) {
  const garageId = await getGarageId(supabase, userId);
  const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No connection");
  let q = supabase.from("accounting_contact_links").select("*").eq("garage_id", garageId).eq("connection_id", conn.id);
  if (params.customerId) q = q.eq("customer_id", params.customerId);
  const { data } = await q;

  // Enrich with customer names
  const enriched = [];
  for (const r of (data || [])) {
    let customerName = r.external_contact_name_snapshot || null;
    if (r.customer_id && !customerName) {
      const { data: cust } = await supabase.from("customers").select("name").eq("id", r.customer_id).maybeSingle();
      if (cust) customerName = cust.name;
    }
    enriched.push({ ...r, customerName });
  }
  return enriched;
}

async function createContactLink(supabase: any, userId: string, params: any) {
  const { garageId } = await verifyRole(supabase, userId, ["owner", "accountant"]);
  const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No connection");
  const now = new Date().toISOString();

  // Check for duplicate
  const { data: existing } = await supabase.from("accounting_contact_links").select("id").eq("garage_id", garageId).eq("customer_id", params.customerId).eq("connection_id", conn.id).maybeSingle();
  if (existing) {
    const { data: updated } = await supabase.from("accounting_contact_links").update({
      external_contact_id: params.externalContactId, external_contact_name_snapshot: params.externalContactNameSnapshot,
      match_method: params.matchMethod || "manual", confirmed_by: userId, updated_at: now,
    }).eq("id", existing.id).select().single();
    return updated;
  }

  const { data, error } = await supabase.from("accounting_contact_links").insert({
    garage_id: garageId, connection_id: conn.id, customer_id: params.customerId, fleet_account_id: params.fleetAccountId || null,
    external_contact_id: params.externalContactId, external_contact_name_snapshot: params.externalContactNameSnapshot,
    match_method: params.matchMethod || "manual", confirmed_by: userId, created_at: now, updated_at: now,
  }).select().single();
  if (error) throw new Error("Failed to create contact link: " + error.message);
  return data;
}

async function updateContactLink(supabase: any, userId: string, params: any) {
  const { garageId } = await verifyRole(supabase, userId, ["owner", "accountant"]);
  const now = new Date().toISOString();
  const { data } = await supabase.from("accounting_contact_links").update({
    external_contact_id: params.externalContactId, external_contact_name_snapshot: params.externalContactNameSnapshot,
    match_method: params.matchMethod, updated_at: now,
  }).eq("id", params.linkId).eq("garage_id", garageId).select().single();
  return data;
}

async function getSyncJobs(supabase: any, userId: string, params: any) {
  const garageId = await getGarageId(supabase, userId);
  let q = supabase.from("accounting_sync_jobs").select("*").eq("garage_id", garageId).order("created_at", { ascending: false });
  if (params.provider) {
    const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
    if (conn) q = q.eq("connection_id", conn.id);
  }
  if (params.status) q = q.eq("status", params.status);
  const { data } = await q.limit(50);
  return data || [];
}

async function getSyncJob(supabase: any, userId: string, params: any) {
  const garageId = await getGarageId(supabase, userId);
  const { data: job } = await supabase.from("accounting_sync_jobs").select("*").eq("garage_id", garageId).eq("id", params.syncJobId).single();
  if (!job) throw new Error("Sync job not found");
  const { data: items } = await supabase.from("accounting_sync_items").select("*").eq("garage_id", garageId).eq("sync_job_id", params.syncJobId).order("created_at", { ascending: false });
  return { job, items: items || [] };
}

async function getSyncItems(supabase: any, userId: string, params: any) {
  const garageId = await getGarageId(supabase, userId);
  let q = supabase.from("accounting_sync_items").select("*").eq("garage_id", garageId).order("updated_at", { ascending: false }).limit(200);
  if (params.status) q = q.eq("status", params.status);
  if (params.syncJobId) q = q.eq("sync_job_id", params.syncJobId);
  if (params.localRecordType) q = q.eq("local_record_type", params.localRecordType);
  if (params.search) q = q.or(`local_record_id.ilike.%${params.search}%,external_reference.ilike.%${params.search}%`);
  const { data } = await q;
  return data || [];
}

async function retrySyncItem(supabase: any, userId: string, params: any) {
  const { garageId } = await verifyRole(supabase, userId, ["owner", "accountant"]);
  const now = new Date().toISOString();
  await supabase.from("accounting_sync_items").update({
    status: "pending", attempt_count: 0, error_code: null, safe_error_message: null, updated_at: now,
  }).eq("id", params.itemId).eq("garage_id", garageId);
  return { retried: true };
}

async function skipSyncItem(supabase: any, userId: string, params: any) {
  const { garageId } = await verifyRole(supabase, userId, ["owner", "accountant"]);
  const now = new Date().toISOString();
  await supabase.from("accounting_sync_items").update({ status: "skipped", updated_at: now }).eq("id", params.itemId).eq("garage_id", garageId);
  return { skipped: true };
}

async function cancelSyncItems(supabase: any, userId: string, params: any) {
  const { garageId } = await verifyRole(supabase, userId, ["owner", "accountant"]);
  const now = new Date().toISOString();
  let q = supabase.from("accounting_sync_items").update({ status: "skipped", safe_error_message: "Cancelled by user", updated_at: now }).eq("garage_id", garageId);
  if (params.syncJobId) q = q.eq("sync_job_id", params.syncJobId);
  if (params.ids && params.ids.length) q = q.in("id", params.ids);
  await q.in("status", ["pending","attention_required"]);

  // Also cancel the job if all items are done
  if (params.syncJobId) {
    const { data: remaining } = await supabase.from("accounting_sync_items").select("id").eq("sync_job_id", params.syncJobId).in("status", ["pending","processing"]);
    if (!remaining?.length) {
      await supabase.from("accounting_sync_jobs").update({ status: "cancelled", completed_at: now }).eq("id", params.syncJobId);
    }
  }
  return { cancelled: true };
}

async function getSyncPreview(supabase: any, userId: string, params: any) {
  const garageId = await getGarageId(supabase, userId);
  const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No connection");

  // Count linked records
  const { data: linkedInv } = await supabase.from("accounting_record_links").select("local_record_id").eq("garage_id", garageId).eq("connection_id", conn.id).eq("local_record_type", "invoice");
  const linkedSet = new Set((linkedInv || []).map((r: any) => r.local_record_id));

  // Eligible invoices
  const { data: invoices } = await supabase.from("invoices").select("id, invoice_number, customer_id, issuer_id").eq("garage_id", garageId).in("status", ["issued","sent","partially_paid","paid","overdue"]);
  const eligibleInvoices = (invoices || []).filter((i: any) => !linkedSet.has(i.id));

  // Credit notes
  const { data: linkedCns } = await supabase.from("accounting_record_links").select("local_record_id").eq("garage_id", garageId).eq("connection_id", conn.id).eq("local_record_type", "credit_note");
  const linkedCnSet = new Set((linkedCns || []).map((r: any) => r.local_record_id));
  const { data: creditNotes } = await supabase.from("credit_notes").select("id").eq("garage_id", garageId).eq("status", "issued");
  const eligibleCn = (creditNotes || []).filter((cn: any) => !linkedCnSet.has(cn.id));

  // Payments
  const { data: linkedPayments } = await supabase.from("accounting_record_links").select("local_record_id").eq("garage_id", garageId).eq("connection_id", conn.id).eq("local_record_type", "payment");
  const linkedPaymentSet = new Set((linkedPayments || []).map((r: any) => r.local_record_id));
  const { data: payments } = await supabase.from("payments").select("id").eq("garage_id", garageId).eq("status", "completed");
  const eligiblePayments = (payments || []).filter((p: any) => !linkedPaymentSet.has(p.id));

  // Mappings
  const { data: mappings } = await supabase.from("accounting_mappings").select("*").eq("garage_id", garageId).eq("connection_id", conn.id);
  const requiredMappings = ["labour_sales","parts_sales","standard_vat","bank_payments"];
  const missing = requiredMappings.filter((k: string) => !mappings?.find((m: any) => m.local_key === k));

  // Contact links
  const { count: contactLinks } = await supabase.from("accounting_contact_links").select("*", { count: "exact", head: true }).eq("garage_id", garageId).eq("connection_id", conn.id);

  return {
    contactsToCreate: 0,
    contactsRequiringMatching: Math.max(0, eligibleInvoices.length - (contactLinks || 0)),
    invoicesReady: eligibleInvoices.length,
    invoicesBlocked: missing.length > 0 ? eligibleInvoices.length : 0,
    creditNotesReady: eligibleCn.length,
    paymentsReady: eligiblePayments.length,
    missingMappings: missing,
    vatMappingWarnings: [],
    estimatedApiOperations: eligibleInvoices.length + eligibleCn.length + eligiblePayments.length,
    selectedOrganisation: conn.external_organisation_name || "Unknown",
    contactLinksExist: contactLinks || 0,
  };
}

async function requestSync(supabase: any, userId: string, params: any) {
  const { garageId } = await verifyRole(supabase, userId, ["owner", "accountant"]);
  const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No connection");

  const now = new Date().toISOString();
  const idempotencyKey = `sync_${garageId}_${Date.now()}_${params.syncType || "invoices"}`;

  // Check for existing running job
  const { data: existing } = await supabase.from("accounting_sync_jobs").select("id").eq("garage_id", garageId).eq("connection_id", conn.id).eq("status", "processing").maybeSingle();
  if (existing) throw new Error("A sync job is already in progress");

  const { data: job } = await supabase.from("accounting_sync_jobs").insert({
    garage_id: garageId, connection_id: conn.id, sync_type: params.syncType || "invoices",
    direction: "to_provider", status: "processing", requested_by: userId,
    idempotency_key: idempotencyKey, total_records: 0, branch_id: params.branchId || null,
    started_at: now, created_at: now,
  }).select().single();

  if (!job) throw new Error("Failed to create sync job");
  return { jobId: job.id, status: job.status, idempotencyKey };
}

async function requestHistoricalSync(supabase: any, userId: string, params: any) {
  const { garageId } = await verifyRole(supabase, userId, ["owner", "accountant"]);
  const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No connection");

  const now = new Date().toISOString();
  let q = supabase.from("invoices").select("id").eq("garage_id", garageId).in("status", ["issued","sent","partially_paid","paid","overdue"]);
  if (params.dateFrom) q = q.gte("issue_date", params.dateFrom);
  if (params.dateTo) q = q.lte("issue_date", params.dateTo);

  const { data: invoices } = await q;
  const eligibleIds = (invoices || []).map((i: any) => i.id);

  // Exclude already-linked
  const { data: linked } = await supabase.from("accounting_record_links").select("local_record_id").eq("garage_id", garageId).eq("connection_id", conn.id).eq("local_record_type", "invoice");
  const linkedSet = new Set((linked || []).map((r: any) => r.local_record_id));
  const toExport = eligibleIds.filter((id: string) => !linkedSet.has(id));

  const idempotencyKey = `hist_sync_${garageId}_${Date.now()}`;
  const { data: job } = await supabase.from("accounting_sync_jobs").insert({
    garage_id: garageId, connection_id: conn.id, sync_type: "historical_invoices",
    direction: "to_provider", status: "processing", requested_by: userId,
    idempotency_key: idempotencyKey, total_records: toExport.length, branch_id: params.branchId || null,
    started_at: now, created_at: now,
  }).select().single();

  if (!job) throw new Error("Failed to create historical sync job");
  return { jobId: job.id, totalRecords: toExport.length, status: job.status };
}

async function requestSupplierBillSync(supabase: any, userId: string, params: any) {
  const { garageId } = await verifyRole(supabase, userId, ["owner", "accountant"]);
  const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No connection");

  // Only export supplier bills where an actual supplier invoice number exists
  const { data: bills } = await supabase.from("accounting_record_links").select("*").eq("garage_id", garageId).eq("connection_id", conn.id).eq("is_supplier_bill", true).is("external_record_id", null);
  const eligible = (bills || []).filter((b: any) => b.supplier_invoice_number);

  if (!eligible.length) return { jobId: null, totalRecords: 0, message: "No supplier bills ready for export" };

  const now = new Date().toISOString();
  const { data: job } = await supabase.from("accounting_sync_jobs").insert({
    garage_id: garageId, connection_id: conn.id, sync_type: "supplier_bills",
    direction: "to_provider", status: "processing", requested_by: userId,
    idempotency_key: `sb_${garageId}_${Date.now()}`, total_records: eligible.length,
    started_at: now, created_at: now,
  }).select().single();

  return { jobId: job?.id, totalRecords: eligible.length };
}

async function getRecordLinks(supabase: any, userId: string, params: any) {
  const garageId = await getGarageId(supabase, userId);
  let q = supabase.from("accounting_record_links").select("*").eq("garage_id", garageId);
  if (params.localRecordType) q = q.eq("local_record_type", params.localRecordType);
  if (params.localRecordId) q = q.eq("local_record_id", params.localRecordId);
  if (params.isSupplierBill !== undefined) q = q.eq("is_supplier_bill", params.isSupplierBill);
  const { data } = await q;
  return data || [];
}

async function runReconciliation(supabase: any, userId: string, params: any) {
  const { garageId } = await verifyRole(supabase, userId, ["owner", "accountant"]);
  const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No connection");

  const now = new Date().toISOString();
  const issues: any[] = [];

  // Check all linked invoices
  const { data: links } = await supabase.from("accounting_record_links").select("*").eq("garage_id", garageId).eq("connection_id", conn.id).eq("local_record_type", "invoice");

  for (const link of (links || [])) {
    // Update last checked
    await supabase.from("accounting_record_links").update({ last_synced_at: now, updated_at: now }).eq("id", link.id);

    // Check if invoice still exists
    const { data: invoice } = await supabase.from("invoices").select("id, gross_total_minor, vat_total_minor, status, total_minor").eq("id", link.local_record_id).maybeSingle();
    if (!invoice) {
      issues.push({ type: "invoice_missing_garageflow", localId: link.local_record_id, description: "Linked invoice no longer exists in GarageFlow" });
    } else if (["void","draft"].includes(invoice.status)) {
      issues.push({ type: "invoice_missing_garageflow", localId: link.local_record_id, description: `Invoice ${invoice.status} — should not be synced` });
    }
  }

  // Check for invoices without links (potential Xero orphans from checking history page)
  const { data: unlinked } = await supabase.from("invoices").select("id, invoice_number, gross_total_minor").eq("garage_id", garageId).in("status", ["issued","sent","paid","overdue"]).limit(500);
  const linkedIds = new Set((links || []).map((l: any) => l.local_record_id));
  for (const inv of (unlinked || [])) {
    if (!linkedIds.has(inv.id)) {
      issues.push({ type: "invoice_missing_xero", localId: inv.id, description: `Invoice ${inv.invoice_number} exists in GarageFlow but not linked to Xero` });
    }
  }

  // Auto-create reconciliation issues
  for (const issue of issues) {
    const { data: existingIssue } = await supabase.from("accounting_reconciliation_issues").select("id").eq("garage_id", garageId).eq("connection_id", conn.id).eq("issue_type", issue.type).eq("local_record_id", issue.localId).in("severity", ["open","investigating"]).maybeSingle();
    if (!existingIssue) {
      await supabase.from("accounting_reconciliation_issues").insert({
        garage_id: garageId, connection_id: conn.id, issue_type: issue.type,
        severity: "open", local_record_type: "invoice", local_record_id: issue.localId,
        description: issue.description, created_at: now, updated_at: now,
      });
    }
  }

  return { reconciled: (links || []).length, issuesFound: issues.length, checkedAt: now };
}

async function getReconciliationIssues(supabase: any, userId: string, params: any) {
  const garageId = await getGarageId(supabase, userId);
  let q = supabase.from("accounting_reconciliation_issues").select("*").eq("garage_id", garageId).order("created_at", { ascending: false });
  if (params.severity) q = q.eq("severity", params.severity);
  if (params.issueType) q = q.eq("issue_type", params.issueType);
  if (params.connectionId) q = q.eq("connection_id", params.connectionId);
  const { data } = await q;
  return data || [];
}

async function createReconciliationIssue(supabase: any, userId: string, params: any) {
  const { garageId } = await verifyRole(supabase, userId, ["owner", "accountant"]);
  const now = new Date().toISOString();
  const { data } = await supabase.from("accounting_reconciliation_issues").insert({
    garage_id: garageId, connection_id: params.connectionId, branch_id: params.branchId || null,
    issue_type: params.issueType, severity: params.severity || "open",
    local_record_type: params.localRecordType, local_record_id: params.localRecordId,
    external_record_type: params.externalRecordType, external_record_id: params.externalRecordId,
    local_value: params.localValue, external_value: params.externalValue,
    description: params.description, created_at: now, updated_at: now,
  }).select().single();
  return data;
}

async function resolveReconciliationIssue(supabase: any, userId: string, params: any) {
  const { garageId } = await verifyRole(supabase, userId, ["owner", "accountant"]);
  const now = new Date().toISOString();
  const { data } = await supabase.from("accounting_reconciliation_issues").update({
    severity: params.severity,
    resolution_notes: params.resolutionNotes || null,
    resolved_by: userId,
    resolved_at: params.severity === "resolved" || params.severity === "accepted_difference" ? now : null,
    updated_at: now,
  }).eq("id", params.issueId).eq("garage_id", garageId).select().single();
  return data;
}

async function getSyncAttempts(supabase: any, userId: string, params: any) {
  const garageId = await getGarageId(supabase, userId);
  let q = supabase.from("accounting_sync_attempts").select("*").eq("garage_id", garageId).order("created_at", { ascending: false }).limit(100);
  if (params.syncItemId) q = q.eq("sync_item_id", params.syncItemId);
  const { data } = await q;
  return data || [];
}

async function updateAutoSync(supabase: any, userId: string, params: any) {
  const { garageId } = await verifyRole(supabase, userId, ["owner"]);
  const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No connection");
  const newStatus = params.enabled ? "connected" : "sync_paused";
  const now = new Date().toISOString();
  await supabase.from("accounting_connections").update({
    status: newStatus,
    paused_at: params.enabled ? null : now,
    paused_reason: params.enabled ? null : (params.reason || "Manually paused"),
    updated_at: now,
  }).eq("id", conn.id);
  return { autoSync: params.enabled };
}

async function updateAccountingModel(supabase: any, userId: string, params: any) {
  const { garageId } = await verifyRole(supabase, userId, ["owner"]);
  const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No connection");
  if (!["single_organisation","per_branch"].includes(params.model)) throw new Error("Invalid accounting model");

  await supabase.from("accounting_connections").update({
    accounting_model: params.model, updated_at: new Date().toISOString(),
  }).eq("id", conn.id);
  return { accountingModel: params.model };
}

async function getInitialSyncPreview(supabase: any, userId: string, params: any) {
  const { garageId } = await verifyRole(supabase, userId, ["owner", "accountant"]);
  const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No connection");

  const cutOffDate = params.cutOffDate || new Date().toISOString().split("T")[0];
  let q = supabase.from("invoices").select("id, invoice_number, gross_total_minor, issue_date, customer_id, status").eq("garage_id", garageId).in("status", ["issued","sent","partially_paid","paid","overdue"]);
  if (params.dateFrom) q = q.gte("issue_date", params.dateFrom);
  q = q.lte("issue_date", cutOffDate);

  const { data: invoices } = await q;
  const { data: linked } = await supabase.from("accounting_record_links").select("local_record_id").eq("garage_id", garageId).eq("connection_id", conn.id).eq("local_record_type", "invoice");
  const linkedSet = new Set((linked || []).map((r: any) => r.local_record_id));

  const eligible = (invoices || []).filter((i: any) => !linkedSet.has(i.id));
  const totalGrossMinor = eligible.reduce((sum: number, i: any) => sum + (i.gross_total_minor || 0), 0);

  // Check contact links
  const customerIds = [...new Set(eligible.map((i: any) => i.customer_id).filter(Boolean))];
  const { data: contactLinks } = await supabase.from("accounting_contact_links").select("customer_id").eq("garage_id", garageId).eq("connection_id", conn.id).in("customer_id", customerIds);
  const linkedCustomers = new Set((contactLinks || []).map((c: any) => c.customer_id));

  // Check mappings
  const { data: mappings } = await supabase.from("accounting_mappings").select("local_key").eq("garage_id", garageId).eq("connection_id", conn.id).eq("status", "active");
  const mappedKeys = new Set((mappings || []).map((m: any) => m.local_key));
  const requiredMappings = ["labour_sales","parts_sales","standard_vat","bank_payments"];
  const missing = requiredMappings.filter(k => !mappedKeys.has(k));

  const unmappedCustomers = eligible.filter((i: any) => i.customer_id && !linkedCustomers.has(i.customer_id));

  return {
    totalEligible: eligible.length,
    unmappedCustomers: unmappedCustomers.length,
    totalGrossMinor,
    currency: "GBP",
    dateRange: `Up to ${cutOffDate}`,
    missingMappings: missing,
    canProceed: missing.length === 0 && unmappedCustomers.length === 0,
  };
}

async function adminGetHealth(supabase: any, userId: string, params: any) {
  const { data: member } = await supabase.from("garage_members").select("role").eq("user_id", userId).eq("status", "active").single();
  if (!member || member.role !== "owner") throw new Error("Insufficient permissions");

  const { data: connections } = await supabase.from("accounting_connections").select("*");
  const { count: totalJobs } = await supabase.from("accounting_sync_jobs").select("*", { count: "exact", head: true });
  const { count: pendingItems } = await supabase.from("accounting_sync_items").select("*", { count: "exact", head: true }).in("status", ["pending","processing"]);
  const { count: failedItems } = await supabase.from("accounting_sync_items").select("*", { count: "exact", head: true }).eq("status", "failed");
  const { count: openIssues } = await supabase.from("accounting_reconciliation_issues").select("*", { count: "exact", head: true }).in("severity", ["open","investigating"]);

  return {
    totalConnections: (connections || []).length,
    activeConnections: (connections || []).filter((c: any) => c.status === "connected").length,
    erroredConnections: (connections || []).filter((c: any) => ["token_refresh_failed","connection_error"].includes(c.status)).length,
    pausedConnections: (connections || []).filter((c: any) => c.status === "sync_paused").length,
    totalSyncJobs: totalJobs || 0,
    pendingSyncItems: pendingItems || 0,
    failedSyncItems: failedItems || 0,
    openReconciliationIssues: openIssues || 0,
    providers: { xero: (connections || []).filter((c: any) => c.provider === "xero").length, quickbooks_online: 0, sage: 0 },
  };
}

async function adminGetAllConnections(supabase: any, userId: string, params: any) {
  const { data: member } = await supabase.from("garage_members").select("role").eq("user_id", userId).eq("status", "active").single();
  if (!member || member.role !== "owner") throw new Error("Insufficient permissions");

  const { data } = await supabase.from("accounting_connections").select("*, garage:garages(name)");
  const enriched = [];
  for (const r of (data || [])) {
    const { count: fc } = await supabase.from("accounting_sync_items").select("*", { count: "exact", head: true }).eq("garage_id", r.garage_id).eq("status", "failed");
    const { count: rc } = await supabase.from("accounting_reconciliation_issues").select("*", { count: "exact", head: true }).eq("garage_id", r.garage_id).eq("connection_id", r.id).in("severity", ["open","investigating"]);
    enriched.push({ ...r, garageName: r.garage?.name, failedItems: fc || 0, openIssues: rc || 0 });
  }
  return enriched;
}

async function adminPauseGarageSync(supabase: any, userId: string, params: any) {
  const { data: member } = await supabase.from("garage_members").select("role").eq("user_id", userId).eq("status", "active").single();
  if (!member || member.role !== "owner") throw new Error("Insufficient permissions");

  const now = new Date().toISOString();
  await supabase.from("accounting_connections").update({
    status: "sync_paused", paused_at: now, paused_reason: params.reason || "Admin override", updated_at: now,
  }).eq("garage_id", params.garageId).eq("provider", params.provider || "xero");
  return { paused: true };
}

async function adminResumeGarageSync(supabase: any, userId: string, params: any) {
  const { data: member } = await supabase.from("garage_members").select("role").eq("user_id", userId).eq("status", "active").single();
  if (!member || member.role !== "owner") throw new Error("Insufficient permissions");

  const now = new Date().toISOString();
  await supabase.from("accounting_connections").update({
    status: "connected", paused_at: null, paused_reason: null, updated_at: now,
  }).eq("garage_id", params.garageId).eq("provider", params.provider || "xero");
  return { resumed: true };
}
