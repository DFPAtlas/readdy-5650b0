import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
};

const WORKSHOP_ROLES = ["owner", "manager", "service_advisor", "technician"];
const WRITE_ROLES = ["owner", "manager", "technician"];
const ADMIN_ROLES = ["owner", "manager"];
const PRICING_ROLES = ["owner", "manager", "service_advisor"];

const TRANSITIONS: Record<string, string[]> = {
  draft: ["ready_to_start", "cancelled"],
  ready_to_start: ["in_progress", "cancelled"],
  in_progress: ["paused", "awaiting_approval", "awaiting_parts", "quality_check", "cancelled"],
  paused: ["in_progress", "cancelled"],
  awaiting_approval: ["in_progress", "cancelled"],
  awaiting_parts: ["in_progress", "cancelled"],
  quality_check: ["in_progress", "ready", "cancelled"],
  ready: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

const TECH_TRANSITIONS: Record<string, string[]> = {
  ready_to_start: ["in_progress"],
  in_progress: ["paused", "awaiting_approval", "awaiting_parts", "quality_check"],
  paused: ["in_progress"],
  awaiting_approval: ["in_progress"],
  awaiting_parts: ["in_progress"],
  quality_check: ["in_progress"],
};

const ACTIVITY_TYPES = ["diagnosis", "inspection", "repair", "service", "road_test", "quality_control", "administration", "waiting_parts", "waiting_authorisation"];
const INSPECTION_CONDITIONS = ["pass", "advisory", "urgent", "not_checked", "not_applicable"];
const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp", "image/heic", "video/mp4", "video/quicktime", "video/webm"];
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic", "video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm" };

function ok(data: unknown) {
  return new Response(JSON.stringify({ code: "OK", data }), { status: 200, headers: corsHeaders });
}

function fail(message: string, status = 400) {
  return new Response(JSON.stringify({ code: "ServerError", message }), { status, headers: corsHeaders });
}

function decodeBase64(input: string): Uint8Array {
  let cleaned = input;
  if (cleaned.includes(",")) cleaned = cleaned.split(",")[1];
  const bin = atob(cleaned);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function mapJob(r: Record<string, unknown>): Record<string, unknown> {
  return {
    id: r.id,
    garageId: r.garage_id,
    jobNumber: r.job_number ?? null,
    title: r.title,
    status: r.status,
    priority: r.priority ?? "normal",
    customerReportedIssue: r.customer_reported_issue ?? null,
    currentMileage: r.current_mileage ?? null,
    bayId: r.bay_id ?? null,
    leadTechnicianMemberId: r.lead_technician_member_id ?? null,
    scheduledFor: r.scheduled_for ?? null,
    startedAt: r.started_at ?? null,
    completedAt: r.completed_at ?? null,
    customerName: r.customers?.name ?? null,
    vehicleRegistration: r.vehicles?.registration ?? null,
    vehicleMake: r.vehicles?.make ?? null,
    vehicleModel: r.vehicles?.model ?? null,
    vehicleYear: r.vehicles?.year ?? null,
    leadTechName: r.lead_tech?.display_name ?? null,
  };
}

function mapLabour(r: Record<string, unknown>): Record<string, unknown> {
  return {
    id: r.id,
    jobId: r.job_id,
    memberId: r.member_id,
    startedAt: r.started_at,
    endedAt: r.ended_at ?? null,
    durationMinutes: r.duration_minutes ?? null,
    entryType: r.entry_type,
    activityType: r.activity_type ?? "repair",
    notes: r.notes ?? null,
    memberName: r.member?.display_name ?? null,
  };
}

function mapInspection(r: Record<string, unknown>): Record<string, unknown> {
  return {
    id: r.id,
    jobId: r.job_id,
    templateId: r.template_id,
    status: r.status,
    mileage: r.mileage ?? null,
    customerShareStatus: r.customer_share_status ?? "not_shared",
    versionNumber: r.version_number ?? 1,
    startedAt: r.started_at,
    completedAt: r.completed_at ?? null,
    templateName: r.template?.name ?? null,
  };
}

async function signMedia(supabase: any, rows: Array<Record<string, unknown>>) {
  return Promise.all(rows.map(async (m) => {
    let signedUrl: string | null = null;
    if (m.storage_path) {
      try {
        const { data } = await supabase.storage.from("inspection-media").createSignedUrl(m.storage_path, 180);
        signedUrl = data?.signedUrl ?? null;
      } catch { /* signed url optional */ }
    }
    return {
      id: m.id,
      inspectionId: m.inspection_id,
      jobId: m.job_id,
      mediaType: m.media_type,
      mimeType: m.mime_type,
      sizeBytes: m.size_bytes,
      caption: m.caption ?? null,
      customerVisible: m.customer_visible,
      createdAt: m.created_at,
      signedUrl,
    };
  }));
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
  if (req.method !== "POST") return fail("POST only", 405);

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } },
    );

    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) return fail("Unauthenticated", 401);

    const body = await req.json();
    const action: string = body.action ?? "";

    const { data: membership } = await supabase.from("garage_members")
      .select("*").eq("user_id", user.id).eq("status", "active").maybeSingle();
    if (!membership) return fail("No active garage membership", 403);

    const garageId: string = membership.garage_id;
    const role: string = membership.role;
    const memberId: string = membership.id;
    const iso = new Date().toISOString();

    const isWorkshop = WORKSHOP_ROLES.includes(role);
    const canWrite = WRITE_ROLES.includes(role);
    const isAdmin = ADMIN_ROLES.includes(role);

    function requireWorkshop() {
      if (!isWorkshop) throw new Error("Technician workspace access not permitted for your role");
    }
    function requireWrite() {
      if (!canWrite) throw new Error("Workshop write access not permitted for your role");
    }
    function requireAdmin() {
      if (!isAdmin) throw new Error("Owner or manager access required");
    }

    // Resolve accessible jobs for the member (technicians see only their assigned jobs)
    function jobQuery() {
      let q = supabase.from("jobs")
        .select("*, customers(name), vehicles(registration,make,model,year), lead_tech:garage_members!jobs_lead_technician_member_id_fkey(display_name)")
        .eq("garage_id", garageId);
      if (role === "technician") q = q.eq("lead_technician_member_id", memberId);
      return q;
    }

    // ---------- GET WORKSPACE ----------
    if (action === "get_workspace") {
      requireWorkshop();
      const { data: jobs } = await jobQuery().order("scheduled_for", { ascending: true });
      const all = (jobs ?? []).map(mapJob);
      const todayStr = new Date().toISOString().slice(0, 10);

      // Active timer for this member
      const { data: activeTimerRow } = await supabase.from("job_labour_entries")
        .select("*, member:garage_members!job_labour_entries_member_id_fkey(display_name)")
        .eq("member_id", memberId).is("ended_at", null).maybeSingle();

      // Inspections in progress for accessible jobs
      const jobIds = all.map((j: any) => j.id);
      let inspectionsInProgress: string[] = [];
      if (jobIds.length) {
        const { data: inspRows } = await supabase.from("job_inspections")
          .select("job_id").eq("garage_id", garageId).eq("status", "in_progress").in("job_id", jobIds);
        inspectionsInProgress = (inspRows ?? []).map((x: any) => x.job_id);
      }

      // Announcements (best-effort)
      let announcements: any[] = [];
      try {
        const { data: ann } = await supabase.from("garage_announcements")
          .select("id, title, body, created_at").eq("garage_id", garageId).eq("is_active", true)
          .order("created_at", { ascending: false }).limit(5);
        announcements = (ann ?? []).map((a: any) => ({ id: a.id, title: a.title, body: a.body, createdAt: a.created_at }));
      } catch { /* table may not exist */ }

      const todayJobs = all.filter((j: any) => j.scheduledFor?.slice(0, 10) === todayStr || j.startedAt?.slice(0, 10) === todayStr);
      const inProgress = all.filter((j: any) => ["in_progress", "paused", "quality_check"].includes(j.status));
      const awaitingParts = all.filter((j: any) => j.status === "awaiting_parts");
      const awaitingAuth = all.filter((j: any) => j.status === "awaiting_approval");
      const inspectionsNeeded = all.filter((j: any) => inspectionsInProgress.includes(j.id));
      const recentlyCompleted = all.filter((j: any) => j.status === "completed");

      return ok({
        jobs: all,
        todayJobs, inProgress, awaitingParts, awaitingAuth, inspectionsNeeded, recentlyCompleted,
        activeTimer: activeTimerRow ? mapLabour(activeTimerRow) : null,
        announcements,
        stats: {
          today: todayJobs.length,
          inProgress: inProgress.length,
          awaitingParts: awaitingParts.length,
          awaitingAuth: awaitingAuth.length,
          inspections: inspectionsNeeded.length,
        },
      });
    }

    // ---------- GET JOB WORKSPACE ----------
    if (action === "get_job_workspace") {
      requireWorkshop();
      const jobId = body.jobId;
      if (!jobId) throw new Error("jobId required");

      const { data: job } = await jobQuery().eq("id", jobId).maybeSingle();
      if (!job) return fail("Job not found or access denied", 404);

      const [tasks, labour, notes, inspections, findings, parts, media, timeline, corrections] = await Promise.all([
        supabase.from("job_tasks").select("*, assigned:garage_members!job_tasks_assigned_member_id_fkey(display_name)").eq("garage_id", garageId).eq("job_id", jobId).order("sort_order"),
        supabase.from("job_labour_entries").select("*, member:garage_members!job_labour_entries_member_id_fkey(display_name)").eq("garage_id", garageId).eq("job_id", jobId).order("started_at", { ascending: false }),
        supabase.from("job_notes").select("*, author:garage_members!job_notes_author_user_id_fkey(display_name)").eq("garage_id", garageId).eq("job_id", jobId).is("deleted_at", null).order("created_at", { ascending: false }),
        supabase.from("job_inspections").select("*, template:inspection_templates(name)").eq("garage_id", garageId).eq("job_id", jobId).order("created_at", { ascending: false }),
        supabase.from("job_findings").select("*").eq("garage_id", garageId).eq("job_id", jobId).order("created_at", { ascending: false }),
        supabase.from("job_parts").select("*, part:parts(sku,name), supplier:suppliers(name)").eq("garage_id", garageId).eq("job_id", jobId).order("created_at", { ascending: false }),
        supabase.from("inspection_media").select("*").eq("garage_id", garageId).eq("job_id", jobId).is("deleted_at", null).order("created_at", { ascending: false }),
        supabase.from("job_status_events").select("*").eq("garage_id", garageId).eq("job_id", jobId).order("created_at", { ascending: false }).limit(100),
        supabase.from("time_correction_requests").select("*").eq("garage_id", garageId).eq("job_id", jobId).order("created_at", { ascending: false }),
      ]);

      const mediaSigned = await signMedia(supabase, media?.data ?? []);

      return ok({
        job: mapJob(job),
        tasks: (tasks.data ?? []).map((t: any) => ({ id: t.id, title: t.title, description: t.description, status: t.status, assignedMemberName: t.assigned?.display_name ?? null, sortOrder: t.sort_order })),
        labour: (labour.data ?? []).map(mapLabour),
        notes: (notes.data ?? []).map((n: any) => ({ id: n.id, noteType: n.note_type, body: n.body, customerVisible: n.customer_visible, authorName: n.author?.display_name ?? null, createdAt: n.created_at })),
        inspections: (inspections.data ?? []).map(mapInspection),
        findings: (findings.data ?? []).map((f: any) => ({ id: f.id, title: f.title, description: f.description, severity: f.severity, recommendedAction: f.recommended_action, status: f.status, customerVisible: f.customer_visible, createdAt: f.created_at })),
        parts: (parts.data ?? []).map((p: any) => ({ id: p.id, partId: p.part_id, descriptionSnapshot: p.description_snapshot, status: p.status, quantityRequiredMilli: p.quantity_required_milli, quantityIssuedMilli: p.quantity_issued_milli, quantityReturnedMilli: p.quantity_returned_milli, partSku: p.part?.sku ?? null, partName: p.part?.name ?? null, supplierName: p.supplier?.name ?? null })),
        media: mediaSigned,
        timeline: (timeline.data ?? []).map((e: any) => ({ id: e.id, eventType: e.event_type, fromStatus: e.from_status, toStatus: e.to_status, safeMetadata: e.safe_metadata, createdAt: e.created_at })),
        corrections: (corrections.data ?? []).map((c: any) => ({ id: c.id, labourEntryId: c.labour_entry_id, status: c.status, reason: c.reason, originalDurationMinutes: c.original_duration_minutes, requestedDurationMinutes: c.requested_duration_minutes, originalActivityType: c.original_activity_type, requestedActivityType: c.requested_activity_type, reviewNote: c.review_note, createdAt: c.created_at })),
      });
    }

    // ---------- TRANSITION STATUS ----------
    if (action === "transition_status") {
      requireWorkshop();
      const jobId = body.jobId;
      const newStatus = body.newStatus;
      const note = body.note ?? null;
      if (!jobId || !newStatus) throw new Error("jobId and newStatus required");

      if (!canWrite && role !== "service_advisor") throw new Error("Permission denied for status change");
      if (!["owner", "manager", "technician"].includes(role)) throw new Error("Permission denied for status change");

      const { data: job } = await supabase.from("jobs").select("*").eq("id", jobId).eq("garage_id", garageId).maybeSingle();
      if (!job) return fail("Job not found", 404);
      const current: string = job.status;

      let allowed: string[] = [];
      if (role === "technician") allowed = TECH_TRANSITIONS[current] ?? [];
      else allowed = TRANSITIONS[current] ?? [];

      if (!allowed.includes(newStatus)) throw new Error(`Invalid status transition: ${current} -> ${newStatus}`);

      // Technicians must not complete jobs or mark ready
      if (role === "technician" && ["ready", "completed"].includes(newStatus)) throw new Error("Technicians cannot mark a job ready or completed");
      // Only owner/manager can complete
      if (newStatus === "completed" && !isAdmin) throw new Error("Only owner or manager can complete a job");
      // Exceptional statuses need a note
      if (["awaiting_parts", "awaiting_approval", "cancelled"].includes(newStatus) && !note) throw new Error("A note is required for this status change");

      const updates: Record<string, unknown> = { status: newStatus, updated_at: iso };
      if (newStatus === "in_progress" && !job.started_at) updates.started_at = iso;
      if (newStatus === "paused") updates.paused_at = iso;
      if (newStatus === "ready") updates.ready_at = iso;
      if (newStatus === "completed") updates.completed_at = iso;
      if (newStatus === "cancelled") { updates.cancelled_at = iso; updates.cancellation_reason = note; }

      await supabase.from("jobs").update(updates).eq("id", jobId).eq("garage_id", garageId);

      await supabase.from("job_status_events").insert({
        garage_id: garageId, job_id: jobId, actor_user_id: user.id,
        event_type: "status_changed", from_status: current, to_status: newStatus,
        safe_metadata: note ? { note } : null, created_at: iso,
      });

      return ok({ status: newStatus });
    }

    // ---------- TIMER ----------
    if (action === "start_timer" || action === "stop_timer" || action === "pause_timer") {
      requireWrite();
      const jobId = body.jobId;
      const notes = body.notes ?? null;
      const activityType = body.activityType ?? "repair";
      if (!jobId) throw new Error("jobId required");
      if (!ACTIVITY_TYPES.includes(activityType)) throw new Error("Invalid activity type");

      const { data: job } = await supabase.from("jobs").select("*").eq("id", jobId).eq("garage_id", garageId).maybeSingle();
      if (!job) return fail("Job not found", 404);

      if (action === "start_timer") {
        if (["completed", "cancelled"].includes(job.status)) throw new Error("Cannot start timer on a completed or cancelled job");
        const { data: active } = await supabase.from("job_labour_entries").select("id").eq("member_id", memberId).is("ended_at", null).maybeSingle();
        if (active) await supabase.from("job_labour_entries").update({ ended_at: iso, updated_at: iso }).eq("id", active.id);

        const { data: created } = await supabase.from("job_labour_entries").insert({
          garage_id: garageId, job_id: jobId, member_id: memberId, started_at: iso,
          entry_type: "timer", activity_type: activityType, notes, created_at: iso, updated_at: iso,
        }).select().single();

        await supabase.from("job_status_events").insert({ garage_id: garageId, job_id: jobId, actor_user_id: user.id, event_type: "timer_started", safe_metadata: { activity_type: activityType }, created_at: iso });
        return ok({ entryId: created.id, startedAt: iso });
      }

      if (action === "stop_timer" || action === "pause_timer") {
        const { data: active } = await supabase.from("job_labour_entries").select("*").eq("member_id", memberId).eq("job_id", jobId).is("ended_at", null).maybeSingle();
        if (!active) throw new Error("No active timer found for this job");
        const start = new Date(active.started_at).getTime();
        const end = new Date(iso).getTime();
        const duration = Math.max(0, Math.round((end - start) / 60000));
        await supabase.from("job_labour_entries").update({ ended_at: iso, duration_minutes: duration, updated_at: iso }).eq("id", active.id);
        await supabase.from("job_status_events").insert({ garage_id: garageId, job_id: jobId, actor_user_id: user.id, event_type: action === "stop_timer" ? "timer_stopped" : "timer_paused", safe_metadata: { duration_minutes: duration, activity_type: active.activity_type }, created_at: iso });
        return ok({ entryId: active.id, durationMinutes: duration, paused: action === "pause_timer" });
      }
    }

    // ---------- TIME CORRECTIONS ----------
    if (action === "request_correction") {
      requireWrite();
      const jobId = body.jobId;
      const labourEntryId = body.labourEntryId;
      const reason = body.reason;
      const requestedDurationMinutes = body.requestedDurationMinutes;
      const requestedActivityType = body.requestedActivityType;
      if (!jobId || !labourEntryId || !reason || !requestedDurationMinutes) throw new Error("jobId, labourEntryId, reason and requestedDurationMinutes required");

      const { data: entry } = await supabase.from("job_labour_entries").select("*").eq("id", labourEntryId).eq("garage_id", garageId).eq("job_id", jobId).maybeSingle();
      if (!entry) throw new Error("Labour entry not found");

      const { data: created } = await supabase.from("time_correction_requests").insert({
        garage_id: garageId, job_id: jobId, labour_entry_id: labourEntryId,
        requested_by_user_id: user.id, reason,
        original_duration_minutes: entry.duration_minutes ?? null,
        requested_duration_minutes: requestedDurationMinutes,
        original_activity_type: entry.activity_type ?? "repair",
        requested_activity_type: requestedActivityType ?? entry.activity_type ?? "repair",
        status: "pending", created_at: iso, updated_at: iso,
      }).select().single();

      await supabase.from("job_status_events").insert({ garage_id: garageId, job_id: jobId, actor_user_id: user.id, event_type: "time_correction_requested", safe_metadata: { correction_id: created.id }, created_at: iso });
      return ok({ correctionId: created.id });
    }

    if (action === "decide_correction") {
      requireAdmin();
      const correctionId = body.correctionId;
      const decision = body.decision; // approved | rejected
      const reviewNote = body.reviewNote ?? null;
      if (!correctionId || !["approved", "rejected"].includes(decision)) throw new Error("correctionId and valid decision required");

      const { data: corr } = await supabase.from("time_correction_requests").select("*").eq("id", correctionId).eq("garage_id", garageId).maybeSingle();
      if (!corr) throw new Error("Correction request not found");
      if (corr.status !== "pending") throw new Error("Correction already decided");

      await supabase.from("time_correction_requests").update({
        status: decision, reviewed_by_user_id: user.id, reviewed_at: iso, review_note: reviewNote, updated_at: iso,
      }).eq("id", correctionId);

      if (decision === "approved") {
        await supabase.from("job_labour_entries").update({
          duration_minutes: corr.requested_duration_minutes,
          activity_type: corr.requested_activity_type ?? corr.original_activity_type ?? "repair",
          entry_type: "corrected", corrected_at: iso, corrected_by_user_id: user.id,
          correction_reason: corr.reason, updated_at: iso,
        }).eq("id", corr.labour_entry_id);
      }

      await supabase.from("job_status_events").insert({ garage_id: garageId, job_id: corr.job_id, actor_user_id: user.id, event_type: decision === "approved" ? "time_correction_approved" : "time_correction_rejected", safe_metadata: { correction_id: correctionId, review_note: reviewNote }, created_at: iso });
      return ok({ status: decision });
    }

    // ---------- INSPECTIONS ----------
    if (action === "start_inspection") {
      requireWrite();
      const jobId = body.jobId;
      const templateId = body.templateId;
      const mileage = body.mileage ?? null;
      if (!jobId || !templateId) throw new Error("jobId and templateId required");

      const { data: job } = await supabase.from("jobs").select("id").eq("id", jobId).eq("garage_id", garageId).maybeSingle();
      if (!job) return fail("Job not found", 404);

      const { data: insp } = await supabase.from("job_inspections").insert({
        garage_id: garageId, job_id: jobId, template_id: templateId, status: "in_progress",
        mileage, started_by_user_id: user.id, started_at: iso, version_number: 1, created_at: iso, updated_at: iso,
      }).select().single();

      await supabase.from("job_status_events").insert({ garage_id: garageId, job_id: jobId, actor_user_id: user.id, event_type: "inspection_started", safe_metadata: { inspection_id: insp.id, template_id: templateId }, created_at: iso });
      return ok({ inspectionId: insp.id });
    }

    if (action === "respond_inspection") {
      requireWrite();
      const inspectionId = body.inspectionId;
      const responseId = body.responseId;
      const condition = body.condition;
      const technicianNote = body.technicianNote ?? null;
      const recommendedWork = body.recommendedWork ?? null;
      const estimatedLabourMinutes = body.estimatedLabourMinutes ?? null;
      const estimatedPartsMinor = body.estimatedPartsMinor ?? null;
      if (!inspectionId || !responseId) throw new Error("inspectionId and responseId required");
      if (!INSPECTION_CONDITIONS.includes(condition)) throw new Error("Invalid condition");

      const { data: insp } = await supabase.from("job_inspections").select("*").eq("id", inspectionId).eq("garage_id", garageId).maybeSingle();
      if (!insp) throw new Error("Inspection not found");
      if (insp.status !== "in_progress" && insp.status !== "reopened") throw new Error("Inspection is not editable");

      await supabase.from("job_inspection_responses").upsert({
        inspection_id: inspectionId, garage_id: garageId, template_item_id: responseId,
        condition, technician_note: technicianNote, recommended_work: recommendedWork,
        estimated_labour_minutes: estimatedLabourMinutes, estimated_parts_minor: estimatedPartsMinor,
        updated_by_user_id: user.id, updated_at: iso,
      }, { onConflict: "inspection_id,template_item_id" });

      return ok({ saved: true });
    }

    if (action === "complete_inspection") {
      requireWrite();
      const inspectionId = body.inspectionId;
      if (!inspectionId) throw new Error("inspectionId required");

      const { data: insp } = await supabase.from("job_inspections").select("*").eq("id", inspectionId).eq("garage_id", garageId).maybeSingle();
      if (!insp) throw new Error("Inspection not found");
      if (["completed"].includes(insp.status)) throw new Error("Inspection already completed");

      const { data: items } = await supabase.from("inspection_template_items").select("id").eq("template_id", insp.template_id).eq("is_required", true);
      const requiredIds = (items ?? []).map((x: any) => x.id);
      const { data: responses } = await supabase.from("job_inspection_responses").select("template_item_id, condition").eq("inspection_id", inspectionId);
      const answered = (responses ?? []).filter((r: any) => r.condition && r.condition !== "not_checked").map((r: any) => r.template_item_id);
      const missing = requiredIds.filter((id: string) => !answered.includes(id));
      if (missing.length > 0) throw new Error(`${missing.length} required item(s) not yet answered`);

      const snapshot = {
        version: (insp.version_number ?? 1),
        completed_at: iso,
        completed_by_user_id: user.id,
        mileage: insp.mileage ?? null,
        responses: (responses ?? []),
      };

      const { data: updated } = await supabase.from("job_inspections").update({
        status: "completed", completed_by_user_id: user.id, completed_at: iso,
        snapshot_jsonb: snapshot, updated_at: iso,
      }).eq("id", inspectionId).select().single();

      await supabase.from("job_status_events").insert({ garage_id: garageId, job_id: insp.job_id, actor_user_id: user.id, event_type: "inspection_completed", safe_metadata: snapshot, created_at: iso });
      return ok({ inspectionId: updated.id, snapshot });
    }

    if (action === "reopen_inspection") {
      requireAdmin();
      const inspectionId = body.inspectionId;
      const reason = body.reason ?? null;
      if (!inspectionId) throw new Error("inspectionId required");

      const { data: insp } = await supabase.from("job_inspections").select("*").eq("id", inspectionId).eq("garage_id", garageId).maybeSingle();
      if (!insp) throw new Error("Inspection not found");

      const newVersion = (insp.version_number ?? 1) + 1;
      await supabase.from("job_inspections").update({ status: "reopened", version_number: newVersion, updated_at: iso }).eq("id", inspectionId);
      await supabase.from("job_status_events").insert({ garage_id: garageId, job_id: insp.job_id, actor_user_id: user.id, event_type: "inspection_reopened", safe_metadata: { inspection_id: inspectionId, reason, previous_version: insp.version_number ?? 1 }, created_at: iso });
      return ok({ inspectionId, versionNumber: newVersion });
    }

    if (action === "share_inspection") {
      requireAdmin();
      const inspectionId = body.inspectionId;
      if (!inspectionId) throw new Error("inspectionId required");

      const { data: insp } = await supabase.from("job_inspections").select("*").eq("id", inspectionId).eq("garage_id", garageId).maybeSingle();
      if (!insp) throw new Error("Inspection not found");
      if (insp.status !== "completed") throw new Error("Only completed inspections can be shared");

      await supabase.from("job_inspections").update({ customer_share_status: "shared", updated_at: iso }).eq("id", inspectionId);
      await supabase.from("job_status_events").insert({ garage_id: garageId, job_id: insp.job_id, actor_user_id: user.id, event_type: "inspection_shared", safe_metadata: { inspection_id: inspectionId }, created_at: iso });
      return ok({ status: "shared" });
    }

    // ---------- INSPECTION RESPONSES LIST ----------
    if (action === "get_inspection_responses") {
      requireWorkshop();
      const inspectionId = body.inspectionId;
      if (!inspectionId) throw new Error("inspectionId required");
      const { data: insp } = await supabase.from("job_inspections").select("*").eq("id", inspectionId).eq("garage_id", garageId).maybeSingle();
      if (!insp) return fail("Inspection not found", 404);

      const { data: responses } = await supabase.from("job_inspection_responses")
        .select("*, item:inspection_template_items(label,section_name,response_type,is_required,help_text)")
        .eq("garage_id", garageId).eq("inspection_id", inspectionId).order("updated_at", { ascending: false });

      const media = await signMedia(supabase, ((await supabase.from("inspection_media").select("*").eq("garage_id", garageId).eq("inspection_id", inspectionId).is("deleted_at", null).order("created_at", { ascending: false })).data ?? []));

      return ok({
        inspection: mapInspection(insp),
        responses: (responses ?? []).map((r: any) => ({
          id: r.id, templateItemId: r.template_item_id, condition: r.condition, technicianNote: r.technician_note,
          recommendedWork: r.recommended_work, estimatedLabourMinutes: r.estimated_labour_minutes, estimatedPartsMinor: r.estimated_parts_minor,
          itemLabel: r.item?.label ?? null, itemSection: r.item?.section_name ?? null, itemResponseType: r.item?.response_type ?? null, itemIsRequired: r.item?.is_required ?? false, itemHelpText: r.item?.help_text ?? null,
        })),
        media,
      });
    }

    // ---------- MEDIA ----------
    if (action === "upload_media") {
      requireWrite();
      const inspectionId = body.inspectionId;
      const jobId = body.jobId;
      const fileBase64 = body.fileBase64;
      const mimeType = body.mimeType;
      const caption = body.caption ?? null;
      const customerVisible = body.customerVisible ?? false;
      if (!inspectionId || !jobId || !fileBase64 || !mimeType) throw new Error("inspectionId, jobId, fileBase64 and mimeType required");
      if (!ALLOWED_MIME.includes(mimeType)) throw new Error("Unsupported file type");

      const { data: insp } = await supabase.from("job_inspections").select("id").eq("id", inspectionId).eq("garage_id", garageId).maybeSingle();
      if (!insp) return fail("Inspection not found", 404);

      const bytes = decodeBase64(fileBase64);
      if (bytes.length === 0) throw new Error("Empty file");
      if (bytes.length > 50 * 1024 * 1024) throw new Error("File too large (max 50MB)");

      const ext = EXT[mimeType] ?? "bin";
      const path = `${garageId}/inspections/${inspectionId}/${crypto.randomUUID()}.${ext}`;

      const { error: upErr } = await supabase.storage.from("inspection-media").upload(path, bytes, { contentType: mimeType, upsert: false });
      if (upErr) throw new Error("Upload failed: " + upErr.message);

      const { data: created } = await supabase.from("inspection_media").insert({
        garage_id: garageId, inspection_id: inspectionId, job_id: jobId, uploaded_by_user_id: user.id,
        media_type: mimeType.startsWith("video") ? "video" : "photo", storage_path: path, mime_type: mimeType,
        size_bytes: bytes.length, caption, customer_visible: customerVisible, created_at: iso,
      }).select().single();

      await supabase.from("job_status_events").insert({ garage_id: garageId, job_id: jobId, actor_user_id: user.id, event_type: "media_uploaded", safe_metadata: { media_id: created.id, inspection_id: inspectionId }, created_at: iso });

      const signed = await signMedia(supabase, [created]);
      return ok({ media: signed[0] });
    }

    if (action === "delete_media") {
      requireWrite();
      const mediaId = body.mediaId;
      if (!mediaId) throw new Error("mediaId required");
      const { data: media } = await supabase.from("inspection_media").select("*").eq("id", mediaId).eq("garage_id", garageId).maybeSingle();
      if (!media) throw new Error("Media not found");

      try { await supabase.storage.from("inspection-media").remove([media.storage_path]); } catch { /* ignore storage removal errors */ }
      await supabase.from("inspection_media").update({ deleted_at: iso }).eq("id", mediaId);
      await supabase.from("job_status_events").insert({ garage_id: garageId, job_id: media.job_id, actor_user_id: user.id, event_type: "media_deleted", safe_metadata: { media_id: mediaId }, created_at: iso });
      return ok({ deleted: true });
    }

    // ---------- PARTS USAGE ----------
    if (["mark_part_fitted", "return_part", "report_part_issue", "request_part"].includes(action)) {
      requireWrite();
      const jobId = body.jobId;
      const jobPartId = body.jobPartId;
      const quantityMilli = body.quantityMilli ?? 1000;
      const reason = body.reason ?? null;
      if (!jobId) throw new Error("jobId required");

      const { data: job } = await supabase.from("jobs").select("id").eq("id", jobId).eq("garage_id", garageId).maybeSingle();
      if (!job) return fail("Job not found", 404);

      if (action === "request_part") {
        const descriptionSnapshot = body.descriptionSnapshot ?? "Additional part";
        const { data: created } = await supabase.from("job_parts").insert({
          garage_id: garageId, job_id: jobId, description_snapshot: descriptionSnapshot,
          status: "requested", quantity_required_milli: quantityMilli,
          unit_cost_minor: 0, unit_sale_price_minor: 0, vat_rate_basis_points: 2000,
          requested_by_user_id: user.id, created_at: iso, updated_at: iso,
        }).select().single();
        await supabase.from("job_status_events").insert({ garage_id: garageId, job_id: jobId, actor_user_id: user.id, event_type: "part_requested", safe_metadata: { job_part_id: created.id, description: descriptionSnapshot }, created_at: iso });
        return ok({ jobPartId: created.id });
      }

      if (!jobPartId) throw new Error("jobPartId required");
      const { data: jp } = await supabase.from("job_parts").select("*").eq("id", jobPartId).eq("garage_id", garageId).eq("job_id", jobId).maybeSingle();
      if (!jp) throw new Error("Job part not found");

      if (action === "mark_part_fitted") {
        await supabase.from("job_parts").update({ status: "fitted", quantity_issued_milli: jp.quantity_issued_milli + quantityMilli, status_updated_at: iso, updated_at: iso }).eq("id", jobPartId);
        await supabase.from("job_status_events").insert({ garage_id: garageId, job_id: jobId, actor_user_id: user.id, event_type: "part_fitted", safe_metadata: { job_part_id: jobPartId, quantity_milli: quantityMilli }, created_at: iso });
      } else if (action === "return_part") {
        await supabase.from("job_parts").update({ status: "returned", quantity_returned_milli: jp.quantity_returned_milli + quantityMilli, status_updated_at: iso, updated_at: iso }).eq("id", jobPartId);
        await supabase.from("job_status_events").insert({ garage_id: garageId, job_id: jobId, actor_user_id: user.id, event_type: "part_returned", safe_metadata: { job_part_id: jobPartId, quantity_milli: quantityMilli }, created_at: iso });
      } else if (action === "report_part_issue") {
        if (!reason) throw new Error("reason required for part issue");
        await supabase.from("job_parts").update({ status: "returned", status_updated_at: iso, updated_at: iso }).eq("id", jobPartId);
        await supabase.from("job_status_events").insert({ garage_id: garageId, job_id: jobId, actor_user_id: user.id, event_type: "part_issue_reported", safe_metadata: { job_part_id: jobPartId, reason }, created_at: iso });
      }

      return ok({ status: "ok" });
    }

    // ---------- TEMPLATES ----------
    if (action === "list_templates") {
      requireWorkshop();
      const { data: templates } = await supabase.from("inspection_templates").select("*").eq("garage_id", garageId).eq("is_active", true).order("name");
      const { data: sections } = await supabase.from("inspection_template_sections").select("*").eq("garage_id", garageId).order("sort_order");
      const { data: items } = await supabase.from("inspection_template_items").select("*").eq("garage_id", garageId).order("sort_order");
      return ok({
        templates: (templates ?? []).map((t: any) => ({ id: t.id, name: t.name, description: t.description, isDefault: t.is_default, createdAt: t.created_at })),
        sections: (sections ?? []).map((s: any) => ({ id: s.id, templateId: s.template_id, name: s.name, sortOrder: s.sort_order })),
        items: (items ?? []).map((i: any) => ({ id: i.id, templateId: i.template_id, sectionId: i.section_id, sectionName: i.section_name, label: i.label, helpText: i.help_text, responseType: i.response_type, isRequired: i.is_required, sortOrder: i.sort_order })),
      });
    }

    if (action === "create_template" || action === "update_template") {
      requireAdmin();
      const name = body.name;
      const description = body.description ?? null;
      const sections = body.sections ?? []; // [{ id?, name, sortOrder, items: [{ id?, label, helpText?, responseType, isRequired?, sortOrder }] }]
      if (action === "create_template" && !name) throw new Error("name required");

      let templateId = body.templateId ?? null;
      if (action === "create_template") {
        const { data: t } = await supabase.from("inspection_templates").insert({
          garage_id: garageId, name, description, is_active: true, is_default: false, created_by_user_id: user.id, created_at: iso, updated_at: iso,
        }).select().single();
        templateId = t.id;
      } else {
        if (!templateId) throw new Error("templateId required");
        await supabase.from("inspection_templates").update({ name, description, updated_at: iso }).eq("id", templateId).eq("garage_id", garageId);
      }

      if (sections.length > 0) {
        for (const s of sections) {
          let sectionId = s.id ?? null;
          if (!s.id) {
            const { data: sec } = await supabase.from("inspection_template_sections").insert({ garage_id: garageId, template_id: templateId, name: s.name, sort_order: s.sortOrder ?? 0, created_at: iso, updated_at: iso }).select().single();
            sectionId = sec.id;
          } else {
            await supabase.from("inspection_template_sections").update({ name: s.name, sort_order: s.sortOrder ?? 0, updated_at: iso }).eq("id", s.id).eq("garage_id", garageId);
          }
          for (const it of s.items ?? []) {
            const itemPayload = {
              garage_id: garageId, template_id: templateId, section_id: sectionId, section_name: s.name,
              label: it.label, help_text: it.helpText ?? null, response_type: it.responseType ?? "condition",
              is_required: it.isRequired ?? false, sort_order: it.sortOrder ?? 0,
            };
            if (it.id) {
              await supabase.from("inspection_template_items").update({ ...itemPayload, updated_at: iso }).eq("id", it.id).eq("garage_id", garageId);
            } else {
              await supabase.from("inspection_template_items").insert({ ...itemPayload, created_at: iso, updated_at: iso });
            }
          }
        }
      }

      return ok({ templateId });
    }

    if (action === "delete_template") {
      requireAdmin();
      const templateId = body.templateId;
      if (!templateId) throw new Error("templateId required");
      await supabase.from("inspection_templates").update({ is_active: false, updated_at: iso }).eq("id", templateId).eq("garage_id", garageId);
      return ok({ deleted: true });
    }

    // ---------- INSPECTION -> ESTIMATE ----------
    if (action === "convert_to_estimate") {
      requireWorkshop();
      const inspectionId = body.inspectionId;
      const responseId = body.responseId;
      if (!inspectionId || !responseId) throw new Error("inspectionId and responseId required");

      const { data: insp } = await supabase.from("job_inspections").select("*").eq("id", inspectionId).eq("garage_id", garageId).maybeSingle();
      if (!insp) throw new Error("Inspection not found");

      const { data: resp } = await supabase.from("job_inspection_responses").select("*, item:inspection_template_items(label)").eq("id", responseId).eq("garage_id", garageId).eq("inspection_id", inspectionId).maybeSingle();
      if (!resp) throw new Error("Inspection response not found");
      if (!["advisory", "urgent"].includes(resp.condition)) throw new Error("Only advisory or urgent items can be converted");

      const { data: existingLink } = await supabase.from("inspection_estimate_links").select("id").eq("inspection_response_id", responseId).maybeSingle();
      if (existingLink) throw new Error("This item has already been converted to an estimate");

      // Find or create a draft quote for the job
      let { data: quote } = await supabase.from("quotes").select("*").eq("garage_id", garageId).eq("job_id", insp.job_id).eq("status", "draft").order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (!quote) {
        const { data: job } = await supabase.from("jobs").select("customer_id, vehicle_id, title, job_number").eq("id", insp.job_id).eq("garage_id", garageId).maybeSingle();
        if (!job) throw new Error("Job not found");
        const year = new Date().getFullYear();
        const { count } = await supabase.from("quotes").select("id", { count: "exact", head: true }).eq("garage_id", garageId);
        const quoteNumber = `Q-${year}-${((count ?? 0) + 1).toString().padStart(6, "0")}`;
        const { data: created } = await supabase.from("quotes").insert({
          garage_id: garageId, quote_number: quoteNumber, job_id: insp.job_id,
          customer_id: job.customer_id, vehicle_id: job.vehicle_id,
          title: `Inspection findings — ${job.job_number ?? ""}`.trim(), status: "draft",
          approval_mode: "item_selectable", version_number: 1, created_by_user_id: user.id, created_at: iso, updated_at: iso,
        }).select().single();
        quote = created;
      }

      const description = resp.recommended_work || `Inspection finding: ${resp.item?.label ?? "Item"}`;
      const isLabour = (resp.estimated_labour_minutes ?? 0) > 0;
      const qtyMilli = isLabour ? Math.round((resp.estimated_labour_minutes / 60) * 1000) : 1000;
      const unitPriceMinor = isLabour ? 0 : (resp.estimated_parts_minor ?? 0);
      const lineNet = isLabour ? 0 : (resp.estimated_parts_minor ?? 0);
      const lineVat = Math.round(lineNet * 2000 / 10000);
      const lineGross = lineNet + lineVat;

      const { data: line } = await supabase.from("quote_line_items").insert({
        garage_id: garageId, quote_id: quote.id, line_type: isLabour ? "labour" : "service",
        category: "recommended", customer_choice: "selectable", description,
        quantity_milli: qtyMilli, unit: isLabour ? "hours" : "each", unit_price_minor: unitPriceMinor,
        vat_rate_basis_points: 2000, net_total_minor: lineNet, vat_total_minor: lineVat, gross_total_minor: lineGross,
        estimated_minutes: resp.estimated_labour_minutes ?? null, part_number: null, sort_order: 0, created_at: iso, updated_at: iso,
      }).select().single();

      await supabase.from("inspection_estimate_links").insert({ garage_id: garageId, inspection_response_id: responseId, quote_line_item_id: line.id, created_by_user_id: user.id, created_at: iso });
      await supabase.from("job_status_events").insert({ garage_id: garageId, job_id: insp.job_id, actor_user_id: user.id, event_type: "inspection_converted_to_estimate", safe_metadata: { inspection_id: inspectionId, response_id: responseId, quote_line_item_id: line.id }, created_at: iso });

      return ok({ quoteLineItemId: line.id, quoteId: quote.id, requiresReview: true });
    }

    // ---------- CUSTOMER REPORT ----------
    if (action === "get_customer_report") {
      requireWorkshop();
      const inspectionId = body.inspectionId;
      if (!inspectionId) throw new Error("inspectionId required");

      const { data: insp } = await supabase.from("job_inspections").select("*, job:jobs(id, job_number, current_mileage, vehicles(registration,make,model,year), customers(name)), template:inspection_templates(name)").eq("id", inspectionId).eq("garage_id", garageId).maybeSingle();
      if (!insp) return fail("Inspection not found", 404);

      const { data: garage } = await supabase.from("garages").select("name, phone, address").eq("id", garageId).maybeSingle();
      const { data: responses } = await supabase.from("job_inspection_responses").select("*, item:inspection_template_items(label,section_name)").eq("inspection_id", inspectionId).eq("garage_id", garageId).order("updated_at", { ascending: false });
      const { data: mediaRows } = await supabase.from("inspection_media").select("*").eq("inspection_id", inspectionId).eq("garage_id", garageId).eq("customer_visible", true).is("deleted_at", null);

      const media = await signMedia(supabase, mediaRows ?? []);
      const checked = (responses ?? []).filter((r: any) => ["pass", "advisory", "urgent"].includes(r.condition));
      const advisory = (responses ?? []).filter((r: any) => r.condition === "advisory");
      const urgent = (responses ?? []).filter((r: any) => r.condition === "urgent");

      return ok({
        garage: garage ? { name: garage.name, phone: garage.phone ?? null, address: garage.address ?? null } : null,
        vehicle: {
          registration: insp.job?.vehicles?.registration ?? null,
          make: insp.job?.vehicles?.make ?? null,
          model: insp.job?.vehicles?.model ?? null,
          year: insp.job?.vehicles?.year ?? null,
        },
        jobNumber: insp.job?.job_number ?? null,
        customerName: insp.job?.customers?.name ?? null,
        mileage: insp.mileage ?? insp.job?.current_mileage ?? null,
        inspectionDate: insp.completed_at ?? insp.started_at,
        templateName: insp.template?.name ?? null,
        summary: { total: checked.length, advisory: advisory.length, urgent: urgent.length },
        advisoryItems: advisory.map((r: any) => ({ label: r.item?.label ?? null, section: r.item?.section_name ?? null, note: r.technician_note, recommendedWork: r.recommended_work })),
        urgentItems: urgent.map((r: any) => ({ label: r.item?.label ?? null, section: r.item?.section_name ?? null, note: r.technician_note, recommendedWork: r.recommended_work })),
        media,
      });
    }

    // ---------- HISTORY ----------
    if (action === "get_history") {
      requireWorkshop();
      let q = supabase.from("jobs")
        .select("*, customers(name), vehicles(registration,make,model), lead_tech:garage_members!jobs_lead_technician_member_id_fkey(display_name)")
        .eq("garage_id", garageId).in("status", ["completed", "cancelled"]).order("completed_at", { ascending: false }).limit(100);
      if (role === "technician") q = q.eq("lead_technician_member_id", memberId);
      const { data: jobs } = await q;
      return ok({ jobs: (jobs ?? []).map(mapJob) });
    }

    return fail("Unknown action: " + action);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Server error";
    return fail(msg);
  }
});
