import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey" };

function hashString(s: string): string {
  return Array.from(new Uint8Array(crypto.subtle.digestSync ? new Uint8Array(0) : new Uint8Array(0))).map(b => b.toString(16).padStart(2,"0")).join("");
}

async function sha256(s: string): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2,"0")).join("");
}

function generateToken(): string {
  const buf = new Uint8Array(32);
  crypto.getRandomValues(buf);
  return Array.from(buf, b => b.toString(16).padStart(2,"0")).join("");
}

const CUSTOMER_SAFE_STATUS: Record<string, string> = {
  "booked": "Booking confirmed",
  "arrived": "Vehicle checked in",
  "inspection": "Inspection in progress",
  "quote_ready": "Estimate being prepared",
  "awaiting_approval": "Awaiting your approval",
  "work_authorised": "Work authorised",
  "in_progress": "Work in progress",
  "additional_work": "Additional work identified",
  "quality_check": "Quality checks",
  "ready": "Ready for collection",
  "completed": "Completed",
  "cancelled": "Cancelled",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const authHeader = req.headers.get("Authorization") || "";
    const supabaseAdmin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: { user }, error: authErr } = await supabaseAdmin.auth.getUser(authHeader.replace("Bearer ", ""));
    if (authErr || !user) throw new Error("Unauthorized");

    const { action, ...body } = await req.json();

    switch (action) {
      case "invite_customer": return await handleInviteCustomer(supabaseAdmin, user, body);
      case "accept_invitation": return await handleAcceptInvitation(supabaseAdmin, body);
      case "revoke_invitation": return await handleRevokeInvitation(supabaseAdmin, user, body);
      case "resend_invitation": return await handleResendInvitation(supabaseAdmin, user, body);
      case "link_portal_user": return await handleLinkPortalUser(supabaseAdmin, user, body);
      case "get_portal_data": return await handleGetPortalData(supabaseAdmin, user, body);
      case "get_job_timeline": return await handleGetJobTimeline(supabaseAdmin, user, body);
      case "get_vehicle_history": return await handleGetVehicleHistory(supabaseAdmin, user, body);
      case "get_documents": return await handleGetDocuments(supabaseAdmin, user, body);
      case "get_messages": return await handleGetMessages(supabaseAdmin, user, body);
      case "send_message": return await handleSendMessage(supabaseAdmin, user, body);
      case "publish_job_update": return await handlePublishJobUpdate(supabaseAdmin, user, body);
      case "get_portal_profile": return await handleGetPortalProfile(supabaseAdmin, user, body);
      case "update_portal_profile": return await handleUpdatePortalProfile(supabaseAdmin, user, body);
      case "update_preferences": return await handleUpdatePreferences(supabaseAdmin, user, body);
      case "get_preferences": return await handleGetPreferences(supabaseAdmin, user, body);
      default: return new Response(JSON.stringify({ code: "InvalidParameter", message: "Unknown action" }), { status: 400, headers: corsHeaders });
    }
  } catch (err: any) {
    return new Response(JSON.stringify({ code: "ServerError", message: err.message }), { status: 500, headers: corsHeaders });
  }
});

async function enforcePortalAccess(supabase: any, user: any, garageId: string, customerId?: string): Promise<any> {
  if (customerId) {
    const { data: link } = await supabase.from("customer_portal_users")
      .select("id,customer_id,garage_id").eq("garage_id", garageId).eq("customer_id", customerId).eq("auth_user_id", user.id).eq("status", "active").maybeSingle();
    if (!link) throw new Error("Not authorized for this resource");
    return link;
  }
  const { data: links } = await supabase.from("customer_portal_users")
    .select("id,customer_id,garage_id").eq("garage_id", garageId).eq("auth_user_id", user.id).eq("status", "active");
  if (!links || links.length === 0) throw new Error("Not authorized for this garage");
  return links;
}

// ---- Job Timeline ----
async function handleGetJobTimeline(supabase: any, user: any, body: any) {
  const { garageId, jobId } = body;
  const links = await enforcePortalAccess(supabase, user, garageId);

  const { data: job } = await supabase.from("jobs").select("*, vehicle:vehicles(registration,make,model)").eq("id", jobId).eq("garage_id", garageId).maybeSingle();
  if (!job) throw new Error("Job not found");

  const customerIds = links.map((l: any) => l.customer_id);
  if (!customerIds.includes(job.customer_id)) throw new Error("Not authorized for this job");

  // Get customer-visible job updates
  const { data: updates } = await supabase.from("customer_job_updates")
    .select("*").eq("job_id", jobId).eq("garage_id", garageId).eq("visible_to_customer", true).order("published_at", { ascending: false });

  // Get status events marked customer-visible
  const { data: statusEvents } = await supabase.from("job_status_events")
    .select("*").eq("job_id", jobId).eq("garage_id", garageId).eq("customer_visible", true).order("created_at", { ascending: false });

  // Get additional work requests
  const { data: awrs } = await supabase.from("additional_work_requests")
    .select("*").eq("job_id", jobId).eq("garage_id", garageId).order("created_at", { ascending: false });

  // Build timeline
  const timeline: any[] = [];
  for (const u of (updates || [])) {
    timeline.push({ type: "update", id: u.id, title: u.customer_safe_title, description: u.customer_safe_description, priority: u.priority, timestamp: u.published_at, expectedCompletion: u.expected_completion_date });
  }
  for (const se of (statusEvents || [])) {
    timeline.push({ type: "status", id: se.id, fromStatus: se.from_status, toStatus: se.to_status, label: CUSTOMER_SAFE_STATUS[se.to_status] || se.to_status, timestamp: se.created_at, metadata: se.safe_metadata });
  }
  timeline.sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const customerStatus = CUSTOMER_SAFE_STATUS[job.status] || job.status;

  return new Response(JSON.stringify({ code: "OK", data: {
    job: { id: job.id, jobNumber: job.job_number, title: job.title, status: job.status, customerStatus, scheduledFor: job.scheduled_for, startedAt: job.started_at, readyAt: job.ready_at, completedAt: job.completed_at, issue: job.customer_reported_issue, diagnosis: job.diagnosis_summary },
    vehicle: job.vehicle ? { registration: job.vehicle.registration, make: job.vehicle.make, model: job.vehicle.model } : null,
    timeline, awrs: awrs || []
  }}), { headers: corsHeaders });
}

// ---- Vehicle History ----
async function handleGetVehicleHistory(supabase: any, user: any, body: any) {
  const { garageId, vehicleId } = body;
  const links = await enforcePortalAccess(supabase, user, garageId);

  const { data: vehicle } = await supabase.from("vehicles").select("*").eq("id", vehicleId).eq("garage_id", garageId).maybeSingle();
  if (!vehicle) throw new Error("Vehicle not found");

  const customerIds = links.map((l: any) => l.customer_id);
  if (!customerIds.includes(vehicle.customer_id)) throw new Error("Not authorized for this vehicle");

  // Completed jobs
  const { data: jobs } = await supabase.from("jobs").select("id,job_number,title,status,completed_at,scheduled_for,diagnosis_summary").eq("vehicle_id", vehicleId).eq("garage_id", garageId).order("completed_at", { ascending: false, nullsFirst: false }).limit(20);

  // Bookings
  const { data: bookings } = await supabase.from("workshop_bookings").select("id,title,status,starts_at").eq("vehicle_id", vehicleId).eq("garage_id", garageId).order("starts_at", { ascending: false }).limit(20);

  // Invoices
  const { data: invoices } = await supabase.from("invoices").select("id,invoice_number,gross_total_minor,status,created_at").eq("vehicle_id", vehicleId).eq("garage_id", garageId).order("created_at", { ascending: false }).limit(20);

  // Documents
  const { data: documents } = await supabase.from("customer_documents").select("id,document_type,display_name,created_at").eq("vehicle_id", vehicleId).eq("garage_id", garageId).eq("customer_visible", true).in("customer_id", customerIds).order("created_at", { ascending: false });

  return new Response(JSON.stringify({ code: "OK", data: {
    vehicle: { id: vehicle.id, registration: vehicle.registration, make: vehicle.make, model: vehicle.model, year: vehicle.year, mileage: vehicle.mileage, vin: vehicle.vin, fuelType: vehicle.fuel_type, motDueDate: vehicle.mot_due_date, serviceDueDate: vehicle.service_due_date, lastServiceDate: vehicle.last_service_date, lastServiceMileage: vehicle.last_service_mileage, serviceIntervalMonths: vehicle.service_interval_months, serviceIntervalMiles: vehicle.service_interval_miles },
    jobs: jobs || [], bookings: bookings || [], invoices: invoices || [], documents: documents || []
  }}), { headers: corsHeaders });
}

// ---- Documents ----
async function handleGetDocuments(supabase: any, user: any, body: any) {
  const { garageId, customerId, vehicleId } = body;
  const links = await enforcePortalAccess(supabase, user, garageId);
  const customerIds = customerId ? [customerId] : links.map((l: any) => l.customer_id);

  let query = supabase.from("customer_documents").select("*").eq("garage_id", garageId).eq("customer_visible", true).in("customer_id", customerIds).order("created_at", { ascending: false });
  if (vehicleId) query = query.eq("vehicle_id", vehicleId);
  const { data: documents } = await query;

  return new Response(JSON.stringify({ code: "OK", data: documents || [] }), { headers: corsHeaders });
}

// ---- Messages ----
async function handleGetMessages(supabase: any, user: any, body: any) {
  const { garageId, customerId, jobId } = body;
  await enforcePortalAccess(supabase, user, garageId, customerId);

  let query = supabase.from("customer_messages").select("*").eq("garage_id", garageId).eq("customer_id", customerId).eq("is_internal_note", false).order("created_at", { ascending: false }).limit(50);
  if (jobId) query = query.eq("job_id", jobId);
  const { data: messages } = await query;

  // Mark as read
  if (messages && messages.length > 0) {
    const now = new Date().toISOString();
    const unreadIds = messages.filter((m: any) => !m.is_read && m.sender_type === "garage_staff").map((m: any) => m.id);
    if (unreadIds.length > 0) {
      await supabase.from("customer_messages").update({ is_read: true, read_at: now }).in("id", unreadIds);
    }
  }

  return new Response(JSON.stringify({ code: "OK", data: (messages || []).reverse() }), { headers: corsHeaders });
}

async function handleSendMessage(supabase: any, user: any, body: any) {
  const { garageId, customerId, jobId, vehicleId, body: messageBody, senderType } = body;
  const now = new Date().toISOString();

  if (senderType === "customer") {
    await enforcePortalAccess(supabase, user, garageId, customerId);
    if (!messageBody || messageBody.length > 2000) throw new Error("Message body required (max 2000 characters)");

    const { error } = await supabase.from("customer_messages").insert({
      garage_id: garageId, customer_id: customerId, job_id: jobId || null, vehicle_id: vehicleId || null,
      sender_type: "customer", sender_user_id: user.id, body: messageBody, created_at: now
    });
    if (error) throw new Error("Failed to send message: " + error.message);
  } else if (senderType === "garage_staff") {
    const { data: member } = await supabase.from("garage_members").select("role,user_id").eq("garage_id", garageId).eq("user_id", user.id).eq("status", "active").maybeSingle();
    if (!member) throw new Error("Not an active garage member");

    const { data: profile } = await supabase.from("profiles").select("name").eq("id", user.id).maybeSingle();
    const displayName = profile?.name || "Garage staff";

    if (!messageBody || messageBody.length > 5000) throw new Error("Message body required (max 5000 characters)");

    const { error } = await supabase.from("customer_messages").insert({
      garage_id: garageId, customer_id: customerId, job_id: jobId || null, vehicle_id: vehicleId || null,
      sender_type: "garage_staff", sender_user_id: user.id, sender_display_name: displayName, body: messageBody, created_at: now
    });
    if (error) throw new Error("Failed to send message: " + error.message);
  }

  return new Response(JSON.stringify({ code: "OK", data: { sent: true } }), { headers: corsHeaders });
}

// ---- Job Update ----
async function handlePublishJobUpdate(supabase: any, user: any, body: any) {
  const { garageId, jobId, customerId, title, description, priority, expectedCompletionDate } = body;
  const now = new Date().toISOString();

  const { data: member } = await supabase.from("garage_members").select("role").eq("garage_id", garageId).eq("user_id", user.id).eq("status", "active").maybeSingle();
  if (!member || !["owner","manager","service_advisor"].includes(member.role)) throw new Error("Not authorized to publish updates");

  const { error } = await supabase.from("customer_job_updates").insert({
    garage_id: garageId, job_id: jobId, customer_id: customerId,
    customer_safe_title: title, customer_safe_description: description || null,
    priority: priority || "info", expected_completion_date: expectedCompletionDate || null,
    published_by_user_id: user.id, published_at: now, visible_to_customer: true, created_at: now
  });
  if (error) throw new Error("Failed to publish update: " + error.message);

  return new Response(JSON.stringify({ code: "OK", data: { published: true } }), { headers: corsHeaders });
}

// ---- Portal Profile ----
async function handleGetPortalProfile(supabase: any, user: any, body: any) {
  const { garageId, customerId } = body;
  await enforcePortalAccess(supabase, user, garageId, customerId);

  const { data: customer } = await supabase.from("customers").select("id,name,first_name,last_name,email,phone,address").eq("id", customerId).eq("garage_id", garageId).maybeSingle();
  if (!customer) throw new Error("Customer not found");

  const { data: vehicles } = await supabase.from("vehicles").select("id,registration,make,model").eq("customer_id", customerId).eq("garage_id", garageId);

  const maskedEmail = customer.email ? customer.email.charAt(0) + "***" + customer.email.substring(customer.email.lastIndexOf("@")) : "";

  return new Response(JSON.stringify({ code: "OK", data: {
    customer: { id: customer.id, name: customer.name || `${customer.first_name || ""} ${customer.last_name || ""}`.trim(), email: maskedEmail, phone: customer.phone, address: customer.address },
    vehicles: vehicles || []
  }}), { headers: corsHeaders });
}

async function handleUpdatePortalProfile(supabase: any, user: any, body: any) {
  const { garageId, customerId, phone, address } = body;
  await enforcePortalAccess(supabase, user, garageId, customerId);
  const now = new Date().toISOString();

  const updates: any = { updated_at: now };
  if (phone !== undefined) updates.phone = phone;
  if (address !== undefined) updates.address = address;

  const { error } = await supabase.from("customers").update(updates).eq("id", customerId).eq("garage_id", garageId);
  if (error) throw new Error("Failed to update profile: " + error.message);

  // Record portal activity
  await supabase.from("portal_activity").insert({ garage_id: garageId, customer_id: customerId, auth_user_id: user.id, activity_type: "profile_updated", resource_type: "customer", resource_id: customerId, created_at: now });

  return new Response(JSON.stringify({ code: "OK", data: { updated: true } }), { headers: corsHeaders });
}

// ---- Existing handlers (unchanged) ----

async function handleInviteCustomer(supabase: any, user: any, body: any) {
  const { customerId, garageId } = body;
  const memberRes = await supabase.from("garage_members").select("role").eq("garage_id", garageId).eq("user_id", user.id).eq("status", "active").maybeSingle();
  if (!memberRes.data || !["owner","manager","service_advisor"].includes(memberRes.data.role)) return new Response(JSON.stringify({ code: "Forbidden", message: "Not authorized" }), { status: 403, headers: corsHeaders });
  const custRes = await supabase.from("customers").select("id,email,name").eq("id", customerId).eq("garage_id", garageId).maybeSingle();
  if (!custRes.data || !custRes.data.email) return new Response(JSON.stringify({ code: "InvalidParameter", message: "Customer not found or has no email" }), { status: 400, headers: corsHeaders });
  const rawToken = generateToken();
  const tokenHash = await sha256(rawToken);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const now = new Date().toISOString();
  await supabase.from("customer_portal_invitations").update({ revoked_at: now }).eq("garage_id", garageId).eq("customer_id", customerId).is("accepted_at", null).is("revoked_at", null);
  await supabase.from("customer_portal_invitations").insert({ garage_id: garageId, customer_id: customerId, token_hash: tokenHash, email_snapshot: custRes.data.email, expires_at: expiresAt, invited_by: user.id, created_at: now });
  return new Response(JSON.stringify({ code: "OK", data: { token: rawToken, email: custRes.data.email, name: custRes.data.name } }), { headers: corsHeaders });
}

async function handleAcceptInvitation(supabase: any, body: any) {
  const { token, authUserId } = body;
  const tokenHash = await sha256(token);
  const invRes = await supabase.from("customer_portal_invitations").select("*").eq("token_hash", tokenHash).maybeSingle();
  if (!invRes.data) return new Response(JSON.stringify({ code: "InvalidToken", message: "Invalid invitation link" }), { status: 400, headers: corsHeaders });
  const inv = invRes.data;
  if (inv.accepted_at) return new Response(JSON.stringify({ code: "AlreadyAccepted", message: "This invitation has already been used" }), { status: 400, headers: corsHeaders });
  if (inv.revoked_at) return new Response(JSON.stringify({ code: "Revoked", message: "This invitation has been revoked" }), { status: 400, headers: corsHeaders });
  if (new Date(inv.expires_at) < new Date()) return new Response(JSON.stringify({ code: "Expired", message: "This invitation has expired" }), { status: 400, headers: corsHeaders });
  const now = new Date().toISOString();
  await supabase.from("customer_portal_invitations").update({ accepted_at: now }).eq("id", inv.id);
  await supabase.from("customer_portal_users").upsert({ garage_id: inv.garage_id, customer_id: inv.customer_id, auth_user_id: authUserId, status: "active", invited_at: inv.created_at, activated_at: now, created_at: now }, { onConflict: "garage_id,customer_id,auth_user_id" });
  await supabase.from("portal_activity").insert({ garage_id: inv.garage_id, customer_id: inv.customer_id, auth_user_id: authUserId, activity_type: "invitation_accepted", resource_type: "portal", resource_id: inv.id, created_at: now });
  return new Response(JSON.stringify({ code: "OK", data: { garageId: inv.garage_id, customerId: inv.customer_id } }), { headers: corsHeaders });
}

async function handleRevokeInvitation(supabase: any, user: any, body: any) {
  const { invitationId, garageId } = body;
  const memberRes = await supabase.from("garage_members").select("role").eq("garage_id", garageId).eq("user_id", user.id).eq("status", "active").maybeSingle();
  if (!memberRes.data || !["owner","manager"].includes(memberRes.data.role)) return new Response(JSON.stringify({ code: "Forbidden", message: "Not authorized" }), { status: 403, headers: corsHeaders });
  await supabase.from("customer_portal_invitations").update({ revoked_at: new Date().toISOString() }).eq("id", invitationId).eq("garage_id", garageId);
  return new Response(JSON.stringify({ code: "OK", data: { status: "revoked" } }), { headers: corsHeaders });
}

async function handleResendInvitation(supabase: any, user: any, body: any) {
  const { invitationId, garageId } = body;
  const memberRes = await supabase.from("garage_members").select("role").eq("garage_id", garageId).eq("user_id", user.id).eq("status", "active").maybeSingle();
  if (!memberRes.data || !["owner","manager","service_advisor"].includes(memberRes.data.role)) return new Response(JSON.stringify({ code: "Forbidden", message: "Not authorized" }), { status: 403, headers: corsHeaders });
  const invRes = await supabase.from("customer_portal_invitations").select("*").eq("id", invitationId).eq("garage_id", garageId).maybeSingle();
  if (!invRes.data) return new Response(JSON.stringify({ code: "NotFound", message: "Invitation not found" }), { status: 404, headers: corsHeaders });
  const rawToken = generateToken();
  const tokenHash = await sha256(rawToken);
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  await supabase.from("customer_portal_invitations").update({ revoked_at: now }).eq("id", invRes.data.id);
  await supabase.from("customer_portal_invitations").insert({ garage_id: invRes.data.garage_id, customer_id: invRes.data.customer_id, token_hash: tokenHash, email_snapshot: invRes.data.email_snapshot, expires_at: expiresAt, invited_by: user.id, created_at: now });
  return new Response(JSON.stringify({ code: "OK", data: { token: rawToken, email: invRes.data.email_snapshot } }), { headers: corsHeaders });
}

async function handleLinkPortalUser(supabase: any, user: any, body: any) {
  const { customerId, garageId } = body;
  const now = new Date().toISOString();
  const { data: existing } = await supabase.from("customer_portal_users").select("id").eq("garage_id", garageId).eq("customer_id", customerId).eq("auth_user_id", user.id).maybeSingle();
  if (!existing) {
    await supabase.from("customer_portal_users").upsert({ garage_id: garageId, customer_id: customerId, auth_user_id: user.id, status: "active", activated_at: now, created_at: now }, { onConflict: "garage_id,customer_id,auth_user_id" });
  }
  return new Response(JSON.stringify({ code: "OK", data: { status: "linked" } }), { headers: corsHeaders });
}

async function handleGetPortalData(supabase: any, user: any, body: any) {
  const { data: links } = await supabase.from("customer_portal_users").select("garage_id,customer_id").eq("auth_user_id", user.id).eq("status", "active");
  if (!links || links.length === 0) return new Response(JSON.stringify({ code: "OK", data: { garages: [], vehicles: [], bookings: [], quotes: [], invoices: [], documents: [], jobs: [] } }), { headers: corsHeaders });
  const garageIds = [...new Set(links.map((l: any) => l.garage_id))];
  const customerIds = [...new Set(links.map((l: any) => l.customer_id))];

  const { data: garages } = await supabase.from("garages").select("id,name,phone,address,email").in("id", garageIds);
  const { data: vehicles } = await supabase.from("vehicles").select("*").in("customer_id", customerIds);
  const { data: bookings } = await supabase.from("workshop_bookings").select("*, customer:customers(name), vehicle:vehicles(registration,make,model)").in("customer_id", customerIds).order("starts_at", { ascending: false }).limit(20);
  const { data: quotes } = await supabase.from("quotes").select("id,quote_number,title,status,gross_total_minor,expires_at,created_at,customer_id,vehicle:vehicles(registration)").in("customer_id", customerIds).order("created_at", { ascending: false }).limit(20);
  const { data: invoices } = await supabase.from("invoices").select("*").in("customer_id", customerIds).order("created_at", { ascending: false }).limit(20);
  const { data: documents } = await supabase.from("customer_documents").select("id,document_type,display_name,created_at").in("customer_id", customerIds).eq("customer_visible", true).order("created_at", { ascending: false }).limit(10);
  const { data: unreadCount } = await supabase.from("customer_messages").select("id", { count: "exact" }).in("customer_id", customerIds).eq("is_read", false).eq("is_internal_note", false).eq("sender_type", "garage_staff");
  const { data: activeJobs } = await supabase.from("jobs").select("id,job_number,title,status,scheduled_for,diagnosis_summary,customer_id,vehicle:vehicles(registration,make,model)").in("customer_id", customerIds).not("status", "in", '("completed","cancelled")').order("scheduled_for", { ascending: false }).limit(10);
  const { data: prefs } = await supabase.from("customer_communication_preferences").select("*").in("customer_id", customerIds);

  return new Response(JSON.stringify({ code: "OK", data: {
    garages: garages || [], vehicles: vehicles || [], bookings: bookings || [], quotes: quotes || [],
    invoices: invoices || [], documents: documents || [], unreadMessages: unreadCount?.count || 0,
    activeJobs: activeJobs || [], preferences: prefs || []
  }}), { headers: corsHeaders });
}

async function handleUpdatePreferences(supabase: any, user: any, body: any) {
  const { customerId, garageId, ...prefs } = body;
  const { data: link } = await supabase.from("customer_portal_users").select("id").eq("garage_id", garageId).eq("customer_id", customerId).eq("auth_user_id", user.id).eq("status", "active").maybeSingle();
  if (!link) return new Response(JSON.stringify({ code: "Forbidden", message: "Not authorized" }), { status: 403, headers: corsHeaders });
  await supabase.from("customer_communication_preferences").upsert({ garage_id: garageId, customer_id: customerId, ...prefs, updated_at: new Date().toISOString() }, { onConflict: "garage_id,customer_id" });
  return new Response(JSON.stringify({ code: "OK", data: { status: "updated" } }), { headers: corsHeaders });
}

async function handleGetPreferences(supabase: any, user: any, body: any) {
  const { customerId, garageId } = body;
  const { data: link } = await supabase.from("customer_portal_users").select("id").eq("garage_id", garageId).eq("customer_id", customerId).eq("auth_user_id", user.id).eq("status", "active").maybeSingle();
  if (!link) return new Response(JSON.stringify({ code: "Forbidden", message: "Not authorized" }), { status: 403, headers: corsHeaders });
  const { data } = await supabase.from("customer_communication_preferences").select("*").eq("garage_id", garageId).eq("customer_id", customerId).maybeSingle();
  return new Response(JSON.stringify({ code: "OK", data: data || null }), { headers: corsHeaders });
}
