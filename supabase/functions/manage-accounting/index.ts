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
      case "get_contact_links": return json(await getContactLinks(supabase, user.id, params));
      case "create_contact_link": return json(await createContactLink(supabase, user.id, params));
      case "get_sync_jobs": return json(await getSyncJobs(supabase, user.id, params));
      case "get_sync_job": return json(await getSyncJob(supabase, user.id, params));
      case "get_sync_items": return json(await getSyncItems(supabase, user.id, params));
      case "retry_sync_item": return json(await retrySyncItem(supabase, user.id, params));
      case "skip_sync_item": return json(await skipSyncItem(supabase, user.id, params));
      case "get_sync_preview": return json(await getSyncPreview(supabase, user.id, params));
      case "request_sync": return json(await requestSync(supabase, user.id, params));
      case "request_historical_sync": return json(await requestHistoricalSync(supabase, user.id, params));
      case "get_record_links": return json(await getRecordLinks(supabase, user.id, params));
      case "run_reconciliation": return json(await runReconciliation(supabase, user.id, params));
      case "update_auto_sync": return json(await updateAutoSync(supabase, user.id, params));
      case "admin_get_health": return json(await adminGetHealth(supabase, user.id, params));
      case "admin_get_all_connections": return json(await adminGetAllConnections(supabase, user.id, params));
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

async function verifyRole(supabase: any, userId: string, allowedRoles: string[]): Promise<string> {
  const { data } = await supabase.from("garage_members").select("garage_id, role").eq("user_id", userId).eq("status", "active").single();
  if (!data) throw new Error("No active garage membership");
  if (!allowedRoles.includes(data.role)) throw new Error("Insufficient permissions");
  return data.garage_id;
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
    let pendingCount = 0, failedCount = 0;
    if (conn) {
      const { count: pc } = await supabase.from("accounting_sync_items").select("*", { count: "exact", head: true }).eq("garage_id", garageId).eq("status", "pending");
      const { count: fc } = await supabase.from("accounting_sync_items").select("*", { count: "exact", head: true }).eq("garage_id", garageId).eq("status", "failed");
      pendingCount = pc || 0;
      failedCount = fc || 0;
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
      connectedBy: null,
      isAvailable: p === "xero",
      unavailableReason: p !== "xero" ? "Coming soon" : undefined,
    });
  }
  return result;
}

async function disconnectProvider(supabase: any, userId: string, params: any) {
  const userIdVerified = userId;
  const garageId = await verifyRole(supabase, userId, ["owner"]);
  const { data: conn } = await supabase.from("accounting_connections").select("*").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No active connection");

  await supabase.from("accounting_connections").update({ status: "disconnected", disconnected_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", conn.id);
  return { disconnected: true };
}

async function getMappings(supabase: any, userId: string, params: any) {
  const garageId = await getGarageId(supabase, userId);
  const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No connection");
  const { data } = await supabase.from("accounting_mappings").select("*").eq("garage_id", garageId).eq("connection_id", conn.id);
  return data || [];
}

async function saveMappings(supabase: any, userId: string, params: any) {
  const garageId = await verifyRole(supabase, userId, ["owner", "accountant"]);
  const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No connection");

  const now = new Date().toISOString();
  for (const m of (params.mappings || [])) {
    await supabase.from("accounting_mappings").upsert({
      garage_id: garageId,
      connection_id: conn.id,
      mapping_type: m.mappingType,
      local_key: m.localKey,
      external_id: m.externalId,
      external_code: m.externalCode,
      external_name_snapshot: m.externalNameSnapshot,
      status: "active",
      created_by: userId,
      updated_at: now,
    }, { onConflict: "connection_id,mapping_type,local_key" });
  }
  return { saved: true };
}

async function getContactLinks(supabase: any, userId: string, params: any) {
  const garageId = await getGarageId(supabase, userId);
  const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No connection");
  const { data } = await supabase.from("accounting_contact_links").select("*, customer:customers(name)").eq("garage_id", garageId).eq("connection_id", conn.id);
  return (data || []).map((r: any) => ({ ...r, customerName: r.customer?.name }));
}

async function createContactLink(supabase: any, userId: string, params: any) {
  const garageId = await verifyRole(supabase, userId, ["owner", "accountant"]);
  const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No connection");
  const now = new Date().toISOString();
  const { data, error } = await supabase.from("accounting_contact_links").insert({
    garage_id: garageId,
    connection_id: conn.id,
    customer_id: params.customerId,
    fleet_account_id: params.fleetAccountId || null,
    external_contact_id: params.externalContactId,
    external_contact_name_snapshot: params.externalContactNameSnapshot,
    match_method: params.matchMethod || "manual",
    confirmed_by: userId,
    created_at: now,
    updated_at: now,
  }).select().single();
  if (error) throw new Error("Failed to create contact link: " + error.message);
  return data;
}

async function getSyncJobs(supabase: any, userId: string, params: any) {
  const garageId = await getGarageId(supabase, userId);
  let q = supabase.from("accounting_sync_jobs").select("*").eq("garage_id", garageId).order("created_at", { ascending: false });
  if (params.provider) {
    const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
    if (conn) q = q.eq("connection_id", conn.id);
  }
  const { data } = await q;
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
  let q = supabase.from("accounting_sync_items").select("*").eq("garage_id", garageId).order("updated_at", { ascending: false }).limit(100);
  if (params.status) q = q.eq("status", params.status);
  if (params.syncJobId) q = q.eq("sync_job_id", params.syncJobId);
  if (params.search) q = q.or(`local_record_id.ilike.%${params.search}%,external_reference.ilike.%${params.search}%`);
  const { data } = await q;
  return data || [];
}

async function retrySyncItem(supabase: any, userId: string, params: any) {
  const garageId = await verifyRole(supabase, userId, ["owner", "accountant"]);
  const now = new Date().toISOString();
  await supabase.from("accounting_sync_items").update({
    status: "pending",
    attempt_count: 0,
    error_code: null,
    safe_error_message: null,
    updated_at: now,
  }).eq("id", params.itemId).eq("garage_id", garageId);
  return { retried: true };
}

async function skipSyncItem(supabase: any, userId: string, params: any) {
  const garageId = await verifyRole(supabase, userId, ["owner", "accountant"]);
  const now = new Date().toISOString();
  await supabase.from("accounting_sync_items").update({ status: "skipped", updated_at: now }).eq("id", params.itemId).eq("garage_id", garageId);
  return { skipped: true };
}

async function getSyncPreview(supabase: any, userId: string, params: any) {
  const garageId = await getGarageId(supabase, userId);
  const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No connection");

  // Count linked records
  const { count: linkedInv } = await supabase.from("accounting_record_links").select("*", { count: "exact", head: true }).eq("garage_id", garageId).eq("connection_id", conn.id).eq("local_record_type", "invoice");
  const { count: linkedCns } = await supabase.from("accounting_record_links").select("*", { count: "exact", head: true }).eq("garage_id", garageId).eq("connection_id", conn.id).eq("local_record_type", "credit_note");

  // Count eligible invoices
  const { data: invoices } = await supabase.from("invoices").select("id").eq("garage_id", garageId).in("status", ["issued", "sent", "partially_paid", "paid", "overdue"]);
  const linkedInvoiceIds = (await supabase.from("accounting_record_links").select("local_record_id").eq("garage_id", garageId).eq("connection_id", conn.id).eq("local_record_type", "invoice")).data || [];
  const linkedSet = new Set(linkedInvoiceIds.map((r: any) => r.local_record_id));
  const eligibleInvoices = (invoices || []).filter((i: any) => !linkedSet.has(i.id));

  // Count credit notes
  const { data: creditNotes } = await supabase.from("credit_notes").select("id").eq("garage_id", garageId).eq("status", "issued");
  const linkedCnSet = new Set((linkedCns || []).map((r: any) => r.local_record_id));

  // Check mappings
  const { data: mappings } = await supabase.from("accounting_mappings").select("*").eq("garage_id", garageId).eq("connection_id", conn.id);
  const requiredMappings = ["labour_sales", "parts_sales", "standard_vat", "default_customer"];
  const missing = requiredMappings.filter((k: string) => !mappings?.find((m: any) => m.local_key === k));

  return {
    contactsToCreate: 0,
    contactsRequiringMatching: eligibleInvoices.length,
    invoicesReady: eligibleInvoices.length,
    invoicesBlocked: missing.length > 0 ? eligibleInvoices.length : 0,
    creditNotesReady: (creditNotes || []).filter((cn: any) => !linkedCnSet.has(cn.id)).length,
    paymentsReady: 0,
    missingMappings: missing,
    vatMappingWarnings: [],
    estimatedApiOperations: eligibleInvoices.length,
    selectedOrganisation: conn.external_organisation_name || "Unknown",
  };
}

async function requestSync(supabase: any, userId: string, params: any) {
  const garageId = await verifyRole(supabase, userId, ["owner", "accountant"]);
  const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No connection");

  const now = new Date().toISOString();
  const { data: job } = await supabase.from("accounting_sync_jobs").insert({
    garage_id: garageId,
    connection_id: conn.id,
    sync_type: params.syncType || "invoices",
    direction: "to_provider",
    status: "processing",
    requested_by: userId,
    total_records: 0,
    started_at: now,
    created_at: now,
  }).select().single();

  if (!job) throw new Error("Failed to create sync job");

  return { jobId: job.id, status: job.status };
}

async function requestHistoricalSync(supabase: any, userId: string, params: any) {
  const garageId = await verifyRole(supabase, userId, ["owner", "accountant"]);
  const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No connection");

  const now = new Date().toISOString();
  let q = supabase.from("invoices").select("id").eq("garage_id", garageId).in("status", ["issued", "sent", "partially_paid", "paid", "overdue"]);
  if (params.dateFrom) q = q.gte("issue_date", params.dateFrom);
  if (params.dateTo) q = q.lte("issue_date", params.dateTo);

  const { data: invoices } = await q;
  const eligibleIds = (invoices || []).map((i: any) => i.id);

  const { data: job } = await supabase.from("accounting_sync_jobs").insert({
    garage_id: garageId,
    connection_id: conn.id,
    sync_type: "historical_invoices",
    direction: "to_provider",
    status: "processing",
    requested_by: userId,
    total_records: eligibleIds.length,
    started_at: now,
    created_at: now,
  }).select().single();

  if (!job) throw new Error("Failed to create historical sync job");

  return { jobId: job.id, totalRecords: eligibleIds.length, status: job.status };
}

async function getRecordLinks(supabase: any, userId: string, params: any) {
  const garageId = await getGarageId(supabase, userId);
  let q = supabase.from("accounting_record_links").select("*").eq("garage_id", garageId);
  if (params.localRecordType) q = q.eq("local_record_type", params.localRecordType);
  if (params.localRecordId) q = q.eq("local_record_id", params.localRecordId);
  const { data } = await q;
  return data || [];
}

async function runReconciliation(supabase: any, userId: string, params: any) {
  const garageId = await verifyRole(supabase, userId, ["owner", "accountant"]);
  const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No connection");

  const { data: links } = await supabase.from("accounting_record_links").select("*").eq("garage_id", garageId).eq("connection_id", conn.id).eq("local_record_type", "invoice");
  const now = new Date().toISOString();

  // Update last-checked timestamps
  for (const link of (links || [])) {
    await supabase.from("accounting_record_links").update({ last_synced_at: now, updated_at: now }).eq("id", link.id);
  }

  return { reconciled: (links || []).length, checkedAt: now };
}

async function updateAutoSync(supabase: any, userId: string, params: any) {
  const garageId = await verifyRole(supabase, userId, ["owner"]);
  const { data: conn } = await supabase.from("accounting_connections").select("id").eq("garage_id", garageId).eq("provider", params.provider).single();
  if (!conn) throw new Error("No connection");
  const newStatus = params.enabled ? "connected" : "sync_paused";
  await supabase.from("accounting_connections").update({ status: newStatus, updated_at: new Date().toISOString() }).eq("id", conn.id);
  return { autoSync: params.enabled };
}

async function adminGetHealth(supabase: any, userId: string, params: any) {
  const { data: member } = await supabase.from("garage_members").select("role").eq("user_id", userId).eq("status", "active").single();
  if (!member || member.role !== "owner") throw new Error("Insufficient permissions");

  const { data: connections } = await supabase.from("accounting_connections").select("*");
  const { count: totalJobs } = await supabase.from("accounting_sync_jobs").select("*", { count: "exact", head: true });
  const { count: failedItems } = await supabase.from("accounting_sync_items").select("*", { count: "exact", head: true }).eq("status", "failed");

  return {
    totalConnections: (connections || []).length,
    activeConnections: (connections || []).filter((c: any) => c.status === "connected").length,
    erroredConnections: (connections || []).filter((c: any) => ["token_refresh_failed", "connection_error"].includes(c.status)).length,
    totalSyncJobs: totalJobs || 0,
    failedSyncItems: failedItems || 0,
    providers: {
      xero: (connections || []).filter((c: any) => c.provider === "xero").length,
      quickbooks_online: 0,
      sage: 0,
    },
  };
}

async function adminGetAllConnections(supabase: any, userId: string, params: any) {
  const { data: member } = await supabase.from("garage_members").select("role").eq("user_id", userId).eq("status", "active").single();
  if (!member || member.role !== "owner") throw new Error("Insufficient permissions");

  const { data } = await supabase.from("accounting_connections").select("*, garage:garages(name)");
  return (data || []).map((r: any) => ({ ...r, garageName: r.garage?.name }));
}
