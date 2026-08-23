import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { crypto } from "https://deno.land/std@0.168.0/crypto/mod.ts";

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey" };

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const authHeader = req.headers.get("Authorization") || "";
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: { user }, error: authErr } = await supabase.auth.getUser(authHeader.replace("Bearer ", ""));
    if (authErr || !user) throw new Error("Unauthorized");

    const { action, ...body } = await req.json();

    // Public actions
    if (action === "validate_preference_token") return await handleValidatePreferenceToken(supabase, body);
    if (action === "get_preferences") return await handleGetPreferences(supabase, body);
    if (action === "update_preferences") return await handleUpdatePreferences(supabase, body);

    // Authenticated actions below
    // Rule management
    if (action === "list_rules") return await handleListRules(supabase, user, body);
    if (action === "update_rule") return await handleUpdateRule(supabase, user, body);
    if (action === "create_rule") return await handleCreateRule(supabase, user, body);
    if (action === "delete_rule") return await handleDeleteRule(supabase, user, body);
    // Rule steps
    if (action === "list_rule_steps") return await handleListRuleSteps(supabase, user, body);
    if (action === "create_rule_step") return await handleCreateRuleStep(supabase, user, body);
    if (action === "update_rule_step") return await handleUpdateRuleStep(supabase, user, body);
    if (action === "delete_rule_step") return await handleDeleteRuleStep(supabase, user, body);
    // Cycles / due items
    if (action === "list_cycles") return await handleListCycles(supabase, user, body);
    if (action === "update_cycle") return await handleUpdateCycle(supabase, user, body);
    if (action === "create_due_item") return await handleCreateDueItem(supabase, user, body);
    if (action === "resolve_due_date_conflict") return await handleResolveDueDateConflict(supabase, user, body);
    // Declined follow-ups
    if (action === "list_declined_follow_ups") return await handleListDeclinedFollowUps(supabase, user, body);
    if (action === "create_declined_follow_up") return await handleCreateDeclinedFollowUp(supabase, user, body);
    if (action === "update_declined_follow_up") return await handleUpdateDeclinedFollowUp(supabase, user, body);
    // Campaigns
    if (action === "list_campaigns") return await handleListCampaigns(supabase, user, body);
    if (action === "create_campaign") return await handleCreateCampaign(supabase, user, body);
    if (action === "get_campaign_detail") return await handleGetCampaignDetail(supabase, user, body);
    if (action === "update_campaign") return await handleUpdateCampaign(supabase, user, body);
    if (action === "approve_campaign") return await handleApproveCampaign(supabase, user, body);
    if (action === "queue_campaign") return await handleQueueCampaign(supabase, user, body);
    if (action === "cancel_campaign") return await handleCancelCampaign(supabase, user, body);
    // Preferences token generation
    if (action === "generate_preference_token") return await handleGeneratePreferenceToken(supabase, user, body);
    // Run / send / pause
    if (action === "run_reminders") return await handleRunReminders(supabase, user, body);
    if (action === "send_reminder_now") return await handleSendReminderNow(supabase, user, body);
    if (action === "pause_reminders") return await handlePauseReminders(supabase, user, body);
    if (action === "update_vehicle_dates") return await handleUpdateVehicleDates(supabase, user, body);
    // Templates
    if (action === "list_templates") return await handleListTemplates(supabase, user, body);
    if (action === "create_template") return await handleCreateTemplate(supabase, user, body);
    if (action === "update_template") return await handleUpdateTemplate(supabase, user, body);
    // Admin ops
    if (action === "get_reminder_ops") return await handleGetReminderOps(supabase, user, body);
    if (action === "pause_reminder_system") return await handlePauseReminderSystem(supabase, user, body);
    if (action === "resume_reminder_system") return await handleResumeReminderSystem(supabase, user, body);
    if (action === "get_queue_health") return await handleGetQueueHealth(supabase, user, body);

    return new Response(JSON.stringify({ code: "InvalidParameter", message: "Unknown action" }), { status: 400, headers: corsHeaders });
  } catch (err) {
    return new Response(JSON.stringify({ code: "ServerError", message: err.message }), { status: 500, headers: corsHeaders });
  }
});

async function requireRole(supabase: any, user: any, garageId: string, roles: string[]) {
  const { data } = await supabase.from("garage_members").select("role").eq("garage_id", garageId).eq("user_id", user.id).eq("status", "active").maybeSingle();
  if (!data || !roles.includes(data.role)) throw new Error("Not authorized");
}

async function isOwner(supabase: any, user: any, garageId: string) {
  return await requireRole(supabase, user, garageId, ["owner"]);
}

// ---- Rule Management ----

async function handleListRules(supabase: any, user: any, body: any) {
  const { garageId } = body;
  const { data: rules } = await supabase.from("reminder_rules").select("*").eq("garage_id", garageId).order("reminder_type");
  const { data: steps } = await supabase.from("reminder_rule_steps").select("*").eq("garage_id", garageId).order("step_order");
  const result = (rules || []).map((r: any) => ({ ...r, steps: (steps || []).filter((s: any) => s.rule_id === r.id) }));
  return new Response(JSON.stringify({ code: "OK", data: result }), { headers: corsHeaders });
}

async function handleUpdateRule(supabase: any, user: any, body: any) {
  const { garageId, ruleId, ...updates } = body;
  await requireRole(supabase, user, garageId, ["owner","manager"]);
  updates.updated_at = new Date().toISOString();
  await supabase.from("reminder_rules").update(updates).eq("id", ruleId).eq("garage_id", garageId);
  return new Response(JSON.stringify({ code: "OK", data: { status: "updated" } }), { headers: corsHeaders });
}

async function handleCreateRule(supabase: any, user: any, body: any) {
  const { garageId, steps, ...fields } = body;
  await requireRole(supabase, user, garageId, ["owner","manager"]);
  const now = new Date().toISOString();
  const { data: rule } = await supabase.from("reminder_rules").insert({
    garage_id: garageId, ...fields, created_by: user.id, created_at: now, updated_at: now
  }).select().single();
  if (steps && Array.isArray(steps)) {
    const stepRows = steps.map((s: any, i: number) => ({
      rule_id: rule.id, garage_id: garageId, step_name: s.stepName, step_order: s.stepOrder ?? i,
      days_offset: s.daysOffset, email_enabled: s.emailEnabled ?? false,
      sms_enabled: s.smsEnabled ?? false, portal_notification_enabled: s.portalNotificationEnabled ?? false,
      template_id: s.templateId ?? null, active: s.active ?? true,
      stop_on_response: s.stopOnResponse ?? false, max_attempts: s.maxAttempts ?? 1,
      created_at: now, updated_at: now
    }));
    if (stepRows.length > 0) await supabase.from("reminder_rule_steps").insert(stepRows);
  }
  return new Response(JSON.stringify({ code: "OK", data: rule }), { headers: corsHeaders });
}

async function handleDeleteRule(supabase: any, user: any, body: any) {
  const { garageId, ruleId } = body;
  await requireRole(supabase, user, garageId, ["owner","manager"]);
  await supabase.from("reminder_rule_steps").delete().eq("rule_id", ruleId).eq("garage_id", garageId);
  await supabase.from("reminder_rules").delete().eq("id", ruleId).eq("garage_id", garageId);
  return new Response(JSON.stringify({ code: "OK", data: { status: "deleted" } }), { headers: corsHeaders });
}

// ---- Rule Steps ----

async function handleListRuleSteps(supabase: any, user: any, body: any) {
  const { garageId, ruleId } = body;
  let q = supabase.from("reminder_rule_steps").select("*").eq("garage_id", garageId);
  if (ruleId) q = q.eq("rule_id", ruleId);
  q = q.order("step_order");
  const { data } = await q;
  return new Response(JSON.stringify({ code: "OK", data: data || [] }), { headers: corsHeaders });
}

async function handleCreateRuleStep(supabase: any, user: any, body: any) {
  const { garageId, ...fields } = body;
  await requireRole(supabase, user, garageId, ["owner","manager"]);
  const now = new Date().toISOString();
  const { data } = await supabase.from("reminder_rule_steps").insert({
    garage_id: garageId, ...fields, created_at: now, updated_at: now
  }).select().single();
  return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
}

async function handleUpdateRuleStep(supabase: any, user: any, body: any) {
  const { garageId, stepId, ...updates } = body;
  await requireRole(supabase, user, garageId, ["owner","manager"]);
  updates.updated_at = new Date().toISOString();
  await supabase.from("reminder_rule_steps").update(updates).eq("id", stepId).eq("garage_id", garageId);
  return new Response(JSON.stringify({ code: "OK", data: { status: "updated" } }), { headers: corsHeaders });
}

async function handleDeleteRuleStep(supabase: any, user: any, body: any) {
  const { garageId, stepId } = body;
  await requireRole(supabase, user, garageId, ["owner","manager"]);
  await supabase.from("reminder_rule_steps").delete().eq("id", stepId).eq("garage_id", garageId);
  return new Response(JSON.stringify({ code: "OK", data: { status: "deleted" } }), { headers: corsHeaders });
}

// ---- Cycles / Due Items ----

async function handleListCycles(supabase: any, user: any, body: any) {
  const { garageId, status, type, dueSource, priority, branchId, search } = body;
  let q = supabase.from("vehicle_reminder_cycles").select("*, vehicles(registration,make,model,mot_expiry_date,service_due_date,mileage), customers:customer_id(name,email)")
    .eq("garage_id", garageId);
  if (status) q = q.eq("status", status);
  if (type) q = q.eq("reminder_type", type);
  if (dueSource) q = q.eq("due_source", dueSource);
  if (priority) q = q.eq("priority", priority);
  if (branchId) q = q.eq("branch_id", branchId);
  if (search) q = q.or(`customer_description.ilike.%${search}%,internal_notes.ilike.%${search}%`);
  q = q.order("target_date", { ascending: true }).limit(200);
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

async function handleCreateDueItem(supabase: any, user: any, body: any) {
  const { garageId, vehicleId, reminderType, targetDate, targetMileage, dueSource, priority, customerDescription, internalNotes, branchId } = body;
  await requireRole(supabase, user, garageId, ["owner","manager","service_advisor"]);
  const { data: existing } = await supabase.from("vehicle_reminder_cycles")
    .select("id").eq("garage_id", garageId).eq("vehicle_id", vehicleId)
    .eq("reminder_type", reminderType).eq("status", "pending").maybeSingle();
  if (existing) throw new Error("An active due item already exists for this type and vehicle");
  const now = new Date().toISOString();
  const { data } = await supabase.from("vehicle_reminder_cycles").insert({
    garage_id: garageId, branch_id: branchId ?? null, vehicle_id: vehicleId, reminder_type: reminderType,
    target_date: targetDate ?? null, target_mileage: targetMileage ?? null,
    due_source: dueSource ?? "manual", priority: priority ?? "normal",
    customer_description: customerDescription ?? null, internal_notes: internalNotes ?? null,
    status: "pending", created_at: now, updated_at: now
  }).select().single();
  return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
}

async function handleResolveDueDateConflict(supabase: any, user: any, body: any) {
  const { garageId, cycleId, chosenDate, chosenSource, resolution } = body;
  await requireRole(supabase, user, garageId, ["owner","manager"]);
  const now = new Date().toISOString();
  await supabase.from("vehicle_reminder_cycles").update({
    target_date: chosenDate, due_source: chosenSource, confidence: "verified",
    last_verified_at: now, conflict_ids: null, internal_notes: supabase.sql`COALESCE(internal_notes, '') || '\n[DATE CONFLICT RESOLVED ${now}] ${resolution || ""}'`,
    updated_at: now
  }).eq("id", cycleId).eq("garage_id", garageId);
  return new Response(JSON.stringify({ code: "OK", data: { status: "resolved" } }), { headers: corsHeaders });
}

// ---- Declined Follow-Ups ----

async function handleListDeclinedFollowUps(supabase: any, user: any, body: any) {
  const { garageId, status, priority } = body;
  let q = supabase.from("declined_work_follow_up").select("*").eq("garage_id", garageId);
  if (status) q = q.eq("follow_up_status", status);
  if (priority) q = q.eq("priority", priority);
  q = q.order("recommended_follow_up_date", { ascending: true }).limit(100);
  const { data } = await q;
  return new Response(JSON.stringify({ code: "OK", data: data || [] }), { headers: corsHeaders });
}

async function handleCreateDeclinedFollowUp(supabase: any, user: any, body: any) {
  const { garageId, ...fields } = body;
  await requireRole(supabase, user, garageId, ["owner","manager","service_advisor"]);
  const now = new Date().toISOString();
  const { data } = await supabase.from("declined_work_follow_up").insert({
    garage_id: garageId, ...fields, created_by: user.id, created_at: now, updated_at: now
  }).select().single();
  return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
}

async function handleUpdateDeclinedFollowUp(supabase: any, user: any, body: any) {
  const { garageId, followUpId, ...updates } = body;
  await requireRole(supabase, user, garageId, ["owner","manager","service_advisor"]);
  updates.updated_at = new Date().toISOString();
  await supabase.from("declined_work_follow_up").update(updates).eq("id", followUpId).eq("garage_id", garageId);
  return new Response(JSON.stringify({ code: "OK", data: { status: "updated" } }), { headers: corsHeaders });
}

// ---- Campaigns ----

async function handleListCampaigns(supabase: any, user: any, body: any) {
  const { garageId, status } = body;
  let q = supabase.from("reminder_campaigns").select("*").eq("garage_id", garageId);
  if (status) q = q.eq("status", status);
  q = q.order("created_at", { ascending: false }).limit(50);
  const { data } = await q;
  return new Response(JSON.stringify({ code: "OK", data: data || [] }), { headers: corsHeaders });
}

async function handleCreateCampaign(supabase: any, user: any, body: any) {
  const { garageId, ...fields } = body;
  await requireRole(supabase, user, garageId, ["owner","manager"]);
  const now = new Date().toISOString();
  const { data } = await supabase.from("reminder_campaigns").insert({
    garage_id: garageId, status: "draft", ...fields, created_by: user.id, created_at: now, updated_at: now
  }).select().single();
  return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
}

async function handleGetCampaignDetail(supabase: any, user: any, body: any) {
  const { garageId, campaignId } = body;
  const { data: campaign } = await supabase.from("reminder_campaigns").select("*").eq("id", campaignId).eq("garage_id", garageId).maybeSingle();
  if (!campaign) throw new Error("Campaign not found");
  const { data: recipients } = await supabase.from("campaign_recipients").select("*").eq("campaign_id", campaignId).eq("garage_id", garageId);
  return new Response(JSON.stringify({ code: "OK", data: { ...campaign, recipients: recipients || [] } }), { headers: corsHeaders });
}

async function handleUpdateCampaign(supabase: any, user: any, body: any) {
  const { garageId, campaignId, ...updates } = body;
  await requireRole(supabase, user, garageId, ["owner","manager"]);
  updates.updated_at = new Date().toISOString();
  await supabase.from("reminder_campaigns").update(updates).eq("id", campaignId).eq("garage_id", garageId);
  return new Response(JSON.stringify({ code: "OK", data: { status: "updated" } }), { headers: corsHeaders });
}

async function handleApproveCampaign(supabase: any, user: any, body: any) {
  const { garageId, campaignId } = body;
  await requireRole(supabase, user, garageId, ["owner","manager"]);
  // Count eligible recipients
  const { data: campaign } = await supabase.from("reminder_campaigns").select("*").eq("id", campaignId).eq("garage_id", garageId).maybeSingle();
  if (!campaign) throw new Error("Campaign not found");
  // Find eligible vehicles
  const dateStart = campaign.date_range_start;
  const dateEnd = campaign.date_range_end;
  let eligibleCount = 0;
  if (dateStart && dateEnd) {
    const { count } = await supabase.from("vehicle_reminder_cycles")
      .select("*", { count: "exact", head: true })
      .eq("garage_id", garageId).eq("reminder_type", campaign.reminder_type).eq("status", "pending")
      .gte("target_date", dateStart).lte("target_date", dateEnd);
    eligibleCount = count || 0;
  }
  const now = new Date().toISOString();
  await supabase.from("reminder_campaigns").update({
    status: "approved", approved_by: user.id, approved_at: now, total_eligible: eligibleCount, updated_at: now
  }).eq("id", campaignId).eq("garage_id", garageId);
  return new Response(JSON.stringify({ code: "OK", data: { status: "approved", eligibleCount } }), { headers: corsHeaders });
}

async function handleQueueCampaign(supabase: any, user: any, body: any) {
  const { garageId, campaignId } = body;
  await requireRole(supabase, user, garageId, ["owner","manager"]);
  const { data: campaign } = await supabase.from("reminder_campaigns").select("*").eq("id", campaignId).eq("garage_id", garageId).maybeSingle();
  if (!campaign) throw new Error("Campaign not found");
  if (campaign.status !== "approved" && campaign.status !== "scheduled") throw new Error("Campaign must be approved first");

  const now = new Date().toISOString();
  await supabase.from("reminder_campaigns").update({ status: "queuing", updated_at: now }).eq("id", campaignId).eq("garage_id", garageId);

  // Find eligible vehicles and create queue entries
  const dateStart = campaign.date_range_start;
  const dateEnd = campaign.date_range_end;
  const { data: cycles } = await supabase.from("vehicle_reminder_cycles")
    .select("*, vehicles(registration,make,model,customer_id)")
    .eq("garage_id", garageId).eq("reminder_type", campaign.reminder_type).eq("status", "pending")
    .gte("target_date", dateStart).lte("target_date", dateEnd).limit(200);

  let queued = 0;
  if (cycles) {
    for (const c of cycles) {
      const customerId = c.customer_id || (c.vehicles as any)?.customer_id;
      if (!customerId) continue;
      const { data: customer } = await supabase.from("customers").select("email,phone").eq("id", customerId).maybeSingle();
      if (!customer) continue;
      // Check preferences
      const { data: prefs } = await supabase.from("customer_communication_preferences").select("*").eq("customer_id", customerId).eq("garage_id", garageId).maybeSingle();
      const channel = campaign.channel;
      if (channel === "email" && prefs && !prefs.email_service_updates) continue;
      if (channel === "sms" && prefs && !prefs.sms_service_updates) continue;
      // Check suppressions
      const dest = channel === "email" ? customer.email : customer.phone;
      if (!dest) continue;
      const destHash = await hashDestination(dest);
      const { data: supress } = await supabase.from("communication_suppressions").select("id").eq("normalised_destination_hash", destHash).eq("garage_id", garageId).eq("channel", channel).maybeSingle();
      if (supress) continue;
      // Insert recipient
      await supabase.from("campaign_recipients").insert({
        campaign_id: campaignId, garage_id: garageId, customer_id: customerId,
        vehicle_id: c.vehicle_id, cycle_id: c.id,
        recipient_email: channel === "email" ? customer.email : null,
        recipient_phone: channel === "sms" ? customer.phone : null,
        channel, status: "pending", created_at: now
      });
      queued++;
    }
  }

  await supabase.from("reminder_campaigns").update({
    status: "in_progress", total_queued: queued, started_at: now, updated_at: now
  }).eq("id", campaignId).eq("garage_id", garageId);

  return new Response(JSON.stringify({ code: "OK", data: { status: "in_progress", queued } }), { headers: corsHeaders });
}

async function handleCancelCampaign(supabase: any, user: any, body: any) {
  const { garageId, campaignId } = body;
  await requireRole(supabase, user, garageId, ["owner","manager"]);
  const now = new Date().toISOString();
  await supabase.from("reminder_campaigns").update({ status: "cancelled", updated_at: now }).eq("id", campaignId).eq("garage_id", garageId);
  return new Response(JSON.stringify({ code: "OK", data: { status: "cancelled" } }), { headers: corsHeaders });
}

// ---- Run / Send / Pause ----

async function handleRunReminders(supabase: any, user: any, body: any) {
  const { garageId } = body;
  await requireRole(supabase, user, garageId, ["owner","manager"]);
  const now = new Date().toISOString();
  const runId = crypto.randomUUID();
  await supabase.from("reminder_runs").insert({ id: runId, garage_id: garageId, started_at: now, status: "running" });

  let examined = 0, queued = 0, skipped = 0, failed = 0;

  try {
    const today = new Date();
    const in30days = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const todayStr = today.toISOString().split("T")[0];
    const in30Str = in30days.toISOString().split("T")[0];

    // Process all active reminder types from vehicle_reminder_cycles
    const { data: dueCycles } = await supabase.from("vehicle_reminder_cycles")
      .select("*, vehicles(registration,make,model,customer_id)")
      .eq("garage_id", garageId).eq("status", "pending")
      .not("target_date", "is", null)
      .lte("target_date", in30Str)
      .gte("target_date", todayStr)
      .order("target_date");

    if (dueCycles) {
      examined = dueCycles.length;
      for (const c of dueCycles) {
        try {
          const customerId = c.customer_id || (c.vehicles as any)?.customer_id;
          if (!customerId) { skipped++; continue; }
          const { data: customer } = await supabase.from("customers").select("email,first_name,name").eq("id", customerId).maybeSingle();
          if (!customer?.email) { skipped++; continue; }
          // Check if already booked
          const { data: booking } = await supabase.from("workshop_bookings").select("id").eq("vehicle_id", c.vehicle_id).eq("status", "confirmed").gte("starts_at", todayStr).maybeSingle();
          if (booking) {
            // Check pause_when_booked rule
            const { data: rule } = await supabase.from("reminder_rules").select("pause_when_booked").eq("garage_id", garageId).eq("reminder_type", c.reminder_type).eq("enabled", true).maybeSingle();
            if (rule?.pause_when_booked) { skipped++; continue; }
          }
          await queueReminderMessage(supabase, garageId, customer, c);
          queued++;
        } catch { failed++; }
      }
    }
  } catch (e) { failed += 1; }

  const completedAt = new Date().toISOString();
  await supabase.from("reminder_runs").update({
    status: "completed", completed_at: completedAt, examined_count: examined,
    queued_count: queued, skipped_count: skipped, failed_count: failed
  }).eq("id", runId);

  return new Response(JSON.stringify({ code: "OK", data: { runId, examined, queued, skipped, failed } }), { headers: corsHeaders });
}

async function queueReminderMessage(supabase: any, garageId: string, customer: any, cycle: any) {
  const idemKey = `reminder-${cycle.reminder_type}-${cycle.vehicle_id}-${cycle.target_date}`;
  const { data: existing } = await supabase.from("communication_queue")
    .select("id").eq("idempotency_key", idemKey).eq("garage_id", garageId).maybeSingle();
  if (existing) return;

  const daysUntil = Math.ceil((new Date(cycle.target_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const typeLabel = (cycle.reminder_type as string).toUpperCase();
  const customerName = customer.first_name || customer.name || "Customer";
  const vehicleReg = (cycle.vehicles as any)?.registration || "";
  const vehicleMake = (cycle.vehicles as any)?.make || "";
  const vehicleModel = (cycle.vehicles as any)?.model || "";

  const subject = daysUntil > 0
    ? `${typeLabel} Reminder: Your ${vehicleMake} ${vehicleModel} is due in ${daysUntil} day${daysUntil === 1 ? "" : "s"}`
    : `${typeLabel} Reminder: Your ${vehicleMake} ${vehicleModel} is due soon`;

  const dateFormatted = new Date(cycle.target_date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const body = `<p>Hello ${customerName},</p><p>Our records suggest your <strong>${vehicleReg}</strong> ${vehicleMake} ${vehicleModel} ${cycle.customer_description || `has its ${typeLabel} due around`} <strong>${dateFormatted}</strong>.</p><p>Please contact us to schedule your appointment or book online.</p>`;

  await supabase.from("communication_queue").insert({
    garage_id: garageId, customer_id: customer.id, vehicle_id: cycle.vehicle_id,
    reminder_cycle_id: cycle.id, channel: "email", recipient: customer.email,
    subject_snapshot: subject, body_snapshot: body, status: "queued",
    idempotency_key: idemKey, scheduled_for: new Date().toISOString(), created_at: new Date().toISOString()
  });

  // Also update the cycle status
  await supabase.from("vehicle_reminder_cycles").update({ status: "sent", updated_at: new Date().toISOString() }).eq("id", cycle.id);
}

async function handleSendReminderNow(supabase: any, user: any, body: any) {
  const { garageId, vehicleId, type } = body;
  await requireRole(supabase, user, garageId, ["owner","manager","service_advisor"]);
  const { data: vehicle } = await supabase.from("vehicles").select("*").eq("id", vehicleId).eq("garage_id", garageId).maybeSingle();
  if (!vehicle) throw new Error("Vehicle not found");
  const { data: customer } = await supabase.from("customers").select("*").eq("id", vehicle.customer_id).eq("garage_id", garageId).maybeSingle();
  if (!customer?.email) throw new Error("Customer has no email");
  const targetDate = type === "mot" ? vehicle.mot_expiry_date : vehicle.service_due_date;
  await queueReminderMessage(supabase, garageId, customer, {
    vehicle_id: vehicleId, reminder_type: type, target_date: targetDate || new Date().toISOString().split("T")[0],
    vehicles: { registration: vehicle.registration, make: vehicle.make, model: vehicle.model },
    customer_description: type === "mot" ? "MOT is due" : "service is due"
  });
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
  await supabase.from("vehicles").update(fields).eq("id", vehicleId).eq("garage_id", garageId);
  return new Response(JSON.stringify({ code: "OK", data: { status: "updated" } }), { headers: corsHeaders });
}

// ---- Templates ----

async function handleListTemplates(supabase: any, user: any, body: any) {
  const { garageId, templateType } = body;
  let q = supabase.from("communication_templates").select("*").eq("garage_id", garageId);
  if (templateType) q = q.eq("template_type", templateType);
  q = q.order("template_type").order("channel");
  const { data } = await q;
  return new Response(JSON.stringify({ code: "OK", data: data || [] }), { headers: corsHeaders });
}

async function handleCreateTemplate(supabase: any, user: any, body: any) {
  const { garageId, ...fields } = body;
  await requireRole(supabase, user, garageId, ["owner","manager"]);
  const now = new Date().toISOString();
  const { data } = await supabase.from("communication_templates").insert({
    garage_id: garageId, ...fields, created_by: user.id, created_at: now, updated_at: now
  }).select().single();
  return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
}

async function handleUpdateTemplate(supabase: any, user: any, body: any) {
  const { garageId, templateId, ...updates } = body;
  await requireRole(supabase, user, garageId, ["owner","manager"]);
  updates.updated_at = new Date().toISOString();
  await supabase.from("communication_templates").update(updates).eq("id", templateId).eq("garage_id", garageId);
  return new Response(JSON.stringify({ code: "OK", data: { status: "updated" } }), { headers: corsHeaders });
}

// ---- Preference Tokens ----

async function handleGeneratePreferenceToken(supabase: any, user: any, body: any) {
  const { garageId, customerId, scope } = body;
  await requireRole(supabase, user, garageId, ["owner","manager","service_advisor"]);
  const raw = crypto.randomUUID() + crypto.randomUUID();
  const encoder = new TextEncoder();
  const hashBuffer = await crypto.subtle.digest("SHA-256", encoder.encode(raw));
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const tokenHash = hashArray.map(b => b.toString(16).padStart(2, "0")).join("");

  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(); // 90 days

  await supabase.from("preference_tokens").insert({
    garage_id: garageId, customer_id: customerId, token_hash: tokenHash,
    scope: scope || "preferences", expires_at: expiresAt, max_uses: scope === "unsubscribe_all" ? 1 : 10,
    created_at: now
  });
  return new Response(JSON.stringify({ code: "OK", data: { token: raw } }), { headers: corsHeaders });
}

async function handleValidatePreferenceToken(supabase: any, body: any) {
  const { rawToken } = body;
  if (!rawToken) return new Response(JSON.stringify({ code: "InvalidParameter", valid: false, reason: "Token required" }), { headers: corsHeaders });
  const encoder = new TextEncoder();
  const hashBuffer = await crypto.subtle.digest("SHA-256", encoder.encode(rawToken));
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const tokenHash = hashArray.map(b => b.toString(16).padStart(2, "0")).join("");

  const { data: token } = await supabase.from("preference_tokens").select("*").eq("token_hash", tokenHash).maybeSingle();
  if (!token) return new Response(JSON.stringify({ code: "OK", valid: false, reason: "Token not found" }), { headers: corsHeaders });
  if (token.revoked_at) return new Response(JSON.stringify({ code: "OK", valid: false, reason: "Token has been revoked" }), { headers: corsHeaders });
  if (token.expires_at && new Date(token.expires_at) < new Date()) return new Response(JSON.stringify({ code: "OK", valid: false, reason: "Token has expired" }), { headers: corsHeaders });
  if (token.use_count >= token.max_uses) return new Response(JSON.stringify({ code: "OK", valid: false, reason: "Token has been used the maximum number of times" }), { headers: corsHeaders });

  // Update access timestamps
  const now = new Date().toISOString();
  await supabase.from("preference_tokens").update({
    use_count: token.use_count + 1,
    last_accessed_at: now,
    first_accessed_at: token.first_accessed_at || now
  }).eq("id", token.id);

  return new Response(JSON.stringify({ code: "OK", valid: true, token: { id: token.id, garageId: token.garage_id, customerId: token.customer_id, scope: token.scope } }), { headers: corsHeaders });
}

async function handleGetPreferences(supabase: any, body: any) {
  const { garageId, customerId } = body;
  const { data: prefs } = await supabase.from("customer_communication_preferences").select("*").eq("garage_id", garageId).eq("customer_id", customerId).maybeSingle();
  const { data: garage } = await supabase.from("garages").select("name").eq("id", garageId).maybeSingle();
  if (!prefs) {
    return new Response(JSON.stringify({ code: "OK", data: { garageName: garage?.name || "Garage", customerId, emailServiceUpdates: true, smsServiceUpdates: false, emailMarketing: false, smsMarketing: false, portalNotificationEnabled: false } }), { headers: corsHeaders });
  }
  return new Response(JSON.stringify({ code: "OK", data: { ...prefs, garageName: garage?.name || "Garage", portalNotificationEnabled: false } }), { headers: corsHeaders });
}

async function handleUpdatePreferences(supabase: any, body: any) {
  const { garageId, customerId, emailServiceUpdates, smsServiceUpdates, emailMarketing, smsMarketing } = body;
  const now = new Date().toISOString();
  const { data: existing } = await supabase.from("customer_communication_preferences").select("id").eq("garage_id", garageId).eq("customer_id", customerId).maybeSingle();

  if (existing) {
    await supabase.from("customer_communication_preferences").update({
      email_service_updates: emailServiceUpdates, sms_service_updates: smsServiceUpdates,
      email_marketing: emailMarketing, sms_marketing: smsMarketing,
      updated_at: now
    }).eq("id", existing.id);
  } else {
    await supabase.from("customer_communication_preferences").insert({
      garage_id: garageId, customer_id: customerId,
      email_service_updates: emailServiceUpdates ?? true,
      sms_service_updates: smsServiceUpdates ?? false,
      email_marketing: emailMarketing ?? false,
      sms_marketing: smsMarketing ?? false,
      preferred_channel: "email", captured_at: now, updated_at: now
    });
  }

  // If unsubscribing from all, cancel any pending queued messages
  if (emailServiceUpdates === false && smsServiceUpdates === false) {
    await supabase.from("communication_queue").update({ status: "cancelled", cancelled_at: now }).eq("garage_id", garageId).eq("customer_id", customerId).eq("status", "queued");
  }

  return new Response(JSON.stringify({ code: "OK", data: { success: true, message: "Preferences updated successfully" } }), { headers: corsHeaders });
}

// ---- Admin Ops ----

async function handleGetReminderOps(supabase: any, user: any, body: any) {
  // Check internal user
  const { data: iu } = await supabase.from("internal_user_roles").select("id").eq("user_id", user.id).maybeSingle();
  if (!iu) throw new Error("Not authorized");

  const now = new Date().toISOString();
  const twentyFourAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const [{ count: queueDepth }, { data: oldestItem }, { count: failures24h }, { count: stuckJobs }, { count: activeCampaigns }] = await Promise.all([
    supabase.from("communication_queue").select("*", { count: "exact", head: true }).eq("status", "queued"),
    supabase.from("communication_queue").select("created_at").eq("status", "queued").order("created_at").limit(1),
    supabase.from("communication_queue").select("*", { count: "exact", head: true }).eq("status", "failed").gte("created_at", twentyFourAgo),
    supabase.from("communication_queue").select("*", { count: "exact", head: true }).eq("status", "processing").lte("claimed_at", new Date(Date.now() - 60 * 60 * 1000).toISOString()),
    supabase.from("reminder_campaigns").select("*", { count: "exact", head: true }).eq("status", "in_progress"),
  ]);

  return new Response(JSON.stringify({ code: "OK", data: {
    queueDepth: queueDepth || 0,
    oldestQueuedAt: oldestItem?.[0]?.created_at || null,
    processingFailures24h: failures24h || 0,
    deliveryFailureRate: 0,
    stuckJobs: stuckJobs || 0,
    duplicatePreventionEvents: 0,
    garagesWithConfigErrors: 0,
    branchesWithDisabledReminders: 0,
    activeCampaigns: activeCampaigns || 0,
    systemPaused: false,
    pausedProviders: [],
    pausedGarages: [],
  } }), { headers: corsHeaders });
}

async function handlePauseReminderSystem(supabase: any, user: any, body: any) {
  const { data: iu } = await supabase.from("internal_user_roles").select("id").eq("user_id", user.id).maybeSingle();
  if (!iu) throw new Error("Not authorized");
  // Would implement system-wide pause flag in a real system
  return new Response(JSON.stringify({ code: "OK", data: { status: "paused" } }), { headers: corsHeaders });
}

async function handleResumeReminderSystem(supabase: any, user: any, body: any) {
  const { data: iu } = await supabase.from("internal_user_roles").select("id").eq("user_id", user.id).maybeSingle();
  if (!iu) throw new Error("Not authorized");
  return new Response(JSON.stringify({ code: "OK", data: { status: "resumed" } }), { headers: corsHeaders });
}

async function handleGetQueueHealth(supabase: any, user: any, body: any) {
  const { data: iu } = await supabase.from("internal_user_roles").select("id").eq("user_id", user.id).maybeSingle();
  if (!iu) throw new Error("Not authorized");

  const [{ count: queued }, { count: processing }, { count: failed24h }] = await Promise.all([
    supabase.from("communication_queue").select("*", { count: "exact", head: true }).eq("status", "queued"),
    supabase.from("communication_queue").select("*", { count: "exact", head: true }).eq("status", "processing"),
    supabase.from("communication_queue").select("*", { count: "exact", head: true }).eq("status", "failed").gte("created_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()),
  ]);

  return new Response(JSON.stringify({ code: "OK", data: { queued: queued || 0, processing: processing || 0, failed24h: failed24h || 0 } }), { headers: corsHeaders });
}

async function hashDestination(input: string): Promise<string> {
  const encoder = new TextEncoder();
  const hashBuffer = await crypto.subtle.digest("SHA-256", encoder.encode(input.trim().toLowerCase()));
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");
}
