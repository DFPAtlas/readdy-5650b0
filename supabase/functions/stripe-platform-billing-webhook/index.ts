import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Stripe from "https://esm.sh/stripe@16.6.0?target=deno";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, {
  apiVersion: "2024-12-18.acacia",
});

const endpointSecret = Deno.env.get("STRIPE_PLATFORM_WEBHOOK_SECRET") ?? Deno.env.get("STRIPE_WEBHOOK_SECRET") ?? "";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

function ok(data?: unknown) { return new Response(JSON.stringify({ code: "OK", data: data ?? null }), { status: 200, headers: { "Content-Type": "application/json" } }); }

async function recordWebhookEvent(eventId: string, eventType: string, objectId?: string, environment = "test") {
  await supabase.from("billing_webhook_events").upsert({
    stripe_event_id: eventId, event_type: eventType, object_id: objectId,
    environment, processing_status: "processed", received_at: new Date().toISOString(),
    processed_at: new Date().toISOString(),
  }, { onConflict: "stripe_event_id" });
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
    default: return "trial_access";
  }
}

async function syncSubscription(subscriptionId: string) {
  const sub = await stripe.subscriptions.retrieve(subscriptionId);
  const garageId = sub.metadata?.garage_id;
  if (!garageId) return;

  const accessStatus = getAccessStatus(sub.status);

  const { data: existing } = await supabase.from("garage_subscriptions").select("id").maybeSingle();

  const row: Record<string, unknown> = {
    garage_id: garageId,
    stripe_subscription_id: sub.id,
    stripe_customer_id: typeof sub.customer === "string" ? sub.customer : sub.customer?.id,
    stripe_status: sub.status,
    billing_interval: sub.items?.data?.[0]?.plan?.interval ?? "month",
    currency: sub.currency ?? "gbp",
    current_period_start: new Date(sub.current_period_start * 1000).toISOString(),
    current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
    trial_start: sub.trial_start ? new Date(sub.trial_start * 1000).toISOString() : null,
    trial_end: sub.trial_end ? new Date(sub.trial_end * 1000).toISOString() : null,
    cancel_at_period_end: sub.cancel_at_period_end,
    cancelled_at: sub.canceled_at ? new Date(sub.canceled_at * 1000).toISOString() : null,
    ended_at: sub.ended_at ? new Date(sub.ended_at * 1000).toISOString() : null,
    last_synced_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    access_status: accessStatus,
  };

  await supabase.from("garage_subscriptions").upsert(row, { onConflict: "stripe_subscription_id" });

  // Sync subscription items
  const subId = (await supabase.from("garage_subscriptions").select("id").eq("stripe_subscription_id", sub.id).maybeSingle())?.data?.id;
  if (subId && sub.items?.data) {
    for (const item of sub.items.data) {
      await supabase.from("garage_subscription_items").upsert({
        garage_id: garageId, garage_subscription_id: subId,
        item_type: "plan", stripe_subscription_item_id: item.id,
        stripe_price_id: item.price?.id, quantity: item.quantity ?? 1,
        status: "active", updated_at: new Date().toISOString(),
      }, { onConflict: "stripe_subscription_item_id" });
    }
  }
}

async function handleInvoicePaid(invoice: any) {
  const customerId = typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id;
  const subscriptionId = typeof invoice.subscription === "string" ? invoice.subscription : invoice.subscription?.id;

  const { data: garageCust } = await supabase.from("garage_billing_customers").select("garage_id").eq("stripe_customer_id", customerId).maybeSingle();
  const garageId = garageCust?.garage_id;
  if (!garageId) return;

  await supabase.from("platform_billing_invoices").upsert({
    garage_id: garageId, stripe_customer_id: customerId,
    stripe_subscription_id: subscriptionId, stripe_invoice_id: invoice.id,
    invoice_number: invoice.number, status: invoice.status,
    currency: invoice.currency ?? "gbp", subtotal_minor: invoice.subtotal ?? 0,
    tax_minor: invoice.tax ?? 0, total_minor: invoice.total ?? 0,
    amount_paid_minor: invoice.amount_paid ?? 0, amount_due_minor: invoice.amount_due ?? 0,
    hosted_invoice_url: invoice.hosted_invoice_url, invoice_pdf_url: invoice.invoice_pdf,
    period_start: invoice.period_start ? new Date(invoice.period_start * 1000).toISOString() : null,
    period_end: invoice.period_end ? new Date(invoice.period_end * 1000).toISOString() : null,
    due_at: invoice.due_date ? new Date(invoice.due_date * 1000).toISOString() : null,
    paid_at: invoice.status === "paid" ? new Date().toISOString() : null,
    created_at: new Date(invoice.created * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  }, { onConflict: "stripe_invoice_id" });
}

serve(async (req: Request) => {
  try {
    const sig = req.headers.get("stripe-signature");
    if (!sig) return new Response("Missing signature", { status: 400 });

    const rawBody = await req.text();
    let event;
    try {
      event = await stripe.webhooks.constructEventAsync(rawBody, sig, endpointSecret);
    } catch {
      return new Response("Invalid signature", { status: 400 });
    }

    const eventId = event.id;
    const eventType = event.type;
    const objectId = (event.data.object as any)?.id;

    // Idempotency check
    const { data: existing } = await supabase.from("billing_webhook_events").select("id").eq("stripe_event_id", eventId).maybeSingle();
    if (existing) return ok({ already_processed: true });

    // Record as processing
    await supabase.from("billing_webhook_events").insert({
      stripe_event_id: eventId, event_type: eventType, object_id: objectId,
      environment: "test", processing_status: "received", received_at: new Date().toISOString(),
    });

    try {
      switch (eventType) {
        case "checkout.session.completed": {
          const session = event.data.object;
          if (session.mode === "subscription" && session.subscription) {
            await syncSubscription(typeof session.subscription === "string" ? session.subscription : session.subscription?.id ?? "");
          }
          // Mark checkout session as completed
          if (session.id) {
            await supabase.from("billing_checkout_sessions").update({
              status: "completed", completed_at: new Date().toISOString(),
            }).eq("stripe_checkout_session_id", session.id);
          }
          break;
        }
        case "customer.subscription.created":
        case "customer.subscription.updated": {
          const sub = event.data.object;
          await syncSubscription(sub.id);
          break;
        }
        case "customer.subscription.deleted": {
          const sub = event.data.object;
          await syncSubscription(sub.id);
          break;
        }
        case "invoice.paid": {
          await handleInvoicePaid(event.data.object);
          break;
        }
        case "invoice.payment_failed": {
          const invoice = event.data.object;
          const customerId = typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id;
          if (customerId) {
            const { data: gc } = await supabase.from("garage_billing_customers").select("garage_id").eq("stripe_customer_id", customerId).maybeSingle();
            if (gc) {
              await supabase.from("garage_subscriptions").update({
                access_status: "payment_attention", updated_at: new Date().toISOString(),
              }).eq("garage_id", gc.garage_id);
              await supabase.from("platform_billing_invoices").upsert({
                garage_id: gc.garage_id, stripe_customer_id: customerId,
                stripe_invoice_id: invoice.id, invoice_number: invoice.number,
                status: invoice.status, currency: invoice.currency ?? "gbp",
                subtotal_minor: invoice.subtotal ?? 0, tax_minor: invoice.tax ?? 0,
                total_minor: invoice.total ?? 0, amount_paid_minor: invoice.amount_paid ?? 0,
                amount_due_minor: invoice.amount_due ?? 0,
                hosted_invoice_url: invoice.hosted_invoice_url, invoice_pdf_url: invoice.invoice_pdf,
                period_start: invoice.period_start ? new Date(invoice.period_start * 1000).toISOString() : null,
                period_end: invoice.period_end ? new Date(invoice.period_end * 1000).toISOString() : null,
                created_at: new Date(invoice.created * 1000).toISOString(),
                updated_at: new Date().toISOString(),
              }, { onConflict: "stripe_invoice_id" });
            }
          }
          break;
        }
        case "customer.subscription.trial_will_end": {
          const sub = event.data.object;
          const garageId = sub.metadata?.garage_id;
          if (garageId) {
            await supabase.from("garage_subscriptions").update({
              trial_end: sub.trial_end ? new Date(sub.trial_end * 1000).toISOString() : null,
              updated_at: new Date().toISOString(),
            }).eq("stripe_subscription_id", sub.id);
          }
          break;
        }
      }
    } catch (e: any) {
      await supabase.from("billing_webhook_events").update({
        processing_status: "failed", error_code: (e.message ?? "").substring(0, 255),
      }).eq("stripe_event_id", eventId);
      return new Response("Processing error", { status: 500 });
    }

    await recordWebhookEvent(eventId, eventType, objectId);
    return ok({ received: true });
  } catch (e: any) {
    return new Response("Webhook error", { status: 500 });
  }
});