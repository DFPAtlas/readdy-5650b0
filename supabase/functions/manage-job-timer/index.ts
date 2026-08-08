import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" };

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
  if (req.method !== "POST") return new Response(JSON.stringify({ code: "MethodNotAllowed", message: "POST only" }), { status: 405, headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const supabase = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_ANON_KEY") ?? "", { global: { headers: { Authorization: authHeader } } });
    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) throw new Error("Unauthenticated");

    const body = await req.json();
    const { action, jobId, taskId, notes, entryId, durationMinutes, correctionReason } = body;

    const { data: membership } = await supabase.from("garage_members").select("*").eq("user_id", user.id).eq("status", "active").single();
    if (!membership) throw new Error("No active garage membership");

    const garageId = membership.garage_id;
    const iso = new Date().toISOString();

    // Verify job belongs to garage
    const { data: job } = await supabase.from("jobs").select("*").eq("id", jobId).eq("garage_id", garageId).maybeSingle();
    if (!job) throw new Error("Job not found");

    if (action === "start") {
      // Stop any existing active timer for this member
      const { data: activeEntry } = await supabase.from("job_labour_entries").select("id").eq("member_id", membership.id).is("ended_at", null).maybeSingle();
      if (activeEntry) {
        await supabase.from("job_labour_entries").update({ ended_at: iso, updated_at: iso }).eq("id", activeEntry.id);
      }

      if (["completed", "cancelled"].includes(job.status)) throw new Error("Cannot start timer on a completed or cancelled job");

      const entry = {
        garage_id: garageId,
        job_id: jobId,
        task_id: taskId ?? null,
        member_id: membership.id,
        started_at: iso,
        entry_type: "timer",
        notes: notes ?? null,
        created_at: iso,
        updated_at: iso,
      };

      const { data: created } = await supabase.from("job_labour_entries").insert(entry).select().single();
      return new Response(JSON.stringify({ code: "OK", data: { entryId: created.id, startedAt: iso } }), { status: 200, headers: corsHeaders });
    }

    if (action === "stop") {
      const { data: activeEntry } = await supabase.from("job_labour_entries").select("*").eq("member_id", membership.id).eq("job_id", jobId).is("ended_at", null).maybeSingle();
      if (!activeEntry) throw new Error("No active timer found for this job");

      const start = new Date(activeEntry.started_at).getTime();
      const end = new Date(iso).getTime();
      const duration = Math.round((end - start) / 60000);

      const { data: updated } = await supabase.from("job_labour_entries").update({
        ended_at: iso, duration_minutes: duration, notes: notes ?? activeEntry.notes, updated_at: iso,
      }).eq("id", activeEntry.id).select().single();

      return new Response(JSON.stringify({ code: "OK", data: { entryId: updated.id, durationMinutes: duration } }), { status: 200, headers: corsHeaders });
    }

    if (action === "pause") {
      const { data: activeEntry } = await supabase.from("job_labour_entries").select("*").eq("member_id", membership.id).eq("job_id", jobId).is("ended_at", null).maybeSingle();
      if (!activeEntry) throw new Error("No active timer found for this job");

      const start = new Date(activeEntry.started_at).getTime();
      const end = new Date(iso).getTime();
      const duration = Math.round((end - start) / 60000);

      await supabase.from("job_labour_entries").update({ ended_at: iso, duration_minutes: duration, updated_at: iso }).eq("id", activeEntry.id);
      return new Response(JSON.stringify({ code: "OK", data: { paused: true, durationMinutes: duration } }), { status: 200, headers: corsHeaders });
    }

    if (action === "correct") {
      if (!["owner", "manager"].includes(membership.role)) throw new Error("Only owners and managers can correct labour");
      if (!entryId || !durationMinutes || !correctionReason) throw new Error("entryId, durationMinutes and correctionReason required");

      const { data: orig } = await supabase.from("job_labour_entries").select("*").eq("id", entryId).eq("garage_id", garageId).maybeSingle();
      if (!orig) throw new Error("Labour entry not found");

      await supabase.from("job_labour_entries").update({
        duration_minutes: durationMinutes,
        entry_type: "corrected",
        corrected_at: iso,
        corrected_by_user_id: user.id,
        correction_reason: correctionReason,
        updated_at: iso,
      }).eq("id", entryId);

      await supabase.from("job_status_events").insert({
        garage_id: garageId, job_id: jobId, actor_user_id: user.id,
        event_type: "labour_corrected",
        safe_metadata: { entry_id: entryId, original_duration: orig.duration_minutes, new_duration: durationMinutes, reason: correctionReason },
        created_at: iso,
      });

      return new Response(JSON.stringify({ code: "OK", data: { corrected: true } }), { status: 200, headers: corsHeaders });
    }

    if (action === "add_manual") {
      if (!["owner", "manager"].includes(membership.role)) throw new Error("Only owners and managers can add manual labour");
      if (!durationMinutes || !durationMinutes) throw new Error("durationMinutes required");

      const { data: entry } = await supabase.from("job_labour_entries").insert({
        garage_id: garageId, job_id: jobId, task_id: taskId ?? null, member_id: membership.id,
        started_at: iso, ended_at: iso, duration_minutes: durationMinutes, entry_type: "manual",
        notes: notes ?? null, created_at: iso, updated_at: iso,
      }).select().single();

      return new Response(JSON.stringify({ code: "OK", data: { entryId: entry.id } }), { status: 200, headers: corsHeaders });
    }

    throw new Error("Unknown action: " + action);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Server error";
    return new Response(JSON.stringify({ code: "ServerError", message: msg }), { status: 400, headers: corsHeaders });
  }
});