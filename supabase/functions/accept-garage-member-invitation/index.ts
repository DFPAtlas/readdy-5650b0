import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

async function hash(s: string): Promise<string> {
  const d = new TextEncoder().encode(s);
  const h = await crypto.subtle.digest("SHA-256", d);
  return Array.from(new Uint8Array(h)).map(b => b.toString(16).padStart(2, "0")).join("");
}

const LIMITS: Record<string, number> = { starter: 2, workshop: 8, workshop_founding: 8, pro: 999, network: 999 };

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });

  const ah = req.headers.get("Authorization") || "";
  if (!ah.startsWith("Bearer ")) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { autoRefreshToken: false, persistSession: false } });

  const { data: { user: actor }, error: aErr } = await supabase.auth.getUser(ah.slice(7));
  if (aErr || !actor) return new Response(JSON.stringify({ error: "Invalid auth" }), { status: 401 });

  let body: any;
  try { body = await req.json(); } catch { return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400 }); }

  const rawToken = (body.token || "").trim();
  if (!rawToken) return new Response(JSON.stringify({ error: "Token required" }), { status: 400 });

  const tokenHash = await hash(rawToken);

  const { data: inv, error: iErr } = await supabase
    .from("garage_member_invitations")
    .select("id, garage_id, email_normalized, display_name, role, job_title, status, expires_at")
    .eq("token_hash", tokenHash)
    .single();

  if (iErr || !inv) return new Response(JSON.stringify({ error: "Invalid invitation" }), { status: 404 });

  // Validate invitation status
  if (inv.status === "accepted") return new Response(JSON.stringify({ error: "This invitation has already been accepted." }), { status: 410 });
  if (inv.status === "revoked") return new Response(JSON.stringify({ error: "This invitation has been revoked." }), { status: 410 });
  if (inv.status === "superseded") return new Response(JSON.stringify({ error: "This invitation has been replaced by a newer one." }), { status: 410 });
  if (inv.status === "expired" || new Date(inv.expires_at) < new Date()) {
    await supabase.from("garage_member_invitations").update({ status: "expired" }).eq("id", inv.id);
    return new Response(JSON.stringify({ error: "This invitation has expired." }), { status: 410 });
  }

  // Verify email matches authenticated user
  const actorEmail = actor.email?.toLowerCase();
  if (!actorEmail || actorEmail !== inv.email_normalized) {
    return new Response(JSON.stringify({ error: "This invitation was sent to a different email address. Sign out and continue with the invited account." }), { status: 403 });
  }

  // Recheck plan limit
  const { data: sub } = await supabase.from("garageflow_subscriptions").select("plan_id").eq("garage_id", inv.garage_id).eq("status", "active").limit(1);
  const plan = (sub && sub.length > 0) ? (sub[0].plan_id || "starter") : "starter";
  const limit = LIMITS[plan] ?? 2;
  if (limit < 999) {
    const { count: mc } = await supabase.from("garage_members").select("id", { count: "exact", head: true }).eq("garage_id", inv.garage_id).in("status", ["active","invited","suspended"]).neq("role", "owner");
    if ((mc ?? 0) >= limit) return new Response(JSON.stringify({ error: "The team-member limit has been reached for this garage." }), { status: 403 });
  }

  // Check duplicate membership
  const { data: exist } = await supabase.from("garage_members").select("id").eq("garage_id", inv.garage_id).eq("user_id", actor.id).in("status", ["active","invited","suspended"]).limit(1);
  if (exist && exist.length > 0) return new Response(JSON.stringify({ error: "You are already a member of this garage." }), { status: 409 });

  const now = new Date().toISOString();

  // Create membership
  const { data: member, error: mErr } = await supabase.from("garage_members").insert({
    garage_id: inv.garage_id,
    user_id: actor.id,
    role: inv.role,
    status: "active",
    display_name: inv.display_name,
    job_title: inv.job_title,
    invited_at: inv.created_at,
    joined_at: now,
  }).select().single();

  if (mErr) return new Response(JSON.stringify({ error: "Failed to create membership: " + mErr.message }), { status: 500 });

  // Mark invitation accepted
  await supabase.from("garage_member_invitations").update({ status: "accepted", accepted_at: now }).eq("id", inv.id);

  // Audit
  await supabase.from("garage_audit_events").insert({
    garage_id: inv.garage_id,
    actor_user_id: actor.id,
    target_user_id: actor.id,
    event_type: "invitation_accepted",
    safe_metadata: { invitation_id: inv.id, role: inv.role },
  });

  return new Response(JSON.stringify({
    success: true,
    member_id: member.id,
    garage_id: inv.garage_id,
    role: inv.role,
    display_name: inv.display_name,
  }), { status: 200 });
});
