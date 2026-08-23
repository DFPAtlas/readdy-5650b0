import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("VITE_PUBLIC_SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    let userId: string | null = null;
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace("Bearer ", "");
    if (token) {
      const { data: { user } } = await supabase.auth.getUser(token);
      userId = user?.id ?? null;
    }

    const body = await req.json();
    const { action } = body;

    switch (action) {
      case "list_fleet_accounts": return listFleetAccounts(supabase, userId, body);
      case "get_fleet_account": return getFleetAccount(supabase, userId, body);
      case "create_fleet_account": return createFleetAccount(supabase, userId, body);
      case "update_fleet_account": return updateFleetAccount(supabase, userId, body);
      case "list_fleet_contacts": return listFleetContacts(supabase, userId, body);
      case "create_fleet_contact": return createFleetContact(supabase, userId, body);
      case "update_fleet_contact": return updateFleetContact(supabase, userId, body);
      case "delete_fleet_contact": return deleteFleetContact(supabase, userId, body);
      case "list_fleet_drivers": return listFleetDrivers(supabase, userId, body);
      case "create_fleet_driver": return createFleetDriver(supabase, userId, body);
      case "update_fleet_driver": return updateFleetDriver(supabase, userId, body);
      case "list_fleet_vehicles": return listFleetVehicles(supabase, userId, body);
      case "add_fleet_vehicle": return addFleetVehicle(supabase, userId, body);
      case "update_fleet_vehicle": return updateFleetVehicle(supabase, userId, body);
      case "get_fleet_dashboard": return getFleetDashboard(supabase, userId, body);
      case "list_authorisations": return listAuthorisations(supabase, userId, body);
      case "create_authorisation": return createAuthorisation(supabase, userId, body);
      case "decide_authorisation": return decideAuthorisation(supabase, userId, body);
      case "list_defect_reports": return listDefectReports(supabase, userId, body);
      case "create_defect_report": return createDefectReport(supabase, userId, body);
      case "update_defect_status": return updateDefectStatus(supabase, userId, body);
      case "generate_statement": return generateStatement(supabase, userId, body);
      case "list_statements": return listStatements(supabase, userId, body);
      case "get_statement": return getStatement(supabase, userId, body);
      case "invite_fleet_portal_user": return inviteFleetPortalUser(supabase, userId, body);
      case "list_portal_invitations": return listPortalInvitations(supabase, userId, body);
      case "revoke_portal_invitation": return revokePortalInvitation(supabase, userId, body);
      case "get_fleet_invoices": return getFleetInvoices(supabase, userId, body);
      case "list_service_agreements": return listServiceAgreements(supabase, userId, body);
      case "create_service_agreement": return createServiceAgreement(supabase, userId, body);
      case "list_cost_centres": return listCostCentres(supabase, userId, body);
      case "create_cost_centre": return createCostCentre(supabase, userId, body);
      case "update_cost_centre": return updateCostCentre(supabase, userId, body);
      case "delete_cost_centre": return deleteCostCentre(supabase, userId, body);
      case "list_authorisation_rules": return listAuthorisationRules(supabase, userId, body);
      case "create_authorisation_rule": return createAuthorisationRule(supabase, userId, body);
      case "update_authorisation_rule": return updateAuthorisationRule(supabase, userId, body);
      case "delete_authorisation_rule": return deleteAuthorisationRule(supabase, userId, body);
      case "list_purchase_orders": return listPurchaseOrders(supabase, userId, body);
      case "create_purchase_order": return createPurchaseOrder(supabase, userId, body);
      case "update_purchase_order": return updatePurchaseOrder(supabase, userId, body);
      case "get_account_credit": return getAccountCredit(supabase, userId, body);
      case "set_account_hold": return setAccountHold(supabase, userId, body);
      case "get_fleet_report": return getFleetReport(supabase, userId, body);
      default: return new Response(JSON.stringify({ code: "InvalidAction", message: `Unknown action: ${action}` }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
  } catch (e: any) {
    return new Response(JSON.stringify({ code: "Error", message: e.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});

function ok(data: any) { return new Response(JSON.stringify({ code: "OK", data }), { headers: { ...corsHeaders, "Content-Type": "application/json" } }); }
function err(msg: string, status = 400) { return new Response(JSON.stringify({ code: "Error", message: msg }), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } }); }

async function getGarageId(supabase: any, userId: string): Promise<{ garageId: string; role: string }> {
  const { data } = await supabase.from("garage_members").select("garage_id, role").eq("user_id", userId).eq("status", "active").maybeSingle();
  if (!data) throw new Error("No active garage membership");
  return { garageId: data.garage_id, role: data.role };
}

async function fleetAudit(supabase: any, garageId: string, fleetAccountId: string | null, userId: string, eventType: string, metadata: Record<string, any>) {
  await supabase.from("fleet_audit_events").insert({
    garage_id: garageId, fleet_account_id: fleetAccountId || null, actor_user_id: userId,
    event_type: eventType, safe_metadata: metadata || {}, created_at: new Date().toISOString(),
  });
}

async function fleetAccountInvoices(supabase: any, garageId: string, fleetAccountId: string) {
  const { data: fv } = await supabase.from("fleet_vehicles").select("vehicle_id").eq("garage_id", garageId).eq("fleet_account_id", fleetAccountId);
  const vids = (fv || []).map((v: any) => v.vehicle_id);
  let q = supabase.from("invoices").select("id, invoice_number, vehicle_id, fleet_account_id, gross_total_minor, amount_paid_minor, balance_due_minor, due_date, status, voided_at, issue_date, purchase_order_reference, job_id").eq("garage_id", garageId);
  const orParts = [`fleet_account_id.eq.${fleetAccountId}`];
  if (vids.length) orParts.push(`vehicle_id.in.(${vids.join(",")})`);
  q = q.or(orParts.join(","));
  const { data } = await q;
  return (data || []).filter((i: any) => !i.voided_at && !["voided", "cancelled", "written_off"].includes(i.status));
}

async function computeFleetCredit(supabase: any, garageId: string, fleetAccountId: string) {
  const inv = await fleetAccountInvoices(supabase, garageId, fleetAccountId);
  const outstandingBalance = inv.reduce((s: number, i: any) => s + (i.balance_due_minor || 0), 0);
  const nowMs = Date.now();
  const overdueBalance = inv
    .filter((i: any) => (i.balance_due_minor || 0) > 0 && i.due_date && new Date(i.due_date).getTime() < nowMs)
    .reduce((s: number, i: any) => s + (i.balance_due_minor || 0), 0);
  const invoicedMinor = inv.reduce((s: number, i: any) => s + (i.gross_total_minor || 0), 0);
  const paidMinor = inv.reduce((s: number, i: any) => s + (i.amount_paid_minor || 0), 0);
  return { outstandingBalance, overdueBalance, invoicedMinor, paidMinor };
}

// ---- Fleet Accounts ----

async function listFleetAccounts(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const { data } = await supabase.from("fleet_accounts").select("*").eq("garage_id", garageId).order("business_name");
  return ok(data || []);
}

async function getFleetAccount(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const { data } = await supabase.from("fleet_accounts").select("*").eq("garage_id", garageId).eq("id", body.fleetAccountId).maybeSingle();
  if (!data) return err("Fleet account not found", 404);
  const [{ count: vc }, { data: contacts }] = await Promise.all([
    supabase.from("fleet_vehicles").select("id", { count: "exact", head: true }).eq("fleet_account_id", body.fleetAccountId),
    supabase.from("fleet_contacts").select("*").eq("fleet_account_id", body.fleetAccountId).limit(10),
  ]);
  return ok({ account: data, vehicleCount: vc || 0, contacts: contacts || [] });
}

async function createFleetAccount(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const now = new Date().toISOString();
  const ref = `FL-${new Date().getFullYear()}-${Date.now().toString(36).toUpperCase()}`;
  const { data, error: e } = await supabase.from("fleet_accounts").insert({
    garage_id: garageId, account_reference: ref, business_name: body.businessName,
    legal_name: body.legalName || null, company_number: body.companyNumber || null,
    vat_number: body.vatNumber || null, billing_address: body.billingAddress || null,
    trading_address: body.tradingAddress || null, phone: body.phone || null,
    email: body.email || null, billing_email: body.billingEmail || null,
    status: body.status || "active", payment_terms_days: body.paymentTermsDays || 30,
    po_required: body.poRequired || false, authorisation_required: body.authorisationRequired !== false,
    authorisation_threshold_minor: body.authorisationThresholdMinor || 0,
    credit_warning_limit_minor: body.creditWarningLimitMinor || 0,
    credit_limit_minor: body.creditLimitMinor || 0,
    default_cost_centre_id: body.defaultCostCentreId || null,
    xero_contact_id: body.xeroContactId || null,
    primary_contact_id: body.primaryContactId || null,
    labour_discount_basis_points: body.labourDiscountBasisPoints || 0,
    parts_discount_basis_points: body.partsDiscountBasisPoints || 0,
    preferred_garage_id: body.preferredGarageId || null,
    account_manager_user_id: body.accountManagerUserId || null,
    notes: body.notes || null, created_by: userId, created_at: now, updated_at: now,
  }).select().single();
  if (e) return err("Failed to create fleet account: " + e.message);
  await fleetAudit(supabase, garageId, data.id, userId, "fleet_account_created", { name: data.business_name });
  return ok(data);
}

async function updateFleetAccount(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const now = new Date().toISOString();
  const updates: any = { updated_at: now };
  const fields = ["businessName","legalName","companyNumber","vatNumber","billingAddress","tradingAddress","phone","email","billingEmail","status","paymentTermsDays","poRequired","authorisationRequired","authorisationThresholdMinor","creditWarningLimitMinor","creditLimitMinor","labourDiscountBasisPoints","partsDiscountBasisPoints","preferredGarageId","accountManagerUserId","defaultCostCentreId","xeroContactId","primaryContactId","notes"];
  const colMap: any = { businessName: "business_name", legalName: "legal_name", companyNumber: "company_number", vatNumber: "vat_number", billingAddress: "billing_address", tradingAddress: "trading_address", paymentTermsDays: "payment_terms_days", poRequired: "po_required", authorisationRequired: "authorisation_required", authorisationThresholdMinor: "authorisation_threshold_minor", creditWarningLimitMinor: "credit_warning_limit_minor", creditLimitMinor: "credit_limit_minor", labourDiscountBasisPoints: "labour_discount_basis_points", partsDiscountBasisPoints: "parts_discount_basis_points", preferredGarageId: "preferred_garage_id", accountManagerUserId: "account_manager_user_id", defaultCostCentreId: "default_cost_centre_id", xeroContactId: "xero_contact_id", primaryContactId: "primary_contact_id", billingEmail: "billing_email" };
  for (const f of fields) {
    if (body[f] !== undefined) updates[colMap[f] || f] = body[f];
  }
  const { error: e } = await supabase.from("fleet_accounts").update(updates).eq("id", body.fleetAccountId).eq("garage_id", garageId);
  if (e) return err("Failed to update: " + e.message);
  await fleetAudit(supabase, garageId, body.fleetAccountId, userId, "fleet_account_updated", {});
  return ok({ updated: true });
}

// ---- Contacts ----

async function listFleetContacts(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const { data } = await supabase.from("fleet_contacts").select("*").eq("garage_id", garageId).eq("fleet_account_id", body.fleetAccountId).order("name");
  return ok(data || []);
}

async function createFleetContact(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const now = new Date().toISOString();
  const { data, error: e } = await supabase.from("fleet_contacts").insert({
    garage_id: garageId, fleet_account_id: body.fleetAccountId, name: body.name,
    job_title: body.jobTitle || null, email: body.email || null, phone: body.phone || null,
    contact_type: body.contactType || "manager", is_primary: body.isPrimary || false,
    can_approve_work: body.canApproveWork || false, approval_limit_minor: body.approvalLimitMinor || 0,
    can_view_financials: body.canViewFinancials || false, status: "active", created_at: now, updated_at: now,
  }).select().single();
  if (e) return err("Failed to create contact: " + e.message);
  return ok(data);
}

async function updateFleetContact(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const now = new Date().toISOString();
  const updates: any = { updated_at: now };
  const fields = ["name","jobTitle","email","phone","contactType","isPrimary","canApproveWork","approvalLimitMinor","canViewFinancials","status"];
  const colMap: any = { jobTitle: "job_title", contactType: "contact_type", isPrimary: "is_primary", canApproveWork: "can_approve_work", approvalLimitMinor: "approval_limit_minor", canViewFinancials: "can_view_financials" };
  for (const f of fields) {
    if (body[f] !== undefined) updates[colMap[f] || f] = body[f];
  }
  const { error: e } = await supabase.from("fleet_contacts").update(updates).eq("id", body.contactId).eq("garage_id", garageId);
  if (e) return err("Failed to update: " + e.message);
  return ok({ updated: true });
}

async function deleteFleetContact(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const { error: e } = await supabase.from("fleet_contacts").delete().eq("id", body.contactId).eq("garage_id", garageId);
  if (e) return err("Failed to delete: " + e.message);
  return ok({ deleted: true });
}

// ---- Drivers ----

async function listFleetDrivers(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const { data } = await supabase.from("fleet_drivers").select("*").eq("garage_id", garageId).eq("fleet_account_id", body.fleetAccountId).order("name");
  return ok(data || []);
}

async function createFleetDriver(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const now = new Date().toISOString();
  const { data, error: e } = await supabase.from("fleet_drivers").insert({
    garage_id: garageId, fleet_account_id: body.fleetAccountId, name: body.name,
    email: body.email || null, phone: body.phone || null,
    employee_reference: body.employeeReference || null, status: body.status || "active",
    notes: body.notes || null, created_at: now, updated_at: now,
  }).select().single();
  if (e) return err("Failed to create driver: " + e.message);
  return ok(data);
}

async function updateFleetDriver(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const now = new Date().toISOString();
  const updates: any = { updated_at: now };
  const fields = ["name","email","phone","employeeReference","status","notes"];
  const colMap: any = { employeeReference: "employee_reference" };
  for (const f of fields) {
    if (body[f] !== undefined) updates[colMap[f] || f] = body[f];
  }
  const { error: e } = await supabase.from("fleet_drivers").update(updates).eq("id", body.driverId).eq("garage_id", garageId);
  if (e) return err("Failed to update: " + e.message);
  return ok({ updated: true });
}

// ---- Fleet Vehicles ----

async function listFleetVehicles(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const { data } = await supabase.from("fleet_vehicles")
    .select("*, vehicles:vehicle_id(registration,make,model,year), driver:assigned_driver_id(name), cost_centre:cost_centre_id(name,code)")
    .eq("garage_id", garageId).eq("fleet_account_id", body.fleetAccountId).order("created_at", { ascending: false });
  return ok(data || []);
}

async function addFleetVehicle(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const now = new Date().toISOString();
  const { data, error: e } = await supabase.from("fleet_vehicles").insert({
    garage_id: garageId, fleet_account_id: body.fleetAccountId, vehicle_id: body.vehicleId,
    fleet_number: body.fleetNumber || null, cost_centre: body.costCentre || null,
    cost_centre_id: body.costCentreId || null, department: body.department || null,
    assigned_driver_id: body.assignedDriverId || null, home_location: body.homeLocation || null,
    in_service_date: body.inServiceDate || null, out_of_service_date: body.outOfServiceDate || null,
    service_due_date: body.serviceDueDate || null, service_due_mileage: body.serviceDueMileage || null,
    mot_expiry_date: body.motExpiryDate || null, current_mileage: body.currentMileage || null,
    status: body.status || "active", created_at: now, updated_at: now,
  }).select().single();
  if (e) return err("Failed to add vehicle: " + e.message);
  await fleetAudit(supabase, garageId, body.fleetAccountId, userId, "fleet_vehicle_added", { vehicleId: body.vehicleId });
  return ok(data);
}

async function updateFleetVehicle(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const now = new Date().toISOString();
  const updates: any = { updated_at: now };
  const fields = ["fleetNumber","costCentre","costCentreId","department","assignedDriverId","homeLocation","inServiceDate","outOfServiceDate","serviceDueDate","serviceDueMileage","motExpiryDate","currentMileage","status"];
  const colMap: any = { fleetNumber: "fleet_number", costCentre: "cost_centre", costCentreId: "cost_centre_id", assignedDriverId: "assigned_driver_id", homeLocation: "home_location", inServiceDate: "in_service_date", outOfServiceDate: "out_of_service_date", serviceDueDate: "service_due_date", serviceDueMileage: "service_due_mileage", motExpiryDate: "mot_expiry_date", currentMileage: "current_mileage" };
  for (const f of fields) {
    if (body[f] !== undefined) updates[colMap[f] || f] = body[f];
  }
  const { error: e } = await supabase.from("fleet_vehicles").update(updates).eq("id", body.fleetVehicleId).eq("garage_id", garageId);
  if (e) return err("Failed to update: " + e.message);
  return ok({ updated: true });
}

// ---- Dashboard ----

async function getFleetDashboard(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const faId = body.fleetAccountId;
  const { data: account } = await supabase.from("fleet_accounts").select("*").eq("garage_id", garageId).eq("id", faId).maybeSingle();
  if (!account) return err("Fleet account not found", 404);

  const [{ count: vc }, { count: vor }, { count: motDue }, { count: svcDue },
    { count: bookings }, { count: jobs }, { count: quotesAwaiting },
    { data: defects }, { data: contacts }] = await Promise.all([
    supabase.from("fleet_vehicles").select("id", { count: "exact", head: true }).eq("fleet_account_id", faId),
    supabase.from("fleet_vehicles").select("id", { count: "exact", head: true }).eq("fleet_account_id", faId).eq("status", "vehicle_off_road"),
    supabase.from("fleet_vehicles").select("id", { count: "exact", head: true }).eq("fleet_account_id", faId).not("mot_expiry_date", "is", null).lte("mot_expiry_date", new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]),
    supabase.from("fleet_vehicles").select("id", { count: "exact", head: true }).eq("fleet_account_id", faId).not("service_due_date", "is", null).lte("service_due_date", new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]),
    supabase.from("workshop_bookings").select("id", { count: "exact", head: true }).in("status", ["provisional","confirmed","arrived"]).or(`vehicle_id.in.(select vehicle_id from fleet_vehicles where fleet_account_id='${faId}')`),
    supabase.from("jobs").select("id", { count: "exact", head: true }).in("status", ["booked","in_progress","awaiting_parts","ready"]).or(`vehicle_id.in.(select vehicle_id from fleet_vehicles where fleet_account_id='${faId}')`),
    supabase.from("fleet_authorisation_requests").select("id", { count: "exact", head: true }).eq("fleet_account_id", faId).eq("status", "awaiting_approval"),
    supabase.from("fleet_defect_reports").select("*, vehicles:vehicle_id(registration), fleet_accounts!inner(business_name)").eq("fleet_account_id", faId).in("status", ["submitted","acknowledged","awaiting_information"]).order("reported_at", { ascending: false }).limit(5),
    supabase.from("fleet_contacts").select("*").eq("fleet_account_id", faId).limit(10),
  ]);

  const credit = await computeFleetCredit(supabase, garageId, faId);

  return ok({
    account, vehicleCount: vc || 0, vehiclesOffRoad: vor || 0,
    motDueCount: motDue || 0, servicesDue: svcDue || 0,
    bookingsCount: bookings || 0, jobsInProgress: jobs || 0,
    quotesAwaitingApproval: quotesAwaiting || 0,
    outstandingBalance: credit.outstandingBalance, overdueBalance: credit.overdueBalance,
    recentDefects: defects || [], contacts: contacts || [],
  });
}

// ---- Authorisations ----

async function listAuthorisations(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  let q = supabase.from("fleet_authorisation_requests").select("*, fleet:fleet_account_id(business_name), vehicle:vehicle_id(registration), quote:quote_id(quote_number), job:job_id(job_number)").eq("garage_id", garageId);
  if (body.fleetAccountId) q = q.eq("fleet_account_id", body.fleetAccountId);
  q = q.order("requested_at", { ascending: false });
  const { data } = await q;
  return ok(data || []);
}

async function createAuthorisation(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const now = new Date().toISOString();
  const { data, error: e } = await supabase.from("fleet_authorisation_requests").insert({
    garage_id: garageId, fleet_account_id: body.fleetAccountId, vehicle_id: body.vehicleId || null,
    job_id: body.jobId || null, quote_id: body.quoteId || null,
    requested_amount_minor: body.requestedAmountMinor || 0, po_number: body.poNumber || null,
    status: "awaiting_approval", reason: body.reason || null, requested_by: userId,
    requested_at: now, expires_at: body.expiresAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: now, updated_at: now,
  }).select().single();
  if (e) return err("Failed to create authorisation: " + e.message);
  await fleetAudit(supabase, garageId, body.fleetAccountId, userId, "authorisation_requested", { authRequestId: data.id });
  return ok(data);
}

async function decideAuthorisation(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const now = new Date().toISOString();
  const { error: e } = await supabase.from("fleet_authorisation_requests").update({
    status: body.decision, approved_amount_minor: body.approvedAmountMinor || null,
    decision_note: body.decisionNote || null, decided_at: now, updated_at: now,
  }).eq("id", body.authRequestId).eq("garage_id", garageId);
  if (e) return err("Failed to decide: " + e.message);
  await fleetAudit(supabase, garageId, body.fleetAccountId, userId, "authorisation_decided", { authRequestId: body.authRequestId, decision: body.decision });
  return ok({ decided: true });
}

// ---- Defect Reports ----

async function listDefectReports(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  let q = supabase.from("fleet_defect_reports").select("*, fleet:fleet_account_id(business_name), vehicle:vehicle_id(registration), reporter:reported_by_driver_id(name)").eq("garage_id", garageId);
  if (body.fleetAccountId) q = q.eq("fleet_account_id", body.fleetAccountId);
  if (body.status) q = q.eq("status", body.status);
  q = q.order("reported_at", { ascending: false });
  const { data } = await q;
  return ok(data || []);
}

async function createDefectReport(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const now = new Date().toISOString();
  const { data, error: e } = await supabase.from("fleet_defect_reports").insert({
    garage_id: garageId, fleet_account_id: body.fleetAccountId, vehicle_id: body.vehicleId,
    reported_by_driver_id: body.reportedByDriverId || null,
    reported_by_portal_user_id: body.reportedByPortalUserId || null,
    severity: body.severity || "medium", category: body.category || "other",
    description: body.description, vehicle_driveable_answer: body.vehicleDriveableAnswer !== false,
    status: "submitted", reported_at: now, created_at: now, updated_at: now,
  }).select().single();
  if (e) return err("Failed to create defect: " + e.message);
  await fleetAudit(supabase, garageId, body.fleetAccountId, userId, "defect_submitted", { defectId: data.id, severity: data.severity });
  return ok(data);
}

async function updateDefectStatus(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const now = new Date().toISOString();
  const { error: e } = await supabase.from("fleet_defect_reports").update({
    status: body.newStatus, reviewed_by: userId, reviewed_at: now, updated_at: now,
  }).eq("id", body.defectId).eq("garage_id", garageId);
  if (e) return err("Failed to update: " + e.message);
  return ok({ updated: true });
}

// ---- Statements ----

async function generateStatement(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId, role } = await getGarageId(supabase, userId);
  if (!["owner","manager","accountant"].includes(role)) return err("Requires finance permission", 403);
  const now = new Date().toISOString();
  const faId = body.fleetAccountId;
  const periodStart = body.periodStart;
  const periodEnd = body.periodEnd;
  if (!faId || !periodStart || !periodEnd) return err("fleetAccountId, periodStart and periodEnd are required", 400);

  const { data: account } = await supabase.from("fleet_accounts").select("id, business_name").eq("garage_id", garageId).eq("id", faId).maybeSingle();
  if (!account) return err("Fleet account not found", 404);

  const inv = await fleetAccountInvoices(supabase, garageId, faId);
  const invoiceIds = inv.map((i: any) => i.id);

  const openingBalanceMinor = inv
    .filter((i: any) => i.issue_date && i.issue_date < periodStart)
    .reduce((s: number, i: any) => s + (i.balance_due_minor || 0), 0);

  const inPeriodInvoices = inv.filter((i: any) => i.issue_date && i.issue_date >= periodStart && i.issue_date <= periodEnd);
  const invoicesMinor = inPeriodInvoices.reduce((s: number, i: any) => s + (i.gross_total_minor || 0), 0);

  let creditNotesMinor = 0;
  let paymentsMinor = 0;
  let refundsMinor = 0;
  const items: any[] = [];

  for (const invRow of inPeriodInvoices) {
    items.push({
      garage_id: garageId, record_type: "invoice", invoice_id: invRow.id,
      record_date: invRow.issue_date, reference: invRow.invoice_number || "Invoice",
      debit_minor: invRow.gross_total_minor || 0, credit_minor: 0, balance_minor: 0, created_at: now,
    });
  }

  if (invoiceIds.length) {
    const { data: cns } = await supabase.from("credit_notes")
      .select("id, credit_number, gross_total_minor, issued_at")
      .eq("garage_id", garageId).in("invoice_id", invoiceIds);
    for (const cn of cns || []) {
      const d = cn.issued_at ? new Date(cn.issued_at).toISOString().slice(0, 10) : null;
      if (!d || d < periodStart || d > periodEnd) continue;
      creditNotesMinor += cn.gross_total_minor || 0;
      items.push({ garage_id: garageId, record_type: "credit_note", credit_note_id: cn.id, record_date: d, reference: cn.credit_number || "Credit note", debit_minor: 0, credit_minor: cn.gross_total_minor || 0, balance_minor: 0, created_at: now });
    }

    const { data: pays } = await supabase.from("payments")
      .select("id, reference, amount, received_at")
      .eq("garage_id", garageId).in("invoice_id", invoiceIds).in("status", ["confirmed","succeeded"]);
    for (const p of pays || []) {
      const d = p.received_at ? new Date(p.received_at).toISOString().slice(0, 10) : null;
      if (!d || d < periodStart || d > periodEnd) continue;
      const amountMinor = Math.round(Number(p.amount || 0) * 100);
      paymentsMinor += amountMinor;
      items.push({ garage_id: garageId, record_type: "payment", payment_id: p.id, record_date: d, reference: p.reference || "Payment", debit_minor: 0, credit_minor: amountMinor, balance_minor: 0, created_at: now });
    }

    const { data: refs } = await supabase.from("refunds")
      .select("id, amount, processed_at")
      .in("invoice_id", invoiceIds).in("status", ["succeeded","completed"]);
    for (const r of refs || []) {
      const d = r.processed_at ? new Date(r.processed_at).toISOString().slice(0, 10) : null;
      if (!d || d < periodStart || d > periodEnd) continue;
      const amountMinor = Math.round(Number(r.amount || 0) * 100);
      refundsMinor += amountMinor;
      items.push({ garage_id: garageId, record_type: "refund", record_date: d, reference: "Refund", debit_minor: amountMinor, credit_minor: 0, balance_minor: 0, created_at: now });
    }
  }

  items.sort((a, b) => a.record_date.localeCompare(b.record_date));
  let running = openingBalanceMinor;
  for (const it of items) {
    running = running + it.debit_minor - it.credit_minor;
    it.balance_minor = running;
  }
  const closingBalanceMinor = running;

  const num = `FST-${new Date().getFullYear()}-${Date.now().toString(36).toUpperCase()}`;
  const { data, error: e } = await supabase.from("fleet_statements").insert({
    garage_id: garageId, fleet_account_id: faId, statement_number: num,
    period_start: periodStart, period_end: periodEnd, status: "draft",
    opening_balance_minor: openingBalanceMinor, invoices_minor: invoicesMinor,
    credit_notes_minor: creditNotesMinor, payments_minor: paymentsMinor,
    refunds_minor: refundsMinor, closing_balance_minor: closingBalanceMinor,
    created_by: userId, created_at: now,
  }).select().single();
  if (e) return err("Failed to generate statement: " + e.message);

  if (items.length) {
    const rows = items.map((it) => ({ ...it, fleet_statement_id: data.id }));
    await supabase.from("fleet_statement_items").insert(rows);
  }
  await fleetAudit(supabase, garageId, faId, userId, "statement_generated", { statementId: data.id, periodStart, periodEnd });
  return ok(data);
}

async function listStatements(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const { data } = await supabase.from("fleet_statements").select("*, fleet_acc:fleet_account_id(business_name)").eq("garage_id", garageId).eq("fleet_account_id", body.fleetAccountId).order("period_end", { ascending: false });
  return ok(data || []);
}

async function getStatement(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const { data: stmt } = await supabase.from("fleet_statements").select("*").eq("garage_id", garageId).eq("id", body.statementId).maybeSingle();
  if (!stmt) return err("Statement not found", 404);
  const { data: items } = await supabase.from("fleet_statement_items").select("*").eq("fleet_statement_id", body.statementId).order("record_date");
  return ok({ statement: stmt, items: items || [] });
}

// ---- Portal Invitations ----

async function inviteFleetPortalUser(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const now = new Date().toISOString();
  const token = crypto.randomUUID();
  const hashBuffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  const hashHex = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");
  const expiresAt = body.expiresAt ? new Date(body.expiresAt).toISOString() : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const { data, error: e } = await supabase.from("fleet_portal_invitations").insert({
    garage_id: garageId, fleet_account_id: body.fleetAccountId, token_hash: hashHex,
    email_snapshot: body.email, role: body.role || "driver", status: "pending",
    expires_at: expiresAt, invited_by: userId, created_at: now,
  }).select().single();
  if (e) return err("Failed to invite: " + e.message);
  return ok({ invitation: data, token });
}

async function listPortalInvitations(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const { data } = await supabase.from("fleet_portal_invitations").select("*").eq("garage_id", garageId).eq("fleet_account_id", body.fleetAccountId).order("created_at", { ascending: false });
  return ok(data || []);
}

async function revokePortalInvitation(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const now = new Date().toISOString();
  const { error: e } = await supabase.from("fleet_portal_invitations").update({
    status: "revoked", revoked_at: now,
  }).eq("id", body.invitationId).eq("garage_id", garageId);
  if (e) return err("Failed to revoke: " + e.message);
  return ok({ revoked: true });
}

// ---- Fleet Invoices ----

async function getFleetInvoices(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const { data: fv } = await supabase.from("fleet_vehicles").select("vehicle_id").eq("garage_id", garageId).eq("fleet_account_id", body.fleetAccountId);
  const vids = (fv || []).map((v: any) => v.vehicle_id);
  let q = supabase.from("invoices").select("*").eq("garage_id", garageId);
  const orParts = [`fleet_account_id.eq.${body.fleetAccountId}`];
  if (vids.length) orParts.push(`vehicle_id.in.(${vids.join(",")})`);
  q = q.or(orParts.join(",")).order("created_at", { ascending: false });
  const { data } = await q;
  return ok(data || []);
}

// ---- Service Agreements ----

async function listServiceAgreements(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const { data } = await supabase.from("fleet_service_agreements").select("*").eq("garage_id", garageId).eq("fleet_account_id", body.fleetAccountId).order("created_at", { ascending: false });
  return ok(data || []);
}

async function createServiceAgreement(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const now = new Date().toISOString();
  const { data, error: e } = await supabase.from("fleet_service_agreements").insert({
    garage_id: garageId, fleet_account_id: body.fleetAccountId, name: body.name,
    status: "active", effective_from: body.effectiveFrom || null,
    effective_to: body.effectiveTo || null, payment_terms_days: body.paymentTermsDays || 30,
    po_required: body.poRequired || false, authorisation_threshold_minor: body.authorisationThresholdMinor || 0,
    labour_rate_minor: body.labourRateMinor || 0, labour_discount_basis_points: body.labourDiscountBasisPoints || 0,
    parts_discount_basis_points: body.partsDiscountBasisPoints || 0,
    included_services: body.includedServices || null, excluded_services: body.excludedServices || null,
    created_by: userId, created_at: now, updated_at: now,
  }).select().single();
  if (e) return err("Failed to create: " + e.message);
  await fleetAudit(supabase, garageId, body.fleetAccountId, userId, "service_agreement_created", { agreementId: data.id });
  return ok(data);
}

// ---- Cost Centres ----

async function listCostCentres(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const { data } = await supabase.from("fleet_cost_centres").select("*").eq("garage_id", garageId).eq("fleet_account_id", body.fleetAccountId).order("name");
  return ok(data || []);
}

async function createCostCentre(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId, role } = await getGarageId(supabase, userId);
  if (!["owner","manager"].includes(role)) return err("Requires owner or manager permission", 403);
  const now = new Date().toISOString();
  const { data, error: e } = await supabase.from("fleet_cost_centres").insert({
    garage_id: garageId, fleet_account_id: body.fleetAccountId, name: body.name,
    code: body.code || null, description: body.description || null,
    is_default: body.isDefault || false, status: body.status || "active",
    created_by: userId, created_at: now, updated_at: now,
  }).select().single();
  if (e) return err("Failed to create cost centre: " + e.message);
  await fleetAudit(supabase, garageId, body.fleetAccountId, userId, "cost_centre_created", { costCentreId: data.id });
  return ok(data);
}

async function updateCostCentre(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId, role } = await getGarageId(supabase, userId);
  if (!["owner","manager"].includes(role)) return err("Requires owner or manager permission", 403);
  const updates: any = { updated_at: new Date().toISOString() };
  const map: any = { name: "name", code: "code", description: "description", isDefault: "is_default", status: "status" };
  for (const [k, col] of Object.entries(map)) { if (body[k] !== undefined) updates[col] = body[k]; }
  const { error: e } = await supabase.from("fleet_cost_centres").update(updates).eq("id", body.costCentreId).eq("garage_id", garageId);
  if (e) return err("Failed to update: " + e.message);
  return ok({ updated: true });
}

async function deleteCostCentre(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId, role } = await getGarageId(supabase, userId);
  if (!["owner","manager"].includes(role)) return err("Requires owner or manager permission", 403);
  const { error: e } = await supabase.from("fleet_cost_centres").delete().eq("id", body.costCentreId).eq("garage_id", garageId);
  if (e) return err("Failed to delete: " + e.message);
  return ok({ deleted: true });
}

// ---- Authorisation Rules ----

async function listAuthorisationRules(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  const { data } = await supabase.from("fleet_authorisation_rules").select("*, approver:approver_contact_id(name)").eq("garage_id", garageId).eq("fleet_account_id", body.fleetAccountId).order("name");
  return ok(data || []);
}

async function createAuthorisationRule(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId, role } = await getGarageId(supabase, userId);
  if (!["owner","manager"].includes(role)) return err("Requires owner or manager permission", 403);
  const now = new Date().toISOString();
  const { data, error: e } = await supabase.from("fleet_authorisation_rules").insert({
    garage_id: garageId, fleet_account_id: body.fleetAccountId, name: body.name,
    description: body.description || null, approver_contact_id: body.approverContactId || null,
    approval_limit_minor: body.approvalLimitMinor || 0, requires_po: body.requiresPo || false,
    requires_approval_above_minor: body.requiresApprovalAboveMinor || 0,
    vehicle_scope: body.vehicleScope || "all", cost_centre_id: body.costCentreId || null,
    status: body.status || "active", created_by: userId, created_at: now, updated_at: now,
  }).select().single();
  if (e) return err("Failed to create rule: " + e.message);
  await fleetAudit(supabase, garageId, body.fleetAccountId, userId, "authorisation_rule_created", { ruleId: data.id });
  return ok(data);
}

async function updateAuthorisationRule(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId, role } = await getGarageId(supabase, userId);
  if (!["owner","manager"].includes(role)) return err("Requires owner or manager permission", 403);
  const updates: any = { updated_at: new Date().toISOString() };
  const map: any = { name: "name", description: "description", approverContactId: "approver_contact_id", approvalLimitMinor: "approval_limit_minor", requiresPo: "requires_po", requiresApprovalAboveMinor: "requires_approval_above_minor", vehicleScope: "vehicle_scope", costCentreId: "cost_centre_id", status: "status" };
  for (const [k, col] of Object.entries(map)) { if (body[k] !== undefined) updates[col] = body[k]; }
  const { error: e } = await supabase.from("fleet_authorisation_rules").update(updates).eq("id", body.ruleId).eq("garage_id", garageId);
  if (e) return err("Failed to update: " + e.message);
  return ok({ updated: true });
}

async function deleteAuthorisationRule(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId, role } = await getGarageId(supabase, userId);
  if (!["owner","manager"].includes(role)) return err("Requires owner or manager permission", 403);
  const { error: e } = await supabase.from("fleet_authorisation_rules").delete().eq("id", body.ruleId).eq("garage_id", garageId);
  if (e) return err("Failed to delete: " + e.message);
  return ok({ deleted: true });
}

// ---- Purchase Orders ----

async function listPurchaseOrders(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId } = await getGarageId(supabase, userId);
  let q = supabase.from("fleet_purchase_orders").select("*").eq("garage_id", garageId).eq("fleet_account_id", body.fleetAccountId);
  if (body.status) q = q.eq("status", body.status);
  q = q.order("created_at", { ascending: false });
  const { data } = await q;
  return ok(data || []);
}

async function createPurchaseOrder(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId, role } = await getGarageId(supabase, userId);
  if (!["owner","manager"].includes(role)) return err("Requires owner or manager permission", 403);
  const now = new Date().toISOString();
  const { data, error: e } = await supabase.from("fleet_purchase_orders").insert({
    garage_id: garageId, fleet_account_id: body.fleetAccountId, po_number: body.poNumber,
    description: body.description || null, amount_minor: body.amountMinor || 0,
    source_type: body.sourceType || "job", source_id: body.sourceId || null,
    status: body.status || "open", issued_date: body.issuedDate || null,
    expiry_date: body.expiryDate || null, created_by: userId, created_at: now, updated_at: now,
  }).select().single();
  if (e) return err("Failed to create purchase order: " + e.message);
  await fleetAudit(supabase, garageId, body.fleetAccountId, userId, "purchase_order_created", { poId: data.id, poNumber: data.po_number });
  return ok(data);
}

async function updatePurchaseOrder(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId, role } = await getGarageId(supabase, userId);
  if (!["owner","manager"].includes(role)) return err("Requires owner or manager permission", 403);
  const updates: any = { updated_at: new Date().toISOString() };
  const map: any = { poNumber: "po_number", description: "description", amountMinor: "amount_minor", sourceType: "source_type", sourceId: "source_id", status: "status", issuedDate: "issued_date", expiryDate: "expiry_date" };
  for (const [k, col] of Object.entries(map)) { if (body[k] !== undefined) updates[col] = body[k]; }
  const { error: e } = await supabase.from("fleet_purchase_orders").update(updates).eq("id", body.purchaseOrderId).eq("garage_id", garageId);
  if (e) return err("Failed to update: " + e.message);
  return ok({ updated: true });
}

// ---- Credit Control ----

async function getAccountCredit(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId, role } = await getGarageId(supabase, userId);
  if (!["owner","manager","accountant"].includes(role)) return err("Requires finance permission", 403);
  const { data: account } = await supabase.from("fleet_accounts").select("*").eq("garage_id", garageId).eq("id", body.fleetAccountId).maybeSingle();
  if (!account) return err("Fleet account not found", 404);
  const inv = await fleetAccountInvoices(supabase, garageId, body.fleetAccountId);
  const outstandingBalance = inv.reduce((s: number, i: any) => s + (i.balance_due_minor || 0), 0);
  const overdueBalance = inv.filter((i: any) => (i.balance_due_minor || 0) > 0 && i.due_date && new Date(i.due_date).getTime() < Date.now()).reduce((s: number, i: any) => s + (i.balance_due_minor || 0), 0);
  const invoicedMinor = inv.reduce((s: number, i: any) => s + (i.gross_total_minor || 0), 0);
  const paidMinor = inv.reduce((s: number, i: any) => s + (i.amount_paid_minor || 0), 0);
  const overdueRows = inv.filter((i: any) => (i.balance_due_minor || 0) > 0 && i.due_date && new Date(i.due_date).getTime() < Date.now()).sort((a: any, b: any) => a.due_date.localeCompare(b.due_date));
  const oldestOverdueDate = overdueRows.length ? overdueRows[0].due_date : null;
  const creditLimitMinor = account.credit_limit_minor || 0;
  const availableCreditMinor = creditLimitMinor > 0 ? Math.max(0, creditLimitMinor - outstandingBalance) : null;
  return ok({ account, outstandingBalance, overdueBalance, invoicedMinor, paidMinor, oldestOverdueDate, creditLimitMinor, availableCreditMinor });
}

async function setAccountHold(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId, role } = await getGarageId(supabase, userId);
  if (!["owner","manager"].includes(role)) return err("Requires owner or manager permission", 403);
  const { data: account } = await supabase.from("fleet_accounts").select("*").eq("garage_id", garageId).eq("id", body.fleetAccountId).maybeSingle();
  if (!account) return err("Fleet account not found", 404);
  const hold = body.hold === true;
  const override = body.override === true;
  const reason = body.reason ? String(body.reason).trim() : "";
  if (!reason) return err("A reason is required", 400);
  if (override && role !== "owner") return err("Credit hold override requires owner permission", 403);
  const newStatus = hold ? "on_hold" : "active";
  const { error: e } = await supabase.from("fleet_accounts").update({ status: newStatus, updated_at: new Date().toISOString() }).eq("id", body.fleetAccountId).eq("garage_id", garageId);
  if (e) return err("Failed to update hold: " + e.message);
  await fleetAudit(supabase, garageId, body.fleetAccountId, userId, hold ? "account_hold_placed" : "account_hold_released", { reason, override });
  return ok({ status: newStatus });
}

// ---- Reporting ----

async function getFleetReport(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const { garageId, role } = await getGarageId(supabase, userId);
  if (!["owner","manager","accountant"].includes(role)) return err("Requires finance permission", 403);
  const faId = body.fleetAccountId;
  const { data: account } = await supabase.from("fleet_accounts").select("*").eq("garage_id", garageId).eq("id", faId).maybeSingle();
  if (!account) return err("Fleet account not found", 404);

  const { data: fv } = await supabase.from("fleet_vehicles").select("vehicle_id, cost_centre_id, fleet_number").eq("garage_id", garageId).eq("fleet_account_id", faId);
  const inv = await fleetAccountInvoices(supabase, garageId, faId);

  const outstandingMinor = inv.reduce((s: number, i: any) => s + (i.balance_due_minor || 0), 0);
  const nowMs = Date.now();
  const overdueMinor = inv.filter((i: any) => (i.balance_due_minor || 0) > 0 && i.due_date && new Date(i.due_date).getTime() < nowMs).reduce((s: number, i: any) => s + (i.balance_due_minor || 0), 0);

  const bands = { current: 0, days30: 0, days60: 0, days90: 0, days90plus: 0 };
  for (const i of inv) {
    const bal = i.balance_due_minor || 0;
    if (bal <= 0) continue;
    const age = i.due_date ? Math.floor((nowMs - new Date(i.due_date).getTime()) / 86400000) : 0;
    if (age <= 0) bands.current += bal;
    else if (age <= 30) bands.days30 += bal;
    else if (age <= 60) bands.days60 += bal;
    else if (age <= 90) bands.days90 += bal;
    else bands.days90plus += bal;
  }

  const vehicleMap: any = {};
  for (const v of fv || []) vehicleMap[v.vehicle_id] = { vehicleId: v.vehicle_id, fleetNumber: v.fleet_number || null, costCentreId: v.cost_centre_id || null, invoicedMinor: 0, paidMinor: 0, count: 0 };
  for (const i of inv) {
    const v = vehicleMap[i.vehicle_id];
    if (v) { v.invoicedMinor += i.gross_total_minor || 0; v.paidMinor += i.amount_paid_minor || 0; v.count += 1; }
  }
  const revenueByVehicle = Object.values(vehicleMap);

  const ccMap: any = {};
  for (const v of fv || []) {
    if (!v.cost_centre_id) continue;
    if (!ccMap[v.cost_centre_id]) ccMap[v.cost_centre_id] = { costCentreId: v.cost_centre_id, invoicedMinor: 0, vehicleCount: 0 };
    ccMap[v.cost_centre_id].vehicleCount += 1;
  }
  for (const i of inv) {
    const v = vehicleMap[i.vehicle_id];
    if (v && v.costCentreId && ccMap[v.costCentreId]) ccMap[v.costCentreId].invoicedMinor += i.gross_total_minor || 0;
  }
  const costCentreSpend = Object.values(ccMap);

  const { count: awaiting } = await supabase.from("fleet_authorisation_requests").select("id", { count: "exact", head: true }).eq("fleet_account_id", faId).eq("status", "awaiting_approval");
  const missingPoInvoices = account.po_required
    ? inv.filter((i: any) => !i.purchase_order_reference).map((i: any) => ({ invoiceId: i.id, balanceDueMinor: i.balance_due_minor || 0, dueDate: i.due_date, jobId: i.job_id }))
    : [];

  return ok({ account, outstandingMinor, overdueMinor, ageing: bands, revenueByVehicle, costCentreSpend, awaitingApprovalCount: awaiting || 0, missingPoInvoices });
}
