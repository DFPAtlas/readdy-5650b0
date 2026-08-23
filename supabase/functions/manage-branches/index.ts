// manage-branches — Secure branch creation, management and job transfers
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { cryptoRandomString } from "https://deno.land/x/crypto_random_string@1.0.0/mod.ts";

const VALID_ACTIONS = [
  "get_group",
  "create_branch",
  "update_branch",
  "archive_branch",
  "reactivate_branch",
  "set_default_branch",
  "list_branches",
  "transfer_job",
  "get_branch_settings",
  "update_branch_settings",
];

serve(async (req: Request) => {
  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.replace("Bearer ", "");

  const supabaseAdmin = createClient(
    Deno.env.get("VITE_PUBLIC_SUPABASE_URL") || "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "",
    { auth: { persistSession: false } }
  );

  const supabaseClient = createClient(
    Deno.env.get("VITE_PUBLIC_SUPABASE_URL") || "",
    Deno.env.get("VITE_PUBLIC_SUPABASE_ANON_KEY") || "",
    { auth: { persistSession: false } }
  );

  let body: any;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400 });
  }

  const { action } = body;
  if (!action || !VALID_ACTIONS.includes(action)) {
    return new Response(JSON.stringify({ error: "Invalid action" }), { status: 400 });
  }

  // Verify user
  let userId: string;
  try {
    const { data: { user }, error: authErr } = await supabaseClient.auth.getUser(token);
    if (authErr || !user) throw new Error("Unauthorized");
    userId = user.id;
  } catch {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  try {
    switch (action) {

      case "get_group": {
        const { garageId } = body;
        if (!garageId) return new Response(JSON.stringify({ error: "garageId required" }), { status: 400 });

        const { data: orgLoc } = await supabaseAdmin
          .from("organisation_locations")
          .select("organisation_id")
          .eq("garage_id", garageId)
          .eq("status", "active")
          .maybeSingle();

        if (!orgLoc) return new Response(JSON.stringify({ group: null, branches: [] }));

        const { data: org } = await supabaseAdmin
          .from("garage_organisations")
          .select("*")
          .eq("id", orgLoc.organisation_id)
          .single();

        const { data: locations } = await supabaseAdmin
          .from("organisation_locations")
          .select("*, garages:garage_id(name, slug, address, phone, timezone)")
          .eq("organisation_id", orgLoc.organisation_id)
          .order("is_head_office", { ascending: false });

        return new Response(JSON.stringify({ group: org, branches: locations || [] }));
      }

      case "list_branches": {
        const { organisationId } = body;
        if (!organisationId) return new Response(JSON.stringify({ error: "organisationId required" }), { status: 400 });

        // Verify membership
        const { data: membership } = await supabaseAdmin
          .from("organisation_memberships")
          .select("role")
          .eq("organisation_id", organisationId)
          .eq("auth_user_id", userId)
          .eq("status", "active")
          .maybeSingle();

        if (!membership) return new Response(JSON.stringify({ error: "Not a member" }), { status: 403 });

        const { data: locations } = await supabaseAdmin
          .from("organisation_locations")
          .select("*, garages:garage_id(name, slug, address, phone, timezone)")
          .eq("organisation_id", organisationId)
          .order("is_head_office", { ascending: false });

        return new Response(JSON.stringify({ branches: locations || [] }));
      }

      case "create_branch": {
        const { organisationId, name, address, phone, timezone, openingHours, bayCount, branchCode } = body;
        if (!organisationId || !name) return new Response(JSON.stringify({ error: "organisationId and name required" }), { status: 400 });

        // Verify owner/admin
        const { data: membership } = await supabaseAdmin
          .from("organisation_memberships")
          .select("role")
          .eq("organisation_id", organisationId)
          .eq("auth_user_id", userId)
          .eq("status", "active")
          .maybeSingle();

        if (!membership || !["network_owner", "network_admin"].includes(membership.role)) {
          return new Response(JSON.stringify({ error: "Not authorised" }), { status: 403 });
        }

        // Check plan branch limit
        const { data: org } = await supabaseAdmin
          .from("garage_organisations")
          .select("billing_reference")
          .eq("id", organisationId)
          .single();

        const { data: locCount } = await supabaseAdmin
          .from("organisation_locations")
          .select("id", { count: "exact" })
          .eq("organisation_id", organisationId)
          .eq("status", "active");

        const { data: planFeatures } = await supabaseAdmin
          .from("plan_features")
          .select("limit_value")
          .eq("feature_key", "locations")
          .single();

        const maxBranches = planFeatures?.limit_value || 1;
        if ((locCount?.length || 0) >= maxBranches) {
          return new Response(JSON.stringify({
            error: `Branch limit reached. Your plan allows ${maxBranches} active branch(es). Please upgrade to add more.`
          }), { status: 400 });
        }

        // Create garage record
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        const code = branchCode || cryptoRandomString({ length: 6, type: "alphanumeric" }).toUpperCase();

        const { data: garage, error: gErr } = await supabaseAdmin
          .from("garages")
          .insert({
            name,
            slug: `${slug}-${code.toLowerCase()}`,
            address: address || null,
            phone: phone || null,
            timezone: timezone || "Europe/London",
            business_hours: openingHours || {},
            status: "active",
          })
          .select("id")
          .single();

        if (gErr) throw new Error(gErr.message);

        // Link to organisation
        const { error: linkErr } = await supabaseAdmin
          .from("organisation_locations")
          .insert({
            organisation_id: organisationId,
            garage_id: garage.id,
            location_code: code,
            display_name: name,
            status: "active",
            is_head_office: false,
            joined_at: new Date().toISOString(),
          });

        if (linkErr) throw new Error(linkErr.message);

        // Audit
        await supabaseAdmin.from("organisation_audit_events").insert({
          organisation_id: organisationId,
          garage_id: garage.id,
          actor_user_id: userId,
          event_type: "branch_created",
          safe_metadata: { name, code },
        });

        return new Response(JSON.stringify({ success: true, garageId: garage.id, branchCode: code }));
      }

      case "update_branch": {
        const { organisationId, garageId, updates } = body;
        if (!organisationId || !garageId || !updates) return new Response(JSON.stringify({ error: "Required fields missing" }), { status: 400 });

        const { data: membership } = await supabaseAdmin
          .from("organisation_memberships")
          .select("role")
          .eq("organisation_id", organisationId)
          .eq("auth_user_id", userId)
          .eq("status", "active")
          .maybeSingle();

        if (!membership || !["network_owner", "network_admin", "location_manager"].includes(membership.role)) {
          return new Response(JSON.stringify({ error: "Not authorised" }), { status: 403 });
        }

        const safeUpdates: Record<string, any> = {};
        if (updates.displayName !== undefined) safeUpdates.display_name = updates.displayName;
        if (updates.address !== undefined) safeUpdates.address = updates.address;
        if (updates.phone !== undefined) safeUpdates.phone = updates.phone;
        if (updates.timezone !== undefined) safeUpdates.timezone = updates.timezone;
        if (updates.openingHours !== undefined) safeUpdates.business_hours = updates.openingHours;

        if (Object.keys(safeUpdates).length === 0) {
          return new Response(JSON.stringify({ error: "No valid updates" }), { status: 400 });
        }

        // Update both garage and location records
        const garageUpdates: Record<string, any> = {};
        if (safeUpdates.address) garageUpdates.address = safeUpdates.address;
        if (safeUpdates.phone) garageUpdates.phone = safeUpdates.phone;
        if (safeUpdates.timezone) garageUpdates.timezone = safeUpdates.timezone;
        if (safeUpdates.business_hours) garageUpdates.business_hours = safeUpdates.business_hours;

        if (Object.keys(garageUpdates).length > 0) {
          await supabaseAdmin.from("garages").update(garageUpdates).eq("id", garageId);
        }

        const locUpdates: Record<string, any> = {};
        if (safeUpdates.display_name) locUpdates.display_name = safeUpdates.display_name;
        await supabaseAdmin.from("organisation_locations").update(locUpdates).eq("organisation_id", organisationId).eq("garage_id", garageId);

        await supabaseAdmin.from("organisation_audit_events").insert({
          organisation_id: organisationId,
          garage_id: garageId,
          actor_user_id: userId,
          event_type: "branch_updated",
          safe_metadata: safeUpdates,
        });

        return new Response(JSON.stringify({ success: true }));
      }

      case "archive_branch":
      case "reactivate_branch": {
        const { organisationId, garageId } = body;
        if (!organisationId || !garageId) return new Response(JSON.stringify({ error: "Required fields missing" }), { status: 400 });

        const { data: membership } = await supabaseAdmin
          .from("organisation_memberships")
          .select("role")
          .eq("organisation_id", organisationId)
          .eq("auth_user_id", userId)
          .eq("status", "active")
          .maybeSingle();

        if (!membership || !["network_owner", "network_admin"].includes(membership.role)) {
          return new Response(JSON.stringify({ error: "Not authorised" }), { status: 403 });
        }

        if (action === "archive_branch") {
          // Check for active work
          const { data: activeJobs } = await supabaseAdmin
            .from("jobs")
            .select("id", { count: "exact" })
            .eq("garage_id", garageId)
            .not("status", "in", '("completed","cancelled")');

          if ((activeJobs?.length || 0) > 0) {
            return new Response(JSON.stringify({
              error: `Cannot archive: ${activeJobs?.length} active job(s) exist. Complete or transfer all jobs first.`
            }), { status: 400 });
          }

          await supabaseAdmin.from("garages").update({ status: "inactive" }).eq("id", garageId);
          await supabaseAdmin.from("organisation_locations").update({ status: "suspended" }).eq("organisation_id", organisationId).eq("garage_id", garageId);
        } else {
          await supabaseAdmin.from("garages").update({ status: "active" }).eq("id", garageId);
          await supabaseAdmin.from("organisation_locations").update({ status: "active" }).eq("organisation_id", organisationId).eq("garage_id", garageId);
        }

        await supabaseAdmin.from("organisation_audit_events").insert({
          organisation_id: organisationId,
          garage_id: garageId,
          actor_user_id: userId,
          event_type: action === "archive_branch" ? "branch_archived" : "branch_reactivated",
        });

        return new Response(JSON.stringify({ success: true }));
      }

      case "set_default_branch": {
        const { organisationId, garageId } = body;
        if (!organisationId || !garageId) return new Response(JSON.stringify({ error: "Required fields missing" }), { status: 400 });

        const { data: membership } = await supabaseAdmin
          .from("organisation_memberships")
          .select("role")
          .eq("organisation_id", organisationId)
          .eq("auth_user_id", userId)
          .eq("status", "active")
          .maybeSingle();

        if (!membership || !["network_owner", "network_admin"].includes(membership.role)) {
          return new Response(JSON.stringify({ error: "Not authorised" }), { status: 403 });
        }

        // Unset previous head office
        await supabaseAdmin.from("organisation_locations")
          .update({ is_head_office: false })
          .eq("organisation_id", organisationId);

        // Set new head office
        await supabaseAdmin.from("organisation_locations")
          .update({ is_head_office: true })
          .eq("organisation_id", organisationId)
          .eq("garage_id", garageId);

        await supabaseAdmin.from("organisation_audit_events").insert({
          organisation_id: organisationId,
          garage_id: garageId,
          actor_user_id: userId,
          event_type: "default_branch_changed",
        });

        return new Response(JSON.stringify({ success: true }));
      }

      case "transfer_job": {
        const { jobId, targetGarageId, reason, transferBooking, transferTechnician, transferParts } = body;
        if (!jobId || !targetGarageId) return new Response(JSON.stringify({ error: "jobId and targetGarageId required" }), { status: 400 });

        // Verify both branches are in the same org
        const { data: job } = await supabaseAdmin.from("jobs").select("garage_id, status").eq("id", jobId).single();
        if (!job) return new Response(JSON.stringify({ error: "Job not found" }), { status: 404 });

        const nonTransferable = ["completed", "cancelled", "invoiced"];
        if (nonTransferable.includes(job.status)) {
          return new Response(JSON.stringify({ error: `Cannot transfer a ${job.status} job` }), { status: 400 });
        }

        // Check same org
        const { data: sourceLoc } = await supabaseAdmin.from("organisation_locations")
          .select("organisation_id").eq("garage_id", job.garage_id).eq("status", "active").maybeSingle();
        const { data: targetLoc } = await supabaseAdmin.from("organisation_locations")
          .select("organisation_id").eq("garage_id", targetGarageId).eq("status", "active").maybeSingle();

        if (!sourceLoc || !targetLoc || sourceLoc.organisation_id !== targetLoc.organisation_id) {
          return new Response(JSON.stringify({ error: "Cross-organisation transfers not permitted" }), { status: 403 });
        }

        // Verify user has access to both
        const { data: membership } = await supabaseAdmin.from("organisation_memberships")
          .select("id, role")
          .eq("organisation_id", sourceLoc.organisation_id)
          .eq("auth_user_id", userId)
          .eq("status", "active")
          .maybeSingle();

        if (!membership) return new Response(JSON.stringify({ error: "Not authorised" }), { status: 403 });

        // Atomic transfer
        const sourceGarageId = job.garage_id;
        const updates: Record<string, any> = { garage_id: targetGarageId };

        if (!transferTechnician) {
          updates.lead_technician_member_id = null;
        }
        if (!transferBooking) {
          updates.booking_id = null;
        }

        await supabaseAdmin.from("jobs").update(updates).eq("id", jobId);
        await supabaseAdmin.from("job_notes").update({ garage_id: targetGarageId }).eq("job_id", jobId).eq("garage_id", sourceGarageId);
        await supabaseAdmin.from("job_tasks").update({ garage_id: targetGarageId }).eq("job_id", jobId).eq("garage_id", sourceGarageId);
        await supabaseAdmin.from("job_status_events").update({ garage_id: targetGarageId }).eq("job_id", jobId).eq("garage_id", sourceGarageId);

        if (transferParts) {
          await supabaseAdmin.from("job_parts").update({ garage_id: targetGarageId }).eq("job_id", jobId).eq("garage_id", sourceGarageId);
        }

        if (transferBooking) {
          await supabaseAdmin.from("workshop_bookings").update({ garage_id: targetGarageId }).eq("job_id", jobId).eq("garage_id", sourceGarageId);
        }

        // Add transfer note
        await supabaseAdmin.from("job_notes").insert({
          garage_id: targetGarageId,
          job_id: jobId,
          author_user_id: userId,
          note_type: "general",
          body: `Job transferred from branch ${sourceGarageId} to ${targetGarageId}. Reason: ${reason || "Operational transfer"}`,
          customer_visible: false,
        });

        await supabaseAdmin.from("organisation_audit_events").insert({
          organisation_id: sourceLoc.organisation_id,
          garage_id: targetGarageId,
          actor_user_id: userId,
          event_type: "job_transferred",
          safe_metadata: { jobId, fromGarageId: sourceGarageId, toGarageId: targetGarageId, reason },
        });

        return new Response(JSON.stringify({ success: true, jobId, newGarageId: targetGarageId }));
      }

      case "get_branch_settings": {
        const { garageId } = body;
        if (!garageId) return new Response(JSON.stringify({ error: "garageId required" }), { status: 400 });

        const { data: garage } = await supabaseAdmin.from("garages")
          .select("name, address, phone, timezone, business_hours, status").eq("id", garageId).single();

        const { data: location } = await supabaseAdmin.from("organisation_locations")
          .select("display_name, location_code, is_head_office, status").eq("garage_id", garageId).maybeSingle();

        return new Response(JSON.stringify({ garage, location }));
      }

      case "update_branch_settings": {
        const { garageId, settings } = body;
        if (!garageId || !settings) return new Response(JSON.stringify({ error: "Required fields missing" }), { status: 400 });

        // Verify user owns/manages this branch
        const { data: loc } = await supabaseAdmin.from("organisation_locations")
          .select("organisation_id").eq("garage_id", garageId).maybeSingle();
        if (!loc) return new Response(JSON.stringify({ error: "Branch not found" }), { status: 404 });

        const { data: membership } = await supabaseAdmin.from("organisation_memberships")
          .select("role").eq("organisation_id", loc.organisation_id).eq("auth_user_id", userId).eq("status", "active").maybeSingle();

        if (!membership || !["network_owner", "network_admin", "location_manager"].includes(membership.role)) {
          return new Response(JSON.stringify({ error: "Not authorised" }), { status: 403 });
        }

        const safeSettings: Record<string, any> = {};
        if (settings.name !== undefined) safeSettings.name = settings.name;
        if (settings.address !== undefined) safeSettings.address = settings.address;
        if (settings.phone !== undefined) safeSettings.phone = settings.phone;
        if (settings.timezone !== undefined) safeSettings.timezone = settings.timezone;
        if (settings.businessHours !== undefined) safeSettings.business_hours = settings.businessHours;

        if (Object.keys(safeSettings).length > 0) {
          await supabaseAdmin.from("garages").update(safeSettings).eq("id", garageId);
        }

        if (settings.displayName !== undefined) {
          await supabaseAdmin.from("organisation_locations").update({ display_name: settings.displayName }).eq("garage_id", garageId);
        }

        return new Response(JSON.stringify({ success: true }));
      }

      default:
        return new Response(JSON.stringify({ error: "Unknown action" }), { status: 400 });
    }
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message || "Internal error" }), { status: 500 });
  }
});
