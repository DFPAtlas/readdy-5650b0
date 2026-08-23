import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Stripe from "https://esm.sh/stripe@16.6.0?target=deno";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, {
  apiVersion: "2024-12-18.acacia",
});

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

function ok(data: unknown) { return new Response(JSON.stringify({ code: "OK", data }), { status: 200, headers: { "Content-Type": "application/json" } }); }
function err(message: string, status = 400) { return new Response(JSON.stringify({ code: "ERROR", message }), { status, headers: { "Content-Type": "application/json" } }); }

async function getGarageForUser(userId: string) {
  const { data: member } = await supabase.from("garage_members").select("garage_id, role").eq("user_id", userId).eq("status", "active").maybeSingle();
  if (!member) throw new Error("NO_MEMBERSHIP");
  return member;
}

async function getActiveSubscription(garageId: string) {
  const { data } = await supabase.from("garage_subscriptions").select("*, plan:billing_plans(plan_key, name)").eq("garage_id", garageId).order("created_at", { ascending: false }).limit(1).maybeSingle();
  return data;
}

async function isPlatformAdmin(userId: string) {
  const { data } = await supabase.from("internal_user_roles").select("role").eq("user_id", userId).maybeSingle();
  return data?.role === "platform_admin" || data?.role === "platform_owner";
}

serve(async (req: Request) => {
  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return err("Unauthorized", 401);

    const body = await req.json();
    const { action } = body;

    if (action === "get_billing") {
      const member = await getGarageForUser(user.id);
      if (member.role !== "owner") return err("Only owners can access billing", 403);
      const garageId = member.garage_id;

      const { data: garage } = await supabase.from("garages").select("name").eq("id", garageId).maybeSingle();
      const subscription = await getActiveSubscription(garageId);
      const { data: bc } = await supabase.from("garage_billing_customers").select("*").eq("garage_id", garageId).maybeSingle();

      // Check founding garage status
      const { data: foundingApp } = await supabase.from("founding_garage_applications").select("status").eq("garage_id", garageId).maybeSingle();
      const isFounding = foundingApp?.status === "accepted";

      let billingData: any = null;
      if (bc?.stripe_customer_id) {
        try {
          const cus = await stripe.customers.retrieve(bc.stripe_customer_id);
          const invs = await stripe.invoices.list({ customer: bc.stripe_customer_id, limit: 10 });
          billingData = {
            customer: { id: cus.id, email: typeof cus !== 'string' ? cus.email : null },
            invoices: invs.data.map((inv: any) => ({
              id: inv.id, number: inv.number, status: inv.status, currency: inv.currency,
              subtotal: inv.subtotal, tax: inv.tax, total: inv.total, amount_paid: inv.amount_paid,
              amount_due: inv.amount_due, hosted_invoice_url: inv.hosted_invoice_url,
              invoice_pdf: inv.invoice_pdf, period_start: inv.period_start, period_end: inv.period_end,
              due_date: inv.due_date, created: inv.created,
            })),
          };
        } catch { /* ignore stripe errors */ }
      }

      const { data: ent } = await supabase.from("garage_entitlements").select("*").eq("garage_id", garageId).eq("feature_key", "ai_receptionist").maybeSingle();
      const { data: overrides } = await supabase.from("garage_entitlement_overrides").select("*").eq("garage_id", garageId);

      const planKey = subscription?.plan?.plan_key ?? null;
      const { data: features } = planKey ? await supabase.from("plan_features").select("*, plan:billing_plans(plan_key)").eq("plan.plan_key", planKey) : { data: [] };

      return ok({
        garage: { id: garageId, name: garage?.name },
        subscription: subscription ? {
          id: subscription.id, planKey: subscription.plan?.plan_key, planName: subscription.plan?.name,
          stripeSubscriptionId: subscription.stripe_subscription_id,
          stripeStatus: subscription.stripe_status, accessStatus: subscription.access_status,
          billingInterval: subscription.billing_interval, currency: subscription.currency,
          currentPeriodStart: subscription.current_period_start, currentPeriodEnd: subscription.current_period_end,
          trialStart: subscription.trial_start, trialEnd: subscription.trial_end,
          cancelAtPeriodEnd: subscription.cancel_at_period_end, cancelledAt: subscription.cancelled_at,
          endedAt: subscription.ended_at, lastSyncedAt: subscription.last_synced_at,
        } : null,
        stripeCustomer: bc ? { stripeCustomerId: bc.stripe_customer_id, environment: bc.environment } : null,
        stripeBilling: billingData,
        aiReceptionist: ent ? { status: ent.status, trialEndsAt: ent.trial_ends_at, endsAt: ent.ends_at } : null,
        features: (features || []).map((f: any) => ({ key: f.feature_key, enabled: f.enabled, limit: f.limit_value })),
        founding: isFounding ? { status: foundingApp?.status } : null,
        entitlements: ent ? { status: ent.status, trialEndsAt: ent.trial_ends_at } : null,
        overrides: overrides || [],
      });
    }

    if (action === "get_billing_status") {
      const member = await getGarageForUser(user.id);
      const subscription = await getActiveSubscription(member.garage_id);
      return ok(subscription ? { accessStatus: subscription.access_status, stripeStatus: subscription.stripe_status } : { accessStatus: "trial_access", stripeStatus: null });
    }

    if (action === "admin_get_dashboard") {
      if (!(await isPlatformAdmin(user.id))) return err("Admin access required", 403);

      const { data: subscriptions } = await supabase.from("garage_subscriptions").select("*, plan:billing_plans(plan_key, name), garage:garages(name)").order("created_at", { ascending: false });
      const { data: failedWebhooks } = await supabase.from("billing_webhook_events").select("*").neq("processing_status", "processed").order("received_at", { ascending: false }).limit(50);

      const now = new Date();
      const trialsEndingSoon = (subscriptions || []).filter((s: any) => s.trial_end && new Date(s.trial_end) > now && new Date(s.trial_end) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));

      // Webhook health: last successful event
      const { data: lastProcessed } = await supabase.from("billing_webhook_events").select("received_at").eq("processing_status", "processed").order("received_at", { ascending: false }).limit(1).maybeSingle();

      return ok({
        subscriptions: subscriptions || [],
        failedWebhooks: failedWebhooks || [],
        summary: {
          activeSubscriptions: (subscriptions || []).filter((s: any) => s.access_status === "full_access").length,
          trials: (subscriptions || []).filter((s: any) => s.access_status === "trial_access").length,
          trialsEndingSoon: trialsEndingSoon.length,
          pastDue: (subscriptions || []).filter((s: any) => s.access_status === "payment_attention").length,
          cancelled: (subscriptions || []).filter((s: any) => s.access_status === "ended" || s.cancel_at_period_end).length,
          aiReceptionistAddons: 0,
          failedWebhooks: (failedWebhooks || []).length,
          webhookLastSuccess: lastProcessed?.received_at ?? null,
        },
      });
    }

    if (action === "admin_get_garage_billing") {
      if (!(await isPlatformAdmin(user.id))) return err("Admin access required", 403);
      const { garageId } = body;
      const subscription = await getActiveSubscription(garageId);
      const { data: audit } = await supabase.from("billing_audit_events").select("*").eq("garage_id", garageId).order("created_at", { ascending: false }).limit(100);
      const { data: invoices } = await supabase.from("platform_billing_invoices").select("*").eq("garage_id", garageId).order("created_at", { ascending: false });
      const { data: bc } = await supabase.from("garage_billing_customers").select("*").eq("garage_id", garageId).maybeSingle();
      const { data: ent } = await supabase.from("garage_entitlements").select("*").eq("garage_id", garageId);
      const { data: sessions } = await supabase.from("billing_checkout_sessions").select("*").eq("garage_id", garageId).order("created_at", { ascending: false }).limit(50);
      const { data: overrides } = await supabase.from("garage_entitlement_overrides").select("*").eq("garage_id", garageId);

      return ok({ subscription, audit: audit || [], invoices: invoices || [], stripeCustomer: bc, entitlements: ent || [], checkoutSessions: sessions || [], overrides: overrides || [] });
    }

    if (action === "admin_reconcile") {
      if (!(await isPlatformAdmin(user.id))) return err("Admin access required", 403);
      const { garageId } = body;
      const { data: bc } = await supabase.from("garage_billing_customers").select("*").eq("garage_id", garageId).maybeSingle();
      if (!bc?.stripe_customer_id) return err("No Stripe customer found");

      const subs = await stripe.subscriptions.list({ customer: bc.stripe_customer_id, status: "all", limit: 1 });
      if (subs.data.length > 0) {
        const s = subs.data[0];
        const status = s.status;
        await supabase.from("garage_subscriptions").upsert({
          garage_id: garageId, stripe_subscription_id: s.id, stripe_customer_id: bc.stripe_customer_id,
          stripe_status: status, billing_interval: s.items.data[0]?.plan?.interval ?? "month",
          currency: s.currency, current_period_start: new Date(s.current_period_start * 1000).toISOString(),
          current_period_end: new Date(s.current_period_end * 1000).toISOString(),
          trial_start: s.trial_start ? new Date(s.trial_start * 1000).toISOString() : null,
          trial_end: s.trial_end ? new Date(s.trial_end * 1000).toISOString() : null,
          cancel_at_period_end: s.cancel_at_period_end, cancelled_at: s.canceled_at ? new Date(s.canceled_at * 1000).toISOString() : null,
          ended_at: s.ended_at ? new Date(s.ended_at * 1000).toISOString() : null,
          last_synced_at: new Date().toISOString(), updated_at: new Date().toISOString(),
          access_status: status === "active" ? "full_access" : status === "trialing" ? "trial_access" : status === "past_due" ? "payment_attention" : status === "unpaid" ? "restricted_read_only" : "ended",
        }, { onConflict: "stripe_subscription_id" });
        await supabase.from("billing_audit_events").insert({
          garage_id: garageId, actor_user_id: user.id, event_type: "admin_reconciled",
          safe_metadata: { stripe_subscription_id: s.id, stripe_status: status }, created_at: new Date().toISOString(),
        });
      }
      return ok({ reconciled: true });
    }

    if (action === "admin_grant_trial") {
      if (!(await isPlatformAdmin(user.id))) return err("Admin access required", 403);
      const { garageId, reason } = body;
      const trialEnd = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString();
      await supabase.from("garage_subscriptions").upsert({
        garage_id: garageId, access_status: "trial_access", trial_start: new Date().toISOString(),
        trial_end: trialEnd, updated_at: new Date().toISOString(),
      }, { onConflict: "garage_id" });
      await supabase.from("billing_audit_events").insert({
        garage_id: garageId, actor_user_id: user.id, event_type: "admin_manual_trial",
        safe_metadata: { reason, trial_end: trialEnd }, created_at: new Date().toISOString(),
      });
      return ok({ trialEnd });
    }

    if (action === "admin_suspend") {
      if (!(await isPlatformAdmin(user.id))) return err("Admin access required", 403);
      const { garageId, reason } = body;
      await supabase.from("garage_subscriptions").update({ access_status: "suspended", updated_at: new Date().toISOString() }).eq("garage_id", garageId);
      await supabase.from("billing_audit_events").insert({
        garage_id: garageId, actor_user_id: user.id, event_type: "admin_suspended",
        safe_metadata: { reason }, created_at: new Date().toISOString(),
      });
      return ok({ suspended: true });
    }

    if (action === "admin_add_override") {
      if (!(await isPlatformAdmin(user.id))) return err("Admin access required", 403);
      const { garageId, featureKey, enabled, limitValue, reason, expiresAt } = body;
      await supabase.from("garage_entitlement_overrides").upsert({
        garage_id: garageId, feature_key: featureKey, enabled: enabled ?? true,
        limit_value: limitValue ?? null, reason, approved_by_user_id: user.id,
        expires_at: expiresAt ?? null, updated_at: new Date().toISOString(),
      }, { onConflict: "garage_id, feature_key" });
      return ok({ added: true });
    }

    if (action === "admin_remove_override") {
      if (!(await isPlatformAdmin(user.id))) return err("Admin access required", 403);
      const { overrideId } = body;
      await supabase.from("garage_entitlement_overrides").delete().eq("id", overrideId);
      return ok({ removed: true });
    }

    if (action === "admin_retry_webhook") {
      if (!(await isPlatformAdmin(user.id))) return err("Admin access required", 403);
      const { eventId } = body;
      await supabase.from("billing_webhook_events").update({ processing_status: "retrying", attempt_count: undefined, processed_at: null }).eq("id", eventId);
      return ok({ retried: true });
    }

    return err("Unknown action", 400);
  } catch (e: any) {
    if (e.message === "NO_MEMBERSHIP") return err("No active garage membership", 403);
    return err(e.message || "Internal error", 500);
  }
});
