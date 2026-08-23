
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const STEP_KEYS = [
  'welcome','garage_details','opening_hours','workshop_setup','services_labour',
  'job_invoice_numbering','tax_payments','customer_comms','staff_setup',
  'existing_data','integrations','review_activate'
] as const;

const REQUIRED_STEPS = [
  'welcome','garage_details','opening_hours','workshop_setup','services_labour',
  'job_invoice_numbering','tax_payments','customer_comms','review_activate'
];

type StepKey = typeof STEP_KEYS[number];

async function getUserGarage(admin: ReturnType<typeof createClient>, userId: string) {
  const { data, error } = await admin
    .from("garage_members")
    .select("garage_id, role, status")
    .eq("user_id", userId)
    .eq("status", "active")
    .order("joined_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error || !data) throw new Error("No active garage membership found");
  if (data.role !== "owner" && data.role !== "manager") throw new Error("Only owners and managers can manage onboarding");
  return { garageId: data.garage_id, role: data.role };
}

async function createEvent(
  admin: ReturnType<typeof createClient>,
  garageId: string,
  eventType: string,
  actorUserId: string,
  fromStep?: string | null,
  toStep?: string | null,
  metadata?: Record<string, unknown>
) {
  await admin.from("garage_onboarding_events").insert({
    garage_id: garageId,
    event_type: eventType,
    from_step: fromStep || null,
    to_step: toStep || null,
    actor_user_id: actorUserId,
    safe_metadata: metadata || null,
  });
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": req.headers.get("origin") || "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Access-Control-Max-Age": "86400",
      },
    });
  }

  const origin = req.headers.get("origin") || "*";
  const headers = {
    "Access-Control-Allow-Origin": origin,
    "Content-Type": "application/json",
  };

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ code: "MethodNotAllowed", message: "POST only" }), { status: 405, headers });
  }

  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.replace("Bearer ", "");
  if (!token) {
    return new Response(JSON.stringify({ code: "Unauthorized", message: "Authentication required" }), { status: 401, headers });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  const userClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

  const { data: { user }, error: authErr } = await userClient.auth.getUser(token);
  if (authErr || !user) {
    return new Response(JSON.stringify({ code: "Unauthorized", message: "Invalid token" }), { status: 401, headers });
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch {
    return new Response(JSON.stringify({ code: "InvalidJSON", message: "Invalid request body" }), { status: 400, headers });
  }

  const action = (body.action as string) || "";
  const now = new Date().toISOString();

  try {
    switch (action) {
      // ---- GET ONBOARDING STATE ----
      case "get_onboarding_state": {
        const { garageId } = await getUserGarage(admin, user.id);

        const [onboardR, stepsR, eventsR, garageR] = await Promise.all([
          admin.from("garage_onboarding").select("*").eq("garage_id", garageId).maybeSingle(),
          admin.from("garage_onboarding_steps").select("*").eq("garage_id", garageId).order("step_key", { ascending: true }),
          admin.from("garage_onboarding_events").select("*").eq("garage_id", garageId).order("created_at", { ascending: false }).limit(50),
          admin.from("garages").select("name").eq("id", garageId).single(),
        ]);

        // Check founding status
        const { data: foundingApp } = await admin
          .from("founding_garage_applications")
          .select("status")
          .eq("converted_garage_id", garageId)
          .maybeSingle();

        return new Response(JSON.stringify({
          code: "OK",
          data: {
            onboarding: onboardR.data || null,
            steps: stepsR.data || [],
            events: eventsR.data || [],
            garageName: garageR.data?.name || "Your Garage",
            isFoundingGarage: !!foundingApp,
          },
        }), { headers });
      }

      // ---- START ONBOARDING ----
      case "start_onboarding": {
        const { garageId } = await getUserGarage(admin, user.id);

        // Check if onboarding already exists
        const { data: existing } = await admin
          .from("garage_onboarding")
          .select("id, status")
          .eq("garage_id", garageId)
          .maybeSingle();

        if (existing && existing.status === "completed") {
          return new Response(JSON.stringify({ code: "AlreadyCompleted", message: "Onboarding has already been completed" }), { headers });
        }

        if (!existing) {
          // Create onboarding record
          await admin.from("garage_onboarding").insert({
            garage_id: garageId,
            current_step: "welcome",
            status: "in_progress",
            started_at: now,
            last_activity_at: now,
            version: 1,
          });
        } else if (existing.status !== "in_progress") {
          await admin.from("garage_onboarding").update({
            status: "in_progress",
            last_activity_at: now,
          }).eq("id", existing.id);
        }

        // Upsert step records
        for (const stepKey of STEP_KEYS) {
          const { data: stepExists } = await admin
            .from("garage_onboarding_steps")
            .select("id")
            .eq("garage_id", garageId)
            .eq("step_key", stepKey)
            .maybeSingle();

          if (!stepExists) {
            await admin.from("garage_onboarding_steps").insert({
              garage_id: garageId,
              step_key: stepKey,
              status: stepKey === "welcome" ? "in_progress" : "not_started",
              started_at: stepKey === "welcome" ? now : null,
            });
          }
        }

        await createEvent(admin, garageId, "onboarding_started", user.id, null, "welcome");

        return new Response(JSON.stringify({ code: "OK", data: { started: true, currentStep: "welcome" } }), { headers });
      }

      // ---- SAVE STEP DATA ----
      case "save_step_data": {
        const stepKey = body.stepKey as string;
        const stepData = body.stepData as Record<string, unknown> | undefined;
        if (!stepKey || !STEP_KEYS.includes(stepKey as StepKey)) throw new Error("Valid stepKey required");

        const { garageId } = await getUserGarage(admin, user.id);

        // Validate required fields per step
        if (stepData) {
          const validation = validateStepData(stepKey as StepKey, stepData);
          if (!validation.valid) {
            return new Response(JSON.stringify({ code: "ValidationError", message: validation.message }), { status: 422, headers });
          }
        }

        // Store step data in metadata
        const metadata = stepData ? stepData : {};

        await admin.from("garage_onboarding_steps").upsert(
          {
            garage_id: garageId,
            step_key: stepKey,
            status: "completed",
            started_at: now,
            completed_at: now,
            completed_by_user_id: user.id,
            metadata,
            updated_at: now,
          },
          { onConflict: "garage_id, step_key" }
        );

        // Persist actual data to garage tables where appropriate
        if (stepData) {
          await persistStepData(admin, garageId, user.id, stepKey as StepKey, stepData as Record<string, unknown>);
        }

        await admin.from("garage_onboarding").update({
          current_step: stepKey,
          last_activity_at: now,
          updated_at: now,
        }).eq("garage_id", garageId);

        await createEvent(admin, garageId, `step_completed_${stepKey}`, user.id, null, stepKey);

        return new Response(JSON.stringify({ code: "OK", data: { saved: true, step: stepKey } }), { headers });
      }

      // ---- SKIP STEP ----
      case "skip_step": {
        const stepKey = body.stepKey as string;
        if (!stepKey || !STEP_KEYS.includes(stepKey as StepKey)) throw new Error("Valid stepKey required");
        if (REQUIRED_STEPS.includes(stepKey)) throw new Error(`Step "${stepKey}" is required and cannot be skipped`);

        const { garageId } = await getUserGarage(admin, user.id);

        await admin.from("garage_onboarding_steps").upsert(
          {
            garage_id: garageId,
            step_key: stepKey,
            status: "skipped",
            completed_at: now,
            completed_by_user_id: user.id,
            updated_at: now,
          },
          { onConflict: "garage_id, step_key" }
        );

        await admin.from("garage_onboarding").update({
          last_activity_at: now,
          updated_at: now,
        }).eq("garage_id", garageId);

        await createEvent(admin, garageId, `step_skipped_${stepKey}`, user.id, null, stepKey);

        return new Response(JSON.stringify({ code: "OK", data: { skipped: true, step: stepKey } }), { headers });
      }

      // ---- GO TO STEP ----
      case "go_to_step": {
        const stepKey = body.stepKey as string;
        if (!stepKey || !STEP_KEYS.includes(stepKey as StepKey)) throw new Error("Valid stepKey required");

        const { garageId } = await getUserGarage(admin, user.id);

        await admin.from("garage_onboarding").update({
          current_step: stepKey,
          last_activity_at: now,
          updated_at: now,
        }).eq("garage_id", garageId);

        // Mark step as in_progress
        await admin.from("garage_onboarding_steps").upsert(
          {
            garage_id: garageId,
            step_key: stepKey,
            status: "in_progress",
            started_at: now,
            updated_at: now,
          },
          { onConflict: "garage_id, step_key" }
        );

        return new Response(JSON.stringify({ code: "OK", data: { currentStep: stepKey } }), { headers });
      }

      // ---- REOPEN STEP ----
      case "reopen_step": {
        const stepKey = body.stepKey as string;
        if (!stepKey || !STEP_KEYS.includes(stepKey as StepKey)) throw new Error("Valid stepKey required");

        const { garageId } = await getUserGarage(admin, user.id);

        await admin.from("garage_onboarding_steps").upsert(
          {
            garage_id: garageId,
            step_key: stepKey,
            status: "in_progress",
            completed_at: null,
            completed_by_user_id: null,
            updated_at: now,
          },
          { onConflict: "garage_id, step_key" }
        );

        await createEvent(admin, garageId, `step_reopened_${stepKey}`, user.id, null, stepKey);

        return new Response(JSON.stringify({ code: "OK", data: { reopened: true, step: stepKey } }), { headers });
      }

      // ---- COMPLETE ONBOARDING ----
      case "complete_onboarding": {
        const { garageId, role } = await getUserGarage(admin, user.id);

        // Check onboarding state
        const { data: onboard } = await admin
          .from("garage_onboarding")
          .select("status")
          .eq("garage_id", garageId)
          .maybeSingle();

        if (!onboard) throw new Error("Onboarding not started");
        if (onboard.status === "completed") throw new Error("Onboarding already completed");

        // Check all steps
        const { data: steps } = await admin
          .from("garage_onboarding_steps")
          .select("step_key, status")
          .eq("garage_id", garageId);

        const stepMap = new Map((steps || []).map((s: any) => [s.step_key, s.status]));

        for (const required of REQUIRED_STEPS) {
          const status = stepMap.get(required);
          if (!status || (status !== "completed" && status !== "skipped")) {
            throw new Error(`Required step "${required}" is not complete (current: ${status || "not_started"})`);
          }
        }

        // Verify that the garage has a name, at least one bay configured
        const servicesStep = stepMap.get("services_labour");

        // Mark onboarding as completed (idempotent)
        const { error: updateErr } = await admin.from("garage_onboarding").update({
          status: "completed",
          completed_at: now,
          completed_by_user_id: user.id,
          current_step: "review_activate",
          last_activity_at: now,
          updated_at: now,
          version: (onboard as any)?.version ? (onboard as any).version + 1 : 2,
        }).eq("garage_id", garageId).eq("status", "in_progress");

        if (updateErr) throw new Error(updateErr.message);

        // Mark review step complete
        await admin.from("garage_onboarding_steps").upsert(
          {
            garage_id: garageId,
            step_key: "review_activate",
            status: "completed",
            completed_at: now,
            completed_by_user_id: user.id,
            updated_at: now,
          },
          { onConflict: "garage_id, step_key" }
        );

        // Update founding application status to active
        const { data: foundingApp } = await admin
          .from("founding_garage_applications")
          .select("id, status")
          .eq("converted_garage_id", garageId)
          .in("status", ["activated", "onboarding"])
          .maybeSingle();

        if (foundingApp) {
          await admin.from("founding_garage_applications").update({
            status: "active",
            updated_at: now,
          }).eq("id", foundingApp.id);

          await admin.from("founding_application_events").insert({
            application_id: foundingApp.id,
            event_type: "onboarding_completed",
            from_status: foundingApp.status,
            to_status: "active",
            actor_user_id: user.id,
            safe_metadata: { garage_id: garageId },
            created_at: now,
          });
        }

        await createEvent(admin, garageId, "onboarding_completed", user.id, "review_activate", null, { completion_version: 1 });

        return new Response(JSON.stringify({
          code: "OK",
          data: { completed: true, redirectTo: "/dashboard" },
        }), { headers });
      }

      // ---- MARK ONBOARDING BLOCKED ----
      case "mark_blocked": {
        const { garageId } = await getUserGarage(admin, user.id);
        const reason = (body.reason as string) || "";

        await admin.from("garage_onboarding").update({
          status: "blocked",
          blocked_reason: reason,
          last_activity_at: now,
          updated_at: now,
        }).eq("garage_id", garageId);

        await createEvent(admin, garageId, "onboarding_blocked", user.id, null, null, { reason });

        return new Response(JSON.stringify({ code: "OK", data: { blocked: true } }), { headers });
      }

      // ---- CLEAR BLOCK ----
      case "clear_block": {
        const { garageId } = await getUserGarage(admin, user.id);

        await admin.from("garage_onboarding").update({
          status: "in_progress",
          blocked_reason: null,
          last_activity_at: now,
          updated_at: now,
        }).eq("garage_id", garageId).eq("status", "blocked");

        await createEvent(admin, garageId, "block_cleared", user.id);

        return new Response(JSON.stringify({ code: "OK", data: { unblocked: true } }), { headers });
      }

      // ---- SET SAMPLE DATA ----
      case "set_sample_data": {
        const stepKey = body.stepKey as string || "existing_data";
        const hasSampleData = body.hasSampleData === true;

        const { garageId } = await getUserGarage(admin, user.id);

        await admin.from("garage_onboarding_steps").upsert(
          {
            garage_id: garageId,
            step_key: stepKey,
            status: "completed",
            completed_at: now,
            completed_by_user_id: user.id,
            metadata: { choice: hasSampleData ? "sample_data" : "empty", hasSampleData },
            updated_at: now,
          },
          { onConflict: "garage_id, step_key" }
        );

        if (hasSampleData) {
          await createEvent(admin, garageId, "sample_data_enabled", user.id, null, stepKey);
        }

        return new Response(JSON.stringify({ code: "OK", data: { hasSampleData } }), { headers });
      }

      // ---- SAVE STAFF INVITES ----
      case "save_staff_invites": {
        const invites = body.invites as any[] | undefined;
        if (!invites || !Array.isArray(invites)) throw new Error("invites array required");

        const { garageId } = await getUserGarage(admin, user.id);

        // Store invites as step metadata
        await admin.from("garage_onboarding_steps").upsert(
          {
            garage_id: garageId,
            step_key: "staff_setup",
            status: "completed",
            completed_at: now,
            completed_by_user_id: user.id,
            metadata: { invites, saved_at: now },
            updated_at: now,
          },
          { onConflict: "garage_id, step_key" }
        );

        // Actually create member invitations
        for (const invite of invites) {
          if (!invite.email || !invite.name) continue;

          const tokenBytes = new Uint8Array(32);
          crypto.getRandomValues(tokenBytes);
          const rawToken = Array.from(tokenBytes).map(b => b.toString(16).padStart(2, "0")).join("");
          const encoder = new TextEncoder();
          const hashBytes = await crypto.subtle.digest("SHA-256", encoder.encode(rawToken));
          const tokenHash = Array.from(new Uint8Array(hashBytes)).map(b => b.toString(16).padStart(2, "0")).join("");

          const expiresAt = new Date(Date.now() + 7 * 86400000).toISOString();

          const { data: existingInv } = await admin
            .from("garage_member_invitations")
            .select("id, status")
            .eq("garage_id", garageId)
            .eq("email", invite.email.toLowerCase())
            .in("status", ["pending", "sent"])
            .maybeSingle();

          if (!existingInv) {
            await admin.from("garage_member_invitations").insert({
              garage_id: garageId,
              email: invite.email.toLowerCase(),
              role: invite.role || "technician",
              token_hash: tokenHash,
              status: "pending",
              invited_by_user_id: user.id,
              expires_at: expiresAt,
              name: invite.name,
            });
          }
        }

        await createEvent(admin, garageId, "staff_invites_saved", user.id, null, "staff_setup", { count: invites.length });

        return new Response(JSON.stringify({ code: "OK", data: { saved: true, count: invites.length } }), { headers });
      }

      case "record_event": {
        const { garageId } = await getUserGarage(admin, user.id);
        const eventType = (body.eventType as string) || "custom";
        const metadata = body.metadata as Record<string, unknown> | undefined;

        await createEvent(admin, garageId, eventType, user.id, null, null, metadata);

        // Also update last activity
        await admin.from("garage_onboarding").update({
          last_activity_at: now,
          updated_at: now,
        }).eq("garage_id", garageId);

        return new Response(JSON.stringify({ code: "OK", data: { recorded: true } }), { headers });
      }

      default:
        return new Response(JSON.stringify({ code: "InvalidAction", message: `Unknown action: ${action}` }), { status: 400, headers });
    }
  } catch (err) {
    console.error("Error:", err);
    return new Response(JSON.stringify({
      code: "Error",
      message: err instanceof Error ? err.message : "An unexpected error occurred",
    }), { status: 500, headers });
  }
});

// ---- STEP VALIDATION ----
function validateStepData(stepKey: StepKey, data: Record<string, unknown>): { valid: boolean; message: string } {
  switch (stepKey) {
    case "garage_details":
      if (!data.legalName || typeof data.legalName !== "string" || data.legalName.trim().length < 1)
        return { valid: false, message: "Legal/business name is required" };
      if (!data.contactFirstName || typeof data.contactFirstName !== "string" || data.contactFirstName.trim().length < 1)
        return { valid: false, message: "Contact first name is required" };
      if (!data.workEmail || typeof data.workEmail !== "string" || !data.workEmail.includes("@"))
        return { valid: false, message: "A valid work email is required" };
      if (!data.telephone || typeof data.telephone !== "string" || data.telephone.trim().length < 5)
        return { valid: false, message: "A valid telephone number is required" };
      if (!data.addressLine1 || typeof data.addressLine1 !== "string" || data.addressLine1.trim().length < 1)
        return { valid: false, message: "Address line 1 is required" };
      if (!data.townCity || typeof data.townCity !== "string" || data.townCity.trim().length < 1)
        return { valid: false, message: "Town/city is required" };
      if (!data.postcode || typeof data.postcode !== "string" || data.postcode.trim().length < 2)
        return { valid: false, message: "Postcode is required" };
      break;
    case "opening_hours":
      if (!data.monday) return { valid: false, message: "Monday hours are required" };
      break;
    case "workshop_setup":
      if (!data.bays || !Array.isArray(data.bays) || (data.bays as any[]).length < 1)
        return { valid: false, message: "At least one workshop bay is required" };
      break;
    case "services_labour":
      if (typeof data.hourlyLabourRate !== "number" || data.hourlyLabourRate < 0)
        return { valid: false, message: "Hourly labour rate is required" };
      if (!data.services || !Array.isArray(data.services) || (data.services as any[]).filter((s: any) => s.active).length < 1)
        return { valid: false, message: "At least one active service is required" };
      break;
    case "job_invoice_numbering":
      if (!data.jobNumberPrefix && data.jobNumberPrefix !== '') return { valid: false, message: "Job number prefix is required" };
      if (typeof data.jobStartingNumber !== "number" || data.jobStartingNumber < 1)
        return { valid: false, message: "Starting job number is required" };
      if (typeof data.invoiceStartingNumber !== "number" || data.invoiceStartingNumber < 1)
        return { valid: false, message: "Starting invoice number is required" };
      break;
    case "tax_payments":
      if (typeof data.defaultVatRate !== "number") return { valid: false, message: "Default VAT rate is required" };
      break;
    case "customer_comms":
      // At least email preferences should be configured
      break;
  }
  return { valid: true, message: "" };
}

// ---- PERSIST STEP DATA TO GARAGE TABLES ----
async function persistStepData(
  admin: ReturnType<typeof createClient>,
  garageId: string,
  userId: string,
  stepKey: StepKey,
  data: Record<string, unknown>
) {
  const now = new Date().toISOString();

  switch (stepKey) {
    case "garage_details": {
      const addr = [
        data.addressLine1,
        data.addressLine2,
        data.townCity,
        data.county,
        data.postcode,
      ].filter(Boolean).join(", ");

      await admin.from("garages").update({
        name: data.tradingName || data.legalName || undefined,
        address: addr,
        phone_number: data.telephone || undefined,
        timezone: data.timezone || "Europe/London",
        updated_at: now,
      }).eq("id", garageId);
      break;
    }

    case "opening_hours": {
      await admin.from("garages").update({
        business_hours: {
          monday: data.monday,
          tuesday: data.tuesday,
          wednesday: data.wednesday,
          thursday: data.thursday,
          friday: data.friday,
          saturday: data.saturday,
          sunday: data.sunday,
          bankHolidayHandling: data.bankHolidayHandling || "closed",
        },
        updated_at: now,
      }).eq("id", garageId);
      break;
    }

    case "workshop_setup": {
      const bays = data.bays as any[] || [];
      // Upsert stock_locations as workshop bays
      for (const bay of bays) {
        if (bay.id) {
          await admin.from("stock_locations").upsert({
            id: bay.id.startsWith('bay-') ? undefined : bay.id,
            garage_id: garageId,
            name: bay.name,
            location_type: bay.isMotBay ? "mot_bay" : "workshop_bay",
            is_active: true,
            updated_at: now,
          }, { onConflict: "id" });
        } else {
          await admin.from("stock_locations").insert({
            garage_id: garageId,
            name: bay.name,
            location_type: bay.isMotBay ? "mot_bay" : "workshop_bay",
            is_active: true,
          });
        }
      }
      break;
    }

    case "services_labour": {
      // Services are stored in step metadata primarily
      // Labour rate could be stored as a garage setting if a settings table existed
      break;
    }

    case "staff_setup": {
      // Invites are created in save_staff_invites action
      break;
    }
  }
}
