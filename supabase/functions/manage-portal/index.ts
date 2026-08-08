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

    if (action === "invite_customer") {
      return await handleInviteCustomer(supabaseAdmin, user, body);
    }
    if (action === "accept_invitation") {
      return await handleAcceptInvitation(supabaseAdmin, body);
    }
    if (action === "revoke_invitation") {
      return await handleRevokeInvitation(supabaseAdmin, user, body);
    }
    if (action === "resend_invitation") {
      return await handleResendInvitation(supabaseAdmin, user, body);
    }
    if (action === "link_portal_user") {
      return await handleLinkPortalUser(supabaseAdmin, user, body);
    }
    if (action === "get_portal_data") {
      return await handleGetPortalData(supabaseAdmin, user, body);
    }
    if (action === "update_preferences") {
      return await handleUpdatePreferences(supabaseAdmin, user, body);
    }
    if (action === "get_preferences") {
      return await handleGetPreferences(supabaseAdmin, user, body);
    }

    return new Response(JSON.stringify({ code: "InvalidParameter", message: "Unknown action" }), { status: 400, headers: corsHeaders });
  } catch (err) {
    return new Response(JSON.stringify({ code: "ServerError", message: err.message }), { status: 500, headers: corsHeaders });
  }
});

async function handleInviteCustomer(supabase: any, user: any, body: any) {
  const { customerId, garageId } = body;
  const memberRes = await supabase.from("garage_members").select("role").eq("garage_id", garageId).eq("user_id", user.id).eq("status", "active").maybeSingle();
  if (!memberRes.data || !["owner","manager","service_advisor"].includes(memberRes.data.role)) {
    return new Response(JSON.stringify({ code: "Forbidden", message: "Not authorized" }), { status: 403, headers: corsHeaders });
  }
  const custRes = await supabase.from("customers").select("id,email,name").eq("id", customerId).eq("garage_id", garageId).maybeSingle();
  if (!custRes.data || !custRes.data.email) {
    return new Response(JSON.stringify({ code: "InvalidParameter", message: "Customer not found or has no email" }), { status: 400, headers: corsHeaders });
  }
  const tokenBytes = new Uint8Array(32);
  crypto.getRandomValues(tokenBytes);
  const rawToken = Array.from(tokenBytes).map(b => b.toString(16).padStart(2,"0")).join("");
  const hashBuffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(rawToken));
  const tokenHash = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2,"0")).join("");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const now = new Date().toISOString();

  // Revoke existing pending invites
  await supabase.from("customer_portal_invitations").update({ revoked_at: now }).eq("garage_id", garageId).eq("customer_id", customerId).is("accepted_at", null).is("revoked_at", null);

  await supabase.from("customer_portal_invitations").insert({
    garage_id: garageId, customer_id: customerId, token_hash: tokenHash,
    email_snapshot: custRes.data.email, expires_at: expiresAt, invited_by: user.id, created_at: now
  });

  return new Response(JSON.stringify({ code: "OK", data: { token: rawToken, email: custRes.data.email, name: custRes.data.name } }), { headers: corsHeaders });
}

async function handleAcceptInvitation(supabase: any, body: any) {
  const { token, authUserId } = body;
  const hashBuffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  const tokenHash = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2,"0")).join("");
  const invRes = await supabase.from("customer_portal_invitations").select("*").eq("token_hash", tokenHash).maybeSingle();
  if (!invRes.data) return new Response(JSON.stringify({ code: "InvalidToken", message: "Invalid invitation link" }), { status: 400, headers: corsHeaders });
  const inv = invRes.data;
  if (inv.accepted_at) return new Response(JSON.stringify({ code: "AlreadyAccepted", message: "This invitation has already been used" }), { status: 400, headers: corsHeaders });
  if (inv.revoked_at) return new Response(JSON.stringify({ code: "Revoked", message: "This invitation has been revoked" }), { status: 400, headers: corsHeaders });
  if (new Date(inv.expires_at) < new Date()) return new Response(JSON.stringify({ code: "Expired", message: "This invitation has expired" }), { status: 400, headers: corsHeaders });

  const now = new Date().toISOString();
  await supabase.from("customer_portal_invitations").update({ accepted_at: now }).eq("id", inv.id);
  await supabase.from("customer_portal_users").upsert({
    garage_id: inv.garage_id, customer_id: inv.customer_id, auth_user_id: authUserId,
    status: "active", invited_at: inv.created_at, activated_at: now, created_at: now
  }, { onConflict: "garage_id,customer_id,auth_user_id" });

  return new Response(JSON.stringify({ code: "OK", data: { garageId: inv.garage_id, customerId: inv.customer_id } }), { headers: corsHeaders });
}

async function handleRevokeInvitation(supabase: any, user: any, body: any) {
  const { invitationId, garageId } = body;
  const memberRes = await supabase.from("garage_members").select("role").eq("garage_id", garageId).eq("user_id", user.id).eq("status", "active").maybeSingle();
  if (!memberRes.data || !["owner","manager"].includes(memberRes.data.role)) {
    return new Response(JSON.stringify({ code: "Forbidden", message: "Not authorized" }), { status: 403, headers: corsHeaders });
  }
  const now = new Date().toISOString();
  await supabase.from("customer_portal_invitations").update({ revoked_at: now }).eq("id", invitationId).eq("garage_id", garageId);
  return new Response(JSON.stringify({ code: "OK", data: { status: "revoked" } }), { headers: corsHeaders });
}

async function handleResendInvitation(supabase: any, user: any, body: any) {
  const { invitationId, garageId } = body;
  const memberRes = await supabase.from("garage_members").select("role").eq("garage_id", garageId).eq("user_id", user.id).eq("status", "active").maybeSingle();
  if (!memberRes.data || !["owner","manager","service_advisor"].includes(memberRes.data.role)) {
    return new Response(JSON.stringify({ code: "Forbidden", message: "Not authorized" }), { status: 403, headers: corsHeaders });
  }
  const invRes = await supabase.from("customer_portal_invitations").select("*").eq("id", invitationId).eq("garage_id", garageId).maybeSingle();
  if (!invRes.data) return new Response(JSON.stringify({ code: "NotFound", message: "Invitation not found" }), { status: 404, headers: corsHeaders });

  const tokenBytes = new Uint8Array(32);
  crypto.getRandomValues(tokenBytes);
  const rawToken = Array.from(tokenBytes).map(b => b.toString(16).padStart(2,"0")).join("");
  const hashBuffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(rawToken));
  const tokenHash = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2,"0")).join("");
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  await supabase.from("customer_portal_invitations").update({ revoked_at: now }).eq("id", invRes.data.id);
  await supabase.from("customer_portal_invitations").insert({
    garage_id: invRes.data.garage_id, customer_id: invRes.data.customer_id, token_hash: tokenHash,
    email_snapshot: invRes.data.email_snapshot, expires_at: expiresAt, invited_by: user.id, created_at: now
  });

  return new Response(JSON.stringify({ code: "OK", data: { token: rawToken, email: invRes.data.email_snapshot } }), { headers: corsHeaders });
}

async function handleLinkPortalUser(supabase: any, user: any, body: any) {
  const { customerId, garageId } = body;
  const now = new Date().toISOString();
  const { data: existing } = await supabase.from("customer_portal_users").select("id").eq("garage_id", garageId).eq("customer_id", customerId).eq("auth_user_id", user.id).maybeSingle();
  if (!existing) {
    await supabase.from("customer_portal_users").upsert({
      garage_id: garageId, customer_id: customerId, auth_user_id: user.id,
      status: "active", activated_at: now, created_at: now
    }, { onConflict: "garage_id,customer_id,auth_user_id" });
  }
  return new Response(JSON.stringify({ code: "OK", data: { status: "linked" } }), { headers: corsHeaders });
}

async function handleGetPortalData(supabase: any, user: any, body: any) {
  const { data: links } = await supabase.from("customer_portal_users").select("garage_id,customer_id").eq("auth_user_id", user.id).eq("status", "active");
  if (!links || links.length === 0) {
    return new Response(JSON.stringify({ code: "OK", data: { garages: [], vehicles: [], bookings: [], quotes: [], invoices: [], documents: [] } }), { headers: corsHeaders });
  }
  const garageIds = [...new Set(links.map((l: any) => l.garage_id))];
  const customerIds = [...new Set(links.map((l: any) => l.customer_id))];

  const { data: garages } = await supabase.from("garages").select("id,name,phone,address").in("id", garageIds);
  const { data: vehicles } = await supabase.from("vehicles").select("*").in("customer_id", customerIds);
  const { data: bookings } = await supabase.from("workshop_bookings").select("*, customer:customers(name), vehicle:vehicles(registration,make,model)").in("customer_id", customerIds).order("starts_at", { ascending: false }).limit(10);
  const { data: quotes } = await supabase.from("quotes").select("id,quote_number,title,status,gross_total_minor,expires_at,created_at,customer_id,vehicle:vehicles(registration)").in("customer_id", customerIds).order("created_at", { ascending: false }).limit(10);
  const { data: invoices } = await supabase.from("invoices").select("*").in("customer_id", customerIds).order("created_at", { ascending: false }).limit(20);
  const { data: prefs } = await supabase.from("customer_communication_preferences").select("*").in("customer_id", customerIds);

  return new Response(JSON.stringify({ code: "OK", data: { garages: garages || [], vehicles: vehicles || [], bookings: bookings || [], quotes: quotes || [], invoices: invoices || [], preferences: prefs || [] } }), { headers: corsHeaders });
}

async function handleUpdatePreferences(supabase: any, user: any, body: any) {
  const { customerId, garageId, ...prefs } = body;
  const { data: link } = await supabase.from("customer_portal_users").select("id").eq("garage_id", garageId).eq("customer_id", customerId).eq("auth_user_id", user.id).eq("status", "active").maybeSingle();
  if (!link) return new Response(JSON.stringify({ code: "Forbidden", message: "Not authorized" }), { status: 403, headers: corsHeaders });
  const now = new Date().toISOString();
  await supabase.from("customer_communication_preferences").upsert({
    garage_id: garageId, customer_id: customerId, ...prefs, updated_at: now
  }, { onConflict: "garage_id,customer_id" });
  return new Response(JSON.stringify({ code: "OK", data: { status: "updated" } }), { headers: corsHeaders });
}

async function handleGetPreferences(supabase: any, user: any, body: any) {
  const { customerId, garageId } = body;
  const { data: link } = await supabase.from("customer_portal_users").select("id").eq("garage_id", garageId).eq("customer_id", customerId).eq("auth_user_id", user.id).eq("status", "active").maybeSingle();
  if (!link) return new Response(JSON.stringify({ code: "Forbidden", message: "Not authorized" }), { status: 403, headers: corsHeaders });
  const { data } = await supabase.from("customer_communication_preferences").select("*").eq("garage_id", garageId).eq("customer_id", customerId).maybeSingle();
  return new Response(JSON.stringify({ code: "OK", data: data || null }), { headers: corsHeaders });
}
