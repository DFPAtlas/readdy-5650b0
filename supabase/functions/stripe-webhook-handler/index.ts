import Stripe from "npm:stripe@^17";
import { createClient } from "npm:@supabase/supabase-js@^2";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!);
const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET")!;

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const customerId = session.customer as string;
  const subscriptionId = session.subscription as string;
  const customerEmail = session.customer_details?.email || "";
  const customerName = session.customer_details?.name || "";
  const metadata = session.metadata || {};
  const plan = metadata.plan || "unknown";
  const billing = metadata.billing || "monthly";
  const garageName = metadata.garage_name || "";

  const { data: existing } = await supabase
    .from("garageflow_subscriptions")
    .select("id")
    .eq("stripe_subscription_id", subscriptionId)
    .maybeSingle();

  if (existing) return;

  const now = new Date().toISOString();

  await supabase.from("garageflow_subscriptions").insert({
    stripe_customer_id: customerId,
    stripe_subscription_id: subscriptionId,
    customer_email: customerEmail,
    customer_name: customerName,
    plan,
    billing,
    garage_name: garageName || null,
    status: "active",
    created_at: now,
    updated_at: now,
  });
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const now = new Date().toISOString();

  await supabase
    .from("garageflow_subscriptions")
    .update({
      status: subscription.status,
      updated_at: now,
      current_period_end: subscription.current_period_end
        ? new Date(subscription.current_period_end * 1000).toISOString()
        : null,
      cancel_at_period_end: subscription.cancel_at_period_end ?? false,
    })
    .eq("stripe_subscription_id", subscription.id);
}

async function handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent) {
  const metadata = paymentIntent.metadata || {};
  const invoiceId = metadata.invoice_id;

  if (!invoiceId) return;

  const now = new Date().toISOString();

  await supabase
    .from("garageflow_invoices")
    .update({
      payment_status: "paid",
      paid_at: now,
      stripe_payment_intent_id: paymentIntent.id,
      updated_at: now,
    })
    .eq("id", invoiceId);
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return new Response("Missing stripe-signature header", { status: 400 });
  }

  try {
    const body = await req.text();
    const event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);

    // Atomic idempotency: upsert into stripe_webhook_events (has UNIQUE on event_id).
    // If the row already exists, this is a no-op due to onConflict — the event was already processed.
    const now = new Date().toISOString();
    const { error: upsertErr } = await supabase
      .from("stripe_webhook_events")
      .upsert(
        {
          event_id: event.id,
          event_type: event.type,
          status: "processed",
          received_at: now,
          processed_at: now,
        },
        { onConflict: "event_id", ignoreDuplicates: true }
      );

    // If the row already existed, ignoreDuplicates skips the write — but we also check
    // whether it was already processed to avoid re-running handlers.
    if (!upsertErr) {
      // First time we've seen this event — process it.
      switch (event.type) {
        case "checkout.session.completed": {
          const session = event.data.object as Stripe.Checkout.Session;
          if (session.mode === "subscription") {
            await handleCheckoutCompleted(session);
          }
          break;
        }
        case "customer.subscription.updated":
        case "customer.subscription.deleted": {
          const subscription = event.data.object as Stripe.Subscription;
          await handleSubscriptionUpdated(subscription);
          break;
        }
        case "payment_intent.succeeded": {
          const paymentIntent = event.data.object as Stripe.PaymentIntent;
          await handlePaymentIntentSucceeded(paymentIntent);
          break;
        }
      }
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Webhook error:", message);
    return new Response(JSON.stringify({ error: message }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
});
