import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Stripe from "https://esm.sh/stripe@16.6.0?target=deno";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, {
  apiVersion: "2024-12-18.acacia",
});

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

function ok(data: unknown) { return new Response(JSON.stringify({ code: "OK", data }), { status: 200, headers: { "Content-Type": "application/json" } }); }
function err(message: string, status = 400) { return new Response(JSON.stringify({ code: "ERROR", message }), { status, headers: { "Content-Type": "application/json" } }); }

serve(async (req: Request) => {
  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return err("Unauthorized", 401);

    const body = await req.json();
    const { returnUrl } = body;

    const { data: member } = await supabase.from("garage_members").select("garage_id, role").eq("user_id", user.id).eq("status", "active").maybeSingle();
    if (!member || member.role !== "owner") return err("Only garage owners can access billing", 403);

    const garageId = member.garage_id;
    const { data: bc } = await supabase.from("garage_billing_customers").select("*").eq("garage_id", garageId).maybeSingle();
    if (!bc?.stripe_customer_id) return err("No Stripe customer found — create a subscription first");

    const basePath = body.basePath ? `/${body.basePath}` : "";
    const session = await stripe.billingPortal.sessions.create({
      customer: bc.stripe_customer_id,
      return_url: returnUrl || `${req.headers.get("origin") ?? ""}${basePath}/dashboard/settings/billing`,
    });

    return ok({ url: session.url });
  } catch (e: any) {
    return err(e.message || "Internal error", 500);
  }
});