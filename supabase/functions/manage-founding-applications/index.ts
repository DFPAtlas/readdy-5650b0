import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const VALID_ACTIONS = [
  "list_applications", "get_application", "get_dashboard",
  "update_status", "assign_owner", "add_note", "update_note", "delete_note",
  "create_task", "update_task", "complete_task", "delete_task",
  "update_scorecard", "update_priority",
  "create_invitation", "resend_invitation", "revoke_invitation",
  "validate_invitation", "accept_invitation",
  "get_invitations",
] as const;

type Action = typeof VALID_ACTIONS[number];

const VALID_STATUSES = [
  "submitted","reviewing","needs_information","waitlisted","approved",
  "invited","activated","onboarding","active","rejected","withdrawn","expired"
];

const VALID_TRANSITIONS: Record<string, string[]> = {
  submitted: ["reviewing","rejected","withdrawn"],
  reviewing: ["needs_information","waitlisted","approved","rejected","withdrawn"],
  needs_information: ["reviewing","withdrawn"],
  waitlisted: ["reviewing","approved","rejected","expired","withdrawn"],
  approved: ["invited","rejected","withdrawn"],
  invited: ["activated","expired","withdrawn"],
  activated: ["onboarding","withdrawn"],
  onboarding: ["active","withdrawn"],
  active: [],
  rejected: [],
  withdrawn: [],
  expired: [],
};

async function requirePlatformAdmin(admin: ReturnType<typeof createClient>, userId: string) {
  const { data, error } = await admin
    .from("internal_user_roles")
    .select("role")
    .eq("user_id", userId)
    .in("role", ["platform_admin", "platform_owner"])
    .maybeSingle();
  if (error || !data) throw new Error("Platform admin access required");
}

async function authUserLabel(admin: ReturnType<typeof createClient>, userId: string | null | undefined) {
  if (!userId) return null;
  const { data, error } = await admin.auth.admin.getUserById(userId);
  if (error || !data.user) return null;
  return data.user.user_metadata?.full_name || data.user.user_metadata?.name || data.user.email || null;
}

async function createApplicationEvent(
  admin: ReturnType<typeof createClient>,
  applicationId: string,
  eventType: string,
  fromStatus: string | null,
  toStatus: string | null,
  actorUserId: string,
  metadata?: Record<string, unknown>
) {
  await admin.from("founding_application_events").insert({
    application_id: applicationId,
    event_type: eventType,
    from_status: fromStatus,
    to_status: toStatus,
    actor_user_id: actorUserId,
    safe_metadata: metadata ?? {},
    created_at: new Date().toISOString(),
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
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ code: "InvalidJSON", message: "Invalid request body" }), { status: 400, headers });
  }

  const action = (body.action as string) || "";
  if (!VALID_ACTIONS.includes(action as Action)) {
    return new Response(JSON.stringify({ code: "InvalidAction", message: `Unknown action: ${action}` }), { status: 400, headers });
  }

  const selfServiceActions = new Set<Action>(["validate_invitation", "accept_invitation"]);
  if (!selfServiceActions.has(action as Action)) {
    try {
      await requirePlatformAdmin(admin, user.id);
    } catch {
      return new Response(JSON.stringify({ code: "Forbidden", message: "Platform admin access required" }), { status: 403, headers });
    }
  }

  try {
    switch (action) {
      // ---- LIST / GET ----
      case "list_applications": {
        const { data, error } = await admin
          .from("founding_garage_applications")
          .select("*, converted_garage:garages!founding_garage_applications_converted_garage_id_fkey(name)")
          .order("submitted_at", { ascending: false });

        if (error) throw new Error(error.message);

        const summaryQ = await admin.from("founding_garage_applications").select("status, priority");
        const all = summaryQ.data ?? [];
        const now = new Date().toISOString();

        const summary = {
          totalActive: all.filter((a: any) => !["rejected","withdrawn","expired"].includes(a.status)).length,
          needsReview: all.filter((a: any) => a.status === "submitted" || a.status === "reviewing").length,
          needsInformation: all.filter((a: any) => a.status === "needs_information").length,
          approvedNotInvited: all.filter((a: any) => a.status === "approved").length,
          invitationsExpiringSoon: 0,
          activated: all.filter((a: any) => a.status === "activated" || a.status === "onboarding" || a.status === "active").length,
          overdueTasks: 0,
          foundingCapacity: 20,
          remainingPlaces: 20 - all.filter((a: any) => ["activated","onboarding","active"].includes(a.status)).length,
        };

        const applications = await Promise.all((data ?? []).map(async (app: any) => ({
          ...app,
          assigned_admin_name: await authUserLabel(admin, app.assigned_admin_user_id),
          converted_garage_name: app.converted_garage?.name ?? null,
        })));

        return new Response(JSON.stringify({ code: "OK", data: { applications, summary } }), { headers });
      }

      case "get_application": {
        const applicationId = body.applicationId as string;
        if (!applicationId) throw new Error("applicationId required");

        const { data: app, error: appErr } = await admin
          .from("founding_garage_applications")
          .select("*, converted_garage:garages!founding_garage_applications_converted_garage_id_fkey(id,name)")
          .eq("id", applicationId)
          .single();

        if (appErr) throw new Error(appErr.message);

        const [eventsR, notesR, tasksR, invitationsR] = await Promise.all([
          admin.from("founding_application_events").select("*").eq("application_id", applicationId).order("created_at", { ascending: false }),
          admin.from("founding_application_notes").select("*").eq("application_id", applicationId).order("created_at", { ascending: false }),
          admin.from("founding_follow_up_tasks").select("*").eq("application_id", applicationId).order("created_at", { ascending: false }),
          admin.from("founding_invitations").select("*").eq("application_id", applicationId).order("created_at", { ascending: false }),
        ]);

        return new Response(JSON.stringify({
          code: "OK",
          data: {
            application: {
              ...app,
              assigned_admin_name: await authUserLabel(admin, app.assigned_admin_user_id),
              converted_garage_name: app.converted_garage?.name ?? null,
            },
            events: eventsR.data ?? [],
            notes: notesR.data ?? [],
            tasks: tasksR.data ?? [],
            invitations: invitationsR.data ?? [],
            linkedGarage: app.converted_garage || null,
          },
        }), { headers });
      }

      case "get_dashboard": {
        const { data: apps, error: appsErr } = await admin
          .from("founding_garage_applications")
          .select("status")
          .order("submitted_at", { ascending: false });

        if (appsErr) throw new Error(appsErr.message);

        const all = apps ?? [];
        const active = all.filter((a: any) => !["rejected","withdrawn","expired"].includes(a.status));

        return new Response(JSON.stringify({
          code: "OK",
          data: {
            summary: {
              totalActive: active.length,
              needsReview: all.filter((a: any) => a.status === "submitted" || a.status === "reviewing").length,
              needsInformation: all.filter((a: any) => a.status === "needs_information").length,
              approvedNotInvited: all.filter((a: any) => a.status === "approved").length,
              invitationsExpiringSoon: 0,
              activated: all.filter((a: any) => ["activated","onboarding","active"].includes(a.status)).length,
              overdueTasks: 0,
              foundingCapacity: 20,
              remainingPlaces: Math.max(0, 20 - all.filter((a: any) => ["activated","onboarding","active"].includes(a.status)).length),
            },
          },
        }), { headers });
      }

      // ---- STATUS TRANSITIONS ----
      case "update_status": {
        const applicationId = body.applicationId as string;
        const newStatus = body.newStatus as string;
        const reason = (body.reason as string) || "";
        const rejectionCategory = body.rejectionCategory as string | undefined;
        const rejectionReason = body.rejectionReason as string | undefined;
        const waitlistReason = body.waitlistReason as string | undefined;
        const publicMessage = (body.publicMessage as string) || "";

        if (!applicationId || !newStatus) throw new Error("applicationId and newStatus required");
        if (!VALID_STATUSES.includes(newStatus)) throw new Error(`Invalid status: ${newStatus}`);

        const { data: current } = await admin
          .from("founding_garage_applications")
          .select("status")
          .eq("id", applicationId)
          .single();

        if (!current) throw new Error("Application not found");

        const allowed = VALID_TRANSITIONS[current.status] || [];
        if (!allowed.includes(newStatus)) {
          throw new Error(`Cannot transition from ${current.status} to ${newStatus}`);
        }

        const now = new Date().toISOString();
        const updates: Record<string, any> = {
          status: newStatus,
          updated_at: now,
        };

        if (newStatus === "reviewing") {
          updates.reviewed_at = now;
          updates.review_due_date = new Date(Date.now() + 7 * 86400000).toISOString();
        }
        if (newStatus === "approved") {
          updates.accepted_at = now;
        }
        if (newStatus === "rejected") {
          updates.rejection_category = rejectionCategory || null;
          updates.rejection_reason = rejectionReason || null;
        }
        if (newStatus === "waitlisted") {
          updates.waitlist_reason = waitlistReason || null;
        }

        const { error: updateErr } = await admin
          .from("founding_garage_applications")
          .update(updates)
          .eq("id", applicationId);

        if (updateErr) throw new Error(updateErr.message);

        await createApplicationEvent(admin, applicationId, `status_changed_to_${newStatus}`, current.status, newStatus, user.id, {
          reason,
          rejection_category: rejectionCategory,
          public_message: publicMessage,
        });

        return new Response(JSON.stringify({ code: "OK", data: { status: newStatus } }), { headers });
      }

      case "assign_owner": {
        const applicationId = body.applicationId as string;
        const assignedUserId = body.assignedUserId as string | null;

        if (!applicationId) throw new Error("applicationId required");

        const { error } = await admin
          .from("founding_garage_applications")
          .update({ assigned_admin_user_id: assignedUserId || null, updated_at: new Date().toISOString() })
          .eq("id", applicationId);

        if (error) throw new Error(error.message);

        await createApplicationEvent(admin, applicationId, "owner_assigned", null, null, user.id, { assigned_user_id: assignedUserId });

        return new Response(JSON.stringify({ code: "OK", data: { assigned: !!assignedUserId } }), { headers });
      }

      // ---- NOTES ----
      case "add_note": {
        const applicationId = body.applicationId as string;
        const noteBody = body.body as string;
        if (!applicationId || !noteBody) throw new Error("applicationId and body required");

        const { data, error } = await admin
          .from("founding_application_notes")
          .insert({
            application_id: applicationId,
            body: noteBody,
            author_user_id: user.id,
          })
          .select()
          .single();

        if (error) throw new Error(error.message);
        return new Response(JSON.stringify({ code: "OK", data }), { headers });
      }

      case "update_note": {
        const noteId = body.noteId as string;
        const noteBody = body.body as string;
        const pinned = body.pinned as boolean | undefined;
        if (!noteId) throw new Error("noteId required");

        const updates: Record<string, any> = { updated_at: new Date().toISOString() };
        if (noteBody !== undefined) updates.body = noteBody;
        if (pinned !== undefined) updates.pinned = pinned;

        const { error } = await admin.from("founding_application_notes").update(updates).eq("id", noteId);
        if (error) throw new Error(error.message);
        return new Response(JSON.stringify({ code: "OK", data: { updated: true } }), { headers });
      }

      case "delete_note": {
        const noteId = body.noteId as string;
        if (!noteId) throw new Error("noteId required");
        const { error } = await admin.from("founding_application_notes").delete().eq("id", noteId);
        if (error) throw new Error(error.message);
        return new Response(JSON.stringify({ code: "OK", data: { deleted: true } }), { headers });
      }

      // ---- TASKS ----
      case "create_task": {
        const applicationId = body.applicationId as string;
        const taskType = (body.taskType as string) || "other";
        const assignedUserId = body.assignedUserId as string | undefined;
        const dueDate = body.dueDate as string | undefined;
        const taskNotes = body.notes as string | undefined;

        if (!applicationId) throw new Error("applicationId required");

        const { data, error } = await admin
          .from("founding_follow_up_tasks")
          .insert({
            application_id: applicationId,
            task_type: taskType,
            assigned_user_id: assignedUserId || null,
            due_date: dueDate || null,
            notes: taskNotes || null,
          })
          .select()
          .single();

        if (error) throw new Error(error.message);
        return new Response(JSON.stringify({ code: "OK", data }), { headers });
      }

      case "update_task": {
        const taskId = body.taskId as string;
        if (!taskId) throw new Error("taskId required");

        const updates: Record<string, any> = { updated_at: new Date().toISOString() };
        if (body.taskType) updates.task_type = body.taskType;
        if (body.assignedUserId !== undefined) updates.assigned_user_id = body.assignedUserId || null;
        if (body.dueDate !== undefined) updates.due_date = body.dueDate || null;
        if (body.notes !== undefined) updates.notes = body.notes || null;

        const { error } = await admin.from("founding_follow_up_tasks").update(updates).eq("id", taskId);
        if (error) throw new Error(error.message);
        return new Response(JSON.stringify({ code: "OK", data: { updated: true } }), { headers });
      }

      case "complete_task": {
        const taskId = body.taskId as string;
        if (!taskId) throw new Error("taskId required");

        const { error } = await admin
          .from("founding_follow_up_tasks")
          .update({
            status: "completed",
            completed_at: new Date().toISOString(),
            completed_by_user_id: user.id,
            updated_at: new Date().toISOString(),
          })
          .eq("id", taskId);

        if (error) throw new Error(error.message);
        return new Response(JSON.stringify({ code: "OK", data: { completed: true } }), { headers });
      }

      case "delete_task": {
        const taskId = body.taskId as string;
        if (!taskId) throw new Error("taskId required");
        const { error } = await admin.from("founding_follow_up_tasks").delete().eq("id", taskId);
        if (error) throw new Error(error.message);
        return new Response(JSON.stringify({ code: "OK", data: { deleted: true } }), { headers });
      }

      // ---- SCORECARD / PRIORITY ----
      case "update_scorecard": {
        const applicationId = body.applicationId as string;
        const scorecard = body.scorecard as Record<string, any>;
        if (!applicationId || !scorecard) throw new Error("applicationId and scorecard required");

        const { error } = await admin
          .from("founding_garage_applications")
          .update({ review_scorecard: scorecard, updated_at: new Date().toISOString() })
          .eq("id", applicationId);

        if (error) throw new Error(error.message);
        return new Response(JSON.stringify({ code: "OK", data: { updated: true } }), { headers });
      }

      case "update_priority": {
        const applicationId = body.applicationId as string;
        const priority = body.priority as string;
        if (!applicationId || !priority) throw new Error("applicationId and priority required");

        const { error } = await admin
          .from("founding_garage_applications")
          .update({ priority, updated_at: new Date().toISOString() })
          .eq("id", applicationId);

        if (error) throw new Error(error.message);
        return new Response(JSON.stringify({ code: "OK", data: { priority } }), { headers });
      }

      // ---- INVITATIONS ----
      case "create_invitation": {
        const applicationId = body.applicationId as string;
        if (!applicationId) throw new Error("applicationId required");

        const { data: app } = await admin
          .from("founding_garage_applications")
          .select("status, business_email, garage_trading_name")
          .eq("id", applicationId)
          .single();

        if (!app) throw new Error("Application not found");
        if (app.status !== "approved") throw new Error("Application must be approved before invitation");

        // Check for existing usable invitation
        const { data: existing } = await admin
          .from("founding_invitations")
          .select("id, status")
          .eq("application_id", applicationId)
          .in("status", ["pending", "sent"])
          .maybeSingle();

        if (existing) throw new Error("A usable invitation already exists. Revoke it first.");

        // Generate token
        const tokenBytes = new Uint8Array(32);
        crypto.getRandomValues(tokenBytes);
        const token = Array.from(tokenBytes).map(b => b.toString(16).padStart(2, "0")).join("");

        // Hash token
        const encoder = new TextEncoder();
        const hashBytes = await crypto.subtle.digest("SHA-256", encoder.encode(token));
        const tokenHash = Array.from(new Uint8Array(hashBytes)).map(b => b.toString(16).padStart(2, "0")).join("");

        const expiresAt = new Date(Date.now() + 7 * 86400000).toISOString();

        const { data: invitation, error: invErr } = await admin
          .from("founding_invitations")
          .insert({
            application_id: applicationId,
            email_normalised: app.business_email.toLowerCase(),
            token_hash: tokenHash,
            status: "pending",
            expires_at: expiresAt,
            created_by_user_id: user.id,
          })
          .select()
          .single();

        if (invErr) throw new Error(invErr.message);

        // Update application status
        await admin.from("founding_garage_applications")
          .update({ status: "invited", updated_at: new Date().toISOString() })
          .eq("id", applicationId);

        await createApplicationEvent(admin, applicationId, "invitation_created", "approved", "invited", user.id, {});

        return new Response(JSON.stringify({
          code: "OK",
          data: {
            invitation,
            token,
            acceptanceUrl: `/founding/accept?token=${token}`,
          },
        }), { headers });
      }

      case "get_invitations": {
        const applicationId = body.applicationId as string;
        if (!applicationId) throw new Error("applicationId required");

        const { data, error } = await admin
          .from("founding_invitations")
          .select("*")
          .eq("application_id", applicationId)
          .order("created_at", { ascending: false });

        if (error) throw new Error(error.message);
        return new Response(JSON.stringify({ code: "OK", data: data ?? [] }), { headers });
      }

      case "resend_invitation": {
        const invitationId = body.invitationId as string;
        if (!invitationId) throw new Error("invitationId required");

        const { data: existing } = await admin
          .from("founding_invitations")
          .select("*")
          .eq("id", invitationId)
          .single();

        if (!existing) throw new Error("Invitation not found");
        if (existing.status === "accepted") throw new Error("Cannot resend an accepted invitation");

        // Revoke old
        await admin.from("founding_invitations")
          .update({ status: "superseded", revoked_at: new Date().toISOString() })
          .eq("id", invitationId);

        // Create new
        const tokenBytes = new Uint8Array(32);
        crypto.getRandomValues(tokenBytes);
        const token = Array.from(tokenBytes).map(b => b.toString(16).padStart(2, "0")).join("");
        const encoder = new TextEncoder();
        const hashBytes = await crypto.subtle.digest("SHA-256", encoder.encode(token));
        const tokenHash = Array.from(new Uint8Array(hashBytes)).map(b => b.toString(16).padStart(2, "0")).join("");
        const expiresAt = new Date(Date.now() + 7 * 86400000).toISOString();

        const { data: newInv, error: newErr } = await admin
          .from("founding_invitations")
          .insert({
            application_id: existing.application_id,
            email_normalised: existing.email_normalised,
            token_hash: tokenHash,
            status: "pending",
            expires_at: expiresAt,
            superseded_by_id: null,
            created_by_user_id: user.id,
          })
          .select()
          .single();

        if (newErr) throw new Error(newErr.message);

        // Link old to new
        await admin.from("founding_invitations")
          .update({ superseded_by_id: newInv.id })
          .eq("id", invitationId);

        await createApplicationEvent(admin, existing.application_id, "invitation_replaced", null, null, user.id, {});

        return new Response(JSON.stringify({
          code: "OK",
          data: { invitation: newInv, token, acceptanceUrl: `/founding/accept?token=${token}` },
        }), { headers });
      }

      case "revoke_invitation": {
        const invitationId = body.invitationId as string;
        if (!invitationId) throw new Error("invitationId required");

        const { data: existing } = await admin
          .from("founding_invitations")
          .select("*")
          .eq("id", invitationId)
          .single();

        if (!existing) throw new Error("Invitation not found");

        await admin.from("founding_invitations")
          .update({ status: "revoked", revoked_at: new Date().toISOString() })
          .eq("id", invitationId);

        // Move application back to approved if no other usable invitation
        const { data: otherInv } = await admin
          .from("founding_invitations")
          .select("id")
          .eq("application_id", existing.application_id)
          .in("status", ["pending", "sent"])
          .maybeSingle();

        if (!otherInv) {
          await admin.from("founding_garage_applications")
            .update({ status: "approved", updated_at: new Date().toISOString() })
            .eq("id", existing.application_id);
        }

        await createApplicationEvent(admin, existing.application_id, "invitation_revoked", null, null, user.id, {});

        return new Response(JSON.stringify({ code: "OK", data: { revoked: true } }), { headers });
      }

      // ---- PUBLIC: VALIDATE AND ACCEPT INVITATION ----
      case "validate_invitation": {
        const token = body.token as string;
        if (!token) throw new Error("token required");

        const encoder = new TextEncoder();
        const hashBytes = await crypto.subtle.digest("SHA-256", encoder.encode(token));
        const tokenHash = Array.from(new Uint8Array(hashBytes)).map(b => b.toString(16).padStart(2, "0")).join("");

        const { data: invitation, error: invErr } = await admin
          .from("founding_invitations")
          .select("*, application:founding_garage_applications(garage_trading_name, business_email, status)")
          .eq("token_hash", tokenHash)
          .maybeSingle();

        if (invErr || !invitation) {
          return new Response(JSON.stringify({
            code: "OK",
            data: { valid: false, reason: "Invitation not found or invalid." },
          }), { headers });
        }

        if (invitation.status === "accepted") {
          return new Response(JSON.stringify({
            code: "OK",
            data: { valid: false, reason: "This invitation has already been used." },
          }), { headers });
        }

        if (invitation.status === "revoked" || invitation.status === "superseded") {
          return new Response(JSON.stringify({
            code: "OK",
            data: { valid: false, reason: "This invitation is no longer valid." },
          }), { headers });
        }

        if (invitation.status === "expired" || new Date(invitation.expires_at) < new Date()) {
          // Auto-expire if past
          if (invitation.status !== "expired") {
            await admin.from("founding_invitations")
              .update({ status: "expired" })
              .eq("id", invitation.id);
          }
          return new Response(JSON.stringify({
            code: "OK",
            data: { valid: false, reason: "This invitation has expired." },
          }), { headers });
        }

        const app = invitation.application as any;

        return new Response(JSON.stringify({
          code: "OK",
          data: {
            valid: true,
            invitationId: invitation.id,
            applicationId: invitation.application_id,
            garageName: app?.garage_trading_name || "Your Garage",
            emailNormalised: invitation.email_normalised,
            expiresAt: invitation.expires_at,
          },
        }), { headers });
      }

      case "accept_invitation": {
        const token = body.token as string;
        const authUserId = body.authUserId as string;
        if (!token || !authUserId) throw new Error("token and authUserId required");

        // Validate token
        const encoder = new TextEncoder();
        const hashBytes = await crypto.subtle.digest("SHA-256", encoder.encode(token));
        const tokenHash = Array.from(new Uint8Array(hashBytes)).map(b => b.toString(16).padStart(2, "0")).join("");

        const { data: invitation } = await admin
          .from("founding_invitations")
          .select("*, application:founding_garage_applications(id, status, garage_trading_name, business_email)")
          .eq("token_hash", tokenHash)
          .maybeSingle();

        if (!invitation) throw new Error("Invalid invitation token");
        if (invitation.status !== "pending" && invitation.status !== "sent") throw new Error("Invitation is not usable");
        if (new Date(invitation.expires_at) < new Date()) {
          await admin.from("founding_invitations").update({ status: "expired" }).eq("id", invitation.id);
          throw new Error("Invitation has expired");
        }

        const app = invitation.application as any;

        // Verify the invitation is being accepted by the authenticated canonical auth.users identity.
        if (authUserId !== user.id) throw new Error("Authenticated user mismatch");
        const { data: authUserData, error: authUserErr } = await admin.auth.admin.getUserById(authUserId);
        const authUser = authUserData.user;
        if (authUserErr || !authUser) throw new Error("User not found");
        if (authUser.email?.toLowerCase() !== invitation.email_normalised) {
          throw new Error("Email does not match the approved application");
        }

        const now = new Date().toISOString();

        // Check if garage already created for this application (idempotency)
        const { data: existingApp } = await admin
          .from("founding_garage_applications")
          .select("converted_garage_id")
          .eq("id", invitation.application_id)
          .single();

        let garageId = existingApp?.converted_garage_id;

        if (!garageId) {
          // Create garage
          const slug = app.garage_trading_name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
          const { data: newGarage, error: garageErr } = await admin
            .from("garages")
            .insert({
              name: app.garage_trading_name,
              slug: `${slug}-${Date.now().toString(36)}`,
              timezone: "Europe/London",
              business_hours: {},
              status: "active",
            })
            .select()
            .single();

          if (garageErr) throw new Error(garageErr.message);
          garageId = newGarage.id;

          // Update application with garage link
          await admin
            .from("founding_garage_applications")
            .update({
              converted_garage_id: garageId,
              status: "activated",
              updated_at: now,
            })
            .eq("id", invitation.application_id);
        }

        // Create garage membership if not exists (idempotency)
        const { data: existingMember } = await admin
          .from("garage_members")
          .select("id")
          .eq("garage_id", garageId)
          .eq("user_id", authUserId)
          .maybeSingle();

        if (!existingMember) {
          const { error: memberErr } = await admin
            .from("garage_members")
            .insert({
              garage_id: garageId,
              user_id: authUserId,
              role: "owner",
              status: "active",
              display_name: authUser.user_metadata?.full_name || authUser.user_metadata?.name || authUser.email || "Garage Owner",
              joined_at: now,
            });

          if (memberErr) throw new Error(memberErr.message);

        }

        // Mark invitation as accepted
        await admin
          .from("founding_invitations")
          .update({
            status: "accepted",
            accepted_at: now,
            garage_id: garageId,
            attempt_count: (invitation.attempt_count || 0) + 1,
            last_attempted_at: now,
          })
          .eq("id", invitation.id);

        // Create activation event
        await createApplicationEvent(admin, invitation.application_id, "invitation_accepted", "invited", "activated", authUserId, { garage_id: garageId });

        return new Response(JSON.stringify({
          code: "OK",
          data: {
            accepted: true,
            garageId,
            garageName: app.garage_trading_name,
          },
        }), { headers });
      }

      default:
        return new Response(JSON.stringify({ code: "InvalidAction", message: "Unknown action" }), { status: 400, headers });
    }
  } catch (err) {
    console.error("Error:", err);
    return new Response(JSON.stringify({
      code: "Error",
      message: err instanceof Error ? err.message : "An unexpected error occurred",
    }), { status: 500, headers });
  }
});
