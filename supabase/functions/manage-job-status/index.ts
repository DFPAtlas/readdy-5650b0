import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" };

const TRANSITIONS: Record<string, string[]> = {
  draft: ["ready_to_start","cancelled"],
  ready_to_start: ["in_progress","cancelled"],
  in_progress: ["paused","awaiting_approval","awaiting_parts","quality_check","cancelled"],
  paused: ["in_progress","cancelled"],
  awaiting_approval: ["in_progress","cancelled"],
  awaiting_parts: ["in_progress","cancelled"],
  quality_check: ["in_progress","ready","cancelled"],
  ready: ["completed","cancelled"],
  completed: [],
  cancelled: [],
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
  if (req.method !== "POST") return new Response(JSON.stringify({ code: "MethodNotAllowed", message: "POST only" }), { status: 405, headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace("Bearer ", "");
    const admin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } },
    );
    const { data: { user }, error: authErr } = await admin.auth.getUser(token);
    if (authErr || !user) throw new Error("Unauthenticated");

    const body = await req.json();
    const { jobId, action, newStatus, reason, qualityCheckData, confirmCancelBooking } = body;

    const { data: membership } = await admin.from("garage_members").select("*").eq("user_id", user.id).eq("status", "active").single();
    if (!membership) throw new Error("No active garage membership");
    const garageId = membership.garage_id;
    const iso = new Date().toISOString();

    const { data: job } = await admin.from("jobs").select("*").eq("id", jobId).eq("garage_id", garageId).maybeSingle();
    if (!job) throw new Error("Job not found");

    const currentStatus: string = job.status;

    if (action === "transition") {
      if (!newStatus) throw new Error("newStatus required");

      // Permission checks
      const technicianAllowed = ["arrived"].includes(newStatus) && membership.role === "technician";
      const managerAllowed = ["owner","manager","service_advisor"].includes(membership.role);
      if (!technicianAllowed && !managerAllowed) throw new Error("Permission denied for this status change");

      const allowed = TRANSITIONS[currentStatus] ?? [];
      if (!allowed.includes(newStatus) && !(membership.role === "owner" || membership.role === "manager")) {
        throw new Error(`Invalid status transition: ${currentStatus} -> ${newStatus}`);
      }

      // Cancellation requires reason
      if (newStatus === "cancelled" && !reason) throw new Error("Cancellation reason required");

      // Quality check requirements
      if (newStatus === "ready") {
        const { data: tasks } = await admin.from("job_tasks").select("id").eq("job_id", jobId).neq("status","completed").neq("status","cancelled");
        if (tasks && tasks.length > 0 && membership.role !== "owner" && membership.role !== "manager") throw new Error("All mandatory tasks must be completed before marking ready");
        // Stop active timers
        await admin.from("job_labour_entries").update({ ended_at: iso, updated_at: iso }).eq("job_id", jobId).is("ended_at", null);
      }

      // If completed, check quality check
      if (newStatus === "completed" && membership.role !== "owner" && membership.role !== "manager") {
        throw new Error("Only owner/manager can complete a job");
      }

      const updates: Record<string, unknown> = { status: newStatus, updated_at: iso };
      if (newStatus === "in_progress" && !job.started_at) updates.started_at = iso;
      if (newStatus === "paused") updates.paused_at = iso;
      if (newStatus === "ready") updates.ready_at = iso;
      if (newStatus === "completed") updates.completed_at = iso;
      if (newStatus === "cancelled") { updates.cancelled_at = iso; updates.cancellation_reason = reason; }

      await admin.from("jobs").update(updates).eq("id", jobId).eq("garage_id", garageId);

      // Sync booking status
      const bookingSync: Record<string, string> = { in_progress: "in_progress", awaiting_parts: "awaiting_parts", ready: "ready", completed: "completed" };
      const targetBookingStatus = bookingSync[newStatus];
      if (targetBookingStatus && job.booking_id) {
        await admin.from("workshop_bookings").update({ status: targetBookingStatus, updated_at: iso }).eq("id", job.booking_id).eq("garage_id", garageId);
      }
      if (newStatus === "cancelled" && job.booking_id && confirmCancelBooking) {
        await admin.from("workshop_bookings").update({ status: "cancelled", cancelled_at: iso, cancellation_reason: `Job cancelled: ${reason}`, updated_at: iso }).eq("id", job.booking_id).eq("garage_id", garageId);
      }

      await admin.from("job_status_events").insert({
        garage_id: garageId, job_id: jobId, actor_user_id: user.id,
        event_type: "status_changed", from_status: currentStatus, to_status: newStatus,
        safe_metadata: reason ? { reason } : null, created_at: iso,
      });

      return new Response(JSON.stringify({ code: "OK", data: { status: newStatus } }), { status: 200, headers: corsHeaders });
    }

    throw new Error("Unknown action: " + action);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Server error";
    return new Response(JSON.stringify({ code: "ServerError", message: msg }), { status: 400, headers: corsHeaders });
  }
});