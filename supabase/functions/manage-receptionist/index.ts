import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) throw new Error("Unauthorized");

    const { data: membership } = await supabase.from("garage_members").select("garage_id, role").eq("user_id", user.id).eq("status", "active").maybeSingle();
    if (!membership) throw new Error("No active garage membership");
    const garageId = membership.garage_id;
    const role = membership.role;

    const body = await req.json();
    const { action } = body;

    let result: any;

    switch (action) {
      case "get_settings": {
        const { data } = await supabase.from("ai_receptionist_settings").select("*").eq("garage_id", garageId).maybeSingle();
        // Check entitlement
        const { data: ent } = await supabase.from("garage_entitlements").select("*").eq("garage_id", garageId).eq("feature_key", "ai_receptionist").eq("status", "active").maybeSingle();
        const { data: trialEnt } = await supabase.from("garage_entitlements").select("*").eq("garage_id", garageId).eq("feature_key", "ai_receptionist").eq("status", "trial").maybeSingle();
        result = { settings: data || null, entitlement: ent || trialEnt || null };
        break;
      }

      case "save_settings": {
        if (!["owner"].includes(role)) throw new Error("Only owners can change receptionist settings");
        const allowed = ["enabled","operating_mode","assistant_name","voice_key","opening_script","disclosure_text","record_calls","transcript_retention_days","recording_retention_days","transfer_number","overflow_delay_seconds","max_call_seconds","booking_mode","supported_services","booking_duration_minutes","min_booking_notice_hours","max_advance_booking_days","courtesy_car_enabled","collection_delivery_enabled","emergency_escalation_number","voicemail_enabled","follow_up_channel","call_summary_enabled"];
        const update: Record<string, unknown> = { garage_id: garageId, updated_at: new Date().toISOString() };
        for (const key of allowed) {
          if (body[key] !== undefined) update[key] = body[key];
        }
        await supabase.from("ai_receptionist_settings").upsert(update, { onConflict: "garage_id" });
        result = { status: "saved" };
        break;
      }

      case "get_phone_numbers": {
        const { data } = await supabase.from("garage_phone_numbers").select("*").eq("garage_id", garageId);
        result = data || [];
        break;
      }

      case "add_phone_number": {
        if (role !== "owner") throw new Error("Only owners can manage phone numbers");
        const { data } = await supabase.from("garage_phone_numbers").insert({
          garage_id: garageId, phone_number: body.phone_number, provider: body.provider || "twilio",
          provider_number_id: body.provider_number_id, status: "pending"
        }).select().single();
        result = data;
        break;
      }

      case "get_dashboard": {
        const today = new Date().toISOString().split("T")[0];
        const { data: calls } = await supabase.from("call_sessions").select("*").eq("garage_id", garageId).order("created_at", { ascending: false }).limit(50);
        const { count: todayTotal } = await supabase.from("call_sessions").select("*", { count: "exact", head: true }).eq("garage_id", garageId).gte("started_at", today + "T00:00:00Z");
        const { count: answered } = await supabase.from("call_sessions").select("*", { count: "exact", head: true }).eq("garage_id", garageId).gte("started_at", today + "T00:00:00Z").in("status", ["completed", "in_progress"]);
        const { count: missed } = await supabase.from("call_sessions").select("*", { count: "exact", head: true }).eq("garage_id", garageId).gte("started_at", today + "T00:00:00Z").in("status", ["failed","busy","no_answer","cancelled"]);
        const { count: bookings } = await supabase.from("call_sessions").select("*", { count: "exact", head: true }).eq("garage_id", garageId).gte("started_at", today + "T00:00:00Z").eq("outcome", "booking_created");
        const { count: escalations } = await supabase.from("receptionist_escalations").select("*", { count: "exact", head: true }).eq("garage_id", garageId).eq("status", "open");
        const { data: settings } = await supabase.from("ai_receptionist_settings").select("*").eq("garage_id", garageId).maybeSingle();
        const { data: ent } = await supabase.from("garage_entitlements").select("*").eq("garage_id", garageId).eq("feature_key", "ai_receptionist").or("status.eq.active,status.eq.trial").maybeSingle();

        result = {
          settings: settings || null,
          entitlement: ent || null,
          stats: { todayTotal: todayTotal || 0, answered: answered || 0, missed: missed || 0, bookingsCreated: bookings || 0, openEscalations: escalations || 0 },
          recentCalls: calls || [],
        };
        break;
      }

      case "get_call_detail": {
        const { data: call } = await supabase.from("call_sessions").select("*").eq("garage_id", garageId).eq("id", body.callId).maybeSingle();
        if (!call) throw new Error("Call not found");
        const { data: transcript } = await supabase.from("call_transcript_segments").select("*").eq("call_session_id", body.callId).order("sequence_number");
        const { data: actions } = await supabase.from("receptionist_actions").select("*").eq("call_session_id", body.callId);
        const { data: escalation } = await supabase.from("receptionist_escalations").select("*").eq("call_session_id", body.callId).maybeSingle();
        const { data: recording } = await supabase.from("call_recordings").select("*").eq("call_session_id", body.callId).maybeSingle();
        result = { call, transcript: transcript || [], actions: actions || [], escalation: escalation || null, recording: recording || null };
        break;
      }

      case "list_escalations": {
        const { data } = await supabase.from("receptionist_escalations").select("*, call:call_sessions(caller_number_normalised, matched_customer_id, summary)").eq("garage_id", garageId).order("created_at", { ascending: false });
        result = data || [];
        break;
      }

      case "resolve_escalation": {
        await supabase.from("receptionist_escalations").update({
          status: "resolved", resolution_note: body.resolution_note, resolved_at: new Date().toISOString()
        }).eq("id", body.escalationId).eq("garage_id", garageId);
        result = { status: "resolved" };
        break;
      }

      case "get_knowledge": {
        const { data } = await supabase.from("receptionist_knowledge_entries").select("*").eq("garage_id", garageId).order("category").order("title");
        result = data || [];
        break;
      }

      case "save_knowledge": {
        if (!["owner","manager"].includes(role)) throw new Error("Insufficient permissions");
        if (body.id) {
          await supabase.from("receptionist_knowledge_entries").update({
            title: body.title, approved_content: body.approved_content, category: body.category,
            status: body.status, version: body.version, effective_from: body.effective_from,
            updated_at: new Date().toISOString()
          }).eq("id", body.id).eq("garage_id", garageId);
        } else {
          await supabase.from("receptionist_knowledge_entries").insert({
            garage_id: garageId, category: body.category, title: body.title,
            approved_content: body.approved_content, status: body.status || "draft",
            version: 1, effective_from: body.effective_from, approved_by: body.status === "approved" ? user.id : null
          });
        }
        result = { status: "saved" };
        break;
      }

      case "archive_knowledge": {
        if (!["owner","manager"].includes(role)) throw new Error("Insufficient permissions");
        await supabase.from("receptionist_knowledge_entries").update({ status: "archived", updated_at: new Date().toISOString() }).eq("id", body.id).eq("garage_id", garageId);
        result = { status: "archived" };
        break;
      }

      case "get_usage": {
        const { data } = await supabase.from("ai_usage_ledger").select("*").eq("garage_id", garageId).order("recorded_at", { ascending: false }).limit(100);
        result = data || [];
        break;
      }

      case "get_entitlement": {
        if (role !== "owner") throw new Error("Only owners can view entitlements");
        const { data } = await supabase.from("garage_entitlements").select("*").eq("garage_id", garageId).eq("feature_key", "ai_receptionist").maybeSingle();
        result = data || null;
        break;
      }

      case "request_entitlement": {
        if (role !== "owner") throw new Error("Only owners can request entitlements");
        const { data: existing } = await supabase.from("garage_entitlements").select("*").eq("garage_id", garageId).eq("feature_key", "ai_receptionist").maybeSingle();
        if (existing) throw new Error("Entitlement already exists");
        await supabase.from("garage_entitlements").insert({
          garage_id: garageId, feature_key: "ai_receptionist", status: "trial",
          trial_ends_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
          starts_at: new Date().toISOString(), reason: "Requested by garage owner"
        });
        result = { status: "trial_granted" };
        break;
      }

      default:
        throw new Error(`Unknown action: ${action}`);
    }

    return new Response(JSON.stringify({ code: "OK", data: result }), { headers: corsHeaders });
  } catch (err: any) {
    return new Response(JSON.stringify({ code: "Error", message: err.message }), { status: 400, headers: corsHeaders });
  }
});