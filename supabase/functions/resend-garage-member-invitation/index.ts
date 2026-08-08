import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const RESEND_KEY = Deno.env.get("RESEND_API_KEY")!;
const RESEND_DOMAIN = Deno.env.get("RESEND_FROM_DOMAIN")!;
const PUBLIC_URL = Deno.env.get("GARAGEFLOW_PUBLIC_URL") || "https://garageflow.co.uk";

function label(r: string) { return { owner: "Owner", manager: "Manager", service_advisor: "Service Adviser", technician: "Technician", accountant: "Accountant" }[r] || r; }
function summary(r: string) { return { manager: "Operational dashboard access.", service_advisor: "Customer-facing access to bookings and invoices.", technician: "Workshop access to view assigned jobs.", accountant: "Read-only access to invoices and financial exports." }[r] || ""; }
function esc(s: string) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

async function hash(s: string): Promise<string> {
  const d = new TextEncoder().encode(s);
  const h = await crypto.subtle.digest("SHA-256", d);
  return Array.from(new Uint8Array(h)).map(b => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
  const ah = req.headers.get("Authorization") || "";
  if (!ah.startsWith("Bearer ")) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data: { user: actor }, error: aErr } = await supabase.auth.getUser(ah.slice(7));
  if (aErr || !actor) return new Response(JSON.stringify({ error: "Invalid auth" }), { status: 401 });

  let body: any;
  try { body = await req.json(); } catch { return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400 }); }
  const invitationId = body.invitation_id;
  if (!invitationId) return new Response(JSON.stringify({ error: "invitation_id required" }), { status: 400 });

  // Load actor membership
  const { data: mem, error: mErr } = await supabase.from("garage_members").select("id,garage_id,role,status,display_name").eq("user_id", actor.id).eq("status", "active").limit(1);
  if (mErr || !mem || mem.length === 0) return new Response(JSON.stringify({ error: "No active membership" }), { status: 403 });
  const m = mem[0];

  // Load invitation
  const { data: inv, error: iErr } = await supabase.from("garage_member_invitations").select("*").eq("id", invitationId).single();
  if (iErr || !inv) return new Response(JSON.stringify({ error: "Invitation not found" }), { status: 404 });
  if (inv.garage_id !== m.garage_id) return new Response(JSON.stringify({ error: "Cross-garage access denied" }), { status: 403 });
  if (!["pending", "sent", "failed"].includes(inv.status)) return new Response(JSON.stringify({ error: "Cannot resend — invitation is " + inv.status }), { status: 400 });

  // Permission check — same rules as invite
  const ROLE_PERMS: Record<string, string[]> = { owner: ["manager", "service_advisor", "technician", "accountant"], manager: ["service_advisor", "technician"] };
  const allowed = ROLE_PERMS[m.role];
  if (!allowed || !allowed.includes(inv.role)) return new Response(JSON.stringify({ error: "Not permitted" }), { status: 403 });

  // Generate new token
  const rawToken = crypto.randomUUID() + crypto.randomUUID();
  const tokenHash = await hash(rawToken);
  const exp = new Date(Date.now() + 7 * 86400000).toISOString();

  // Create new invitation (supersedes old)
  const { data: newInv, error: nErr } = await supabase.from("garage_member_invitations").insert({
    garage_id: inv.garage_id,
    email_normalized: inv.email_normalized,
    display_name: inv.display_name,
    role: inv.role,
    job_title: inv.job_title,
    token_hash: tokenHash,
    status: "pending",
    expires_at: exp,
    created_by_user_id: actor.id,
  }).select().single();

  if (nErr) return new Response(JSON.stringify({ error: "Failed to create new invitation" }), { status: 500 });

  // Supersede old
  await supabase.from("garage_member_invitations").update({ status: "superseded", superseded_by_id: newInv.id }).eq("id", inv.id);

  // Send email
  const { data: g } = await supabase.from("garages").select("name").eq("id", inv.garage_id).single();
  const inviteUrl = `${PUBLIC_URL}/team-invite/${rawToken}`;

  try {
    const rr = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${RESEND_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: `GarageFlow <noreply@${RESEND_DOMAIN}>`,
        to: [inv.email_normalized],
        subject: `You've been invited to join ${g?.name || "a garage"} on GarageFlow`,
        html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:32px 24px;"><h1 style="color:#0d9488;font-size:24px;">GarageFlow</h1><p>Hello ${esc(inv.display_name)},</p><p><strong>${esc(m.display_name || actor.email || "Someone")}</strong> has re-sent your invitation to join <strong>${esc(g?.name || "a garage")}</strong> as a <strong>${label(inv.role)}</strong>.</p><div style="background:#f0fdfa;border-left:4px solid #0d9488;padding:12px 16px;margin:16px 0;border-radius:0 8px 8px 0;"><p style="color:#0f766e;font-size:14px;margin:0;">${summary(inv.role)}</p></div><a href="${inviteUrl}" style="display:inline-block;background:#0d9488;color:white;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;">Join GarageFlow</a><p style="color:#666;font-size:13px;margin-top:24px;">Expires in 7 days. Please do not forward.</p></div>`,
      }),
    });
    const rd = await rr.json();
    if (rr.ok && rd?.id) {
      await supabase.from("garage_member_invitations").update({ status: "sent", sent_at: new Date().toISOString(), provider_message_id: rd.id }).eq("id", newInv.id);
    }
  } catch (_) {}

  await supabase.from("garage_audit_events").insert({ garage_id: m.garage_id, actor_user_id: actor.id, event_type: "invitation_resent", safe_metadata: { old_invitation_id: inv.id, new_invitation_id: newInv.id } });

  return new Response(JSON.stringify({ success: true, invitation_id: newInv.id }), { status: 200 });
});
