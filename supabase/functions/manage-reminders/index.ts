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

    if (action === "list_rules") return await handleListRules(supabaseAdmin, user, body);
    if (action === "update_rule") return await handleUpdateRule(supabaseAdmin, user, body);
    if (action === "create_rule") return await handleCreateRule(supabaseAdmin, user, body);
    if (action === "list_cycles") return await handleListCycles(supabaseAdmin, user, body);
    if (action === "update_cycle") return await handleUpdateCycle(supabaseAdmin, user, body);
    if (action === "run_reminders") return await handleRunReminders(supabaseAdmin, user, body);
    if (action === "send_reminder_now") return await handleSendReminderNow(supabaseAdmin, user, body);
    if (action === "pause_reminders") return await handlePauseReminders(supabaseAdmin, user, body);
    if (action === "update_vehicle_dates") return await handleUpdateVehicleDates(supabaseAdmin, user, body);

    return new Response(JSON.stringify({ code: "InvalidParameter", message: "Unknown action" }), { status: 400, headers: corsHeaders });
  } catch (err) {
    return new Response(JSON.stringify({ code: "ServerError", message: err.message }), { status: 500, headers: corsHeaders });
  }
});

async function requireRole(supabase: any, user: any, garageId: string, roles: string[]) {
  const { data } = await supabase.from("garage_members").select("role").eq("garage_id", garageId).eq("user_id", user.id).eq("status", "active").maybeSingle();
  if (!data || !roles.includes(data.role)) throw new Error("Not authorized");
}

async function handleListRules(supabase: any, user: any, body: any) {
  const { garageId } = body;
  const { data } = await supabase.from("reminder_rules").select("*").eq("garage_id", garageId).order("reminder_type").order("trigger_offset_days");
  return new Response(JSON.stringify({ code: "OK", data: data || [] }), { headers: corsHeaders });
}

async function handleUpdateRule(supabase: any, user: any, body: any) {
  const { garageId, ruleId, ...updates } = body;
  await requireRole(supabase, user, garageId, ["owner","manager"]);
  updates.updated_at = new Date().toISOString();
  await supabase.from("reminder_rules").update(updates).eq("id", ruleId).eq("garage_id", garageId);
  return new Response(JSON.stringify({ code: "OK", data: { status: "updated" } }), { headers: corsHeaders });
}

async function handleCreateRule(supabase: any, user: any, body: any) {
  const { garageId, ...fields } = body;
  await requireRole(supabase, user, garageId, ["owner","manager"]);
  const now = new Date().toISOString();
  const { data } = await supabase.from("reminder_rules").insert({
    garage_id: garageId, ...fields, created_by: user.id, created_at: now, updated_at: now
  }).select().single();
  return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
}

async function handleListCycles(supabase: any, user: any, body: any) {
  const { garageId, status, type } = body;
  let q = supabase.from("vehicle_reminder_cycles").select("*, vehicles(registration,make,model,mot_expiry_date,service_due_date)").eq("garage_id", garageId);
  if (status) q = q.eq("status", status);
  if (type) q = q.eq("reminder_type", type);
  q = q.order("target_date", { ascending: true }).limit(100);
  const { data } = await q;
  return new Response(JSON.stringify({ code: "OK", data: data || [] }), { headers: corsHeaders });
}

async function handleUpdateCycle(supabase: any, user: any, body: any) {
  const { garageId, cycleId, ...updates } = body;
  await requireRole(supabase, user, garageId, ["owner","manager","service_advisor"]);
  updates.updated_at = new Date().toISOString();
  await supabase.from("vehicle_reminder_cycles").update(updates).eq("id", cycleId).eq("garage_id", garageId);
  return new Response(JSON.stringify({ code: "OK", data: { status: "updated" } }), { headers: corsHeaders });
}

async function handleRunReminders(supabase: any, user: any, body: any) {
  const { garageId } = body;
  await requireRole(supabase, user, garageId, ["owner","manager"]);
  const now = new Date().toISOString();
  const runId = crypto.randomUUID();

  await supabase.from("reminder_runs").insert({ id: runId, garage_id: garageId, started_at: now, status: "running" });

  let examined = 0, queued = 0, skipped = 0, failed = 0;

  try {
    // Find vehicles with upcoming MOT or service
    const today = new Date();
    const in30days = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const todayStr = today.toISOString().split("T")[0];
    const in30Str = in30days.toISOString().split("T")[0];

    // MOT reminders
    const { data: motVehicles } = await supabase.from("vehicles")
      .select("id,customer_id,registration,make,model,mot_expiry_date,reminder_status")
      .eq("garage_id", garageId)
      .not("mot_expiry_date", "is", null)
      .lte("mot_expiry_date", in30Str)
      .gte("mot_expiry_date", todayStr)
      .eq("reminder_status", "active");

    if (motVehicles) {
      examined += motVehicles.length;
      for (const v of motVehicles) {
        const { data: existing } = await supabase.from("vehicle_reminder_cycles")
          .select("id").eq("vehicle_id", v.id).eq("reminder_type", "mot").eq("status", "pending").maybeSingle();
        if (!existing) {
          await supabase.from("vehicle_reminder_cycles").insert({
            garage_id: garageId, vehicle_id: v.id, reminder_type: "mot",
            target_date: v.mot_expiry_date, status: "pending", created_at: now, updated_at: now
          });
        }
        await queueReminder(supabase, garageId, v, "mot", v.mot_expiry_date);
        queued++;
      }
    }

    // Service reminders
    const { data: srvVehicles } = await supabase.from("vehicles")
      .select("id,customer_id,registration,make,model,service_due_date,reminder_status")
      .eq("garage_id", garageId)
      .not("service_due_date", "is", null)
      .lte("service_due_date", in30Str)
      .gte("service_due_date", todayStr)
      .eq("reminder_status", "active");

    if (srvVehicles) {
      examined += srvVehicles.length;
      for (const v of srvVehicles) {
        const { data: existing } = await supabase.from("vehicle_reminder_cycles")
          .select("id").eq("vehicle_id", v.id).eq("reminder_type", "service").eq("status", "pending").maybeSingle();
        if (!existing) {
          await supabase.from("vehicle_reminder_cycles").insert({
            garage_id: garageId, vehicle_id: v.id, reminder_type: "service",
            target_date: v.service_due_date, status: "pending", created_at: now, updated_at: now
          });
        }
        await queueReminder(supabase, garageId, v, "service", v.service_due_date);
        queued++;
      }
    }
  } catch (e) {
    failed += 1;
  }

  const completedAt = new Date().toISOString();
  await supabase.from("reminder_runs").update({
    status: "completed", completed_at: completedAt, examined_count: examined,
    queued_count: queued, skipped_count: skipped, failed_count: failed
  }).eq("id", runId);

  return new Response(JSON.stringify({ code: "OK", data: { runId, examined, queued, skipped, failed } }), { headers: corsHeaders });
}

async function queueReminder(supabase: any, garageId: string, vehicle: any, type: string, targetDate: string) {
  const { data: customer } = await supabase.from("customers").select("email,name,first_name,last_name").eq("id", vehicle.customer_id).maybeSingle();
  if (!customer?.email) return;
  const idemKey = `reminder-${type}-${vehicle.id}-${targetDate}`;
  const { data: existing } = await supabase.from("communication_queue")
    .select("id").eq("idempotency_key", idemKey).eq("garage_id", garageId).maybeSingle();
  if (existing) return;

  const daysUntil = Math.ceil((new Date(targetDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const subject = type === "mot"
    ? `MOT Reminder: Your ${vehicle.make || ""} ${vehicle.model || ""} MOT is due in ${daysUntil} days`
    : `Service Reminder: Your ${vehicle.make || ""} ${vehicle.model || ""} service is due`;
  const customerName = customer.first_name || customer.name || "Customer";
  const body = `<p>Hello ${customerName},</p><p>This is a reminder that your <strong>${vehicle.registration}</strong> ${vehicle.make || ""} ${vehicle.model || ""} has its ${type.toUpperCase()} due on <strong>${new Date(targetDate).toLocaleDateString("en-GB")}</strong>.</p><p>Please contact us to schedule your appointment.</p>`;

  await supabase.from("communication_queue").insert({
    garage_id: garageId, customer_id: vehicle.customer_id, vehicle_id: vehicle.id,
    channel: "email", recipient: customer.email, subject_snapshot: subject,
    body_snapshot: body, status: "queued", idempotency_key: idemKey,
    scheduled_for: new Date().toISOString(), created_at: new Date().toISOString()
  });
}

async function handleSendReminderNow(supabase: any, user: any, body: any) {
  const { garageId, vehicleId, type } = body;
  await requireRole(supabase, user, garageId, ["owner","manager","service_advisor"]);
  const { data: vehicle } = await supabase.from("vehicles").select("*").eq("id", vehicleId).eq("garage_id", garageId).maybeSingle();
  if (!vehicle) throw new Error("Vehicle not found");
  const targetDate = type === "mot" ? vehicle.mot_expiry_date : vehicle.service_due_date;
  await queueReminder(supabase, garageId, vehicle, type, targetDate || new Date().toISOString().split("T")[0]);
  return new Response(JSON.stringify({ code: "OK", data: { status: "queued" } }), { headers: corsHeaders });
}

async function handlePauseReminders(supabase: any, user: any, body: any) {
  const { garageId, vehicleId, suppressUntil } = body;
  await requireRole(supabase, user, garageId, ["owner","manager"]);
  await supabase.from("vehicles").update({ reminder_status: "suppressed", reminder_suppressed_until: suppressUntil }).eq("id", vehicleId).eq("garage_id", garageId);
  return new Response(JSON.stringify({ code: "OK", data: { status: "suppressed" } }), { headers: corsHeaders });
}

async function handleUpdateVehicleDates(supabase: any, user: any, body: any) {
  const { garageId, vehicleId, ...fields } = body;
  await requireRole(supabase, user, garageId, ["owner","manager","service_advisor"]);
  fields.updated_at = new Date().toISOString();
  await supabase.from("vehicles").update(fields).eq("id", vehicleId).eq("garage_id", garageId);
  return new Response(JSON.stringify({ code: "OK", data: { status: "updated" } }), { headers: corsHeaders });
}
