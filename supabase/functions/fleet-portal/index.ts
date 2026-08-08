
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
      case "get_portal_dashboard": return getPortalDashboard(supabase, userId, body);
      case "list_fleet_portal_vehicles": return listFleetPortalVehicles(supabase, userId, body);
      case "get_fleet_vehicle": return getFleetVehicle(supabase, userId, body);
      case "list_fleet_bookings": return listFleetBookings(supabase, userId, body);
      case "list_fleet_approvals": return listFleetApprovals(supabase, userId, body);
      case "decide_fleet_approval": return decideFleetApproval(supabase, userId, body);
      case "list_fleet_invoices": return listFleetInvoices(supabase, userId, body);
      case "list_fleet_statements": return listFleetStatements(supabase, userId, body);
      case "list_fleet_defects": return listFleetDefects(supabase, userId, body);
      case "create_fleet_defect": return createFleetDefect(supabase, userId, body);
      case "get_fleet_team": return getFleetTeam(supabase, userId, body);
      case "get_fleet_settings": return getFleetSettings(supabase, userId, body);
      case "validate_fleet_invitation": return validateFleetInvitation(supabase, body);
      case "accept_fleet_invitation": return acceptFleetInvitation(supabase, userId, body);
      default: return new Response(JSON.stringify({ code: "InvalidAction", message: `Unknown action: ${action}` }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
  } catch (e: any) {
    return new Response(JSON.stringify({ code: "Error", message: e.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});

function ok(data: any) { return new Response(JSON.stringify({ code: "OK", data }), { headers: { ...corsHeaders, "Content-Type": "application/json" } }); }
function err(msg: string, status = 400) { return new Response(JSON.stringify({ code: "Error", message: msg }), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } }); }

async function getMembership(supabase: any, userId: string): Promise<{ fleetAccountId: string; garageId: string; role: string; driverId: string | null; vehicleRestrictions: string[] | null }> {
  const { data } = await supabase.from("fleet_portal_memberships").select("*").eq("auth_user_id", userId).eq("status", "active").maybeSingle();
  if (!data) throw new Error("No active fleet portal membership");
  return { fleetAccountId: data.fleet_account_id, garageId: data.garage_id, role: data.role, driverId: data.driver_id, vehicleRestrictions: data.vehicle_restrictions };
}

// ---- Dashboard ----

async function getPortalDashboard(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const m = await getMembership(supabase, userId);
  let vq = supabase.from("fleet_vehicles").select("*, vehicles:vehicle_id(registration,make,model,year), driver:assigned_driver_id(name)").eq("fleet_account_id", m.fleetAccountId);
  if (m.role === "driver" && m.vehicleRestrictions && m.vehicleRestrictions.length > 0) {
    vq = vq.in("vehicle_id", m.vehicleRestrictions);
  } else if (m.role === "driver" && m.driverId) {
    vq = vq.eq("assigned_driver_id", m.driverId);
  }
  const { data: vehicles } = await vq;
  const vCount = (vehicles || []).length;
  const vorCount = (vehicles || []).filter((v: any) => v.status === "vehicle_off_road").length;
  const motDueCount = (vehicles || []).filter((v: any) => v.mot_expiry_date && new Date(v.mot_expiry_date) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)).length;
  const svcDueCount = (vehicles || []).filter((v: any) => v.service_due_date && new Date(v.service_due_date) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)).length;
  const { count: defectCount } = await supabase.from("fleet_defect_reports").select("id", { count: "exact", head: true }).eq("fleet_account_id", m.fleetAccountId).in("status", ["submitted","acknowledged","awaiting_information","booking_requested","booked","under_inspection"]);
  const { count: approvalCount } = await supabase.from("fleet_authorisation_requests").select("id", { count: "exact", head: true }).eq("fleet_account_id", m.fleetAccountId).eq("status", "awaiting_approval");

  return ok({
    vehicles: vehicles || [], vehiclesOffRoad: vorCount, motDue: motDueCount,
    serviceDue: svcDueCount, openDefects: defectCount || 0,
    upcomingBookings: 0, workAwaitingApproval: approvalCount || 0,
    jobsInProgress: 0, vehiclesReadyForCollection: 0,
    outstandingInvoices: 0, latestStatement: null,
  });
}

async function listFleetPortalVehicles(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const m = await getMembership(supabase, userId);
  let q = supabase.from("fleet_vehicles").select("*, vehicles:vehicle_id(registration,make,model,year,fuel_type,mot_due_date), driver:assigned_driver_id(name)").eq("fleet_account_id", m.fleetAccountId);
  if (m.role === "driver" && m.vehicleRestrictions && m.vehicleRestrictions.length > 0) {
    q = q.in("vehicle_id", m.vehicleRestrictions);
  } else if (m.role === "driver" && m.driverId) {
    q = q.eq("assigned_driver_id", m.driverId);
  }
  q = q.order("fleet_number");
  const { data } = await q;
  return ok(data || []);
}

async function getFleetVehicle(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const m = await getMembership(supabase, userId);
  const { data } = await supabase.from("fleet_vehicles").select("*, vehicles:vehicle_id(registration,make,model,year,fuel_type,mot_due_date,vin,mileage), driver:assigned_driver_id(name)").eq("fleet_account_id", m.fleetAccountId).eq("vehicle_id", body.vehicleId).maybeSingle();
  return ok(data || null);
}

async function listFleetBookings(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const m = await getMembership(supabase, userId);
  const { data: fv } = await supabase.from("fleet_vehicles").select("vehicle_id").eq("fleet_account_id", m.fleetAccountId);
  const vids = (fv || []).map((v: any) => v.vehicle_id);
  if (!vids.length) return ok([]);
  const { data } = await supabase.from("workshop_bookings").select("*").eq("garage_id", m.garageId).in("vehicle_id", vids).order("starts_at", { ascending: true });
  return ok(data || []);
}

async function listFleetApprovals(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const m = await getMembership(supabase, userId);
  if (!["fleet_owner","fleet_admin","fleet_manager","work_approver"].includes(m.role)) return err("Not authorised", 403);
  const { data } = await supabase.from("fleet_authorisation_requests").select("*, vehicle:vehicle_id(registration), quote:quote_id(quote_number), job:job_id(job_number)").eq("fleet_account_id", m.fleetAccountId).order("requested_at", { ascending: false });
  return ok(data || []);
}

async function decideFleetApproval(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const m = await getMembership(supabase, userId);
  if (!["fleet_owner","fleet_admin","fleet_manager","work_approver"].includes(m.role)) return err("Not authorised", 403);
  const now = new Date().toISOString();
  const { error: e } = await supabase.from("fleet_authorisation_requests").update({
    status: body.decision, approved_amount_minor: body.approvedAmountMinor || null,
    decision_note: body.decisionNote || null, decision_by_portal_user_id: m.fleetAccountId ? null : null, decided_at: now, updated_at: now,
  }).eq("id", body.authRequestId).eq("fleet_account_id", m.fleetAccountId);
  if (e) return err("Failed to decide: " + e.message);
  return ok({ decided: true });
}

async function listFleetInvoices(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const m = await getMembership(supabase, userId);
  if (!["fleet_owner","fleet_admin","fleet_manager","fleet_accountant"].includes(m.role)) return err("Not authorised", 403);
  const { data: fv } = await supabase.from("fleet_vehicles").select("vehicle_id").eq("fleet_account_id", m.fleetAccountId);
  const vids = (fv || []).map((v: any) => v.vehicle_id);
  if (!vids.length) return ok([]);
  const { data } = await supabase.from("invoices").select("*").eq("garage_id", m.garageId).in("vehicle_id", vids).order("created_at", { ascending: false });
  return ok(data || []);
}

async function listFleetStatements(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const m = await getMembership(supabase, userId);
  if (!["fleet_owner","fleet_admin","fleet_manager","fleet_accountant"].includes(m.role)) return err("Not authorised", 403);
  const { data } = await supabase.from("fleet_statements").select("*").eq("fleet_account_id", m.fleetAccountId).order("period_end", { ascending: false });
  return ok(data || []);
}

async function listFleetDefects(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const m = await getMembership(supabase, userId);
  let q = supabase.from("fleet_defect_reports").select("*, vehicle:vehicle_id(registration,fleet_number)").eq("fleet_account_id", m.fleetAccountId);
  if (m.role === "driver") {
    q = q.eq("reported_by_portal_user_id", userId);
  }
  q = q.order("reported_at", { ascending: false });
  const { data } = await q;
  return ok(data || []);
}

async function createFleetDefect(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const m = await getMembership(supabase, userId);
  const now = new Date().toISOString();
  const { data, error: e } = await supabase.from("fleet_defect_reports").insert({
    garage_id: m.garageId, fleet_account_id: m.fleetAccountId, vehicle_id: body.vehicleId,
    reported_by_portal_user_id: userId, severity: body.severity || "medium",
    category: body.category || "other", description: body.description,
    vehicle_driveable_answer: body.vehicleDriveableAnswer !== false,
    status: "submitted", reported_at: now, created_at: now, updated_at: now,
  }).select().single();
  if (e) return err("Failed to submit defect: " + e.message);
  return ok(data);
}

async function getFleetTeam(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const m = await getMembership(supabase, userId);
  if (!["fleet_owner","fleet_admin","fleet_manager"].includes(m.role)) return err("Not authorised", 403);
  const { data } = await supabase.from("fleet_portal_memberships").select("*").eq("fleet_account_id", m.fleetAccountId);
  return ok(data || []);
}

async function getFleetSettings(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const m = await getMembership(supabase, userId);
  const { data: account } = await supabase.from("fleet_accounts").select("*").eq("id", m.fleetAccountId).maybeSingle();
  return ok({ account, membership: m });
}

async function validateFleetInvitation(supabase: any, body: any) {
  const hb = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(body.token));
  const hh = Array.from(new Uint8Array(hb)).map(b => b.toString(16).padStart(2, "0")).join("");
  const { data } = await supabase.from("fleet_portal_invitations").select("*, fleet:fleet_account_id(business_name)").eq("token_hash", hh).eq("status", "pending").maybeSingle();
  if (!data) return ok({ valid: false, reason: "Invitation not found or already used" });
  if (new Date(data.expires_at) < new Date()) return ok({ valid: false, reason: "Invitation has expired" });
  return ok({ valid: true, invitation: data });
}

async function acceptFleetInvitation(supabase: any, userId: string | null, body: any) {
  if (!userId) return err("Not authenticated", 401);
  const hb = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(body.token));
  const hh = Array.from(new Uint8Array(hb)).map(b => b.toString(16).padStart(2, "0")).join("");
  const { data: inv } = await supabase.from("fleet_portal_invitations").select("*").eq("token_hash", hh).eq("status", "pending").maybeSingle();
  if (!inv) return err("Invalid or expired invitation");
  if (new Date(inv.expires_at) < new Date()) return err("Invitation has expired");
  const now = new Date().toISOString();
  await supabase.from("fleet_portal_invitations").update({ status: "accepted", accepted_at: now }).eq("id", inv.id);
  const { data: mem } = await supabase.from("fleet_portal_memberships").insert({
    garage_id: inv.garage_id, fleet_account_id: inv.fleet_account_id, auth_user_id: userId,
    role: inv.role, status: "active", invited_at: inv.created_at, activated_at: now,
    created_at: now, updated_at: now,
  }).select().single();
  return ok({ membership: mem });
}
