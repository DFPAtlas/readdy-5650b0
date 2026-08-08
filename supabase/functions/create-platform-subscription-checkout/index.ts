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
    const { planKey, successUrl, cancelUrl, addonKey } = body;

    if (!planKey) return err("Missing planKey");

    // Verify owner
    const { data: member } = await supabase.from("garage_members").select("garage_id, role").eq("user_id", user.id).eq("status", "active").maybeSingle();
    if (!member || member.role !== "owner") return err("Only garage owners can manage billing", 403);

    const garageId = member.garage_id;
    const { data: garage } = await supabase.from("garages").select("name").eq("id", garageId).maybeSingle();
    if (!garage) return err("Garage not found");

    // Resolve plan from server config
    const { data: plan } = await supabase.from("billing_plans").select("id, plan_key, name, is_contact_sales").eq("plan_key", planKey).eq("is_public", true).eq("status", "active").maybeSingle();
    if (!plan) return err("Plan not found or not available");
    if (plan.is_contact_sales) return err("This plan requires contacting sales");

    // Get or create Stripe customer
    const { data: existingCust } = await supabase.from("garage_billing_customers").select("*").eq("garage_id", garageId).maybeSingle();
    let stripeCustomerId = existingCust?.stripe_customer_id;

    if (!stripeCustomerId) {
      const cust = await stripe.customers.create({
        name: garage.name,
        metadata: { garage_id: garageId },
      });
      stripeCustomerId = cust.id;
      await supabase.from("garage_billing_customers").insert({
        garage_id: garageId, stripe_customer_id: cust.id, environment: "test",
        created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      });
    }

    // Find active price for this plan
    const { data: price } = await supabase.from("billing_prices").select("*").eq("billing_plan_id", plan.id).eq("active", true).eq("environment", "test").maybeSingle();

    // Build line items
    const lineItems: any[] = [];
    if (price?.stripe_price_id) {
      lineItems.push({ price: price.stripe_price_id, quantity: 1 });
    } else {
      // No Stripe price configured — create a placeholder
      const prod = await stripe.products.create({ name: plan.name });
      const stripePrice = await stripe.prices.create({
        product: prod.id, currency: price?.currency ?? "gbp",
        unit_amount: price?.unit_amount_minor ?? (planKey === "starter" ? 4900 : planKey === "workshop" ? 9900 : 14900),
        recurring: { interval: (price?.interval ?? "month") as "month" },
      });
      lineItems.push({ price: stripePrice.id, quantity: 1 });
    }

    // Add AI Receptionist addon if requested
    if (addonKey) {
      const { data: addon } = await supabase.from("addon_products").select("*").eq("addon_key", addonKey).eq("active", true).maybeSingle();
      if (addon?.stripe_price_id) {
        lineItems.push({ price: addon.stripe_price_id, quantity: 1 });
      }
    }

    // Check for existing active subscription
    const { data: existingSub } = await supabase.from("garage_subscriptions").select("id, access_status").eq("garage_id", garageId).order("created_at", { ascending: false }).limit(1).maybeSingle();

    const idempotencyKey = `checkout-${garageId}-${Date.now()}`;
    const basePath = body.basePath ? `/${body.basePath}` : "";

    const session = await stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      line_items: lineItems,
      mode: "subscription",
      subscription_data: existingSub?.access_status === "trial_access" ? {
        trial_end: Math.floor(Date.now() / 1000) + 60 * 24 * 60 * 60,
      } : undefined,
      success_url: successUrl || `${req.headers.get("origin") ?? ""}${basePath}/billing/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl || `${req.headers.get("origin") ?? ""}${basePath}/billing/checkout/cancel`,
      metadata: { garage_id: garageId, plan_key: planKey },
    }, { idempotencyKey });

    // Record checkout session
    await supabase.from("billing_checkout_sessions").insert({
      garage_id: garageId, requested_plan_key: planKey,
      stripe_checkout_session_id: session.id, status: "pending",
      idempotency_key: idempotencyKey, requested_by: user.id,
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date().toISOString(),
    });

    return ok({ url: session.url, sessionId: session.id });
  } catch (e: any) {
    return err(e.message || "Internal error", 500);
  }
});