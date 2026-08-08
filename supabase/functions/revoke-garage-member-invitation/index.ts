import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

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

  const { data: mem, error: mErr } = await supabase.from("garage_members").select("id,garage_id,role,status").eq("user_id", actor.id).eq("status", "active").limit(1);
  if (mErr || !mem || mem.length === 0) return new Response(JSON.stringify({ error: "No active membership" }), { status: 403 });
  const m = mem[0];

  const { data: inv, error: iErr } = await supabase.from("garage_member_invitations").select("*").eq("id", invitationId).single();
  if (iErr || !inv) return new Response(JSON.stringify({ error: "Invitation not found" }), { status: 404 });
  if (inv.garage_id !== m.garage_id) return new Response(JSON.stringify({ error: "Cross-garage access denied" }), { status: 403 });

  const ROLE_PERMS: Record<string, string[]> = { owner: ["manager", "service_advisor", "technician", "accountant"], manager: ["service_advisor", "technician"] };
  const allowed = ROLE_PERMS[m.role];
  if (!allowed || !allowed.includes(inv.role)) return new Response(JSON.stringify({ error: "Not permitted" }), { status: 403 });

  if (!["pending", "sent"].includes(inv.status)) return new Response(JSON.stringify({ error: "Cannot revoke — invitation is " + inv.status }), { status: 400 });

  await supabase.from("garage_member_invitations").update({ status: "revoked", revoked_at: new Date().toISOString(), revoked_by_user_id: actor.id }).eq("id", inv.id);

  await supabase.from("garage_audit_events").insert({ garage_id: m.garage_id, actor_user_id: actor.id, event_type: "invitation_revoked", safe_metadata: { invitation_id: inv.id, role: inv.role, email_domain: inv.email_normalized.split("@")[1] } });

  return new Response(JSON.stringify({ success: true }), { status: 200 });
});
