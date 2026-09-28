import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const supabase = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
    const { token } = await req.json();
    if (!token) throw new Error("Token required");

    // Hash the token
    const encoder = new TextEncoder();
    const data = encoder.encode(token);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const tokenHash = hashArray.map(b => b.toString(16).padStart(2, "0")).join("");

    const { data: accessToken } = await supabase.from("invoice_access_tokens").select("*, invoice:invoices(*)").eq("token_hash", tokenHash).maybeSingle();
    if (!accessToken || accessToken.status !== "active") {
      return new Response(JSON.stringify({ code: "OK", data: { valid: false, reason: "invalid" } }), { headers: corsHeaders });
    }

    const now = new Date().toISOString();
    if (new Date(accessToken.expires_at) < new Date()) {
      await supabase.from("invoice_access_tokens").update({ status: "expired" }).eq("id", accessToken.id);
      return new Response(JSON.stringify({ code: "OK", data: { valid: false, reason: "expired" } }), { headers: corsHeaders });
    }

    // Mark first viewed
    if (!accessToken.first_viewed_at) {
      await supabase.from("invoice_access_tokens").update({ first_viewed_at: now }).eq("id", accessToken.id);
      await supabase.from("invoice_events").insert({
        garage_id: accessToken.garage_id, invoice_id: accessToken.invoice_id,
        event_type: "link_viewed", safe_metadata: {}, created_at: now,
      });
    }

    const inv = accessToken.invoice;
    if (!inv) throw new Error("Invoice not found");

    // Get line items
    const { data: lines } = await supabase.from("invoice_line_items").select("*").eq("invoice_id", inv.id).order("display_order");

    // Get garage info
    const { data: garage } = await supabase.from("garages").select("name, phone, address").eq("id", inv.garage_id).maybeSingle();

    // Parse snapshots
    let customerData: any = {};
    let vehicleData: any = {};
    try { if (inv.customer_name_snapshot) customerData = JSON.parse(inv.customer_name_snapshot); } catch {}
    try { if (inv.vehicle_snapshot) vehicleData = JSON.parse(inv.vehicle_snapshot); } catch {}

    // Check if online payments available
    const { data: payAcct } = await supabase.from("garage_payment_accounts").select("online_payments_enabled, stripe_charges_enabled, stripe_connected_account_id").eq("garage_id", inv.garage_id).maybeSingle();
    const onlinePayable = payAcct?.online_payments_enabled && payAcct?.stripe_charges_enabled && inv.status !== "paid" && inv.status !== "voided";

    return new Response(JSON.stringify({ code: "OK", data: {
      valid: true,
      invoice: {
        id: inv.id, invoiceNumber: inv.invoice_number, status: inv.status,
        issueDate: inv.issue_date, dueDate: inv.due_date, description: inv.description,
        customerNote: inv.customer_notes, netTotalMinor: inv.net_total_minor,
        vatTotalMinor: inv.vat_total_minor, grossTotalMinor: inv.gross_total_minor,
        amountPaidMinor: inv.amount_paid_minor, balanceDueMinor: inv.balance_due_minor,
        currency: inv.currency,
      },
      garage: garage ? { name: garage.name, phone: garage.phone, address: garage.address } : null,
      customer: customerData,
      vehicle: vehicleData,
      lines: (lines ?? []).map((l: any) => ({
        description: l.description, quantity: l.quantity, unit: l.unit,
        unitPriceMinor: l.unit_price_minor, discountMinor: l.discount_minor,
        vatRateBasisPoints: l.vat_rate_basis_points, netTotalMinor: l.net_total_minor,
        vatTotalMinor: l.vat_total_minor, grossTotalMinor: l.gross_total_minor, lineType: l.line_type,
      })),
      onlinePayable,
    } }), { headers: corsHeaders });
  } catch (err) {
    return new Response(JSON.stringify({ code: "OK", data: { valid: false, reason: "invalid" } }), { headers: corsHeaders });
  }
});