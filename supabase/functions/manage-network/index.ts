import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const token = req.headers.get("Authorization")?.replace("Bearer ", "");
    if (!token) throw new Error("Unauthorized");
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) throw new Error("Unauthorized");

    const body = await req.json();
    const { action } = body;

    // ---- Organisation CRUD ----
    if (action === "get_organisations") {
      const { data, error } = await supabase.from("organisation_memberships").select("organisation_id, role, status, garage_organisations(id, name, legal_name, status, primary_contact_name, primary_contact_email, billing_reference, created_at)").eq("auth_user_id", user.id).eq("status", "active");
      if (error) throw new Error(error.message);
      const orgs = (data || []).map((m: any) => m.garage_organisations).filter(Boolean);
      return new Response(JSON.stringify({ code: "OK", data: orgs }), { headers: corsHeaders });
    }

    if (action === "get_organisation") {
      const { data, error } = await supabase.from("garage_organisations").select("*").eq("id", body.organisationId).single();
      if (error) throw new Error(error.message);
      const { data: locations } = await supabase.from("organisation_locations").select("*, garages(id, name, slug)").eq("organisation_id", body.organisationId);
      const { data: memberships } = await supabase.from("organisation_memberships").select("*").eq("organisation_id", body.organisationId);
      return new Response(JSON.stringify({ code: "OK", data: { ...data, locations: locations || [], memberships: memberships || [] } }), { headers: corsHeaders });
    }

    if (action === "get_organisation_locations") {
      const { data, error } = await supabase.from("organisation_locations").select("*, garages(id, name, slug)").eq("organisation_id", body.organisationId);
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data: data || [] }), { headers: corsHeaders });
    }

    if (action === "get_org_member_locations") {
      const { data: membership } = await supabase.from("organisation_memberships").select("id").eq("auth_user_id", user.id).eq("organisation_id", body.organisationId).eq("status", "active").single();
      if (!membership) return new Response(JSON.stringify({ code: "OK", data: [] }), { headers: corsHeaders });
      const { data, error } = await supabase.from("organisation_member_locations").select("garage_id, access_level, garages(id, name, slug)").eq("organisation_membership_id", membership.id);
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data: data || [] }), { headers: corsHeaders });
    }

    // ---- Network Dashboard ----
    if (action === "get_network_dashboard") {
      const { data: locations } = await supabase.from("organisation_locations").select("garage_id, display_name").eq("organisation_id", body.organisationId).eq("status", "active");
      const garageIds = (locations || []).map((l: any) => l.garage_id);
      if (garageIds.length === 0) {
        return new Response(JSON.stringify({ code: "OK", data: { organisations: [], locations: [], stats: {} } }), { headers: corsHeaders });
      }
      // Aggregate stats across locations
      const now = new Date().toISOString();
      const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
      const { count: openJobs } = await supabase.from("jobs").select("id", { count: "exact", head: true }).in("garage_id", garageIds).in("status", ["booked","in_progress","awaiting_parts","ready"]);
      const { count: bookingsToday } = await supabase.from("workshop_bookings").select("id", { count: "exact", head: true }).in("garage_id", garageIds).gte("starts_at", todayStart.toISOString());
      const { count: vehiclesReady } = await supabase.from("jobs").select("id", { count: "exact", head: true }).in("garage_id", garageIds).eq("status", "ready");
      const { data: invData } = await supabase.from("invoices").select("gross_total_minor, amount_paid_minor, balance_due_minor, status").in("garage_id", garageIds);
      const netInvoiced = (invData || []).filter((i: any) => !["draft","voided"].includes(i.status)).reduce((s: number, i: any) => s + (i.gross_total_minor || 0), 0);
      const paymentsCollected = (invData || []).reduce((s: number, i: any) => s + (i.amount_paid_minor || 0), 0);
      const outstanding = (invData || []).filter((i: any) => ["issued","sent","partially_paid"].includes(i.status)).reduce((s: number, i: any) => s + (i.balance_due_minor || 0), 0);
      // Stock value
      const { data: stockData } = await supabase.from("stock_balances").select("on_hand_milli, average_cost_minor").in("garage_id", garageIds);
      const stockValue = (stockData || []).reduce((s: number, b: any) => s + Math.round((b.on_hand_milli / 1000) * (b.average_cost_minor || 0)), 0);
      return new Response(JSON.stringify({ code: "OK", data: { locations: locations || [], stats: { openJobs: openJobs || 0, bookingsToday: bookingsToday || 0, vehiclesReady: vehiclesReady || 0, netInvoicedRevenue: netInvoiced, paymentsCollected, outstandingBalance: outstanding, stockValue, locationCount: garageIds.length } } }), { headers: corsHeaders });
    }

    // ---- Team ----
    if (action === "get_team") {
      const { data, error } = await supabase.from("organisation_memberships").select("*").eq("organisation_id", body.organisationId).order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      // Get member locations for each
      const result = [];
      for (const m of (data || [])) {
        const { data: locs } = await supabase.from("organisation_member_locations").select("garage_id, access_level, garages(name)").eq("organisation_membership_id", m.id);
        result.push({ ...m, locations: locs || [] });
      }
      return new Response(JSON.stringify({ code: "OK", data: result }), { headers: corsHeaders });
    }

    if (action === "invite_member") {
      const { organisationId, email, role, locationIds } = body;
      // Verify caller has admin rights
      const { data: callerMembership } = await supabase.from("organisation_memberships").select("role").eq("organisation_id", organisationId).eq("auth_user_id", user.id).eq("status", "active").single();
      if (!callerMembership || !["network_owner","network_admin"].includes(callerMembership.role)) throw new Error("Insufficient permissions");
      // Check existing
      const { data: existing } = await supabase.from("organisation_memberships").select("id").eq("organisation_id", organisationId).ilike("email_snapshot", email).maybeSingle();
      if (existing) throw new Error("Already a member or invited");
      // Generate token
      const token = crypto.randomUUID();
      const expiresAt = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
      const { data: invitation, error } = await supabase.from("organisation_invitations").insert({
        organisation_id: organisationId, email_snapshot: email.toLowerCase(), role,
        token_hash: token, expires_at: expiresAt, invited_by: user.id
      }).select().single();
      if (error) throw new Error(error.message);
      // Audit
      await supabase.from("organisation_audit_events").insert({ organisation_id: organisationId, actor_user_id: user.id, event_type: "member_invited", safe_metadata: { email: email.toLowerCase(), role, location_count: (locationIds || []).length } });
      return new Response(JSON.stringify({ code: "OK", data: invitation }), { headers: corsHeaders });
    }

    if (action === "remove_member") {
      const { membershipId, organisationId } = body;
      const { data: callerMembership } = await supabase.from("organisation_memberships").select("role").eq("organisation_id", organisationId).eq("auth_user_id", user.id).eq("status", "active").single();
      if (!callerMembership || !["network_owner","network_admin"].includes(callerMembership.role)) throw new Error("Insufficient permissions");
      const { error } = await supabase.from("organisation_memberships").update({ status: "removed", updated_at: new Date().toISOString() }).eq("id", membershipId).eq("organisation_id", organisationId);
      if (error) throw new Error(error.message);
      await supabase.from("organisation_audit_events").insert({ organisation_id: organisationId, actor_user_id: user.id, event_type: "member_removed", safe_metadata: { membershipId } });
      return new Response(JSON.stringify({ code: "OK", data: { removed: true } }), { headers: corsHeaders });
    }

    if (action === "update_member_role") {
      const { membershipId, organisationId, newRole } = body;
      const { data: callerMembership } = await supabase.from("organisation_memberships").select("role").eq("organisation_id", organisationId).eq("auth_user_id", user.id).eq("status", "active").single();
      if (!callerMembership || !["network_owner","network_admin"].includes(callerMembership.role)) throw new Error("Insufficient permissions");
      const { error } = await supabase.from("organisation_memberships").update({ role: newRole, updated_at: new Date().toISOString() }).eq("id", membershipId).eq("organisation_id", organisationId);
      if (error) throw new Error(error.message);
      await supabase.from("organisation_audit_events").insert({ organisation_id: organisationId, actor_user_id: user.id, event_type: "member_role_changed", safe_metadata: { membershipId, newRole } });
      return new Response(JSON.stringify({ code: "OK", data: { updated: true } }), { headers: corsHeaders });
    }

    // ---- Referrals ----
    if (action === "list_referrals") {
      const { data, error } = await supabase.from("location_referrals").select("*").eq("organisation_id", body.organisationId).order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data: data || [] }), { headers: corsHeaders });
    }

    if (action === "create_referral") {
      const { organisationId, sourceGarageId, targetGarageId, sourceCustomerId, sourceVehicleId, reason, sourceNotes, customerPermissionRecorded } = body;
      const { error } = await supabase.from("location_referrals").insert({
        organisation_id: organisationId, source_garage_id: sourceGarageId, target_garage_id: targetGarageId,
        source_customer_id: sourceCustomerId, source_vehicle_id: sourceVehicleId, reason,
        source_notes: sourceNotes, customer_permission_recorded: customerPermissionRecorded || false,
        status: "draft", created_by: user.id
      }).select().single();
      if (error) throw new Error(error.message);
      await supabase.from("organisation_audit_events").insert({ organisation_id: organisationId, garage_id: sourceGarageId, actor_user_id: user.id, event_type: "referral_created", safe_metadata: { targetGarageId } });
      return new Response(JSON.stringify({ code: "OK", data: { created: true } }), { headers: corsHeaders });
    }

    if (action === "update_referral_status") {
      const { referralId, organisationId, newStatus, targetBookingId } = body;
      const updates: any = { status: newStatus, updated_at: new Date().toISOString() };
      if (newStatus === "accepted") updates.accepted_by = user.id;
      if (targetBookingId) updates.target_booking_id = targetBookingId;
      const { error } = await supabase.from("location_referrals").update(updates).eq("id", referralId).eq("organisation_id", organisationId);
      if (error) throw new Error(error.message);
      await supabase.from("organisation_audit_events").insert({ organisation_id: organisationId, actor_user_id: user.id, event_type: `referral_${newStatus}` });
      return new Response(JSON.stringify({ code: "OK", data: { updated: true } }), { headers: corsHeaders });
    }

    // ---- Customer/Vehicle Search ----
    if (action === "search_customers") {
      const { organisationId, query, garageIds } = body;
      const locs = await supabase.from("organisation_locations").select("garage_id").eq("organisation_id", organisationId).eq("status", "active");
      const allowedGarageIds = (locs.data || []).map((l: any) => l.garage_id).filter((gid: string) => !garageIds || garageIds.length === 0 || garageIds.includes(gid));
      if (allowedGarageIds.length === 0) return new Response(JSON.stringify({ code: "OK", data: [] }), { headers: corsHeaders });
      const { data, error } = await supabase.from("customers").select("*, garages(name)").in("garage_id", allowedGarageIds).or(`name.ilike.%${query}%,phone.ilike.%${query}%,email.ilike.%${query}%`).limit(50);
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data: data || [] }), { headers: corsHeaders });
    }

    if (action === "search_vehicles") {
      const { organisationId, query, garageIds } = body;
      const locs = await supabase.from("organisation_locations").select("garage_id").eq("organisation_id", organisationId).eq("status", "active");
      const allowedGarageIds = (locs.data || []).map((l: any) => l.garage_id).filter((gid: string) => !garageIds || garageIds.length === 0 || garageIds.includes(gid));
      if (allowedGarageIds.length === 0) return new Response(JSON.stringify({ code: "OK", data: [] }), { headers: corsHeaders });
      const { data, error } = await supabase.from("vehicles").select("*, garages(name)").in("garage_id", allowedGarageIds).or(`registration.ilike.%${query}%,make.ilike.%${query}%,model.ilike.%${query}%`).limit(50);
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data: data || [] }), { headers: corsHeaders });
    }

    // ---- Customer/Vehicle Linking ----
    if (action === "list_customer_links") {
      const { data, error } = await supabase.from("organisation_customer_links").select("*, members:organisation_customer_members(id, garage_id, customer_id, match_method)").eq("organisation_id", body.organisationId);
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data: data || [] }), { headers: corsHeaders });
    }

    if (action === "list_vehicle_links") {
      const { data, error } = await supabase.from("organisation_vehicle_links").select("*, members:organisation_vehicle_members(id, garage_id, vehicle_id)").eq("organisation_id", body.organisationId);
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data: data || [] }), { headers: corsHeaders });
    }

    if (action === "create_customer_link") {
      const { organisationId, customerIds, garageIds } = body;
      const { data: link, error } = await supabase.from("organisation_customer_links").insert({
        organisation_id: organisationId, status: "active", created_by: user.id
      }).select().single();
      if (error) throw new Error(error.message);
      for (let i = 0; i < (customerIds || []).length; i++) {
        await supabase.from("organisation_customer_members").insert({
          organisation_customer_link_id: link.id, garage_id: garageIds[i], customer_id: customerIds[i],
          match_method: "manual", confirmed_by: user.id
        });
      }
      await supabase.from("organisation_audit_events").insert({ organisation_id: organisationId, actor_user_id: user.id, event_type: "customer_link_created" });
      return new Response(JSON.stringify({ code: "OK", data: link }), { headers: corsHeaders });
    }

    if (action === "create_vehicle_link") {
      const { organisationId, vehicleIds, garageIds, registrationNormalised } = body;
      const { data: link, error } = await supabase.from("organisation_vehicle_links").insert({
        organisation_id: organisationId, registration_normalised: registrationNormalised, status: "active"
      }).select().single();
      if (error) throw new Error(error.message);
      for (let i = 0; i < (vehicleIds || []).length; i++) {
        await supabase.from("organisation_vehicle_members").insert({
          organisation_vehicle_link_id: link.id, garage_id: garageIds[i], vehicle_id: vehicleIds[i], confirmed_by: user.id
        });
      }
      await supabase.from("organisation_audit_events").insert({ organisation_id: organisationId, actor_user_id: user.id, event_type: "vehicle_link_created" });
      return new Response(JSON.stringify({ code: "OK", data: link }), { headers: corsHeaders });
    }

    // ---- Network Diary ----
    if (action === "get_network_diary") {
      const { organisationId, dateFrom, dateTo, garageIds } = body;
      const locs = await supabase.from("organisation_locations").select("garage_id, display_name, garages(name)").eq("organisation_id", organisationId).eq("status", "active");
      const allowedGarageIds = (locs.data || []).map((l: any) => l.garage_id).filter((gid: string) => !garageIds || garageIds.length === 0 || garageIds.includes(gid));
      let q = supabase.from("workshop_bookings").select("*, customers(name), vehicles(registration,make,model)").in("garage_id", allowedGarageIds);
      if (dateFrom) q = q.gte("starts_at", dateFrom);
      if (dateTo) q = q.lte("starts_at", dateTo);
      q = q.order("starts_at", { ascending: true });
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data: { bookings: data || [], locations: locs.data || [] } }), { headers: corsHeaders });
    }

    // ---- Network Reports ----
    if (action === "get_network_reports") {
      const { organisationId, dateFrom, dateTo } = body;
      const locs = await supabase.from("organisation_locations").select("garage_id, display_name, garages(name)").eq("organisation_id", organisationId).eq("status", "active");
      const garageIds = (locs.data || []).map((l: any) => l.garage_id);
      const results = [];
      for (const loc of (locs.data || [])) {
        const { data: invs } = await supabase.from("invoices").select("gross_total_minor, amount_paid_minor, balance_due_minor, status").eq("garage_id", loc.garage_id);
        const revenue = (invs || []).filter((i: any) => !["draft","voided"].includes(i.status)).reduce((s: number, i: any) => s + (i.gross_total_minor || 0), 0);
        const payments = (invs || []).reduce((s: number, i: any) => s + (i.amount_paid_minor || 0), 0);
        const outstanding = (invs || []).filter((i: any) => ["issued","sent","partially_paid"].includes(i.status)).reduce((s: number, i: any) => s + (i.balance_due_minor || 0), 0);
        const { count: jobsCompleted } = await supabase.from("jobs").select("id", { count: "exact", head: true }).eq("garage_id", loc.garage_id).eq("status", "completed");
        const { count: bookingsCount } = await supabase.from("workshop_bookings").select("id", { count: "exact", head: true }).eq("garage_id", loc.garage_id).in("status", ["confirmed","arrived","in_progress","awaiting_parts","ready","completed"]);
        results.push({ garageId: loc.garage_id, displayName: loc.display_name || loc.garages?.name, name: loc.garages?.name, revenue, payments, outstanding, jobsCompleted: jobsCompleted || 0, bookingsCount: bookingsCount || 0 });
      }
      return new Response(JSON.stringify({ code: "OK", data: { locations: results, totalLocations: results.length } }), { headers: corsHeaders });
    }

    // ---- Settings ----
    if (action === "get_network_settings") {
      const { data, error } = await supabase.from("garage_organisations").select("*").eq("id", body.organisationId).single();
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    if (action === "update_network_settings") {
      const { organisationId, ...updates } = body;
      delete updates.action;
      const { error } = await supabase.from("garage_organisations").update({ ...updates, updated_at: new Date().toISOString() }).eq("id", organisationId);
      if (error) throw new Error(error.message);
      await supabase.from("organisation_audit_events").insert({ organisation_id: organisationId, actor_user_id: user.id, event_type: "settings_updated" });
      return new Response(JSON.stringify({ code: "OK", data: { updated: true } }), { headers: corsHeaders });
    }

    // ---- Admin ----
    if (action === "admin_get_networks") {
      const { data, error } = await supabase.from("garage_organisations").select("*").order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      const result = [];
      for (const org of (data || [])) {
        const { count: locationCount } = await supabase.from("organisation_locations").select("id", { count: "exact", head: true }).eq("organisation_id", org.id);
        const { count: memberCount } = await supabase.from("organisation_memberships").select("id", { count: "exact", head: true }).eq("organisation_id", org.id);
        result.push({ ...org, locationCount: locationCount || 0, memberCount: memberCount || 0 });
      }
      return new Response(JSON.stringify({ code: "OK", data: result }), { headers: corsHeaders });
    }

    if (action === "admin_create_organisation") {
      const { name, legalName, primaryContactName, primaryContactEmail, billingReference } = body;
      const { data, error } = await supabase.from("garage_organisations").insert({
        name, legal_name: legalName, primary_contact_name: primaryContactName,
        primary_contact_email: primaryContactEmail, billing_reference: billingReference,
        status: "active", created_by: user.id
      }).select().single();
      if (error) throw new Error(error.message);
      await supabase.from("organisation_audit_events").insert({ organisation_id: data.id, actor_user_id: user.id, event_type: "organisation_created" });
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    if (action === "admin_attach_location") {
      const { organisationId, garageId, displayName, locationCode, isHeadOffice } = body;
      // Check not already in another org
      const { data: existing } = await supabase.from("organisation_locations").select("id").eq("garage_id", garageId).eq("status", "active").maybeSingle();
      if (existing) throw new Error("Garage is already in an active organisation");
      const { data, error } = await supabase.from("organisation_locations").insert({
        organisation_id: organisationId, garage_id: garageId, display_name: displayName,
        location_code: locationCode, is_head_office: isHeadOffice || false, status: "active"
      }).select().single();
      if (error) throw new Error(error.message);
      await supabase.from("organisation_audit_events").insert({ organisation_id: organisationId, garage_id: garageId, actor_user_id: user.id, event_type: "location_attached" });
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    if (action === "admin_detach_location") {
      const { organisationId, garageId } = body;
      const { error } = await supabase.from("organisation_locations").update({ status: "removed", removed_at: new Date().toISOString() }).eq("organisation_id", organisationId).eq("garage_id", garageId);
      if (error) throw new Error(error.message);
      await supabase.from("organisation_audit_events").insert({ organisation_id: organisationId, garage_id: garageId, actor_user_id: user.id, event_type: "location_detached" });
      return new Response(JSON.stringify({ code: "OK", data: { detached: true } }), { headers: corsHeaders });
    }

    throw new Error(`Unknown action: ${action}`);
  } catch (err: any) {
    return new Response(JSON.stringify({ code: "Error", message: err.message }), { status: 400, headers: corsHeaders });
  }
});