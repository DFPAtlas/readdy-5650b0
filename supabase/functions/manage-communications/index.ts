import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey" };

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const authHeader = req.headers.get("Authorization") || "";
    const supabaseAdmin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: { user }, error: authErr } = await supabaseAdmin.auth.getUser(authHeader.replace("Bearer ", ""));
    if (authErr || !user) throw new Error("Unauthorized");

    const { action, ...body } = await req.json();

    if (action === "list_queue") return await handleListQueue(supabaseAdmin, user, body);
    if (action === "list_deliveries") return await handleListDeliveries(supabaseAdmin, user, body);
    if (action === "list_templates") return await handleListTemplates(supabaseAdmin, user, body);
    if (action === "save_template") return await handleSaveTemplate(supabaseAdmin, user, body);
    if (action === "cancel_message") return await handleCancelMessage(supabaseAdmin, user, body);
    if (action === "retry_message") return await handleRetryMessage(supabaseAdmin, user, body);
    if (action === "get_customer_communications") return await handleGetCustomerComms(supabaseAdmin, user, body);
    if (action === "send_manual") return await handleSendManual(supabaseAdmin, user, body);
    if (action === "list_suppressions") return await handleListSuppressions(supabaseAdmin, user, body);

    return new Response(JSON.stringify({ code: "InvalidParameter", message: "Unknown action" }), { status: 400, headers: corsHeaders });
  } catch (err) {
    return new Response(JSON.stringify({ code: "ServerError", message: err.message }), { status: 500, headers: corsHeaders });
  }
});

async function handleListQueue(supabase: any, user: any, body: any) {
  const { garageId, status, search, channel } = body;
  let q = supabase.from("communication_queue").select("*, customers(name,email), vehicles(registration)").eq("garage_id", garageId);
  if (status) q = q.eq("status", status);
  if (channel) q = q.eq("channel", channel);
  if (search) q = q.or(`subject_snapshot.ilike.%${search}%,recipient.ilike.%${search}%`);
  q = q.order("created_at", { ascending: false }).limit(100);
  const { data } = await q;
  return new Response(JSON.stringify({ code: "OK", data: data || [] }), { headers: corsHeaders });
}

async function handleListDeliveries(supabase: any, user: any, body: any) {
  const { garageId, queueId } = body;
  let q = supabase.from("communication_deliveries").select("*").eq("garage_id", garageId);
  if (queueId) q = q.eq("queue_id", queueId);
  q = q.order("created_at", { ascending: false }).limit(100);
  const { data } = await q;
  return new Response(JSON.stringify({ code: "OK", data: data || [] }), { headers: corsHeaders });
}

async function handleListTemplates(supabase: any, user: any, body: any) {
  const { garageId, templateType } = body;
  let q = supabase.from("communication_templates").select("*").eq("garage_id", garageId);
  if (templateType) q = q.eq("template_type", templateType);
  q = q.order("name");
  const { data } = await q;
  return new Response(JSON.stringify({ code: "OK", data: data || [] }), { headers: corsHeaders });
}

async function handleSaveTemplate(supabase: any, user: any, body: any) {
  const { garageId, templateId, ...fields } = body;
  const { data: member } = await supabase.from("garage_members").select("role").eq("garage_id", garageId).eq("user_id", user.id).eq("status", "active").maybeSingle();
  if (!member || !["owner","manager"].includes(member.role)) throw new Error("Not authorized");
  const now = new Date().toISOString();
  if (templateId) {
    await supabase.from("communication_templates").update({ ...fields, updated_at: now }).eq("id", templateId).eq("garage_id", garageId);
  } else {
    await supabase.from("communication_templates").insert({ garage_id: garageId, ...fields, created_by: user.id, created_at: now, updated_at: now });
  }
  return new Response(JSON.stringify({ code: "OK", data: { status: "saved" } }), { headers: corsHeaders });
}

async function handleCancelMessage(supabase: any, user: any, body: any) {
  const { garageId, queueId } = body;
  const now = new Date().toISOString();
  await supabase.from("communication_queue").update({ status: "cancelled", cancelled_at: now }).eq("id", queueId).eq("garage_id", garageId);
  return new Response(JSON.stringify({ code: "OK", data: { status: "cancelled" } }), { headers: corsHeaders });
}

async function handleRetryMessage(supabase: any, user: any, body: any) {
  const { garageId, queueId } = body;
  const now = new Date().toISOString();
  await supabase.from("communication_queue").update({ status: "queued", claim_at: null, scheduled_for: now }).eq("id", queueId).eq("garage_id", garageId);
  return new Response(JSON.stringify({ code: "OK", data: { status: "queued" } }), { headers: corsHeaders });
}

async function handleGetCustomerComms(supabase: any, user: any, body: any) {
  const { garageId, customerId } = body;
  const { data } = await supabase.from("communication_queue")
    .select("*, vehicles(registration)").eq("garage_id", garageId).eq("customer_id", customerId)
    .order("created_at", { ascending: false }).limit(50);
  return new Response(JSON.stringify({ code: "OK", data: data || [] }), { headers: corsHeaders });
}

async function handleSendManual(supabase: any, user: any, body: any) {
  const { garageId, customerId, vehicleId, subject, bodyText, channel } = body;
  const { data: customer } = await supabase.from("customers").select("email,name,first_name").eq("id", customerId).eq("garage_id", garageId).maybeSingle();
  if (!customer?.email) throw new Error("Customer has no email");
  const now = new Date().toISOString();
  const idemKey = `manual-${customerId}-${Date.now()}`;
  await supabase.from("communication_queue").insert({
    garage_id: garageId, customer_id: customerId, vehicle_id: vehicleId || null,
    channel: channel || "email", recipient: customer.email, subject_snapshot: subject,
    body_snapshot: bodyText, status: "queued", idempotency_key: idemKey,
    scheduled_for: now, created_at: now
  });
  return new Response(JSON.stringify({ code: "OK", data: { status: "queued" } }), { headers: corsHeaders });
}

async function handleListSuppressions(supabase: any, user: any, body: any) {
  const { garageId } = body;
  const { data } = await supabase.from("communication_suppressions").select("*").eq("garage_id", garageId).order("suppressed_at", { ascending: false });
  return new Response(JSON.stringify({ code: "OK", data: data || [] }), { headers: corsHeaders });
}
