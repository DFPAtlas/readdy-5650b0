import { createClient } from "jsr:@supabase/supabase-js@2";

const VALID_TRANSITIONS: Record<string, string[]> = {
  provisional: ["confirmed","cancelled"],
  confirmed: ["arrived","cancelled","no_show"],
  arrived: ["in_progress","cancelled"],
  in_progress: ["awaiting_parts","ready"],
  awaiting_parts: ["in_progress"],
  ready: ["completed"],
};
const BOOKING_ROLES = ["owner","manager","service_advisor"];
const TECH_ONLY = ["arrived"];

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
  if (!body.bookingId || !body.newStatus) return error("VALIDATION", "bookingId and newStatus required");

  const { data: actor } = await adminClient.from("garage_members")
    .select("id,garage_id,role,status").eq("user_id", authUser.id).eq("status", "active").maybeSingle();
  if (!actor) return error("FORBIDDEN", "No active membership", 403);

  const { data: booking } = await adminClient.from("workshop_bookings")
    .select("*").eq("id", body.bookingId).eq("garage_id", actor.garage_id).maybeSingle();
  if (!booking) return error("NOT_FOUND", "Booking not found");

  // Technicians can only mark "arrived" on their own bookings
  if (actor.role === "technician") {
    if (body.newStatus !== "arrived" || booking.lead_technician_member_id !== actor.id) {
      return error("FORBIDDEN", "Technicians can only mark their own bookings as arrived", 403);
    }
  } else if (!BOOKING_ROLES.includes(actor.role)) {
    return error("FORBIDDEN", "Role cannot change booking status", 403);
  }

  const allowed = VALID_TRANSITIONS[booking.status];
  if (!allowed || !allowed.includes(body.newStatus)) {
    return error("INVALID_TRANSITION", `Cannot change from ${booking.status} to ${body.newStatus}`);
  }

  // Require reason for cancellation/no-show
  if (["cancelled","no_show"].includes(body.newStatus) && !body.reason) {
    return error("VALIDATION", "Reason required for cancellation or no-show");
  }

  const now = new Date().toISOString();
  const updates: any = { status: body.newStatus, updated_at: now, updated_by_user_id: authUser.id };

  if (body.newStatus === "confirmed") updates.confirmed_at = now;
  if (body.newStatus === "arrived") updates.arrived_at = now;
  if (body.newStatus === "completed") updates.completed_at = now;
  if (body.newStatus === "cancelled") { updates.cancelled_at = now; updates.cancellation_reason = body.reason; }

  const { error: updateErr } = await adminClient.from("workshop_bookings").update(updates).eq("id", body.bookingId);
  if (updateErr) return error("DB", "Status update failed: " + updateErr.message, 500);

  await adminClient.from("workshop_booking_events").insert({
    id: crypto.randomUUID(), garage_id: actor.garage_id, booking_id: body.bookingId,
    actor_user_id: authUser.id, event_type: "status_changed", from_status: booking.status, to_status: body.newStatus,
    safe_metadata: body.reason ? { reason: body.reason } : null, created_at: now,
  });

  return new Response(JSON.stringify({ code: "OK", data: { status: body.newStatus } }), {
    headers: { "Content-Type": "application/json" },
  });
});
