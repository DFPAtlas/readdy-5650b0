import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey" };

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { token } = await req.json();
    if (!token) throw new Error("Token required");

    const supabaseAdmin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    const hashBuffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
    const tokenHash = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2,"0")).join("");

    const { data: inv } = await supabaseAdmin.from("customer_portal_invitations")
      .select("*, garage:garages(name,phone,address)").eq("token_hash", tokenHash).maybeSingle();

    if (!inv) return new Response(JSON.stringify({ code: "OK", data: { valid: false, reason: "This invitation link is invalid or no longer available." } }), { headers: corsHeaders });

    if (inv.accepted_at) return new Response(JSON.stringify({ code: "OK", data: { valid: false, reason: "This invitation link is invalid or no longer available." } }), { headers: corsHeaders });
    if (inv.revoked_at) return new Response(JSON.stringify({ code: "OK", data: { valid: false, reason: "This invitation link is invalid or no longer available." } }), { headers: corsHeaders });
    if (new Date(inv.expires_at) < new Date()) return new Response(JSON.stringify({ code: "OK", data: { valid: false, reason: "This invitation link is invalid or no longer available." } }), { headers: corsHeaders });

    return new Response(JSON.stringify({
      code: "OK",
      data: {
        valid: true,
        invitationId: inv.id,
        garageId: inv.garage_id,
        customerId: inv.customer_id,
        emailSnapshot: inv.email_snapshot,
        garageName: inv.garage?.name,
        expiresAt: inv.expires_at
      }
    }), { headers: corsHeaders });
  } catch (err) {
    return new Response(JSON.stringify({ code: "ServerError", message: err.message }), { status: 500, headers: corsHeaders });
  }
});
