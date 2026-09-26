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
    const { action, jobId, findingId, title, description, severity, recommendedAction, inspectionResponseId, status, reason } = body;

    const { data: membership } = await admin.from("garage_members").select("*").eq("user_id", user.id).eq("status", "active").single();
    if (!membership) throw new Error("No active garage membership");
    const garageId = membership.garage_id;
    const iso = new Date().toISOString();

    if (action === "report") {
      if (!jobId || !title || !description || !severity) throw new Error("jobId, title, description, severity required");
      if (!["owner","manager","service_advisor","technician"].includes(membership.role)) throw new Error("Permission denied");

      const { data: job } = await admin.from("jobs").select("id").eq("id", jobId).eq("garage_id", garageId).maybeSingle();
      if (!job) throw new Error("Job not found");

      if (inspectionResponseId) {
        const { data: response } = await admin.from("job_inspection_responses")
          .select("id, inspection_id")
          .eq("id", inspectionResponseId)
          .eq("garage_id", garageId)
          .maybeSingle();
        if (!response) throw new Error("Inspection response not found in this garage");
        const { data: inspection } = await admin.from("job_inspections")
          .select("job_id")
          .eq("id", response.inspection_id)
          .eq("garage_id", garageId)
          .maybeSingle();
        if (!inspection || inspection.job_id !== jobId) throw new Error("Inspection response does not belong to this job");
      }

      const { data: finding } = await admin.from("job_findings").insert({
        garage_id: garageId, job_id: jobId, inspection_response_id: inspectionResponseId ?? null,
        reported_by_user_id: user.id, title, description, severity,
        recommended_action: recommendedAction ?? null, status: "reported",
        customer_visible: false, created_at: iso, updated_at: iso,
      }).select().single();

      await admin.from("job_status_events").insert({
        garage_id: garageId, job_id: jobId, actor_user_id: user.id, event_type: "finding_reported",
        safe_metadata: { finding_id: finding.id, title, severity }, created_at: iso,
      });
      return new Response(JSON.stringify({ code: "OK", data: finding }), { status: 200, headers: corsHeaders });
    }

    if (action === "update_status") {
      if (!findingId || !status) throw new Error("findingId and status required");
      if (!["reported","manager_review","ready_for_quote","approved","declined","resolved","deferred"].includes(status)) throw new Error("Invalid finding status");
      if (!["owner","manager"].includes(membership.role)) throw new Error("Only owner/manager can manage findings");

      const { data: finding } = await admin.from("job_findings").select("*").eq("id", findingId).eq("garage_id", garageId).maybeSingle();
      if (!finding) throw new Error("Finding not found");

      const allowedTransitions: Record<string, string[]> = {
        reported: ["manager_review","ready_for_quote","deferred"],
        manager_review: ["ready_for_quote","declined","deferred"],
        ready_for_quote: ["approved","declined","deferred"],
        approved: ["resolved"],
      };

      if (allowedTransitions[finding.status] && !allowedTransitions[finding.status].includes(status)) {
        if (membership.role === "owner") { /* owner can override */ } else {
          throw new Error(`Invalid transition: ${finding.status} -> ${status}`);
        }
      }

      await admin.from("job_findings").update({ status, updated_at: iso }).eq("id", findingId);
      return new Response(JSON.stringify({ code: "OK" }), { status: 200, headers: corsHeaders });
    }

    throw new Error("Unknown action: " + action);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Server error";
    return new Response(JSON.stringify({ code: "ServerError", message: msg }), { status: 400, headers: corsHeaders });
  }
});