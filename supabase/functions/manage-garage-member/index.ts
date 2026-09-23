import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const VALID_ROLES = ["owner", "manager", "service_advisor", "technician", "accountant"];
const ROLE_HIERARCHY: Record<string, number> = { owner: 100, manager: 80, service_advisor: 50, technician: 40, accountant: 30 };

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
  const ah = req.headers.get("Authorization") || "";
  if (!ah.startsWith("Bearer ")) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data: { user: actor }, error: aErr } = await supabase.auth.getUser(ah.slice(7));
  if (aErr || !actor) return new Response(JSON.stringify({ error: "Invalid auth" }), { status: 401 });

  let body: any;
  try { body = await req.json(); } catch { return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400 }); }

  const action = body.action; // "change_role" | "suspend" | "restore" | "remove"
  const targetMemberId = body.member_id;
  const newRole = body.new_role;
  const reason = body.reason;

  if (!action || !targetMemberId) return new Response(JSON.stringify({ error: "action and member_id required" }), { status: 400 });
  if (!["change_role", "suspend", "restore", "remove"].includes(action)) return new Response(JSON.stringify({ error: "Invalid action" }), { status: 400 });

  // Load actor
  const { data: actorMem, error: amErr } = await supabase.from("garage_members").select("id,garage_id,role,status,display_name").eq("user_id", actor.id).eq("status", "active").limit(1);
  if (amErr || !actorMem || actorMem.length === 0) return new Response(JSON.stringify({ error: "No active membership" }), { status: 403 });
  const a = actorMem[0];

  // Load target
  const { data: target, error: tErr } = await supabase.from("garage_members").select("*").eq("id", targetMemberId).single();
  if (tErr || !target) return new Response(JSON.stringify({ error: "Member not found" }), { status: 404 });
  if (target.garage_id !== a.garage_id) return new Response(JSON.stringify({ error: "Cross-garage access denied" }), { status: 403 });

  const actorLevel = ROLE_HIERARCHY[a.role] || 0;
  const targetLevel = ROLE_HIERARCHY[target.role] || 0;

  if (action === "change_role") {
    if (!newRole || !VALID_ROLES.includes(newRole)) return new Response(JSON.stringify({ error: "Invalid new role" }), { status: 400 });
    if (a.role !== "owner") return new Response(JSON.stringify({ error: "Only owners can change roles" }), { status: 403 });
    if (actorLevel <= targetLevel) return new Response(JSON.stringify({ error: "Cannot change role of equal or higher-level member" }), { status: 403 });

    // Last owner check
    if (target.role === "owner" && newRole !== "owner") {
      const { count: oc } = await supabase.from("garage_members").select("id", { count: "exact", head: true }).eq("garage_id", a.garage_id).eq("role", "owner").eq("status", "active");
      if ((oc ?? 0) <= 1) return new Response(JSON.stringify({ error: "Cannot demote the only owner" }), { status: 403 });
    }

    await supabase.from("garage_members").update({ role: newRole, updated_at: new Date().toISOString() }).eq("id", target.id);
    await supabase.from("garage_audit_events").insert({ garage_id: a.garage_id, actor_user_id: actor.id, target_user_id: target.user_id, event_type: "role_changed", safe_metadata: { member_id: target.id, old_role: target.role, new_role: newRole } });

    return new Response(JSON.stringify({ success: true, action: "role_changed", new_role: newRole }), { status: 200 });
  }

  if (action === "suspend") {
    if (target.status !== "active") return new Response(JSON.stringify({ error: "Member is not active" }), { status: 400 });

    // Manager can only suspend technician or service_advisor
    if (a.role === "manager" && !["technician", "service_advisor"].includes(target.role)) return new Response(JSON.stringify({ error: "Not permitted to suspend this role" }), { status: 403 });

    // Owner cannot be suspended
    if (target.role === "owner") return new Response(JSON.stringify({ error: "Cannot suspend the owner" }), { status: 403 });

    if (actorLevel <= targetLevel && a.role !== "owner") return new Response(JSON.stringify({ error: "Cannot suspend equal or higher-level member" }), { status: 403 });

    // Last owner check
    if (target.role === "owner") {
      const { count: oc } = await supabase.from("garage_members").select("id", { count: "exact", head: true }).eq("garage_id", a.garage_id).eq("role", "owner").eq("status", "active");
      if ((oc ?? 0) <= 1) return new Response(JSON.stringify({ error: "Cannot suspend the only owner" }), { status: 403 });
    }

    await supabase.from("garage_members").update({ status: "suspended", suspended_at: new Date().toISOString(), suspended_by_user_id: actor.id, suspension_reason: reason || null, updated_at: new Date().toISOString() }).eq("id", target.id);
    await supabase.from("garage_audit_events").insert({ garage_id: a.garage_id, actor_user_id: actor.id, target_user_id: target.user_id, event_type: "member_suspended", safe_metadata: { member_id: target.id, reason: reason || null } });

    return new Response(JSON.stringify({ success: true, action: "suspended" }), { status: 200 });
  }

  if (action === "restore") {
    if (target.status !== "suspended") return new Response(JSON.stringify({ error: "Member is not suspended" }), { status: 400 });
    if (a.role === "manager" && !["technician", "service_advisor"].includes(target.role)) return new Response(JSON.stringify({ error: "Not permitted to restore this role" }), { status: 403 });

    await supabase.from("garage_members").update({ status: "active", suspended_at: null, suspended_by_user_id: null, suspension_reason: null, updated_at: new Date().toISOString() }).eq("id", target.id);
    await supabase.from("garage_audit_events").insert({ garage_id: a.garage_id, actor_user_id: actor.id, target_user_id: target.user_id, event_type: "member_restored", safe_metadata: { member_id: target.id } });

    return new Response(JSON.stringify({ success: true, action: "restored" }), { status: 200 });
  }

  if (action === "remove") {
    if (a.role !== "owner") return new Response(JSON.stringify({ error: "Only owners can remove members" }), { status: 403 });
    if (target.role === "owner") {
      // Cannot self-remove or remove only owner
      const { count: oc } = await supabase.from("garage_members").select("id", { count: "exact", head: true }).eq("garage_id", a.garage_id).eq("role", "owner").eq("status", "active");
      if ((oc ?? 0) <= 1) return new Response(JSON.stringify({ error: "Cannot remove the only owner" }), { status: 403 });
    }

    await supabase.from("garage_members").update({ status: "removed", removed_at: new Date().toISOString(), removed_by_user_id: actor.id, updated_at: new Date().toISOString() }).eq("id", target.id);
    // Revoke pending invitations using the canonical auth.users email.
    const { data: targetAuth } = await supabase.auth.admin.getUserById(target.user_id);
    const targetEmail = targetAuth.user?.email?.trim().toLowerCase();
    if (targetEmail) {
      await supabase.from("garage_member_invitations").update({ status: "revoked", revoked_at: new Date().toISOString(), revoked_by_user_id: actor.id }).eq("garage_id", a.garage_id).eq("email_normalized", targetEmail).in("status", ["pending", "sent"]);
    }
    await supabase.from("garage_audit_events").insert({ garage_id: a.garage_id, actor_user_id: actor.id, target_user_id: target.user_id, event_type: "member_removed", safe_metadata: { member_id: target.id, reason: reason || null } });

    return new Response(JSON.stringify({ success: true, action: "removed" }), { status: 200 });
  }

  return new Response(JSON.stringify({ error: "Unknown action" }), { status: 400 });
});
