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
    const { action, jobId, inspectionId, templateId, responseId, condition, responseText, responseNumber, technicianNote, reason } = body;

    const { data: membership } = await supabase.from("garage_members").select("*").eq("user_id", user.id).eq("status", "active").single();
    if (!membership) throw new Error("No active garage membership");
    const garageId = membership.garage_id;
    const iso = new Date().toISOString();

    const { data: job } = await supabase.from("jobs").select("*").eq("id", jobId).eq("garage_id", garageId).maybeSingle();
    if (!job) throw new Error("Job not found");

    if (action === "start") {
      if (!templateId) throw new Error("templateId required");
      const { data: insp } = await supabase.from("job_inspections").insert({
        garage_id: garageId, job_id: jobId, template_id: templateId, status: "in_progress",
        started_by_user_id: user.id, started_at: iso, created_at: iso, updated_at: iso,
      }).select().single();

      await supabase.from("job_status_events").insert({
        garage_id: garageId, job_id: jobId, actor_user_id: user.id, event_type: "inspection_started",
        safe_metadata: { inspection_id: insp.id, template_id: templateId }, created_at: iso,
      });
      return new Response(JSON.stringify({ code: "OK", data: { inspectionId: insp.id } }), { status: 200, headers: corsHeaders });
    }

    if (action === "respond") {
      if (!inspectionId || !responseId) throw new Error("inspectionId and responseId required");

      const { data: insp } = await supabase.from("job_inspections").select("*").eq("id", inspectionId).eq("garage_id", garageId).maybeSingle();
      if (!insp) throw new Error("Inspection not found");
      if (insp.status !== "in_progress") throw new Error("Inspection is not in progress");

      await supabase.from("job_inspection_responses").upsert({
        inspection_id: inspectionId, garage_id: garageId, template_item_id: responseId,
        condition: condition ?? null, response_text: responseText ?? null,
        response_number: responseNumber ?? null, technician_note: technicianNote ?? null,
        updated_by_user_id: user.id, updated_at: iso,
      }, { onConflict: "inspection_id,template_item_id" });

      return new Response(JSON.stringify({ code: "OK" }), { status: 200, headers: corsHeaders });
    }

    if (action === "complete") {
      if (!inspectionId) throw new Error("inspectionId required");

      const { data: insp } = await supabase.from("job_inspections").select("*").eq("id", inspectionId).eq("garage_id", garageId).maybeSingle();
      if (!insp) throw new Error("Inspection not found");
      if (!["owner","manager"].includes(membership.role)) throw new Error("Only owner/manager can complete inspections");

      // Check required items are answered
      const { data: templateItems } = await supabase.from("inspection_template_items").select("id").eq("template_id", insp.template_id).eq("is_required", true);
      const requiredIds = (templateItems ?? []).map((t: Record<string,unknown>) => t.id);
      if (requiredIds.length > 0) {
        const { data: responses } = await supabase.from("job_inspection_responses").select("template_item_id, condition, response_text, response_number").eq("inspection_id", inspectionId);
        const answeredIds = (responses ?? []).filter((r: Record<string,unknown>) => r.condition || r.response_text || r.response_number).map((r: Record<string,unknown>) => r.template_item_id);
        const missing = requiredIds.filter((id: string) => !answeredIds.includes(id));
        if (missing.length > 0) throw new Error(`${missing.length} required items not yet answered`);
      }

      await supabase.from("job_inspections").update({
        status: "completed", completed_by_user_id: user.id, completed_at: iso, updated_at: iso,
      }).eq("id", inspectionId);

      await supabase.from("job_status_events").insert({
        garage_id: garageId, job_id: jobId, actor_user_id: user.id, event_type: "inspection_completed",
        safe_metadata: { inspection_id: inspectionId }, created_at: iso,
      });
      return new Response(JSON.stringify({ code: "OK" }), { status: 200, headers: corsHeaders });
    }

    if (action === "reopen") {
      if (!inspectionId || !reason) throw new Error("inspectionId and reason required");
      if (!["owner","manager"].includes(membership.role)) throw new Error("Only owner/manager can reopen inspections");

      await supabase.from("job_inspections").update({ status: "reopened", updated_at: iso }).eq("id", inspectionId).eq("garage_id", garageId);
      return new Response(JSON.stringify({ code: "OK" }), { status: 200, headers: corsHeaders });
    }

    throw new Error("Unknown action: " + action);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Server error";
    return new Response(JSON.stringify({ code: "ServerError", message: msg }), { status: 400, headers: corsHeaders });
  }
});