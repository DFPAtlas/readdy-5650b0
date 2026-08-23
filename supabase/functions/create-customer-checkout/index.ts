import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const STRIPE_SECRET_KEY = Deno.env.get("STRIPE_SECRET_KEY");
    if (!STRIPE_SECRET_KEY) throw new Error("STRIPE_SECRET_KEY not configured");

    const authHeader = req.headers.get("Authorization") ?? "";
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { data: { user }, error: userErr } = await supabase.auth.getUser(
      authHeader.replace("Bearer ", "")
    );
    if (userErr || !user) throw new Error("Not authenticated");

    const { data: member } = await supabase
      .from("garage_members")
      .select("garage_id, role, status")
      .eq("user_id", user.id)
      .eq("status", "active")
      .maybeSingle();

    if (!member) throw new Error("Not an active garage member");
    if (!["owner","manager","service_advisor","reception","accountant"].includes(member.role)) {
      throw new Error("Insufficient permissions to create payments");
    }

    const garageId = member.garage_id;
    const Stripe = await import("https://esm.sh/stripe@17?target=deno");
    const stripe = new Stripe.default(STRIPE_SECRET_KEY, { apiVersion: "2025-06-16.acacia", httpClient: Stripe.createFetchHttpClient() });

    const { invoiceId, amountMinor, paymentType } = await req.json();
    if (!invoiceId) throw new Error("invoiceId required");

    // Load invoice server-side
    const { data: inv, error: invErr } = await supabase
      .from("invoices")
      .select("*")
      .eq("id", invoiceId)
      .eq("garage_id", garageId)
      .maybeSingle();

    if (invErr || !inv) throw new Error("Invoice not found");

    // Prevent payment of void/cancelled/paid invoices
    if (["voided","paid"].includes(inv.status)) {
      throw new Error(`Cannot pay an invoice with status: ${inv.status}`);
    }

    // Load connected account
    const { data: payAcct } = await supabase
      .from("garage_payment_accounts")
      .select("*")
      .eq("garage_id", garageId)
      .maybeSingle();

    if (!payAcct?.stripe_connected_account_id) {
      throw new Error("Stripe not connected for this garage");
    }

    if (payAcct.card_payment_capability_status !== "active") {
      throw new Error("Card payments not yet active for this garage. Please complete Stripe onboarding.");
    }

    // Calculate server-side amount
    const balanceDue = inv.balance_due_minor ?? (inv.gross_total_minor ?? 0) - (inv.amount_paid_minor ?? 0);
    if (balanceDue <= 0) throw new Error("Invoice has no outstanding balance");

    let payableAmount: number;

    if (paymentType === "deposit" && amountMinor && amountMinor > 0) {
      if (amountMinor > balanceDue) throw new Error("Deposit exceeds outstanding balance");
      payableAmount = amountMinor;
    } else if (paymentType === "part_payment" && amountMinor && amountMinor > 0) {
      if (amountMinor > balanceDue) throw new Error("Part-payment exceeds outstanding balance");
      payableAmount = amountMinor;
    } else {
      payableAmount = balanceDue;
    }

    if (payableAmount <= 0) throw new Error("No amount payable");

    // Create idempotency key
    const idemKey = `inv_${invoiceId}_${Date.now()}`;

    const origin = req.headers.get("origin") || "http://localhost:5173";

    // Create direct-charge Checkout Session in connected account
    const session = await stripe.checkout.sessions.create(
      {
        line_items: [
          {
            price_data: {
              currency: (inv.currency ?? "gbp").toLowerCase(),
              product_data: {
                name: `Invoice ${inv.invoice_number}`,
                description: inv.description?.slice(0, 200) || `GarageFlow Invoice ${inv.invoice_number}`,
              },
              unit_amount: payableAmount,
            },
            quantity: 1,
          },
        ],
        mode: "payment",
        success_url: `${origin}/pay/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/pay/cancel`,
        metadata: {
          invoice_id: invoiceId,
          garage_id: garageId,
          payment_type: paymentType ?? "full",
        },
      },
      {
        idempotencyKey: idemKey,
        stripeAccount: payAcct.stripe_connected_account_id,
      }
    );

    if (!session.url) throw new Error("Failed to create checkout session URL");

    // Record the checkout attempt
    const paymentId = crypto.randomUUID();
    const now = new Date().toISOString();

    await supabase.from("payments").insert({
      id: paymentId,
      garage_id: garageId,
      invoice_id: invoiceId,
      customer_id: inv.customer_id,
      provider: "stripe",
      method: "card",
      status: "pending",
      amount: payableAmount,
      currency: (inv.currency ?? "GBP").toUpperCase(),
      external_payment_id: session.id,
      reference: `Checkout ${session.id.slice(0, 12)}`,
      received_at: now,
      created_at: now,
      updated_at: now,
    });

    // Record event
    await supabase.from("invoice_events").insert({
      garage_id: garageId,
      invoice_id: invoiceId,
      actor_user_id: user.id,
      event_type: "payment_link_created",
      safe_metadata: {
        amount_minor: payableAmount,
        payment_type: paymentType ?? "full",
        checkout_session_id: session.id,
        connected_account_id: payAcct.stripe_connected_account_id,
      },
      created_at: now,
    });

    return new Response(JSON.stringify({
      code: "OK",
      data: {
        url: session.url,
        sessionId: session.id,
        paymentId,
        amountMinor: payableAmount,
      },
    }), { headers: corsHeaders });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Checkout error:", message);
    return new Response(
      JSON.stringify({ code: "ERROR", message }),
      { status: 400, headers: corsHeaders }
    );
  }
});
