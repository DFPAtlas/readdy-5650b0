import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Stripe from "https://esm.sh/stripe@16.6.0?target=deno";

const STRIPE_SECRET_KEY = Deno.env.get("STRIPE_SECRET_KEY")!;
const STRIPE_WEBHOOK_SECRET = Deno.env.get("STRIPE_PLATFORM_WEBHOOK_SECRET") ?? Deno.env.get("STRIPE_WEBHOOK_SECRET") ?? "";

const stripe = new Stripe(STRIPE_SECRET_KEY, { apiVersion: "2024-12-18.acacia" });

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

function ok(data?: unknown) {
  return new Response(JSON.stringify({ code: "OK", data: data ?? null }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

function getAccessStatus(stripeStatus: string): string {
  switch (stripeStatus) {
    case "active": return "full_access";
    case "trialing": return "trial_access";
    case "past_due": return "payment_attention";
    case "unpaid": return "restricted_read_only";
    case "incomplete": return "payment_attention";
    case "incomplete_expired": return "ended";
    case "canceled": return "ended";
    case "paused": return "restricted_read_only";
    default: return "trial_access";
  }
}

async function recordEvent(eventId: string, eventType: string, objectId: string, environment: string) {
  const now = new Date().toISOString();
  const { error: upsertErr } = await supabase
    .from("billing_webhook_events")
    .upsert(
      {
        stripe_event_id: eventId,
        event_type: eventType,
        object_id: objectId,
        environment: environment,
        processing_status: "received",
        attempt_count: 1,
        received_at: now,
      },
      { onConflict: "stripe_event_id", ignoreDuplicates: true }
    );
  return { error: upsertErr };
}

async function markProcessing(eventId: string, environment: string) {
  const now = new Date().toISOString();
  await supabase
    .from("billing_webhook_events")
    .upsert(
      {
        stripe_event_id: eventId,
        event_type: "processing",
        object_id: null,
        environment: environment,
        processing_status: "processing",
        received_at: now,
        processed_at: now,
      },
      { onConflict: "stripe_event_id" }
    );
}

async function markProcessed(eventId: string, environment: string) {
  const now = new Date().toISOString();
  await supabase
    .from("billing_webhook_events")
    .update({
      processing_status: "processed",
      processed_at: now,
    })
    .eq("stripe_event_id", eventId);
}

async function markFailed(eventId: string, errorMsg: string, attemptCount: number) {
  await supabase
    .from("billing_webhook_events")
    .update({
      processing_status: "failed",
      error_code: (errorMsg ?? "").substring(0, 255),
      attempt_count: attemptCount,
    })
    .eq("stripe_event_id", eventId);
}

/**
 * Sync a subscription from Stripe to our local projection.
 * Includes event ordering protection: won't overwrite newer local state
 * with data from an older Stripe event.
 */
async function syncSubscription(subscriptionId: string, stripeEventCreated: number) {
  const sub = await stripe.subscriptions.retrieve(subscriptionId);
  const garageId = sub.metadata?.garage_id;
  if (!garageId) return;

  // Event ordering check: don't overwrite if we already have a newer event
  const { data: existing } = await supabase
    .from("garage_subscriptions")
    .select("last_stripe_event_created")
    .eq("stripe_subscription_id", sub.id)
    .maybeSingle();

  if (existing?.last_stripe_event_created && existing.last_stripe_event_created > stripeEventCreated) {
    console.log(`Skipping sync for ${sub.id}: existing event ${existing.last_stripe_event_created} is newer than incoming ${stripeEventCreated}`);
    return;
  }

  const accessStatus = getAccessStatus(sub.status);

  const row: Record<string, unknown> = {
    garage_id: garageId,
    stripe_subscription_id: sub.id,
    stripe_customer_id: typeof sub.customer === "string" ? sub.customer : sub.customer?.id,
    stripe_status: sub.status,
    billing_interval: sub.items?.data?.[0]?.plan?.interval ?? "month",
    currency: sub.currency ?? "gbp",
    current_period_start: sub.current_period_start
      ? new Date(sub.current_period_start * 1000).toISOString()
      : null,
    current_period_end: sub.current_period_end
      ? new Date(sub.current_period_end * 1000).toISOString()
      : null,
    trial_start: sub.trial_start ? new Date(sub.trial_start * 1000).toISOString() : null,
    trial_end: sub.trial_end ? new Date(sub.trial_end * 1000).toISOString() : null,
    cancel_at_period_end: sub.cancel_at_period_end,
    cancel_at: sub.cancel_at ? new Date(sub.cancel_at * 1000).toISOString() : null,
    cancelled_at: sub.canceled_at ? new Date(sub.canceled_at * 1000).toISOString() : null,
    ended_at: sub.ended_at ? new Date(sub.ended_at * 1000).toISOString() : null,
    last_synced_at: new Date().toISOString(),
    last_stripe_event_created: stripeEventCreated,
    updated_at: new Date().toISOString(),
    access_status: accessStatus,
  };

  await supabase
    .from("garage_subscriptions")
    .upsert(row, { onConflict: "stripe_subscription_id" });

  // Sync subscription items
  const { data: subRec } = await supabase
    .from("garage_subscriptions")
    .select("id")
    .eq("stripe_subscription_id", sub.id)
    .maybeSingle();
  const subId = subRec?.id;
  if (subId && sub.items?.data) {
    for (const item of sub.items.data) {
      // Resolve plan_key from the price metadata or lookup
      let planKey = item.price?.metadata?.plan_key ?? null;
      if (!planKey) {
        const { data: priceRec } = await supabase
          .from("billing_prices")
          .select("billing_plan_id, plan:billing_plans(plan_key)")
          .eq("stripe_price_id", item.price?.id)
          .maybeSingle();
        planKey = priceRec?.plan?.plan_key ?? null;
      }

      await supabase.from("garage_subscription_items").upsert(
        {
          garage_id: garageId,
          garage_subscription_id: subId,
          item_type: planKey ? "plan" : "addon",
          plan_key: planKey ?? null,
          stripe_subscription_item_id: item.id,
          stripe_price_id: item.price?.id,
          quantity: item.quantity ?? 1,
          status: "active",
          updated_at: new Date().toISOString(),
        },
        { onConflict: "stripe_subscription_item_id" }
      );
    }
  }

  // Record billing audit event for significant status changes
  if (existing && existing.access_status !== accessStatus) {
    await supabase.from("billing_audit_events").insert({
      garage_id: garageId,
      event_type: `stripe_${sub.status}`,
      safe_metadata: {
        stripe_subscription_id: sub.id,
        previous_status: existing.stripe_status ?? null,
        new_status: sub.status,
        stripe_event_created: stripeEventCreated,
      },
      created_at: new Date().toISOString(),
    });
  }
}

async function handleInvoicePaid(invoice: any) {
  const customerId =
    typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id;
  const subscriptionId =
    typeof invoice.subscription === "string"
      ? invoice.subscription
      : invoice.subscription?.id;

  const { data: garageCust } = await supabase
    .from("garage_billing_customers")
    .select("garage_id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();
  const garageId = garageCust?.garage_id;
  if (!garageId) return;

  await supabase.from("platform_billing_invoices").upsert(
    {
      garage_id: garageId,
      stripe_customer_id: customerId,
      stripe_subscription_id: subscriptionId,
      stripe_invoice_id: invoice.id,
      invoice_number: invoice.number,
      status: invoice.status,
      currency: invoice.currency ?? "gbp",
      subtotal_minor: invoice.subtotal ?? 0,
      tax_minor: invoice.tax ?? 0,
      total_minor: invoice.total ?? 0,
      amount_paid_minor: invoice.amount_paid ?? 0,
      amount_due_minor: invoice.amount_due ?? 0,
      hosted_invoice_url: invoice.hosted_invoice_url,
      invoice_pdf_url: invoice.invoice_pdf,
      period_start: invoice.period_start
        ? new Date(invoice.period_start * 1000).toISOString()
        : null,
      period_end: invoice.period_end
        ? new Date(invoice.period_end * 1000).toISOString()
        : null,
      due_at: invoice.due_date ? new Date(invoice.due_date * 1000).toISOString() : null,
      paid_at: new Date().toISOString(),
      created_at: new Date(invoice.created * 1000).toISOString(),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "stripe_invoice_id" }
  );
}

async function handleInvoicePaymentFailed(invoice: any) {
  const customerId =
    typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id;
  if (!customerId) return;

  const { data: gc } = await supabase
    .from("garage_billing_customers")
    .select("garage_id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();
  if (!gc) return;

  await supabase
    .from("garage_subscriptions")
    .update({
      access_status: "payment_attention",
      updated_at: new Date().toISOString(),
    })
    .eq("garage_id", gc.garage_id)
    .eq("stripe_status", "active");

  await supabase.from("platform_billing_invoices").upsert(
    {
      garage_id: gc.garage_id,
      stripe_customer_id: customerId,
      stripe_invoice_id: invoice.id,
      invoice_number: invoice.number,
      status: invoice.status,
      currency: invoice.currency ?? "gbp",
      subtotal_minor: invoice.subtotal ?? 0,
      tax_minor: invoice.tax ?? 0,
      total_minor: invoice.total ?? 0,
      amount_paid_minor: invoice.amount_paid ?? 0,
      amount_due_minor: invoice.amount_due ?? 0,
      hosted_invoice_url: invoice.hosted_invoice_url,
      invoice_pdf_url: invoice.invoice_pdf,
      period_start: invoice.period_start
        ? new Date(invoice.period_start * 1000).toISOString()
        : null,
      period_end: invoice.period_end
        ? new Date(invoice.period_end * 1000).toISOString()
        : null,
      created_at: new Date(invoice.created * 1000).toISOString(),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "stripe_invoice_id" }
  );

  await supabase.from("billing_audit_events").insert({
    garage_id: gc.garage_id,
    event_type: "invoice_payment_failed",
    safe_metadata: {
      stripe_invoice_id: invoice.id,
      amount_due: invoice.amount_due ?? 0,
      attempt_count: invoice.attempt_count ?? 1,
    },
    created_at: new Date().toISOString(),
  });
}

async function handlePaymentActionRequired(invoice: any) {
  const customerId =
    typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id;
  if (!customerId) return;

  const { data: gc } = await supabase
    .from("garage_billing_customers")
    .select("garage_id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();
  if (!gc) return;

  await supabase
    .from("garage_subscriptions")
    .update({
      access_status: "payment_attention",
      updated_at: new Date().toISOString(),
    })
    .eq("garage_id", gc.garage_id);

  await supabase.from("platform_billing_invoices").upsert(
    {
      garage_id: gc.garage_id,
      stripe_customer_id: customerId,
      stripe_invoice_id: invoice.id,
      invoice_number: invoice.number,
      status: invoice.status ?? "requires_action",
      currency: invoice.currency ?? "gbp",
      subtotal_minor: invoice.subtotal ?? 0,
      tax_minor: invoice.tax ?? 0,
      total_minor: invoice.total ?? 0,
      amount_paid_minor: invoice.amount_paid ?? 0,
      amount_due_minor: invoice.amount_due ?? 0,
      hosted_invoice_url: invoice.hosted_invoice_url,
      invoice_pdf_url: invoice.invoice_pdf,
      created_at: new Date(invoice.created * 1000).toISOString(),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "stripe_invoice_id" }
  );
}

serve(async (req: Request) => {
  try {
    const sig = req.headers.get("stripe-signature");
    if (!sig) {
      return new Response("Missing stripe-signature header", { status: 400 });
    }

    const rawBody = await req.text();

    let event;
    try {
      event = await stripe.webhooks.constructEventAsync(rawBody, sig, STRIPE_WEBHOOK_SECRET);
    } catch (err) {
      console.error("Webhook signature verification failed:", err instanceof Error ? err.message : String(err));
      return new Response("Invalid signature", { status: 400 });
    }

    const eventId = event.id;
    const eventType = event.type;
    const eventCreated = event.created;
    const objectId = (event.data.object as any)?.id;

    // Detect environment from event livemode (Stripe doesn't include it in event, check account)
    const environment = (event as any).livemode ? "live" : "test";

    // Record event for idempotency
    const { error: recordErr } = await recordEvent(eventId, eventType, objectId, environment);
    if (recordErr) {
      console.error("Failed to record event:", recordErr.message);
      return new Response("Recording error", { status: 500 });
    }

    // Check if already fully processed
    const { data: alreadyProcessed } = await supabase
      .from("billing_webhook_events")
      .select("processing_status, attempt_count")
      .eq("stripe_event_id", eventId)
      .maybeSingle();

    if (alreadyProcessed?.processing_status === "processed") {
      return ok({ already_processed: true });
    }

    const attemptCount = (alreadyProcessed?.attempt_count ?? 0) + 1;
    await markProcessing(eventId, environment);

    try {
      switch (eventType) {
        case "checkout.session.completed": {
          const session = event.data.object;
          if (session.mode === "subscription" && session.subscription) {
            const subId =
              typeof session.subscription === "string"
                ? session.subscription
                : session.subscription?.id;
            if (subId) await syncSubscription(subId, eventCreated);
          }
          if (session.id) {
            await supabase
              .from("billing_checkout_sessions")
              .update({
                status: "completed",
                completed_at: new Date().toISOString(),
              })
              .eq("stripe_checkout_session_id", session.id);
          }
          break;
        }

        case "customer.subscription.created":
        case "customer.subscription.updated": {
          const sub = event.data.object;
          await syncSubscription(sub.id, eventCreated);
          break;
        }

        case "customer.subscription.deleted": {
          const sub = event.data.object;
          await syncSubscription(sub.id, eventCreated);
          break;
        }

        case "customer.subscription.paused": {
          const sub = event.data.object;
          await syncSubscription(sub.id, eventCreated);
          break;
        }

        case "customer.subscription.resumed": {
          const sub = event.data.object;
          await syncSubscription(sub.id, eventCreated);
          break;
        }

        case "invoice.paid": {
          await handleInvoicePaid(event.data.object);
          break;
        }

        case "invoice.payment_failed": {
          await handleInvoicePaymentFailed(event.data.object);
          break;
        }

        case "invoice.payment_action_required": {
          await handlePaymentActionRequired(event.data.object);
          break;
        }

        case "customer.subscription.trial_will_end": {
          const sub = event.data.object;
          const garageId = sub.metadata?.garage_id;
          if (garageId) {
            await supabase
              .from("garage_subscriptions")
              .update({
                trial_end: sub.trial_end
                  ? new Date(sub.trial_end * 1000).toISOString()
                  : null,
                updated_at: new Date().toISOString(),
              })
              .eq("stripe_subscription_id", sub.id);
          }
          break;
        }

        default: {
          // Unknown event type — log but don't fail
          console.log(`Unhandled event type: ${eventType}`);
          await supabase
            .from("billing_webhook_events")
            .update({
              processing_status: "unhandled",
              processed_at: new Date().toISOString(),
            })
            .eq("stripe_event_id", eventId);
          return ok({ unhandled: true, event_type: eventType });
        }
      }

      await markProcessed(eventId, environment);
      return ok({ received: true, environment });
    } catch (processingErr: any) {
      console.error("Event processing error:", processingErr.message);
      await markFailed(eventId, processingErr.message || "Unknown error", attemptCount);
      return new Response("Processing error", { status: 500 });
    }
  } catch (e: any) {
    console.error("Webhook handler error:", e.message);
    return new Response("Webhook error", { status: 500 });
  }
});
