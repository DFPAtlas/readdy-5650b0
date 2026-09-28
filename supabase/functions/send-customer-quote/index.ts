
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "npm:resend@4";

const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };

function generateToken(): string {
  const buf = new Uint8Array(32);
  crypto.getRandomValues(buf);
  return Array.from(buf, b => b.toString(16).padStart(2, "0")).join("");
}

async function hashToken(token: string): Promise<string> {
  const enc = new TextEncoder().encode(token);
  const hash = await crypto.subtle.digest("SHA-256", enc);
  return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join("");
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace("Bearer ", "");
    if (!token) throw new Error("Missing auth token");

    const supabase = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", { global: { headers: { Authorization: `Bearer ${token}` } } });
    const { data: { user }, error: userErr } = await supabase.auth.getUser(token);
    if (userErr || !user) throw new Error("Invalid authentication");

    const body = await req.json();
    const { quoteId } = body;
    if (!quoteId) throw new Error("Missing quoteId");

    // Get actor membership
    const { data: member } = await supabase.from("garage_members")
      .select("*").eq("user_id", user.id).eq("status", "active").maybeSingle();
    if (!member) throw new Error("Not an active garage member");
    if (!["owner", "manager", "service_advisor"].includes(member.role)) throw new Error("Insufficient permissions to send quotes");

    // Get quote
    const { data: quote } = await supabase.from("quotes")
      .select("*, customer:customers(*), vehicle:vehicles(*), garage:garages(name,phone,address)")
      .eq("id", quoteId).eq("garage_id", member.garage_id).maybeSingle();
    if (!quote) throw new Error("Quote not found or access denied");
    if (quote.status === "sent" || quote.status === "viewed") throw new Error("Quote already sent");

    // Get line items
    const { data: lines } = await supabase.from("quote_line_items")
      .select("*").eq("quote_id", quoteId).order("sort_order");
    if (!lines || lines.length === 0) throw new Error("Quote has no line items");

    // Validate customer email
    if (!quote.customer?.email) throw new Error("Customer has no email address");

    // Recalculate totals server-side
    let netTotal = 0, vatTotal = 0, grossTotal = 0;
    for (const line of lines) {
      const qty = line.quantity_milli / 1000;
      const lineNet = Math.round(qty * line.unit_price_minor);
      const lineVat = Math.round(lineNet * line.vat_rate_basis_points / 10000);
      const lineGross = lineNet + lineVat;
      netTotal += lineNet;
      vatTotal += lineVat;
      grossTotal += lineGross;
    }

    const now = new Date().toISOString();
    const expiresAt = quote.expires_at ?? new Date(Date.now() + 30 * 24 * 3600000).toISOString();

    // Lock quote as sent
    const { error: updateErr } = await supabase.from("quotes").update({
      status: "sent", net_total_minor: netTotal, vat_total_minor: vatTotal,
      gross_total_minor: grossTotal, issued_at: now, expires_at: expiresAt,
      updated_at: now, updated_by_user_id: user.id
    }).eq("id", quoteId);
    if (updateErr) throw new Error("Failed to lock quote: " + updateErr.message);

    // Update line totals
    for (const line of lines) {
      const qty = line.quantity_milli / 1000;
      const lineNet = Math.round(qty * line.unit_price_minor);
      const lineVat = Math.round(lineNet * line.vat_rate_basis_points / 10000);
      const lineGross = lineNet + lineVat;
      await supabase.from("quote_line_items").update({
        net_total_minor: lineNet, vat_total_minor: lineVat, gross_total_minor: lineGross, updated_at: now
      }).eq("id", line.id);
    }

    // Generate secure token
    const rawToken = generateToken();
    const tokenHash = await hashToken(rawToken);

    // Revoke previous active tokens
    await supabase.from("quote_access_tokens")
      .update({ status: "superseded", revoked_at: now })
      .eq("quote_id", quoteId).eq("status", "active");

    // Create new token
    const { error: tokenErr } = await supabase.from("quote_access_tokens").insert({
      garage_id: member.garage_id, quote_id: quoteId,
      token_hash: tokenHash, status: "active", expires_at: expiresAt, created_at: now
    });
    if (tokenErr) throw new Error("Failed to create access token: " + tokenErr.message);

    // Record audit event
    await supabase.from("quote_events").insert({
      garage_id: member.garage_id, quote_id: quoteId,
      actor_user_id: user.id, event_type: "sent", safe_metadata: { gross_total_minor: grossTotal },
      created_at: now
    });

    // Send email via Resend
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    const fromDomain = Deno.env.get("RESEND_FROM_DOMAIN");
    const publicUrl = Deno.env.get("GARAGEFLOW_PUBLIC_URL") ?? (Deno.env.get("PUBLIC_SITE_URL") ?? "");
    let emailStatus = "sent";

    if (resendApiKey && fromDomain) {
      try {
        const resend = new Resend(resendApiKey);
        const quoteUrl = `${publicUrl}/quote/${rawToken}`;
        await resend.emails.send({
          from: `GarageFlow <noreply@${fromDomain}>`,
          to: quote.customer.email,
          subject: `Quote ${quote.quote_number} from ${quote.garage?.name ?? "your garage"}`,
          html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px">
            <h2 style="color:#0d9488">Quote ${quote.quote_number}</h2>
            <p>Hi ${quote.customer.name},</p>
            <p><strong>${quote.garage?.name ?? "Your garage"}</strong> has prepared a quote for your vehicle ${quote.vehicle?.registration ?? ""} (${quote.vehicle?.make ?? ""} ${quote.vehicle?.model ?? ""}).</p>
            <p><strong>${quote.title}</strong></p>
            <p>Total: <strong>£${(grossTotal / 100).toFixed(2)}</strong></p>
            <p>This quote expires on ${new Date(expiresAt).toLocaleDateString("en-GB")}.</p>
            <div style="margin:24px 0"><a href="${quoteUrl}" style="background:#0d9488;color:#fff;padding:14px 32px;border-radius:6px;text-decoration:none;font-size:16px;display:inline-block">View and Respond to Quote</a></div>
            <p style="color:#666;font-size:13px">Please do not forward this email — the link is unique to you.</p>
            <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0">
            <p style="color:#666;font-size:13px">${quote.garage?.name ?? ""}<br>${quote.garage?.address ?? ""}<br>${quote.garage?.phone ?? ""}</p>
          </div>`,
        });
      } catch (_emailErr) { emailStatus = "failed"; }
    } else { emailStatus = "failed"; }

    // Record email event
    await supabase.from("quote_events").insert({
      garage_id: member.garage_id, quote_id: quoteId,
      actor_user_id: user.id, event_type: emailStatus === "sent" ? "email_sent" : "email_failed",
      safe_metadata: { email_delivery: emailStatus }, created_at: now
    });

    if (emailStatus === "failed") throw new Error("Quote saved but email delivery failed. Please check Resend configuration.");

    return new Response(JSON.stringify({ code: "OK", data: { status: "sent", quoteNumber: quote.quote_number, grossTotal, emailStatus } }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e: any) {
    return new Response(JSON.stringify({ code: "ERROR", message: e.message }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
