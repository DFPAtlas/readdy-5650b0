import Stripe from "npm:stripe@^17";
import { createClient } from "npm:@supabase/supabase-js@^2";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!);

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

const PLAN_LOOKUP_KEYS: Record<string, string> = {
  starter: "starter",
  workshop: "workshop",
  pro: "pro",
  network: "network",
};

interface CheckoutRequest {
  plan: string;
  billing: "monthly" | "annual";
  successUrl: string;
  cancelUrl: string;
  email?: string;
  garageName?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
  }

  try {
    const body: CheckoutRequest = await req.json();
    const { plan, billing, successUrl, cancelUrl, email, garageName } = body;

    if (!plan || !billing || !successUrl || !cancelUrl) {
      return new Response(JSON.stringify({ error: "Missing required fields: plan, billing, successUrl, cancelUrl" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const lookupKey = PLAN_LOOKUP_KEYS[plan.toLowerCase()];
    if (!lookupKey) {
      return new Response(JSON.stringify({ error: "Invalid plan. Must be one of: starter, workshop, pro, network" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (billing !== "monthly" && billing !== "annual") {
      return new Response(JSON.stringify({ error: "Billing must be monthly or annual" }), { status: 400 });
    }

    // Network plan only supports monthly
    if (plan.toLowerCase() === "network" && billing === "annual") {
      return new Response(JSON.stringify({ error: "Network plan only supports monthly billing" }), { status: 400 });
    }

    const priceLookupKey = `${lookupKey}_${billing}`;

    // Find the price by lookup_key
    const prices = await stripe.prices.search({
      query: `lookup_key:'${priceLookupKey}' AND active:'true'`,
      limit: 1,
    });

    if (prices.data.length === 0) {
      return new Response(
        JSON.stringify({ error: "Price not found. Run provision-stripe-catalog first to set up products and prices." }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const priceId = prices.data[0].id;

    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        plan: lookupKey,
        billing,
        garage_name: garageName || "",
      },
      subscription_data: {
        metadata: {
          plan: lookupKey,
          billing,
          garage_name: garageName || "",
        },
      },
      allow_promotion_codes: true,
      billing_address_collection: "required",
      tax_id_collection: { enabled: true },
    };

    if (email) {
      sessionParams.customer_email = email;
    }

    const session = await stripe.checkout.sessions.create(sessionParams);

    return new Response(JSON.stringify({ url: session.url, sessionId: session.id }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Checkout error:", message);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
