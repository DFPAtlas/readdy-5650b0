import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const STRIPE_SECRET_KEY = Deno.env.get("STRIPE_SECRET_KEY");
  const WEBHOOK_SECRET = Deno.env.get("STRIPE_CONNECT_WEBHOOK_SECRET");

  if (!STRIPE_SECRET_KEY || !WEBHOOK_SECRET) {
    console.error("Stripe keys not configured");
    return new Response("Config error", { status: 500 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return new Response("Missing signature", { status: 400 });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  );

  try {
    const Stripe = await import("https://esm.sh/stripe@17?target=deno");
    const stripe = new Stripe.default(STRIPE_SECRET_KEY, { apiVersion: "2025-06-16.acacia", httpClient: Stripe.createFetchHttpClient() });

    const body = await req.text();
    const event = await stripe.webhooks.constructEventAsync(
      body, signature, WEBHOOK_SECRET
    );

    const now = new Date().toISOString();
    const connectedAccountId = (event as any).account;

    // Idempotency check
    const { data: existing } = await supabase
      .from("stripe_webhook_events")
      .select("id")
      .eq("event_id", event.id)
      .maybeSingle();

    if (existing) {
      return new Response(JSON.stringify({ received: true, deduplicated: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Record event
    await supabase.from("stripe_webhook_events").insert({
      event_id: event.id,
      event_type: event.type,
      status: "processing",
      object_id: (event.data.object as any)?.id ?? null,
      connected_account_id: connectedAccountId ?? null,
      received_at: now,
    });

    // ---- PROCESS BY EVENT TYPE ----
    let processed = false;

    switch (event.type) {
      // Checkout Session completed — payment confirmed
      case "checkout.session.completed": {
        const session = event.data.object as any;
        if (session.mode === "payment" && session.payment_status === "paid") {
          await handleCheckoutCompleted(supabase, session, now);
          processed = true;
        }
        break;
      }

      // Payment Intent succeeded (async confirmation)
      case "payment_intent.succeeded": {
        const pi = event.data.object as any;
        await handlePaymentIntentSucceeded(supabase, pi, connectedAccountId, now);
        processed = true;
        break;
      }

      // Payment Intent failed
      case "payment_intent.payment_failed": {
        const pi = event.data.object as any;
        await handlePaymentFailed(supabase, pi, now);
        processed = true;
        break;
      }

      // Refund created/updated
      case "charge.refunded":
      case "charge.refund.updated": {
        const refund = event.data.object as any;
        await handleRefund(supabase, refund, connectedAccountId, now);
        processed = true;
        break;
      }

      // Disputes
      case "charge.dispute.created":
      case "charge.dispute.updated":
      case "charge.dispute.closed": {
        const dispute = event.data.object as any;
        await handleDispute(supabase, dispute, connectedAccountId, now);
        processed = true;
        break;
      }

      // Account capability / requirements changes
      case "account.updated": {
        await handleAccountUpdated(supabase, event.data.object as any, connectedAccountId, now);
        processed = true;
        break;
      }
    }

    // Mark processed
    await supabase
      .from("stripe_webhook_events")
      .update({ status: processed ? "processed" : "ignored", processed_at: now })
      .eq("event_id", event.id);

    return new Response(JSON.stringify({ received: true, event: event.type, processed }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Stripe Connect Webhook error:", message);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }
});

async function handleCheckoutCompleted(
  supabase: any,
  session: any,
  now: string
) {
  const metadata = session.metadata || {};
  const invoiceId = metadata.invoice_id;
  const garageId = metadata.garage_id;
  const paymentType = metadata.payment_type || "full";

  if (!invoiceId || !garageId) return;

  // Load invoice
  const { data: inv } = await supabase
    .from("invoices")
    .select("*")
    .eq("id", invoiceId)
    .eq("garage_id", garageId)
    .maybeSingle();

  if (!inv || inv.status === "paid") return;

  // Look up the pending payment we created
  const { data: pendingPayments } = await supabase
    .from("payments")
    .select("*")
    .eq("external_payment_id", session.id)
    .eq("status", "pending");

  const paymentIntentId = session.payment_intent as string;
  const chargeId = (session as any).payment_intent?.charges?.data?.[0]?.id ?? null;
  const paymentId = pendingPayments?.[0]?.id ?? crypto.randomUUID();

  const amount = session.amount_total ?? 0;
  const currency = (session.currency ?? "gbp").toUpperCase();

  if (pendingPayments?.[0]) {
    // Update existing pending payment
    await supabase
      .from("payments")
      .update({
        status: "confirmed",
        external_payment_id: paymentIntentId,
        external_event_id: session.id,
        amount,
        currency,
        confirmed_at: now,
        updated_at: now,
      })
      .eq("id", pendingPayments[0].id);
  } else {
    // Insert new payment record
    await supabase.from("payments").insert({
      id: paymentId,
      garage_id: garageId,
      invoice_id: invoiceId,
      customer_id: inv.customer_id,
      provider: "stripe",
      method: "card",
      status: "confirmed",
      amount,
      currency,
      external_payment_id: paymentIntentId,
      external_event_id: session.id,
      reference: `Stripe: ${paymentIntentId?.slice(0, 12) || session.id.slice(0, 12)}`,
      received_at: now,
      confirmed_at: now,
      created_at: now,
      updated_at: now,
    });
  }

  // Create payment allocation
  await supabase.from("payment_allocations").insert({
    garage_id: garageId,
    payment_id: paymentId,
    invoice_id: invoiceId,
    amount_minor: amount,
    created_at: now,
  });

  // Update invoice
  const newPaid = (inv.amount_paid_minor ?? 0) + amount;
  const newBalance = (inv.gross_total_minor ?? 0) - newPaid;
  const newStatus = newBalance <= 0 ? "paid" : "partially_paid";

  await supabase
    .from("invoices")
    .update({
      amount_paid_minor: newPaid,
      balance_due_minor: newBalance,
      status: newStatus,
      paid_at: newBalance <= 0 ? now : null,
      updated_at: now,
    })
    .eq("id", invoiceId);

  // Record event
  await supabase.from("invoice_events").insert({
    garage_id: garageId,
    invoice_id: invoiceId,
    actor_user_id: null,
    event_type: "payment_confirmed",
    safe_metadata: {
      amount_minor: amount,
      payment_type: paymentType,
      payment_intent_id: paymentIntentId,
      checkout_session_id: session.id,
    },
    created_at: now,
  });
}

async function handlePaymentIntentSucceeded(
  supabase: any,
  pi: any,
  connectedAccountId: string,
  now: string
) {
  const metadata = pi.metadata || {};
  const invoiceId = metadata.invoice_id;
  const garageId = metadata.garage_id;

  if (!invoiceId || !garageId) return;

  // Update payment record if it exists
  await supabase
    .from("payments")
    .update({
      status: "confirmed",
      external_payment_id: pi.id,
      amount: pi.amount,
      currency: pi.currency?.toUpperCase(),
      confirmed_at: now,
      updated_at: now,
    })
    .eq("external_payment_id", pi.id)
    .eq("status", "pending");
}

async function handlePaymentFailed(supabase: any, pi: any, now: string) {
  await supabase
    .from("payments")
    .update({
      status: "failed",
      failure_reason: pi.last_payment_error?.message ?? "Payment failed",
      updated_at: now,
    })
    .eq("external_payment_id", pi.id);
}

async function handleRefund(
  supabase: any,
  refund: any,
  connectedAccountId: string,
  now: string
) {
  const chargeId = refund.charge;
  if (!chargeId) return;

  // Find the payment by charge/pi
  const { data: payments } = await supabase
    .from("payments")
    .select("*")
    .or(
      `external_payment_id.eq.${chargeId},external_event_id.eq.${refund.payment_intent}`
    );

  if (!payments || payments.length === 0) return;

  const payment = payments[0];
  const refundAmount = refund.amount;
  const refundedTotal = (payment.refunded_amount_minor ?? 0) + refundAmount;

  // Check if refund already recorded
  const { data: existingRefund } = await supabase
    .from("refunds")
    .select("id")
    .eq("provider_refund_id", refund.id)
    .maybeSingle();

  if (existingRefund) {
    // Update existing
    await supabase
      .from("refunds")
      .update({
        status: refund.status,
        updated_at: now,
      })
      .eq("provider_refund_id", refund.id);
    return;
  }

  // Insert refund
  const refundId = crypto.randomUUID();
  await supabase.from("refunds").insert({
    id: refundId,
    payment_id: payment.id,
    invoice_id: payment.invoice_id,
    amount: refundAmount,
    currency: refund.currency?.toUpperCase() ?? payment.currency,
    reason: refund.reason ?? null,
    status: refund.status,
    provider_refund_id: refund.id,
    processed_at: now,
    created_at: now,
    updated_at: now,
  });

  // Update payment refunded amount
  await supabase
    .from("payments")
    .update({
      refunded_amount_minor: refundedTotal,
      status: refundedTotal >= payment.amount ? "refunded" : "partially_refunded",
      updated_at: now,
    })
    .eq("id", payment.id);

  // Update invoice
  const { data: inv } = await supabase
    .from("invoices")
    .select("*")
    .eq("id", payment.invoice_id)
    .maybeSingle();

  if (inv) {
    const newPaid = (inv.amount_paid_minor ?? 0) - refundAmount;
    const newBalance = (inv.gross_total_minor ?? 0) - newPaid;
    const newStatus = refundedTotal >= payment.amount
      ? (newPaid <= 0 ? "issued" : "partially_paid")
      : "partially_paid";

    await supabase
      .from("invoices")
      .update({
        amount_paid_minor: newPaid,
        balance_due_minor: newBalance,
        status: newStatus,
        updated_at: now,
      })
      .eq("id", payment.invoice_id);
  }

  // Record invoice event
  await supabase.from("invoice_events").insert({
    garage_id: payment.garage_id,
    invoice_id: payment.invoice_id,
    actor_user_id: null,
    event_type: "refunded",
    safe_metadata: {
      amount_minor: refundAmount,
      reason: refund.reason ?? null,
      stripe_refund_id: refund.id,
    },
    created_at: now,
  });
}

async function handleDispute(
  supabase: any,
  dispute: any,
  connectedAccountId: string,
  now: string
) {
  const chargeId = dispute.charge;

  // Find the invoice via payment
  const { data: payments } = await supabase
    .from("payments")
    .select("*")
    .or(`external_payment_id.eq.${chargeId}`);

  if (!payments || payments.length === 0) return;

  const payment = payments[0];

  // Upsert dispute record
  const { data: existingDispute } = await supabase
    .from("invoice_disputes")
    .select("id")
    .eq("source", "stripe")
    .eq("invoice_id", payment.invoice_id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const disputeData = {
    source: "stripe",
    amount: dispute.amount,
    currency: dispute.currency?.toUpperCase(),
    status: dispute.status,
    reason: dispute.reason ?? null,
    deadline: dispute.evidence_details?.due_by
      ? new Date(dispute.evidence_details.due_by * 1000).toISOString()
      : null,
    outcome: dispute.status === "won" ? "won" : dispute.status === "lost" ? "lost" : null,
    resolved_at: dispute.status === "won" || dispute.status === "lost" ? now : null,
    updated_at: now,
  };

  if (existingDispute) {
    await supabase
      .from("invoice_disputes")
      .update(disputeData)
      .eq("id", existingDispute.id);
  } else {
    await supabase.from("invoice_disputes").insert({
      id: crypto.randomUUID(),
      invoice_id: payment.invoice_id,
      ...disputeData,
      created_at: now,
    });
  }

  // Update invoice disputed flag
  await supabase
    .from("invoices")
    .update({ disputed_at: now, dispute_reason: dispute.reason, updated_at: now })
    .eq("id", payment.invoice_id);
}

async function handleAccountUpdated(
  supabase: any,
  account: any,
  connectedAccountId: string,
  now: string
) {
  if (!connectedAccountId) return;

  const cardCap = account.capabilities?.card_payments;
  const transfersCap = account.capabilities?.transfers;
  const merchantConfig = account.configuration?.merchant;
  const currentlyDue = account.requirements?.currently_due ?? [];
  const disabledReason = account.requirements?.disabled_reason ?? null;

  const { data: localAccount } = await supabase
    .from("garage_payment_accounts")
    .select("garage_id")
    .eq("stripe_connected_account_id", connectedAccountId)
    .maybeSingle();

  if (!localAccount) return;

  await supabase
    .from("garage_payment_accounts")
    .update({
      card_payment_capability_status: cardCap ?? null,
      payout_readiness_status: transfersCap ?? null,
      merchant_configuration_status: merchantConfig?.status ?? null,
      currently_due_requirements: currentlyDue.length > 0 ? JSON.stringify(currentlyDue) : null,
      disabled_reason: disabledReason,
      stripe_onboarding_complete: cardCap === "active" && (transfersCap === "active" || transfersCap === "pending"),
      last_stripe_sync_at: now,
      updated_at: now,
    })
    .eq("garage_id", localAccount.garage_id);
}
