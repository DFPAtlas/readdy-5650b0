import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

async function hash(s: string): Promise<string> {
  const d = new TextEncoder().encode(s);
  const h = await crypto.subtle.digest("SHA-256", d);
  return Array.from(new Uint8Array(h)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function maskEmail(e: string): string {
  const [local, domain] = e.split("@");
  if (!domain) return "***@***";
  const visible = local.length <= 3 ? local[0] : local.slice(0, 3);
  return visible + "***@" + domain;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });

  let body: any;
  try { body = await req.json(); } catch { return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400 }); }

  const rawToken = (body.token || "").trim();
  if (!rawToken) return new Response(JSON.stringify({ error: "Token required" }), { status: 400 });

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { autoRefreshToken: false, persistSession: false } });

  const tokenHash = await hash(rawToken);

  const { data: inv, error: iErr } = await supabase
    .from("garage_member_invitations")
    .select("id, garage_id, email_normalized, display_name, role, job_title, status, expires_at, created_at")
    .eq("token_hash", tokenHash)
    .single();

  if (iErr || !inv) {
    return new Response(JSON.stringify({ valid: false, message: "This GarageFlow team invitation is invalid or no longer available." }), { status: 200 });
  }

  // Check expiry
  if (inv.status === "expired" || (inv.status !== "accepted" && new Date(inv.expires_at) < new Date())) {
    return new Response(JSON.stringify({ valid: false, message: "This GarageFlow team invitation is invalid or no longer available." }), { status: 200 });
  }

  if (inv.status === "revoked" || inv.status === "superseded") {
    return new Response(JSON.stringify({ valid: false, message: "This GarageFlow team invitation is invalid or no longer available." }), { status: 200 });
  }

  if (inv.status === "accepted") {
    return new Response(JSON.stringify({ valid: false, message: "This GarageFlow team invitation is invalid or no longer available." }), { status: 200 });
  }

  // Mark first viewed without consuming
  if (!inv.first_viewed_at) {
    await supabase.from("garage_member_invitations").update({ first_viewed_at: new Date().toISOString() }).eq("id", inv.id);
  }

  // Get garage name
  const { data: g } = await supabase.from("garages").select("name").eq("id", inv.garage_id).single();

  return new Response(JSON.stringify({
    valid: true,
    display_name: inv.display_name,
    email_masked: maskEmail(inv.email_normalized),
    role: inv.role,
    job_title: inv.job_title,
    garage_name: g?.name || "Unknown Garage",
    expires_at: inv.expires_at,
  }), { status: 200 });
});
