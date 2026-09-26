import { createClient } from "jsr:@supabase/supabase-js@2";

const STATUSES = ["provisional","confirmed","arrived","in_progress","awaiting_parts","ready","completed","cancelled","no_show"];
const SERVICE_TYPES = ["mot","interim_service","full_service","major_service","diagnostic","repair","tyres","air_con","electrical","inspection","recall_warranty","other"];
const PRIORITIES = ["normal","urgent","vehicle_off_road"];
const SOURCES = ["staff","customer_portal","online_booking","ai_receptionist","imported"];
const BOOKING_ROLES = ["owner","manager","service_advisor"];

function error(code: string, msg: string, status = 400) {
  return new Response(JSON.stringify({ code, message: msg }), { status, headers: { "Content-Type": "application/json" } });
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return error("METHOD", "POST only", 405);

  const authHeader = req.headers.get("Authorization") ?? "";
  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const adminClient = createClient(supabaseUrl, supabaseKey);
  const token = authHeader.replace("Bearer ", "");

  const { data: { user: authUser }, error: authErr } = await adminClient.auth.getUser(token);
  if (authErr || !authUser) return error("AUTH", "Authentication required", 401);

  let body: any;
  try { body = await req.json(); } catch { return error("BODY", "Invalid JSON"); }

  // Validate required fields
  if (!body.customerId || !body.title || !body.serviceType || !body.startsAt || !body.endsAt || body.durationMinutes == null) {
    return error("VALIDATION", "Missing required fields: customerId, title, serviceType, startsAt, endsAt, durationMinutes");
  }
  if (!SERVICE_TYPES.includes(body.serviceType)) return error("VALIDATION", "Invalid serviceType");
  if (body.priority && !PRIORITIES.includes(body.priority)) return error("VALIDATION", "Invalid priority");
  if (body.status && !STATUSES.includes(body.status)) return error("VALIDATION", "Invalid status");
  if (body.source && !SOURCES.includes(body.source)) return error("VALIDATION", "Invalid source");
  const startsAt = new Date(body.startsAt);
  const endsAt = new Date(body.endsAt);
  if (isNaN(startsAt.getTime()) || isNaN(endsAt.getTime())) return error("VALIDATION", "Invalid date format");
  if (endsAt <= startsAt) return error("VALIDATION", "endsAt must be after startsAt");
  if (body.durationMinutes <= 0) return error("VALIDATION", "durationMinutes must be positive");

  // Get actor's garage membership
  const { data: actorMember } = await adminClient.from("garage_members")
    .select("id, garage_id, role, status")
    .eq("user_id", authUser.id).eq("status", "active").maybeSingle();
  if (!actorMember) return error("FORBIDDEN", "No active garage membership", 403);
  if (!BOOKING_ROLES.includes(actorMember.role)) return error("FORBIDDEN", "Role cannot create bookings", 403);
  const garageId = actorMember.garage_id;

  // Verify customer belongs to garage
  const { data: customer } = await adminClient.from("customers")
    .select("id").eq("id", body.customerId).eq("garage_id", garageId).maybeSingle();
  if (!customer) return error("VALIDATION", "Customer not found in this garage");

  // Verify vehicle belongs to garage and customer if provided
  if (body.vehicleId) {
    const { data: vehicle } = await adminClient.from("vehicles")
      .select("id").eq("id", body.vehicleId).eq("garage_id", garageId).eq("customer_id", body.customerId).maybeSingle();
    if (!vehicle) return error("VALIDATION", "Vehicle not found for this customer/garage");
  }

  // Verified booking requires vehicle
  if ((body.status === "confirmed" || (!body.status || body.status === "confirmed")) && !body.vehicleId) {
    return error("VALIDATION", "A confirmed booking requires a vehicle");
  }

  // Validate assigned technician belongs to garage and is active
  if (body.leadTechnicianMemberId) {
    const { data: tech } = await adminClient.from("garage_members")
      .select("id,role,status").eq("id", body.leadTechnicianMemberId).eq("garage_id", garageId).eq("status", "active").maybeSingle();
    if (!tech) return error("VALIDATION", "Lead technician not found or not active");
    if (!["owner","manager","service_advisor","technician"].includes(tech.role)) return error("VALIDATION", "Lead technician has invalid role");
  }
  if (body.additionalTechnicianMemberId) {
    const { data: tech } = await adminClient.from("garage_members")
      .select("id,role,status").eq("id", body.additionalTechnicianMemberId).eq("garage_id", garageId).eq("status", "active").maybeSingle();
    if (!tech) return error("VALIDATION", "Additional technician not found or not active");
  }

  // Conflict check: overlapping bookings for same bay or same lead tech
  const status = body.status || "provisional";
  if (status !== "cancelled" && status !== "no_show") {
    const conflictQuery = adminClient.from("workshop_bookings")
      .select("id,title,bay_id,lead_technician_member_id")
      .eq("garage_id", garageId)
      .not("status", "in", '("cancelled","no_show")')
      .lt("starts_at", endsAt.toISOString())
      .gt("ends_at", startsAt.toISOString());

    const { data: conflicts } = await conflictQuery;
    if (conflicts?.length) {
      if (body.bayId && conflicts.some(c => c.bay_id === body.bayId)) {
        return error("CONFLICT", `Bay ${body.bayId} is already assigned during this time.`);
      }
      if (body.leadTechnicianMemberId && conflicts.some(c => c.lead_technician_member_id === body.leadTechnicianMemberId)) {
        return error("CONFLICT", "The lead technician is already assigned during this time.");
      }
    }
  }

  // Create booking
  const bookingId = crypto.randomUUID();
  const now = new Date().toISOString();
  const bookingRow: any = {
    id: bookingId, garage_id: garageId, customer_id: body.customerId, vehicle_id: body.vehicleId ?? null,
    title: body.title, service_type: body.serviceType, customer_description: body.customerDescription ?? null,
    internal_notes: body.internalNotes ?? null, status, priority: body.priority || "normal",
    starts_at: startsAt.toISOString(), ends_at: endsAt.toISOString(), duration_minutes: body.durationMinutes,
    bay_id: body.bayId ?? null, lead_technician_member_id: body.leadTechnicianMemberId ?? null,
    additional_technician_member_id: body.additionalTechnicianMemberId ?? null,
    waiting_customer: body.waitingCustomer ?? false, courtesy_car_requested: body.courtesyCarRequested ?? false,
    collection_required: body.collectionRequired ?? false, diagnosis_authorised: body.diagnosisAuthorised ?? false,
    source: body.source || "staff", created_by_user_id: authUser.id, updated_by_user_id: authUser.id,
    confirmed_at: status === "confirmed" ? now : null, created_at: now, updated_at: now,
  };

  const { error: insertErr } = await adminClient.from("workshop_bookings").insert(bookingRow);
  if (insertErr) return error("DB", "Failed to create booking: " + insertErr.message, 500);

  // Audit event
  await adminClient.from("workshop_booking_events").insert({
    id: crypto.randomUUID(), garage_id: garageId, booking_id: bookingId,
    actor_user_id: authUser.id, event_type: "created", to_status: status,
    safe_metadata: { title: body.title, service_type: body.serviceType },
    created_at: now,
  });

  return new Response(JSON.stringify({ code: "OK", data: { bookingId, status } }), {
    status: 201, headers: { "Content-Type": "application/json" },
  });
});
