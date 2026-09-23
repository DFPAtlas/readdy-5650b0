import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const RESEND_KEY = Deno.env.get("RESEND_API_KEY")!;
const RESEND_DOMAIN = Deno.env.get("RESEND_FROM_DOMAIN")!;
const PUBLIC_URL = Deno.env.get("GARAGEFLOW_PUBLIC_URL") || "https://garageflow.co.uk";

const LIMITS: Record<string, number> = { starter: 2, workshop: 8, workshop_founding: 8, pro: 999, network: 999 };
const VALID_ROLES = ["manager", "service_advisor", "technician", "reception", "accountant", "read_only"];
const ROLE_PERMS: Record<string, string[]> = {
  owner: ["manager", "service_advisor", "technician", "reception", "accountant", "read_only"],
  manager: ["service_advisor", "technician", "reception", "read_only"],
};

function label(r: string) {
  return {
    owner: "Owner", manager: "Manager", service_advisor: "Service Adviser",
    technician: "Technician", reception: "Reception", accountant: "Accountant", read_only: "Read-only",
  }[r] || r;
}
function summary(r: string) {
  return {
    manager: "Operational dashboard access, can manage customers, vehicles, jobs, and invite technicians and service advisers.",
    service_advisor: "Customer-facing access to bookings, quotes, invoices and vehicle records.",
    technician: "Workshop access to view assigned jobs, add notes and progress updates.",
    reception: "Bookings, customer contact and vehicle arrival management.",
    accountant: "Read-only access to invoices, payment summaries and financial exports.",
    read_only: "Can view authorised information but cannot make changes.",
  }[r] || "";
}

async function hash(s: string): Promise<string> {
  const d = new TextEncoder().encode(s);
  const h = await crypto.subtle.digest("SHA-256", d);
  return Array.from(new Uint8Array(h)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function esc(s: string) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
  const ah = req.headers.get("Authorization") || "";
  if (!ah.startsWith("Bearer ")) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { autoRefreshToken: false, persistSession: false } });

  const { data: { user: actor }, error: aErr } = await supabase.auth.getUser(ah.slice(7));
  if (aErr || !actor) return new Response(JSON.stringify({ error: "Invalid auth" }), { status: 401 });

  let body: any;
  try { body = await req.json(); } catch { return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400 }); }

  const dn = (body.display_name || "").trim();
  const em = (body.email || "").trim().toLowerCase();
  const jt = (body.job_title || "").trim() || null;
  const role = body.role;

  if (!dn || !em || !role) return new Response(JSON.stringify({ error: "display_name, email and role required" }), { status: 400 });
  if (!VALID_ROLES.includes(role)) return new Response(JSON.stringify({ error: "Invalid role" }), { status: 400 });

  const { data: mem, error: mErr } = await supabase.from("garage_members").select("id,garage_id,role,status,display_name").eq("user_id", actor.id).eq("status", "active").limit(1);
  if (mErr || !mem || mem.length === 0) return new Response(JSON.stringify({ error: "No active membership" }), { status: 403 });

  const m = mem[0];
  const gid = m.garage_id;
  const allowed = ROLE_PERMS[m.role];
  if (!allowed || !allowed.includes(role)) return new Response(JSON.stringify({ error: "Not permitted to invite this role" }), { status: 403 });

  const { data: g, error: gErr } = await supabase.from("garages").select("status,name").eq("id", gid).single();
  if (gErr || !g || g.status !== "active") return new Response(JSON.stringify({ error: "Garage not active" }), { status: 404 });

  // Check duplicate
  const { data: dup } = await supabase.from("garage_member_invitations").select("id").eq("garage_id", gid).eq("email_normalized", em).in("status", ["pending", "sent"]).limit(1);
  if (dup && dup.length > 0) return new Response(JSON.stringify({ error: "Pending invitation already exists" }), { status: 409 });

  // Check existing membership against canonical auth.users identity.
  const { data: authUsers, error: authLookupErr } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (authLookupErr) return new Response(JSON.stringify({ error: "Unable to verify existing account" }), { status: 500 });
  const existingAuthUser = authUsers.users.find(u => u.email?.trim().toLowerCase() === em);
  if (existingAuthUser) {
    const { data: ex } = await supabase.from("garage_members").select("id").eq("garage_id", gid).eq("user_id", existingAuthUser.id).in("status", ["active","invited","suspended"]).limit(1);
    if (ex && ex.length > 0) return new Response(JSON.stringify({ error: "Already a member or invited" }), { status: 409 });
  }

  // Plan limit
  const { data: sub } = await supabase.from("garageflow_subscriptions").select("plan_id").eq("garage_id", gid).eq("status", "active").limit(1);
  const plan = (sub && sub.length > 0) ? (sub[0].plan_id || "starter") : "starter";
  const limit = LIMITS[plan] ?? 2;

  if (limit < 999) {
    const { count: mc } = await supabase.from("garage_members").select("id", { count: "exact", head: true }).eq("garage_id", gid).in("status", ["active","invited","suspended"]);
    const { count: pc } = await supabase.from("garage_member_invitations").select("id", { count: "exact", head: true }).eq("garage_id", gid).in("status", ["pending","sent"]);
    if ((mc ?? 0) + (pc ?? 0) >= limit) {
      return new Response(JSON.stringify({ error: "You have reached the team-member limit for your GarageFlow plan.", limit, current: (mc ?? 0) + (pc ?? 0) }), { status: 403 });
    }
  }

  const rawToken = crypto.randomUUID() + crypto.randomUUID();
  const tokenHash = await hash(rawToken);
  const exp = new Date(Date.now() + 7 * 86400000).toISOString();

  const { data: inv, error: iErr } = await supabase.from("garage_member_invitations").insert({
    garage_id: gid, email_normalized: em, display_name: dn, role, job_title: jt,
    token_hash: tokenHash, status: "pending", expires_at: exp, created_by_user_id: actor.id,
    send_count: 1,
  }).select().single();

  if (iErr) return new Response(JSON.stringify({ error: "Failed to create invitation" }), { status: 500 });

  // Send email
  const inviteUrl = `${PUBLIC_URL}/team-invite/${rawToken}`;
  const actorName = (m as any).display_name || actor.email || "A team member";

  let sendStatus = "failed";
  let messageId: string | null = null;

  if (RESEND_KEY && RESEND_DOMAIN) {
    try {
      const rr = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Authorization": `Bearer ${RESEND_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: `GarageFlow <noreply@${RESEND_DOMAIN}>`,
          to: [em],
          subject: `You've been invited to join ${g.name} on GarageFlow`,
          html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:32px 24px;"><h1 style="color:#0d9488;font-size:24px;margin:0 0 8px;">GarageFlow</h1><p style="color:#333;font-size:16px;margin:0 0 24px;">Hello ${esc(dn)},</p><p style="color:#333;font-size:16px;margin:0 0 16px;"><strong>${esc(actorName)}</strong> has invited you to join <strong>${esc(g.name)}</strong> on GarageFlow as a <strong>${label(role)}</strong>.</p><div style="background:#f0fdfa;border-left:4px solid #0d9488;padding:12px 16px;margin:0 0 24px;border-radius:0 8px 8px 0;"><p style="color:#0f766e;font-size:14px;margin:0;">${summary(role)}</p></div><a href="${inviteUrl}" style="display:inline-block;background:#0d9488;color:white;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;font-size:15px;margin-bottom:24px;">Join GarageFlow</a><p style="color:#666;font-size:13px;margin:0 0 8px;">This invitation expires in 7 days.</p><p style="color:#999;font-size:12px;margin:0;">Please do not forward this invitation.</p></div>`,
        }),
      });
      const rd = await rr.json();
      if (rr.ok && rd?.id) {
        sendStatus = "sent";
        messageId = rd.id;
      }
    } catch (_) { /* delivery failed, record truthfully */ }
  }

  // Update with delivery status
  await supabase.from("garage_member_invitations").update({
    status: sendStatus, sent_at: sendStatus === "sent" ? new Date().toISOString() : null,
    provider_message_id: messageId,
  }).eq("id", inv.id);

  await supabase.from("garage_audit_events").insert({
    garage_id: gid, actor_user_id: actor.id, event_type: "invitation_created",
    safe_metadata: { invitation_id: inv.id, role, email_domain: em.split("@")[1] || null },
  });

  return new Response(JSON.stringify({
    success: true, invitation_id: inv.id, status: sendStatus, expires_at: exp,
    delivery: sendStatus,
  }), { status: sendStatus === "sent" ? 201 : 202 });
});
