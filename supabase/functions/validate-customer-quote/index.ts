
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };

async function hashToken(token: string): Promise<string> {
  const enc = new TextEncoder().encode(token);
  const hash = await crypto.subtle.digest("SHA-256", enc);
  return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join("");
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const body = await req.json();
    const { token: rawToken } = body;
    if (!rawToken) throw new Error("Missing token");

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const anonKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabase = createClient(supabaseUrl, anonKey);

    const tokenHash = await hashToken(rawToken);

    // Find token
    const { data: accessToken } = await supabase.from("quote_access_tokens")
      .select("*, quote:quotes!inner(id,quote_number,garage_id,job_id,customer_id,vehicle_id,title,customer_message,approval_mode,status,net_total_minor,vat_total_minor,gross_total_minor,version_number,expires_at,approved_total_minor,garage:garages(name,phone,address,email),customer:customers(name,email),vehicle:vehicles(registration,make,model,year),job:jobs(job_number))")
      .eq("token_hash", tokenHash).maybeSingle();

    if (!accessToken || !accessToken.quote) {
      return new Response(JSON.stringify({ code: "OK", data: { valid: false, reason: "invalid" } }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const quote = accessToken.quote;
    const now = new Date().toISOString();

    // Check token status
    if (accessToken.status === "responded") return new Response(JSON.stringify({ code: "OK", data: { valid: false, reason: "already_responded" } }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    if (accessToken.status === "expired" || accessToken.status === "revoked" || accessToken.status === "superseded") return new Response(JSON.stringify({ code: "OK", data: { valid: false, reason: "invalid" } }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    if (accessToken.expires_at && now > accessToken.expires_at) return new Response(JSON.stringify({ code: "OK", data: { valid: false, reason: "expired" } }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

    // Check quote status
    if (quote.status === "expired" || quote.status === "superseded" || quote.status === "cancelled") return new Response(JSON.stringify({ code: "OK", data: { valid: false, reason: "invalid" } }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    if (quote.status === "approved" || quote.status === "partially_approved") return new Response(JSON.stringify({ code: "OK", data: { valid: false, reason: "already_responded" } }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    if (quote.status === "declined") return new Response(JSON.stringify({ code: "OK", data: { valid: false, reason: "already_responded" } }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

    // Mark first viewed
    if (!accessToken.first_viewed_at) {
      await supabase.from("quote_access_tokens").update({ first_viewed_at: now }).eq("id", accessToken.id);
    }
    if (!quote.viewed_at) {
      await supabase.from("quotes").update({ status: "viewed", viewed_at: now, updated_at: now }).eq("id", quote.id);
      await supabase.from("quote_events").insert({
        garage_id: quote.garage_id, quote_id: quote.id, event_type: "viewed", safe_metadata: {}, created_at: now
      });
    }

    // Get line items
    const { data: lines } = await supabase.from("quote_line_items")
      .select("*").eq("quote_id", quote.id).order("sort_order");

    // Mask email
    const customerEmail = quote.customer?.email ?? "";
    const maskedEmail = customerEmail ? customerEmail.charAt(0) + "***" + customerEmail.substring(customerEmail.lastIndexOf("@")) : "";

    return new Response(JSON.stringify({
      code: "OK",
      data: {
        valid: true,
        quote: {
          id: quote.id, quoteNumber: quote.quote_number, title: quote.title,
          customerMessage: quote.customer_message, approvalMode: quote.approval_mode,
          status: quote.status, netTotalMinor: quote.net_total_minor,
          vatTotalMinor: quote.vat_total_minor, grossTotalMinor: quote.gross_total_minor,
          versionNumber: quote.version_number, expiresAt: quote.expires_at
        },
        garage: { name: quote.garage?.name, phone: quote.garage?.phone, address: quote.garage?.address, email: quote.garage?.email },
        customer: { name: quote.customer?.name, emailMasked: maskedEmail },
        vehicle: { registration: quote.vehicle?.registration, make: quote.vehicle?.make, model: quote.vehicle?.model, year: quote.vehicle?.year },
        jobNumber: quote.job?.job_number ?? null,
        lines: (lines ?? []).map((l: any) => ({
          id: l.id, lineType: l.line_type, category: l.category, customerChoice: l.customer_choice,
          description: l.description, quantityMilli: l.quantity_milli, unit: l.unit,
          unitPriceMinor: l.unit_price_minor, vatRateBasisPoints: l.vat_rate_basis_points,
          netTotalMinor: l.net_total_minor, vatTotalMinor: l.vat_total_minor,
          grossTotalMinor: l.gross_total_minor, estimatedMinutes: l.estimated_minutes,
          partNumber: l.part_number, sortOrder: l.sort_order
        }))
      }
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

  } catch (e: any) {
    return new Response(JSON.stringify({ code: "ERROR", message: e.message }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
