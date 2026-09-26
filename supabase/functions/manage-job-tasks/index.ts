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

    const body = await req.json();
    const { action, jobId, taskId, title, description, assignedMemberId, estimatedMinutes, sortOrder, status, reason } = body;

    const { data: membership } = await admin.from("garage_members").select("*").eq("user_id", user.id).eq("status", "active").single();
    if (!membership) throw new Error("No active garage membership");
    const garageId = membership.garage_id;
    const iso = new Date().toISOString();

    const { data: job } = await admin.from("jobs").select("*").eq("id", jobId).eq("garage_id", garageId).maybeSingle();
    if (!job) throw new Error("Job not found");

    if (action === "create") {
      if (!["owner","manager","service_advisor"].includes(membership.role)) throw new Error("Permission denied");
      if (!title?.trim()) throw new Error("title required");
      if (assignedMemberId) {
        const { data: assignee } = await admin.from("garage_members").select("id").eq("id", assignedMemberId).eq("garage_id", garageId).eq("status", "active").maybeSingle();
        if (!assignee) throw new Error("Assigned member not found or inactive");
      }
      const { data: task } = await admin.from("job_tasks").insert({
        garage_id: garageId, job_id: jobId, title, description: description ?? null,
        assigned_member_id: assignedMemberId ?? null, estimated_minutes: estimatedMinutes ?? null,
        sort_order: sortOrder ?? 0, status: "pending", created_at: iso, updated_at: iso,
      }).select().single();

      await admin.from("job_status_events").insert({
        garage_id: garageId, job_id: jobId, actor_user_id: user.id, event_type: "task_created",
        safe_metadata: { task_id: task.id, title }, created_at: iso,
      });
      return new Response(JSON.stringify({ code: "OK", data: task }), { status: 200, headers: corsHeaders });
    }

    if (action === "update") {
      if (!taskId) throw new Error("taskId required");
      if (!["owner","manager","service_advisor"].includes(membership.role) && (assignedMemberId || estimatedMinutes)) throw new Error("Permission denied");

      const updates: Record<string, unknown> = { updated_at: iso };
      if (title !== undefined) updates.title = title;
      if (description !== undefined) updates.description = description;
      if (assignedMemberId !== undefined) {
        if (assignedMemberId) {
          const { data: assignee } = await admin.from("garage_members").select("id").eq("id", assignedMemberId).eq("garage_id", garageId).eq("status", "active").maybeSingle();
          if (!assignee) throw new Error("Assigned member not found or inactive");
        }
        updates.assigned_member_id = assignedMemberId;
      }
      if (estimatedMinutes !== undefined) updates.estimated_minutes = estimatedMinutes;
      if (sortOrder !== undefined) updates.sort_order = sortOrder;

      await admin.from("job_tasks").update(updates).eq("id", taskId).eq("garage_id", garageId);
      return new Response(JSON.stringify({ code: "OK" }), { status: 200, headers: corsHeaders });
    }

    if (action === "change_status") {
      if (!taskId || !status) throw new Error("taskId and status required");
      if (!["pending","in_progress","blocked","completed","cancelled"].includes(status)) throw new Error("Invalid task status");

      const { data: task } = await admin.from("job_tasks").select("*").eq("id", taskId).eq("garage_id", garageId).maybeSingle();
      if (!task) throw new Error("Task not found");

      // Technician can only change tasks assigned to them or start/complate/block
      if (membership.role === "technician") {
        if (task.assigned_member_id && task.assigned_member_id !== membership.id) throw new Error("You can only manage tasks assigned to you");
        if (!["in_progress","completed","blocked"].includes(status)) throw new Error("Technicians can only start, complete or block tasks");
      }

      const taskUpdates: Record<string, unknown> = { status, updated_at: iso };
      if (status === "completed") { taskUpdates.completed_at = iso; taskUpdates.completed_by_user_id = user.id; }

      await admin.from("job_tasks").update(taskUpdates).eq("id", taskId).eq("garage_id", garageId);

      await admin.from("job_status_events").insert({
        garage_id: garageId, job_id: jobId, actor_user_id: user.id, event_type: "task_updated",
        safe_metadata: { task_id: taskId, new_status: status, reason: reason ?? null }, created_at: iso,
      });
      return new Response(JSON.stringify({ code: "OK" }), { status: 200, headers: corsHeaders });
    }

    if (action === "reorder") {
      if (!["owner","manager","service_advisor"].includes(membership.role)) throw new Error("Permission denied");
      const { taskIds } = body;
      if (!Array.isArray(taskIds)) throw new Error("taskIds array required");
      for (let i = 0; i < taskIds.length; i++) {
        await admin.from("job_tasks").update({ sort_order: i, updated_at: iso }).eq("id", taskIds[i]).eq("garage_id", garageId);
      }
      return new Response(JSON.stringify({ code: "OK" }), { status: 200, headers: corsHeaders });
    }

    throw new Error("Unknown action: " + action);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Server error";
    return new Response(JSON.stringify({ code: "ServerError", message: msg }), { status: 400, headers: corsHeaders });
  }
});