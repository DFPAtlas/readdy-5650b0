import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Stripe from "https://esm.sh/stripe@14";

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") ?? "", { apiVersion: "2024-06-20" });
    const authHeader = req.headers.get("Authorization") ?? "";
    const supabase = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_ANON_KEY") ?? "", { global: { headers: { Authorization: authHeader } } });
    const { data: { user }, error: userErr } = await supabase.auth.getUser();
    if (userErr || !user) throw new Error("Not authenticated");

    const { data: member } = await supabase.from("garage_members").select("garage_id, role, status").eq("user_id", user.id).eq("status", "active").maybeSingle();
    if (!member) throw new Error("Not an active garage member");
    const garageId = member.garage_id;

    const { action, invoiceId, amountMinor, successUrl, cancelUrl } = await req.json();

    // Create Stripe Connect onboarding link
    if (action === "create_onboarding") {
      if (member.role !== "owner") throw new Error("Only owner can set up Stripe");
      const { data: account } = await supabase.from("garage_payment_accounts").select("stripe_connected_account_id").eq("garage_id", garageId).maybeSingle();

      let connectedAccountId = account?.stripe_connected_account_id;
      if (!connectedAccountId) {
        const acct = await stripe.accounts.create({ type: "express", country: "GB", capabilities: { transfers: { requested: true }, card_payments: { requested: true } }, business_type: "company" });
        connectedAccountId = acct.id;
        await supabase.from("garage_payment_accounts").upsert({ garage_id: garageId, stripe_connected_account_id: connectedAccountId, updated_at: new Date().toISOString() }, { onConflict: "garage_id" });
      }

      const origin = req.headers.get("origin") || "http://localhost:5173";
      const link = await stripe.accountLinks.create({
        account: connectedAccountId, refresh_url: `${origin}/dashboard/settings/payments?refresh=true`,
        return_url: `${origin}/dashboard/settings/payments?success=true`, type: "account_onboarding",
      });
      return new Response(JSON.stringify({ code: "OK", data: { url: link.url } }), { headers: corsHeaders });
    }

    // Refresh Stripe Connect status
    if (action === "refresh_status") {
      const { data: account } = await supabase.from("garage_payment_accounts").select("stripe_connected_account_id").eq("garage_id", garageId).maybeSingle();
      if (!account?.stripe_connected_account_id) return new Response(JSON.stringify({ code: "OK", data: { chargesEnabled: false, payoutsEnabled: false } }), { headers: corsHeaders });
      const sa = await stripe.accounts.retrieve(account.stripe_connected_account_id);
      await supabase.from("garage_payment_accounts").update({
        stripe_charges_enabled: sa.charges_enabled ?? false,
        stripe_payouts_enabled: sa.payouts_enabled ?? false,
        stripe_onboarding_complete: sa.charges_enabled && sa.payouts_enabled,
        updated_at: new Date().toISOString(),
      }).eq("garage_id", garageId);
      return new Response(JSON.stringify({ code: "OK", data: { chargesEnabled: sa.charges_enabled, payoutsEnabled: sa.payouts_enabled, detailsSubmitted: sa.details_submitted } }), { headers: corsHeaders });
    }

    // Create payment session for an invoice
    if (action === "create_payment") {
      if (!invoiceId) throw new Error("invoiceId required");
      const { data: inv } = await supabase.from("invoices").select("*").eq("id", invoiceId).eq("garage_id", garageId).maybeSingle();
      if (!inv) throw new Error("Invoice not found");
      const { data: payAcct } = await supabase.from("garage_payment_accounts").select("*").eq("garage_id", garageId).maybeSingle();
      if (!payAcct?.stripe_connected_account_id || !payAcct?.stripe_charges_enabled) throw new Error("Stripe not configured for this garage");

      const payableAmount = amountMinor ? parseInt(String(amountMinor)) : (inv.balance_due_minor ?? inv.gross_total_minor ?? 0);
      if (payableAmount <= 0) throw new Error("No amount payable");

      const idemKey = `inv_pay_${invoiceId}_${Date.now()}`;
      const session = await stripe.checkout.sessions.create({
        payment_intent_data: { application_fee_amount: 0, transfer_data: { destination: payAcct.stripe_connected_account_id }, metadata: { invoice_id: invoiceId, garage_id: garageId } },
        line_items: [{ price_data: { currency: inv.currency ?? "gbp", product_data: { name: `Invoice ${inv.invoice_number}`, description: inv.description?.slice(0, 200) || "GarageFlow Invoice" }, unit_amount: payableAmount }, quantity: 1 }],
        mode: "payment",
        success_url: successUrl ?? `${req.headers.get("origin")}/invoice/success`,
        cancel_url: cancelUrl ?? `${req.headers.get("origin")}/invoice/cancel`,
        metadata: { invoice_id: invoiceId, garage_id: garageId },
      }, { idempotencyKey: idemKey });

      return new Response(JSON.stringify({ code: "OK", data: { url: session.url, sessionId: session.id } }), { headers: corsHeaders });
    }

    throw new Error("Unknown action: " + action);
  } catch (err) {
    return new Response(JSON.stringify({ code: "ERROR", message: err instanceof Error ? err.message : "Unknown error" }), { status: 400, headers: corsHeaders });
  }
});