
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
    const { token: rawToken, decision, customerName, customerComment, lineDecisions } = body;
    if (!rawToken || !decision || !customerName) throw new Error("Missing required fields");
    if (!["approve", "decline"].includes(decision)) throw new Error("Invalid decision");

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const anonKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabase = createClient(supabaseUrl, anonKey);

    const tokenHash = await hashToken(rawToken);
    const now = new Date().toISOString();

    // Find and validate token
    const { data: accessToken } = await supabase.from("quote_access_tokens")
      .select("*, quote:quotes!inner(*)")
      .eq("token_hash", tokenHash).maybeSingle();
    if (!accessToken || !accessToken.quote) throw new Error("Invalid quote link");
    if (accessToken.status === "responded") throw new Error("You have already responded to this quote");
    if (accessToken.status !== "active") throw new Error("This quote link is no longer available");
    if (accessToken.expires_at && now > accessToken.expires_at) throw new Error("This quote has expired");

    const quote = accessToken.quote;
    if (["approved","partially_approved","declined","expired","superseded","cancelled","converted_to_invoice"].includes(quote.status)) {
      throw new Error("This quote can no longer be modified");
    }

    // Get line items
    const { data: lines } = await supabase.from("quote_line_items")
      .select("*").eq("quote_id", quote.id).order("sort_order");

    const termsVersion = "1.0";
    let approvedTotal = 0;
    let newQuoteStatus = decision === "decline" ? "declined" : quote.approval_mode === "item_selectable" ? "partially_approved" : "approved";

    if (decision === "approve") {
      if (quote.approval_mode === "whole") {
        // Approve all
        for (const line of (lines ?? [])) {
          await supabase.from("quote_customer_decisions").insert({
            garage_id: quote.garage_id, quote_id: quote.id, line_item_id: line.id,
            decision: "approved", customer_name: customerName, customer_comment: customerComment,
            terms_version: termsVersion, decided_at: now, safe_request_metadata: {}, created_at: now
          });
        }
        approvedTotal = quote.gross_total_minor;
        newQuoteStatus = "approved";
      } else {
        // Item-level decisions
        if (!lineDecisions || !Array.isArray(lineDecisions)) throw new Error("Line-level decisions required for this quote type");

        const lineMap = new Map((lines ?? []).map(l => [l.id, l]));
        for (const ld of lineDecisions) {
          const line = lineMap.get(ld.lineId);
          if (!line) throw new Error("Invalid line item");
          if (line.customer_choice === "mandatory" && ld.decision === "declined") throw new Error("Cannot decline mandatory items");

          await supabase.from("quote_customer_decisions").insert({
            garage_id: quote.garage_id, quote_id: quote.id, line_item_id: line.id,
            decision: ld.decision, customer_name: customerName, customer_comment: customerComment,
            terms_version: termsVersion, decided_at: now, safe_request_metadata: {}, created_at: now
          });

          if (ld.decision === "approved") approvedTotal += line.gross_total_minor;
        }

        // Determine if fully or partially approved
        const allApproved = (lines ?? []).every(l => l.customer_choice === "mandatory" || lineDecisions.find((ld: any) => ld.lineId === l.id && ld.decision === "approved"));
        newQuoteStatus = allApproved ? "approved" : "partially_approved";
      }
    } else {
      // Decline all
      for (const line of (lines ?? [])) {
        await supabase.from("quote_customer_decisions").insert({
          garage_id: quote.garage_id, quote_id: quote.id, line_item_id: line.id,
          decision: "declined", customer_name: customerName, customer_comment: customerComment,
          terms_version: termsVersion, decided_at: now, safe_request_metadata: {}, created_at: now
        });
      }
    }

    // Update quote
    const { error: qUpdateErr } = await supabase.from("quotes").update({
      status: newQuoteStatus, approved_total_minor: decision === "decline" ? 0 : approvedTotal,
      responded_at: now, updated_at: now
    }).eq("id", quote.id);
    if (qUpdateErr) throw new Error("Failed to update quote: " + qUpdateErr.message);

    // Mark token responded
    await supabase.from("quote_access_tokens").update({ status: "responded", responded_at: now }).eq("id", accessToken.id);

    // Audit events
    await supabase.from("quote_events").insert({
      garage_id: quote.garage_id, quote_id: quote.id,
      event_type: newQuoteStatus, safe_metadata: { approved_total_minor: approvedTotal, customer_name: customerName }, created_at: now
    });

    // If quote linked to a job, update findings and job status
    if (quote.job_id && decision === "approve") {
      // Update linked findings to approved
      await supabase.from("job_findings").update({ status: "approved", updated_at: now })
        .in("id", (lines ?? []).filter((l: any) => l.finding_id).map((l: any) => l.finding_id));
      
      // If job was awaiting_approval, move to in_progress
      await supabase.from("jobs").update({ status: "in_progress", updated_at: now })
        .eq("id", quote.job_id).eq("status", "awaiting_approval");
    } else if (quote.job_id && decision === "decline") {
      await supabase.from("job_findings").update({ status: "declined", updated_at: now })
        .in("id", (lines ?? []).filter((l: any) => l.finding_id).map((l: any) => l.finding_id));
    }

    return new Response(JSON.stringify({ code: "OK", data: { status: newQuoteStatus, approvedTotal } }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e: any) {
    return new Response(JSON.stringify({ code: "ERROR", message: e.message }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
