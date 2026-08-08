import { createClient } from "jsr:@supabase/supabase-js@2";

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
  if (!body.bookingId) return error("VALIDATION", "bookingId required");
  if (!body.reason) return error("VALIDATION", "Reason is required for cancellation");

  const { data: actor } = await adminClient.from("garage_members")
    .select("id,garage_id,role,status").eq("user_id", authUser.id).eq("status", "active").maybeSingle();
  if (!actor) return error("FORBIDDEN", "No active membership", 403);
  if (!BOOKING_ROLES.includes(actor.role)) return error("FORBIDDEN", "Role cannot cancel bookings", 403);

  const { data: booking } = await adminClient.from("workshop_bookings")
    .select("*").eq("id", body.bookingId).eq("garage_id", actor.garage_id).maybeSingle();
  if (!booking) return error("NOT_FOUND", "Booking not found");
  if (["cancelled","no_show","completed"].includes(booking.status)) return error("INVALID_STATUS", "Booking is already " + booking.status);

  const now = new Date().toISOString();
  const { error: updateErr } = await adminClient.from("workshop_bookings").update({
    status: "cancelled", cancelled_at: now, cancellation_reason: body.reason,
    updated_at: now, updated_by_user_id: authUser.id,
  }).eq("id", body.bookingId);

  if (updateErr) return error("DB", "Cancel failed: " + updateErr.message, 500);

  await adminClient.from("workshop_booking_events").insert({
    id: crypto.randomUUID(), garage_id: actor.garage_id, booking_id: body.bookingId,
    actor_user_id: authUser.id, event_type: "cancelled", from_status: booking.status, to_status: "cancelled",
    safe_metadata: { reason: body.reason }, created_at: now,
  });

  return new Response(JSON.stringify({ code: "OK" }), { headers: { "Content-Type": "application/json" } });
});
