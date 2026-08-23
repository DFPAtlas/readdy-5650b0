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
    const garageId = member.garage_id;

    const Stripe = await import("https://esm.sh/stripe@17?target=deno");
    const stripe = new Stripe.default(STRIPE_SECRET_KEY, { apiVersion: "2025-06-16.acacia", httpClient: Stripe.createFetchHttpClient() });

    const body = await req.json();
    const { action } = body;

    // ---- GENERATE PAYMENT TOKEN ----
    if (action === "generate_payment_token") {
      const { invoiceId } = body;
      if (!invoiceId) throw new Error("invoiceId required");

      if (!["owner","manager","service_advisor","reception"].includes(member.role)) {
        throw new Error("Insufficient permissions");
      }

      const { data: inv } = await supabase
        .from("invoices")
        .select("id, status, balance_due_minor")
        .eq("id", invoiceId)
        .eq("garage_id", garageId)
        .maybeSingle();

      if (!inv) throw new Error("Invoice not found");
      if (["voided","paid"].includes(inv.status)) throw new Error("Cannot generate payment link for this invoice");

      // Generate cryptographically random token
      const token = generateToken();
      const tokenHash = await hashToken(token);

      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(); // 30 days

      // Revoke any existing active tokens
      await supabase
        .from("invoice_access_tokens")
        .update({ status: "revoked", revoked_at: new Date().toISOString() })
        .eq("invoice_id", invoiceId)
        .eq("status", "active");

      // Create new token
      await supabase.from("invoice_access_tokens").insert({
        garage_id: garageId,
        invoice_id: invoiceId,
        token_hash: tokenHash,
        status: "active",
        expires_at: expiresAt,
        created_at: new Date().toISOString(),
      });

      // Record event
      await supabase.from("invoice_events").insert({
        garage_id: garageId,
        invoice_id: invoiceId,
        actor_user_id: user.id,
        event_type: "payment_token_generated",
        safe_metadata: { expires_at: expiresAt },
        created_at: new Date().toISOString(),
      });

      return new Response(JSON.stringify({
        code: "OK",
        data: { token, expiresAt },
      }), { headers: corsHeaders });
    }

    // ---- PROCESS REFUND ----
    if (action === "process_refund") {
      const { paymentId, amountMinor, reason } = body;
      if (!paymentId) throw new Error("paymentId required");
      if (!["owner","manager"].includes(member.role)) throw new Error("Only owner/manager can process refunds");

      const { data: payment } = await supabase
        .from("payments")
        .select("*")
        .eq("id", paymentId)
        .eq("garage_id", garageId)
        .maybeSingle();

      if (!payment) throw new Error("Payment not found");
      if (payment.status !== "confirmed" && payment.status !== "partially_refunded") {
        throw new Error("Payment cannot be refunded");
      }
      if (payment.provider !== "stripe") throw new Error("Only Stripe payments can be refunded via this endpoint");

      const { data: payAcct } = await supabase
        .from("garage_payment_accounts")
        .select("stripe_connected_account_id")
        .eq("garage_id", garageId)
        .maybeSingle();

      if (!payAcct?.stripe_connected_account_id) throw new Error("No Stripe account connected");

      const refundableAmount = payment.amount - (payment.refunded_amount_minor ?? 0);
      const refundAmount = amountMinor && amountMinor > 0 ? Math.min(amountMinor, refundableAmount) : refundableAmount;

      if (refundAmount <= 0) throw new Error("Nothing to refund");

      const idemKey = `refund_${paymentId}_${Date.now()}`;

      const chargeId = payment.external_payment_id;
      if (!chargeId) throw new Error("No Stripe charge ID found");

      const refund = await stripe.refunds.create(
        {
          charge: chargeId,
          amount: refundAmount,
          reason: reason ? "requested_by_customer" : undefined,
          metadata: {
            payment_id: paymentId,
            garage_id: garageId,
            reason: reason ?? "",
          },
        },
        {
          idempotencyKey: idemKey,
          stripeAccount: payAcct.stripe_connected_account_id,
        }
      );

      const now = new Date().toISOString();
      await supabase.from("refunds").insert({
        id: crypto.randomUUID(),
        payment_id: paymentId,
        invoice_id: payment.invoice_id,
        amount: refundAmount,
        currency: payment.currency,
        reason: reason ?? null,
        status: refund.status,
        provider_refund_id: refund.id,
        processed_by: user.id,
        processed_at: now,
        notes: `Refund initiated by ${member.role}`,
        created_at: now,
        updated_at: now,
      });

      await supabase.from("invoice_events").insert({
        garage_id: garageId,
        invoice_id: payment.invoice_id,
        actor_user_id: user.id,
        event_type: "refund_requested",
        safe_metadata: { amount_minor: refundAmount, reason: reason ?? null, stripe_refund_id: refund.id },
        created_at: now,
      });

      return new Response(JSON.stringify({
        code: "OK",
        data: { refundId: refund.id, amountMinor: refundAmount, status: refund.status },
      }), { headers: corsHeaders });
    }

    // ---- REVOKE PAYMENT TOKEN ----
    if (action === "revoke_payment_token") {
      const { invoiceId } = body;
      if (!invoiceId) throw new Error("invoiceId required");

      const now = new Date().toISOString();
      await supabase
        .from("invoice_access_tokens")
        .update({ status: "revoked", revoked_at: now })
        .eq("invoice_id", invoiceId)
        .eq("garage_id", garageId)
        .eq("status", "active");

      await supabase.from("invoice_events").insert({
        garage_id: garageId,
        invoice_id: invoiceId,
        actor_user_id: user.id,
        event_type: "payment_token_revoked",
        safe_metadata: {},
        created_at: now,
      });

      return new Response(JSON.stringify({ code: "OK", data: { revoked: true } }), { headers: corsHeaders });
    }

    // ---- RECONCILE PAYMENT ----
    if (action === "reconcile_payment") {
      const { paymentId, status } = body;
      if (!paymentId || !status) throw new Error("paymentId and status required");

      const now = new Date().toISOString();
      await supabase
        .from("payments")
        .update({ reconciliation_state: status, updated_at: now })
        .eq("id", paymentId)
        .eq("garage_id", garageId);

      return new Response(JSON.stringify({ code: "OK", data: { reconciled: true } }), { headers: corsHeaders });
    }

    // ---- RUN RECONCILIATION CHECK ----
    if (action === "run_reconciliation") {
      // Check for recent Stripe payments without local confirmations
      const { data: pendingPayments } = await supabase
        .from("payments")
        .select("*")
        .eq("garage_id", garageId)
        .eq("provider", "stripe")
        .eq("status", "pending")
        .order("created_at", { ascending: false });

      const exceptions: Array<{
        paymentId: string;
        type: string;
        expectedAmount?: number;
        description: string;
      }> = [];

      if (pendingPayments) {
        for (const pp of pendingPayments) {
          // Payment pending for more than 1 hour is suspicious
          const created = new Date(pp.created_at);
          if (Date.now() - created.getTime() > 3600000) {
            exceptions.push({
              paymentId: pp.id,
              type: "pending_too_long",
              expectedAmount: pp.amount,
              description: `Stripe payment ${pp.external_payment_id} has been pending for more than 1 hour`,
            });
          }
        }
      }

      // Insert exceptions
      const now = new Date().toISOString();
      for (const exc of exceptions) {
        await supabase.from("reconciliation_exceptions").insert({
          garage_id: garageId,
          exception_type: exc.type,
          expected_amount_minor: exc.expectedAmount ?? null,
          description: exc.description,
          status: "open",
          last_checked_at: now,
          created_at: now,
          updated_at: now,
        });
      }

      return new Response(JSON.stringify({
        code: "OK",
        data: { exceptionsFound: exceptions.length },
      }), { headers: corsHeaders });
    }

    throw new Error("Unknown action: " + action);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Customer payments error:", message);
    return new Response(
      JSON.stringify({ code: "ERROR", message }),
      { status: 400, headers: corsHeaders }
    );
  }
});

function generateToken(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  const arr = new Uint8Array(32);
  crypto.getRandomValues(arr);
  let token = "";
  for (let i = 0; i < 32; i++) {
    token += chars[arr[i] % chars.length];
  }
  return token;
}

async function hashToken(token: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(token);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}
