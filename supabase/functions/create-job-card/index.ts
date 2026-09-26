import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" };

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

    const { bookingId, customerId, vehicleId, title, customerReportedIssue, currentMileage, bayId, leadTechnicianMemberId, priority, initialTasks } = await req.json();
    if (!customerId || !vehicleId || !title?.trim()) throw new Error("customerId, vehicleId and title are required");

    // Get actor's active membership
    const { data: membership } = await admin.from("garage_members").select("*").eq("user_id", user.id).eq("status", "active").single();
    if (!membership) throw new Error("No active garage membership");
    if (!["owner", "manager", "service_advisor"].includes(membership.role)) throw new Error("Permission denied: cannot create job cards");

    const garageId = membership.garage_id;

    // If from booking, check booking exists and belongs to this garage
    if (bookingId) {
      const { data: booking } = await admin.from("workshop_bookings").select("*").eq("id", bookingId).eq("garage_id", garageId).maybeSingle();
      if (!booking) throw new Error("Booking not found");
      if (booking.job_id) throw new Error("A job card already exists for this booking");

      // Verify cross-garage data
      if (booking.customer_id !== customerId) throw new Error("Customer mismatch with booking");
    }

    // Verify customer, vehicle, bay, technician all belong to garage
    if (customerId) {
      const { data: cust } = await admin.from("customers").select("id").eq("id", customerId).eq("garage_id", garageId).maybeSingle();
      if (!cust) throw new Error("Customer not found in your garage");
    }
    if (vehicleId) {
      const { data: veh } = await admin.from("vehicles").select("id").eq("id", vehicleId).eq("garage_id", garageId).eq("customer_id", customerId).maybeSingle();
      if (!veh) throw new Error("Vehicle not found in your garage");
    }
    if (leadTechnicianMemberId) {
      const { data: tech } = await admin.from("garage_members").select("id").eq("id", leadTechnicianMemberId).eq("garage_id", garageId).eq("status", "active").maybeSingle();
      if (!tech) throw new Error("Technician not found or inactive");
    }

    // Generate job number: GF-YYYY-NNNNNN
    const now = new Date();
    const year = now.getFullYear();
    const iso = now.toISOString();

    // Count existing jobs this year for sequential numbering
    const { count } = await admin.from("jobs").select("id", { count: "exact", head: true }).eq("garage_id", garageId).gte("created_at", `${year}-01-01`);
    const seq = String((count ?? 0) + 1).padStart(6, "0");
    const jobNumber = `GF-${year}-${seq}`;

    // Insert job
    const jobRow: Record<string, unknown> = {
      garage_id: garageId,
      job_number: jobNumber,
      booking_id: bookingId ?? null,
      customer_id: customerId,
      vehicle_id: vehicleId ?? null,
      title,
      customer_reported_issue: customerReportedIssue ?? null,
      status: "draft",
      priority: priority ?? "normal",
      current_mileage: currentMileage ?? null,
      bay_id: bayId ?? null,
      lead_technician_member_id: leadTechnicianMemberId ?? null,
      created_by_user_id: user.id,
      created_at: iso,
      updated_at: iso,
    };

    const { data: job, error: jobErr } = await admin.from("jobs").insert(jobRow).select().single();
    if (jobErr) throw new Error("Failed to create job: " + jobErr.message);

    // Create initial tasks
    if (initialTasks && Array.isArray(initialTasks)) {
      const assignedIds = [...new Set(initialTasks.map((t: { assignedMemberId?: string }) => t.assignedMemberId).filter(Boolean))];
      if (assignedIds.length > 0) {
        const { data: assignedMembers } = await admin.from("garage_members")
          .select("id")
          .eq("garage_id", garageId)
          .eq("status", "active")
          .in("id", assignedIds);
        if ((assignedMembers ?? []).length !== assignedIds.length) throw new Error("One or more task assignees are invalid");
      }
      const taskRows = initialTasks.map((t: { title: string; assignedMemberId?: string }, i: number) => ({
        garage_id: garageId,
        job_id: job.id,
        title: t.title,
        status: "pending",
        assigned_member_id: t.assignedMemberId ?? null,
        sort_order: i,
        created_at: iso,
        updated_at: iso,
      }));
      if (taskRows.length > 0) {
        await admin.from("job_tasks").insert(taskRows);
      }
    }

    // Link booking if applicable
    if (bookingId) {
      await admin.from("workshop_bookings").update({ job_id: job.id, updated_at: iso }).eq("id", bookingId).eq("garage_id", garageId);
    }

    // Audit event
    await admin.from("job_status_events").insert({
      garage_id: garageId,
      job_id: job.id,
      actor_user_id: user.id,
      event_type: "job_created",
      from_status: null,
      to_status: "draft",
      safe_metadata: { booking_id: bookingId ?? null, created_via: bookingId ? "booking" : "manual" },
      created_at: iso,
    });

    return new Response(JSON.stringify({ code: "OK", data: { jobId: job.id, jobNumber: job.job_number } }), { status: 200, headers: corsHeaders });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Server error";
    return new Response(JSON.stringify({ code: "ServerError", message: msg }), { status: 400, headers: corsHeaders });
  }
});