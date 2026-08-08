import Stripe from "npm:stripe@^17";
import { createClient } from "npm:@supabase/supabase-js@^2";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!);

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

interface CreatePaymentLinkRequest {
  invoiceId: string;
  amountPence: number;
  description: string;
  customerEmail?: string;
  customerName?: string;
  garageId: string;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
  }

  try {
    const body: CreatePaymentLinkRequest = await req.json();
    const { invoiceId, amountPence, description, customerEmail, customerName, garageId } = body;

    if (!invoiceId || !amountPence || !description || !garageId) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Verify invoice exists and belongs to garage
    const { data: invoice, error: invoiceErr } = await supabase
      .from("garageflow_invoices")
      .select("id, garage_id, payment_status")
      .eq("id", invoiceId)
      .eq("garage_id", garageId)
      .maybeSingle();

    if (invoiceErr || !invoice) {
      return new Response(JSON.stringify({ error: "Invoice not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (invoice.payment_status === "paid") {
      return new Response(JSON.stringify({ error: "Invoice already paid" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const paymentLink = await stripe.paymentLinks.create({
      line_items: [{
        price_data: {
          currency: "gbp",
          product_data: {
            name: description,
          },
          unit_amount: amountPence,
        },
        quantity: 1,
      }],
      metadata: {
        invoice_id: invoiceId,
        garage_id: garageId,
      },
    });

    // Update invoice with payment link
    await supabase
      .from("garageflow_invoices")
      .update({
        stripe_payment_link_id: paymentLink.id,
        stripe_payment_link_url: paymentLink.url,
        status: "sent",
        updated_at: new Date().toISOString(),
      })
      .eq("id", invoiceId);

    return new Response(JSON.stringify({
      success: true,
      paymentLinkUrl: paymentLink.url,
      paymentLinkId: paymentLink.id,
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Payment link error:", message);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
