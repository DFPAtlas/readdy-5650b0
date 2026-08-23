import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Stripe from "https://esm.sh/stripe@14";

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") ?? "", { apiVersion: "2024-06-20" });
    const supabaseAdmin = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
    const sig = req.headers.get("stripe-signature") ?? "";
    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET") ?? "";

    const body = await req.text();
    let event;
    try { event = await stripe.webhooks.constructEventAsync(body, sig, webhookSecret); }
    catch (err) { return new Response(JSON.stringify({ error: "Webhook signature verification failed" }), { status: 400, headers: corsHeaders }); }

    const now = new Date().toISOString();

    // Atomic idempotency via upsert with onConflict on (event_id, provider).
    // processed_webhook_events now has a UNIQUE(event_id, provider) constraint.
    // ignoreDuplicates: true means if the row already exists we get no error —
    // the event was already processed (or is being processed) by a prior delivery.
    const metadata = (event.data.object as any)?.metadata ?? {};
    const garageId = metadata.garage_id;
    const invoiceId = metadata.invoice_id;

    const { error: upsertErr } = await supabaseAdmin
      .from("processed_webhook_events")
      .upsert(
        {
          garage_id: garageId ?? "00000000-0000-0000-0000-000000000000",
          provider: "stripe",
          event_id: event.id,
          event_type: event.type,
          payment_id: null,
          invoice_id: invoiceId ?? null,
          received_at: now,
          processed_at: now,
          safe_metadata: { type: event.type },
        },
        { onConflict: "event_id, provider", ignoreDuplicates: true }
      );

    if (upsertErr) {
      console.error("Failed to record webhook event:", upsertErr.message);
      return new Response(JSON.stringify({ error: "Failed to record event" }), { status: 500, headers: corsHeaders });
    }

    // Handle checkout.session.completed (only when the event was newly recorded)
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as any;
      const invId = session.metadata?.invoice_id;
      const gId = session.metadata?.garage_id;
      if (invId && gId) {
        const amount = session.amount_total ?? 0;
        const currency = (session.currency ?? "gbp").toUpperCase();

        // Create payment record — idempotent via external_payment_id
        const payId = crypto.randomUUID();
        const { data: existingPayment } = await supabaseAdmin.from("payments").select("id").eq("external_payment_id", session.payment_intent).maybeSingle();
        if (!existingPayment) {
          await supabaseAdmin.from("payments").insert({
            id: payId, garage_id: gId, customer_id: null,
            provider: "stripe", method: "card", status: "confirmed",
            amount: amount, currency: currency,
            external_payment_id: session.payment_intent,
            external_event_id: event.id,
            reference: session.id,
            received_at: now, recorded_by: null, created_at: now, updated_at: now,
          });
          await supabaseAdmin.from("payment_allocations").insert({
            garage_id: gId, payment_id: payId, invoice_id: invId, amount_minor: amount, created_at: now,
          });
          // Mark invoice paid
          await supabaseAdmin.from("invoices").update({
            amount_paid_minor: amount, balance_due_minor: 0, status: "paid", paid_at: now, updated_at: now,
          }).eq("id", invId);
          await supabaseAdmin.from("invoice_events").insert({
            garage_id: gId, invoice_id: invId, event_type: "stripe_payment_confirmed",
            safe_metadata: { amount, stripe_session_id: session.id }, created_at: now,
          });
        }
      }
    }

    return new Response(JSON.stringify({ received: true }), { headers: corsHeaders });
  } catch (err) {
    return new Response(JSON.stringify({ code: "ERROR", message: err instanceof Error ? err.message : "Unknown error" }), { status: 400, headers: corsHeaders });
  }
});
