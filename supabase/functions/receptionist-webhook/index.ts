import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { createHmac } from "https://deno.land/std@0.168.0/crypto/mod.ts";

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" };

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    // Basic provider signature verification (Twilio-style)
    const provider = req.headers.get("x-provider") || "twilio";
    const signature = req.headers.get("x-provider-signature") || "";

    // For Twilio: validate X-Twilio-Signature
    if (provider === "twilio") {
      const url = req.headers.get("x-forwarded-proto") + "://" + req.headers.get("host") + req.url;
      const params = Object.fromEntries(new URL(url).searchParams.entries());
      // In production, validate Twilio signature with auth token
      // For now, accept unauthenticated and log
      console.log("Webhook received without full signature validation in dev mode");
    }

    const body = await req.json();
    const eventType = body.EventType || body.event_type || body.type || "unknown";
    const providerEventId = body.CallSid || body.call_sid || body.event_id || crypto.randomUUID();
    const providerCallId = body.CallSid || body.call_sid || "";

    // Find garage by phone number (To field)
    const toNumber = body.To || body.to || "";
    let garageId: string | null = null;

    if (toNumber) {
      const { data: phone } = await supabase.from("garage_phone_numbers").select("garage_id").eq("phone_number", toNumber).eq("status", "active").maybeSingle();
      if (phone) garageId = phone.garage_id;
    }

    // If no phone match, try extracting from CallSid header
    if (!garageId && providerCallId) {
      const { data: existing } = await supabase.from("call_sessions").select("garage_id").eq("provider_call_id", providerCallId).maybeSingle();
      if (existing) garageId = existing.garage_id;
    }

    if (!garageId) {
      // Log unknown event
      console.log("No garage matched for webhook event:", eventType, toNumber);
      return new Response(JSON.stringify({ code: "OK", message: "No garage matched" }), { headers: corsHeaders });
    }

    // Check for idempotency
    const { data: existingEvent } = await supabase.from("call_events").select("id").eq("provider", provider).eq("provider_event_id", providerEventId).maybeSingle();
    if (existingEvent) {
      return new Response(JSON.stringify({ code: "OK", message: "Duplicate event" }), { headers: corsHeaders });
    }

    const now = new Date().toISOString();
    const callerNumber = (body.From || body.from || "").replace(/\s+/g, "");

    // Store call event
    await supabase.from("call_events").insert({
      garage_id: garageId, call_session_id: null, provider, provider_event_id: providerEventId,
      event_type: eventType, event_time: now, safe_payload: { callStatus: body.CallStatus, duration: body.CallDuration }
    });

    // Handle different event types
    switch (eventType.toLowerCase()) {
      case "call.initiated":
      case "initiated": {
        const { data: call } = await supabase.from("call_sessions").insert({
          garage_id: garageId, provider, provider_call_id: providerCallId, direction: "inbound",
          caller_number_normalised: callerNumber, status: "initiated", started_at: now
        }).select().single();
        if (call) {
          // Try to match customer by phone
          const { data: customer } = await supabase.from("customers").select("id").eq("garage_id", garageId).eq("phone", callerNumber).maybeSingle();
          if (customer) {
            await supabase.from("call_sessions").update({ matched_customer_id: customer.id }).eq("id", call.id);
          }
          // Update event with session ID
          await supabase.from("call_events").update({ call_session_id: call.id }).eq("provider_event_id", providerEventId);
        }
        break;
      }

      case "call.answered":
      case "answered": {
        await supabase.from("call_sessions").update({ status: "in_progress", answered_at: now }).eq("provider_call_id", providerCallId).eq("garage_id", garageId);
        break;
      }

      case "call.completed":
      case "completed": {
        const duration = parseInt(body.CallDuration || body.duration || "0");
        await supabase.from("call_sessions").update({
          status: "completed", ended_at: now, duration_seconds: duration,
          outcome: duration < 10 ? "missed" : "completed"
        }).eq("provider_call_id", providerCallId).eq("garage_id", garageId);
        break;
      }

      case "call.failed":
      case "failed":
      case "busy":
      case "no_answer": {
        await supabase.from("call_sessions").update({ status: "failed", ended_at: now, outcome: "failed" }).eq("provider_call_id", providerCallId).eq("garage_id", garageId);
        break;
      }

      case "transcript.ready":
      case "transcript": {
        const { data: session } = await supabase.from("call_sessions").select("id").eq("provider_call_id", providerCallId).eq("garage_id", garageId).maybeSingle();
        if (session && body.transcript_segments) {
          for (let i = 0; i < body.transcript_segments.length; i++) {
            const seg = body.transcript_segments[i];
            await supabase.from("call_transcript_segments").insert({
              garage_id: garageId, call_session_id: session.id, speaker: seg.speaker || "caller",
              sequence_number: i + 1, text: seg.text || "", confidence: seg.confidence || 0,
              started_offset_ms: seg.start_time, ended_offset_ms: seg.end_time
            });
          }
        }
        break;
      }

      case "recording.ready":
      case "recording": {
        const { data: session } = await supabase.from("call_sessions").select("id").eq("provider_call_id", providerCallId).eq("garage_id", garageId).maybeSingle();
        if (session) {
          await supabase.from("call_recordings").insert({
            garage_id: garageId, call_session_id: session.id, provider_recording_id: body.RecordingSid || body.recording_id,
            private_storage_path: body.RecordingUrl, duration_seconds: parseInt(body.RecordingDuration || "0"),
            status: "ready", recording_retention_days: 30
          });
        }
        break;
      }
    }

    return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
  } catch (err: any) {
    console.error("Webhook error:", err.message);
    return new Response(JSON.stringify({ code: "Error", message: err.message }), { status: 500, headers: corsHeaders });
  }
});