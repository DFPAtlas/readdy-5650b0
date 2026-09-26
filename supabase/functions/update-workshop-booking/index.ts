import { createClient } from "jsr:@supabase/supabase-js@2";

const STATUSES = ["provisional","confirmed","arrived","in_progress","awaiting_parts","ready","completed","cancelled","no_show"];
const SERVICE_TYPES = ["mot","interim_service","full_service","major_service","diagnostic","repair","tyres","air_con","electrical","inspection","recall_warranty","other"];
const PRIORITIES = ["normal","urgent","vehicle_off_road"];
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
  if (!body.bookingId) return error("VALIDATION", "bookingId is required");
  if (body.serviceType !== undefined && !SERVICE_TYPES.includes(body.serviceType)) return error("VALIDATION", "Invalid serviceType");
  if (body.priority !== undefined && !PRIORITIES.includes(body.priority)) return error("VALIDATION", "Invalid priority");
  if (body.durationMinutes !== undefined && body.durationMinutes <= 0) return error("VALIDATION", "durationMinutes must be positive");

  // Get actor membership
  const { data: actor } = await adminClient.from("garage_members")
    .select("id,garage_id,role,status").eq("user_id", authUser.id).eq("status", "active").maybeSingle();
  if (!actor) return error("FORBIDDEN", "No active membership", 403);
  if (!BOOKING_ROLES.includes(actor.role)) return error("FORBIDDEN", "Role cannot update bookings", 403);

  // Get current booking
  const { data: booking } = await adminClient.from("workshop_bookings")
    .select("*").eq("id", body.bookingId).eq("garage_id", actor.garage_id).maybeSingle();
  if (!booking) return error("NOT_FOUND", "Booking not found");

  if (["cancelled","no_show","completed"].includes(booking.status)) {
    return error("INVALID_STATUS", "Cannot update a booking with status: " + booking.status);
  }

  const updates: any = { updated_at: new Date().toISOString(), updated_by_user_id: authUser.id };
  const eventMeta: any = {};

  if (body.title !== undefined) { updates.title = body.title; eventMeta.title = body.title; }
  if (body.serviceType !== undefined) updates.service_type = body.serviceType;
  if (body.customerDescription !== undefined) updates.customer_description = body.customerDescription;
  if (body.internalNotes !== undefined) updates.internal_notes = body.internalNotes;
  if (body.priority !== undefined) updates.priority = body.priority;
  if (body.waitingCustomer !== undefined) updates.waiting_customer = body.waitingCustomer;
  if (body.courtesyCarRequested !== undefined) updates.courtesy_car_requested = body.courtesyCarRequested;
  if (body.collectionRequired !== undefined) updates.collection_required = body.collectionRequired;
  if (body.diagnosisAuthorised !== undefined) updates.diagnosis_authorised = body.diagnosisAuthorised;

  // Reschedule
  if (body.startsAt || body.endsAt || body.durationMinutes !== undefined) {
    const newStart = body.startsAt ? new Date(body.startsAt) : new Date(booking.starts_at);
    const newEnd = body.endsAt ? new Date(body.endsAt) : new Date(booking.ends_at);
    if (isNaN(newStart.getTime()) || isNaN(newEnd.getTime())) return error("VALIDATION", "Invalid date");
    if (newEnd <= newStart) return error("VALIDATION", "endsAt must be after startsAt");

    // Conflict check
    const finalBayId = body.bayId !== undefined ? body.bayId : booking.bay_id;
    const finalTechId = body.leadTechnicianMemberId !== undefined ? body.leadTechnicianMemberId : booking.lead_technician_member_id;
    const { data: conflicts } = await adminClient.from("workshop_bookings")
      .select("id,title,bay_id,lead_technician_member_id")
      .eq("garage_id", actor.garage_id)
      .neq("id", body.bookingId)
      .not("status", "in", '("cancelled","no_show")')
      .lt("starts_at", newEnd.toISOString())
      .gt("ends_at", newStart.toISOString());
    if (conflicts?.length) {
      if (finalBayId && conflicts.some(c => c.bay_id === finalBayId)) return error("CONFLICT", `Bay ${finalBayId} is already assigned during this time.`);
      if (finalTechId && conflicts.some(c => c.lead_technician_member_id === finalTechId)) return error("CONFLICT", "Lead technician is already assigned during this time.");
    }

    updates.starts_at = newStart.toISOString();
    updates.ends_at = newEnd.toISOString();
    if (body.durationMinutes !== undefined) updates.duration_minutes = body.durationMinutes;
    eventMeta.rescheduled = true;
  }

  // Bay assignment
  if (body.bayId !== undefined) {
    updates.bay_id = body.bayId;
    eventMeta.bay_changed = body.bayId;
  }

  // Technician assignment
  if (body.leadTechnicianMemberId !== undefined) {
    if (body.leadTechnicianMemberId) {
      const { data: tech } = await adminClient.from("garage_members").select("id,role,status").eq("id", body.leadTechnicianMemberId).eq("garage_id", actor.garage_id).eq("status", "active").maybeSingle();
      if (!tech) return error("VALIDATION", "Technician not found or inactive");
    }
    updates.lead_technician_member_id = body.leadTechnicianMemberId;
    eventMeta.technician_changed = true;
  }
  if (body.additionalTechnicianMemberId !== undefined) {
    if (body.additionalTechnicianMemberId) {
      const { data: tech } = await adminClient.from("garage_members")
        .select("id,role,status")
        .eq("id", body.additionalTechnicianMemberId)
        .eq("garage_id", actor.garage_id)
        .eq("status", "active")
        .maybeSingle();
      if (!tech) return error("VALIDATION", "Additional technician not found or inactive");
    }
    updates.additional_technician_member_id = body.additionalTechnicianMemberId;
  }

  const { error: updateErr } = await adminClient.from("workshop_bookings").update(updates).eq("id", body.bookingId);
  if (updateErr) return error("DB", "Update failed: " + updateErr.message, 500);

  // Audit
  await adminClient.from("workshop_booking_events").insert({
    id: crypto.randomUUID(), garage_id: actor.garage_id, booking_id: body.bookingId,
    actor_user_id: authUser.id, event_type: "updated", safe_metadata: eventMeta,
    created_at: new Date().toISOString(),
  });

  return new Response(JSON.stringify({ code: "OK" }), { headers: { "Content-Type": "application/json" } });
});
