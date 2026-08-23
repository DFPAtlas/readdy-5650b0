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

    // Verify caller auth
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

    const body = await req.json();
    const { action } = body;

    // Use the latest Stripe API - dynamically import for Deno
    const stripe = await initStripe(STRIPE_SECRET_KEY);

    // ---- GET STATUS ----
    if (action === "get_status") {
      const { data: account } = await supabase
        .from("garage_payment_accounts")
        .select("*")
        .eq("garage_id", garageId)
        .maybeSingle();

      if (!account?.stripe_connected_account_id) {
        return new Response(JSON.stringify({
          code: "OK",
          data: { connected: false, cardPaymentsActive: false, payoutsReady: false, onboardingComplete: false },
        }), { headers: corsHeaders });
      }

      // Fetch latest from Stripe
      const sa = await stripe.accounts.retrieve(account.stripe_connected_account_id);

      // Accounts v2 capability checks
      const merchantConfig = (sa as any).configuration?.merchant;
      const cardCap = (sa as any).capabilities?.card_payments;
      const transfersCap = (sa as any).capabilities?.transfers;

      const cardPaymentsActive = cardCap === "active";
      const payoutsReady = transfersCap === "active" || transfersCap === "pending";
      const currentlyDue = (sa as any).requirements?.currently_due ?? [];
      const disabledReason = (sa as any).requirements?.disabled_reason ?? null;

      const updates: Record<string, unknown> = {
        merchant_configuration_status: merchantConfig?.status ?? null,
        card_payment_capability_status: cardCap ?? null,
        payout_readiness_status: transfersCap ?? null,
        currently_due_requirements: currentlyDue.length > 0 ? JSON.stringify(currentlyDue) : null,
        disabled_reason: disabledReason,
        last_stripe_sync_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      await supabase
        .from("garage_payment_accounts")
        .update(updates)
        .eq("garage_id", garageId);

      return new Response(JSON.stringify({
        code: "OK",
        data: {
          connected: true,
          accountId: account.stripe_connected_account_id,
          cardPaymentsActive,
          payoutsReady,
          onboardingComplete: cardPaymentsActive && payoutsReady,
          currentlyDue,
          disabledReason,
          environment: account.stripe_environment ?? "test",
          chargesEnabled: sa.charges_enabled ?? false,
        },
      }), { headers: corsHeaders });
    }

    // ---- CREATE ONBOARDING ----
    if (action === "create_onboarding") {
      if (member.role !== "owner" && member.role !== "manager") {
        throw new Error("Only owner or manager can set up Stripe");
      }

      const { data: existing } = await supabase
        .from("garage_payment_accounts")
        .select("stripe_connected_account_id")
        .eq("garage_id", garageId)
        .maybeSingle();

      let connectedAccountId = existing?.stripe_connected_account_id;

      if (!connectedAccountId) {
        // Create account using Accounts v2
        const acct = await stripe.accounts.create({
          controller: {
            fees: { payer: "account" },
            losses: { payments: "application" },
            requirement_collection: "application",
            stripe_dashboard: { type: "full" },
          },
          capabilities: { card_payments: { requested: true } },
          country: "GB",
        });

        connectedAccountId = acct.id;

        await supabase.from("garage_payment_accounts").upsert(
          {
            garage_id: garageId,
            stripe_connected_account_id: connectedAccountId,
            stripe_environment: "test",
            fee_collection_responsibility: "account",
            negative_balance_liability: "application",
            dashboard_configuration: "full",
            updated_at: new Date().toISOString(),
            created_at: new Date().toISOString(),
          },
          { onConflict: "garage_id" }
        );
      }

      const origin = req.headers.get("origin") || "http://localhost:5173";
      const session = await stripe.accountSessions.create({
        account: connectedAccountId,
        components: {
          account_onboarding: { enabled: true },
          account_management: { enabled: true },
          notification_banner: { enabled: true },
        },
      });

      return new Response(JSON.stringify({
        code: "OK",
        data: {
          clientSecret: session.client_secret,
          accountId: connectedAccountId,
        },
      }), { headers: corsHeaders });
    }

    // ---- GET DASHBOARD LINK ----
    if (action === "get_dashboard_link") {
      const { data: account } = await supabase
        .from("garage_payment_accounts")
        .select("stripe_connected_account_id")
        .eq("garage_id", garageId)
        .maybeSingle();

      if (!account?.stripe_connected_account_id) {
        throw new Error("No Stripe account connected");
      }

      const loginLink = await stripe.accounts.createLoginLink(
        account.stripe_connected_account_id
      );

      return new Response(JSON.stringify({
        code: "OK",
        data: { url: loginLink.url },
      }), { headers: corsHeaders });
    }

    // ---- SET LIVE/TEST MODE ----
    if (action === "set_environment") {
      if (member.role !== "owner") throw new Error("Only owner can change Stripe environment");
      const { environment } = body;
      if (!["test", "live"].includes(environment)) throw new Error("Invalid environment");

      await supabase
        .from("garage_payment_accounts")
        .update({ stripe_environment: environment, updated_at: new Date().toISOString() })
        .eq("garage_id", garageId);

      return new Response(JSON.stringify({ code: "OK", data: { environment } }), { headers: corsHeaders });
    }

    throw new Error("Unknown action: " + action);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Stripe Connect error:", message);
    return new Response(
      JSON.stringify({ code: "ERROR", message }),
      { status: 400, headers: corsHeaders }
    );
  }
});

// Dynamic Stripe import for Deno
async function initStripe(secretKey: string) {
  const Stripe = await import("https://esm.sh/stripe@17?target=deno");
  return new Stripe.default(secretKey, { apiVersion: "2025-06-16.acacia", httpClient: Stripe.createFetchHttpClient() });
}
