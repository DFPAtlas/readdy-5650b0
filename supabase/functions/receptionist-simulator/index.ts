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
    if (!membership || !["owner","manager"].includes(membership.role)) throw new Error("Insufficient permissions");
    const garageId = membership.garage_id;

    const body = await req.json();
    const { action } = body;

    let result: any;

    switch (action) {
      case "simulate": {
        const { callerName, registration, question } = body;
        const { data: settings } = await supabase.from("ai_receptionist_settings").select("*").eq("garage_id", garageId).maybeSingle();
        const { data: knowledge } = await supabase.from("receptionist_knowledge_entries").select("*").eq("garage_id", garageId).eq("status", "approved");

        // Build a simulated conversation
        const assistantName = settings?.assistant_name || "GarageFlow Assistant";
        const garageName = settings?.garage_display_name || "Your Garage";
        const opening = `Hello, you've reached ${garageName}. I'm ${assistantName}, the automated receptionist. How can I help today?`;

        // Simulate response based on question keywords
        let response = "";
        let toolsRequested: string[] = [];
        let needsReview = false;

        const q = (question || "").toLowerCase();

        if (q.includes("book") || q.includes("appointment") || q.includes("schedule")) {
          response = `I can help you book an appointment. Let me check our available slots. What type of service do you need — MOT, service, repair, or something else?`;
          toolsRequested = ["find_available_booking_slots"];
          if (registration) {
            response += ` I see your vehicle registration is ${registration.toUpperCase()}. Is that correct?`;
          }
        } else if (q.includes("mot") || q.includes("test")) {
          const motEntry = knowledge?.find((k: any) => k.category === "mot");
          response = motEntry ? motEntry.approved_content.substring(0, 200) + "..." : "We offer MOT testing at our garage. An MOT test typically takes about 45-60 minutes. Would you like to book one?";
          toolsRequested = ["get_garage_public_information"];
        } else if (q.includes("price") || q.includes("cost") || q.includes("how much")) {
          response = "Our prices depend on your vehicle and the specific work needed. I can create a booking request and our team will provide you with a detailed quote. Would that work for you?";
          toolsRequested = [];
          needsReview = true;
        } else if (q.includes("service") || q.includes("repair") || q.includes("fix")) {
          response = "I can help arrange a service or repair. For safety, I should mention that I can't diagnose mechanical faults — our technicians will inspect your vehicle and confirm the cause. What symptoms are you experiencing?";
          toolsRequested = ["get_supported_services"];
        } else if (q.includes("courtesy") || q.includes("loan car")) {
          const ccEntry = knowledge?.find((k: any) => k.category === "courtesy_cars");
          response = ccEntry ? ccEntry.approved_content.substring(0, 200) + "..." : "We do offer courtesy cars subject to availability. Would you like me to check availability and add one to your booking?";
        } else if (q.includes("open") || q.includes("hours") || q.includes("when")) {
          const hoursEntry = knowledge?.find((k: any) => k.category === "hours");
          response = hoursEntry ? hoursEntry.approved_content : "We're open Monday to Friday 8am to 6pm and Saturday 8am to 1pm. We're closed on Sundays.";
          toolsRequested = ["get_opening_hours"];
        } else if (q.includes("location") || q.includes("address") || q.includes("where")) {
          const locEntry = knowledge?.find((k: any) => k.category === "location");
          response = locEntry ? locEntry.approved_content : "I can help with our location — would you like me to send our address and directions?";
        } else if (q.includes("brake") || q.includes("smoke") || q.includes("fire") || q.includes("fuel") || q.includes("danger")) {
          response = "That sounds like it could be a safety concern. Please do not drive the vehicle if it's unsafe. I'll escalate this as urgent — let me take your details so a team member can call you right back. What's the best number to reach you?";
          toolsRequested = ["request_human_transfer"];
          needsReview = true;
        } else {
          response = `I understand. I can help with bookings, MOT and service questions, directions, or I can take a message for our team. What would you like to do?`;
        }

        // Store simulation call session as test/dry-run
        const callId = crypto.randomUUID();
        await supabase.from("call_sessions").insert({
          id: callId, garage_id: garageId, provider: "simulator",
          provider_call_id: `sim-${callId.substring(0, 8)}`, direction: "inbound",
          caller_number_normalised: "SIMULATED", status: "completed",
          started_at: new Date().toISOString(), ended_at: new Date().toISOString(),
          duration_seconds: 0, outcome: "completed", summary: "**SIMULATION MODE** — No real call was made.",
        });

        // Store transcript
        await supabase.from("call_transcript_segments").insert([
          { garage_id: garageId, call_session_id: callId, speaker: "assistant", sequence_number: 1, text: opening },
          { garage_id: garageId, call_session_id: callId, speaker: "caller", sequence_number: 2, text: question },
          { garage_id: garageId, call_session_id: callId, speaker: "assistant", sequence_number: 3, text: response },
        ]);

        result = {
          opening,
          assistantResponse: response,
          toolsRequested,
          needsHumanReview: needsReview,
          knowledgeUsed: knowledge?.filter((k: any) => {
            const content = k.approved_content.toLowerCase();
            return q.includes(k.category) || q.split(" ").some((w: string) => content.includes(w));
          }).map((k: any) => ({ category: k.category, title: k.title })) || [],
          dataThatWouldBeSaved: {
            callSummary: "**SIMULATION** — No booking or message was created.",
            wouldCreateBooking: q.includes("book"),
            wouldEscalate: q.includes("brake") || q.includes("smoke") || q.includes("danger"),
          },
          simulationMode: true,
        };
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