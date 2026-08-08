import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const supabase = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_ANON_KEY") ?? "", { global: { headers: { Authorization: authHeader } } });
    const { data: { user }, error: userErr } = await supabase.auth.getUser();
    if (userErr || !user) throw new Error("Not authenticated");

    const { data: member } = await supabase.from("garage_members").select("garage_id, role, status").eq("user_id", user.id).eq("status", "active").maybeSingle();
    if (!member) throw new Error("Not an active garage member");
    const garageId = member.garage_id;
    const role = member.role;
    if (!["owner","manager","service_advisor"].includes(role)) throw new Error("Insufficient permissions");

    const { action, invoiceId, jobId, quoteId, customerId, vehicleId, title, customerNote, internalNote, dueDate, lines, paymentMethod, paymentReference, creditLines, reason, reasonCode, correctionReason } = await req.json();

    const now = new Date().toISOString();

    if (action === "create") {
      // Generate invoice number atomically
      const year = new Date().getFullYear();
      const { data: settings } = await supabase.from("garage_payment_accounts").select("invoice_prefix, next_number").eq("garage_id", garageId).maybeSingle();
      const prefix = settings?.invoice_prefix ?? "INV";
      const nextNum = (settings?.next_number ?? 1);
      const invoiceNumber = `${prefix}-${year}-${String(nextNum).padStart(6, "0")}`;

      // Increment next_number
      await supabase.from("garage_payment_accounts").upsert({ garage_id: garageId, next_number: nextNum + 1, updated_at: now }, { onConflict: "garage_id" });

      // Snapshot customer and vehicle
      let customerSnap: any = {};
      let vehicleSnap: any = {};
      if (customerId) {
        const { data: cust } = await supabase.from("customers").select("name, email, phone").eq("id", customerId).eq("garage_id", garageId).maybeSingle();
        if (cust) customerSnap = { name: cust.name, email: cust.email, phone: cust.phone };
      }
      if (vehicleId) {
        const { data: veh } = await supabase.from("vehicles").select("registration, make, model").eq("id", vehicleId).eq("garage_id", garageId).maybeSingle();
        if (veh) vehicleSnap = { registration: veh.registration, make: veh.make, model: veh.model };
      }
      const { data: garage } = await supabase.from("garages").select("name, address, phone").eq("id", garageId).maybeSingle();

      let netTotal = 0, vatTotal = 0, grossTotal = 0;
      const lineIds: string[] = [];
      if (lines && lines.length > 0) {
        for (const line of lines) {
          const lineId = crypto.randomUUID();
          const qty = line.quantity ?? 1;
          const up = line.unitPriceMinor ?? 0;
          const disc = line.discountMinor ?? 0;
          const vatRate = line.vatRateBasisPoints ?? 2000;
          const lineNet = Math.round(qty * up) - disc;
          const lineVat = Math.round(lineNet * vatRate / 10000);
          const lineGross = lineNet + lineVat;
          netTotal += lineNet;
          vatTotal += lineVat;
          grossTotal += lineGross;

          await supabase.from("invoice_line_items").insert({
            id: lineId, garage_id: garageId, invoice_id: "PENDING", line_type: line.lineType ?? "service",
            source_labour_id: line.sourceLabourId, source_part_id: line.sourcePartId,
            source_quote_line_id: line.sourceQuoteLineId, description: line.description,
            quantity: qty, unit: line.unit ?? "each", unit_price_minor: up,
            discount_minor: disc, vat_rate_basis_points: vatRate,
            net_total_minor: lineNet, vat_total_minor: lineVat, gross_total_minor: lineGross,
            display_order: line.displayOrder ?? 0, created_at: now,
          });
          lineIds.push(lineId);
        }
      }

      const invId = crypto.randomUUID();
      const { error: invErr } = await supabase.from("invoices").insert({
        id: invId, garage_id: garageId, invoice_number: invoiceNumber,
        job_id: jobId ?? null, quote_id: quoteId ?? null,
        customer_id: customerId ?? null, vehicle_id: vehicleId ?? null,
        status: "draft",
        customer_name_snapshot: JSON.stringify(customerSnap),
        customer_email_snapshot: customerSnap.email ?? null,
        customer_phone_snapshot: customerSnap.phone ?? null,
        billing_address_snapshot: null,
        vehicle_snapshot: JSON.stringify(vehicleSnap),
        garage_details_snapshot: JSON.stringify(garage ?? {}),
        net_total_minor: netTotal, vat_total_minor: vatTotal,
        gross_total_minor: grossTotal, amount_paid_minor: 0, balance_due_minor: grossTotal,
        description: title ?? "", customer_notes: customerNote ?? null,
        internal_notes: internalNote ?? null,
        due_date: dueDate ?? null, issue_date: null, created_by: user.id,
        created_at: now, updated_at: now,
      });
      if (invErr) throw new Error("Failed to create invoice: " + invErr.message);

      // Update line items with invoice ID
      for (const lid of lineIds) {
        await supabase.from("invoice_line_items").update({ invoice_id: invId }).eq("id", lid);
      }

      await supabase.from("invoice_events").insert({
        garage_id: garageId, invoice_id: invId, actor_user_id: user.id,
        event_type: "draft_created", safe_metadata: { invoice_number: invoiceNumber }, created_at: now,
      });

      return new Response(JSON.stringify({ code: "OK", data: { id: invId, invoiceNumber, netTotalMinor: netTotal, vatTotalMinor: vatTotal, grossTotalMinor: grossTotal } }), { headers: corsHeaders });
    }

    if (action === "issue") {
      if (!invoiceId) throw new Error("invoiceId required");
      const { data: inv } = await supabase.from("invoices").select("*").eq("id", invoiceId).eq("garage_id", garageId).maybeSingle();
      if (!inv) throw new Error("Invoice not found");
      if (inv.status !== "draft") throw new Error("Only draft invoices can be issued");
      if (!inv.invoice_number) {
        const year = new Date().getFullYear();
        const { data: settings } = await supabase.from("garage_payment_accounts").select("invoice_prefix, next_number").eq("garage_id", garageId).maybeSingle();
        const prefix = settings?.invoice_prefix ?? "INV";
        const nextNum = (settings?.next_number ?? 1);
        const invoiceNumber = `${prefix}-${year}-${String(nextNum).padStart(6, "0")}`;
        await supabase.from("garage_payment_accounts").upsert({ garage_id: garageId, next_number: nextNum + 1, updated_at: now }, { onConflict: "garage_id" });
        await supabase.from("invoices").update({ invoice_number: invoiceNumber }).eq("id", invoiceId);
      }
      await supabase.from("invoices").update({
        status: "issued", issued_at: now, issue_date: new Date().toISOString().slice(0, 10),
        tax_point_date: new Date().toISOString().slice(0, 10), updated_at: now,
      }).eq("id", invoiceId);
      await supabase.from("invoice_events").insert({
        garage_id: garageId, invoice_id: invoiceId, actor_user_id: user.id,
        event_type: "issued", safe_metadata: {}, created_at: now,
      });
      return new Response(JSON.stringify({ code: "OK", data: { status: "issued" } }), { headers: corsHeaders });
    }

    if (action === "void") {
      if (!invoiceId || !correctionReason) throw new Error("invoiceId and correctionReason required");
      if (!["owner","manager"].includes(role)) throw new Error("Only owner/manager can void invoices");
      await supabase.from("invoices").update({
        status: "voided", voided_at: now, void_reason: correctionReason, updated_at: now,
      }).eq("id", invoiceId).eq("garage_id", garageId);
      await supabase.from("invoice_events").insert({
        garage_id: garageId, invoice_id: invoiceId, actor_user_id: user.id,
        event_type: "voided", safe_metadata: { reason: correctionReason }, created_at: now,
      });
      return new Response(JSON.stringify({ code: "OK", data: { status: "voided" } }), { headers: corsHeaders });
    }

    if (action === "record_payment") {
      if (!invoiceId || !paymentMethod) throw new Error("invoiceId and paymentMethod required");
      const { data: inv } = await supabase.from("invoices").select("*").eq("id", invoiceId).eq("garage_id", garageId).maybeSingle();
      if (!inv) throw new Error("Invoice not found");
      const amount = parseInt(String(inv.gross_total_minor ?? 0));
      if (amount <= 0) throw new Error("Invalid amount");

      const payId = crypto.randomUUID();
      await supabase.from("payments").insert({
        id: payId, garage_id: garageId, customer_id: inv.customer_id,
        provider: "manual", method: paymentMethod, status: "confirmed",
        amount: amount, currency: inv.currency ?? "GBP",
        reference: paymentReference ?? null, notes: internalNote ?? null,
        received_at: now, recorded_by: user.id, created_at: now, updated_at: now,
      });
      await supabase.from("payment_allocations").insert({
        garage_id: garageId, payment_id: payId, invoice_id: invoiceId, amount_minor: amount, created_at: now,
      });
      await supabase.from("invoices").update({
        amount_paid_minor: amount, balance_due_minor: 0, status: "paid", paid_at: now, updated_at: now,
      }).eq("id", invoiceId);
      await supabase.from("invoice_events").insert({
        garage_id: garageId, invoice_id: invoiceId, actor_user_id: user.id,
        event_type: "payment_received", safe_metadata: { amount, method: paymentMethod }, created_at: now,
      });
      return new Response(JSON.stringify({ code: "OK", data: { paymentId: payId, status: "paid" } }), { headers: corsHeaders });
    }

    if (action === "record_partial_payment") {
      if (!invoiceId || !paymentMethod) throw new Error("invoiceId and paymentMethod required");
      const { amountMinor } = await req.json();
      const amount = parseInt(String(amountMinor ?? 0));
      if (amount <= 0) throw new Error("Invalid amount");
      const { data: inv } = await supabase.from("invoices").select("*").eq("id", invoiceId).eq("garage_id", garageId).maybeSingle();
      if (!inv) throw new Error("Invoice not found");
      const balance = (inv.gross_total_minor ?? 0) - (inv.amount_paid_minor ?? 0);
      if (amount > balance) throw new Error("Payment exceeds balance");
      const newPaid = (inv.amount_paid_minor ?? 0) + amount;
      const newBalance = (inv.gross_total_minor ?? 0) - newPaid;
      const newStatus = newBalance <= 0 ? "paid" : "partially_paid";

      const payId = crypto.randomUUID();
      await supabase.from("payments").insert({
        id: payId, garage_id: garageId, customer_id: inv.customer_id,
        provider: "manual", method: paymentMethod, status: "confirmed",
        amount: amount, currency: inv.currency ?? "GBP",
        reference: paymentReference ?? null, notes: internalNote ?? null,
        received_at: now, recorded_by: user.id, created_at: now, updated_at: now,
      });
      await supabase.from("payment_allocations").insert({
        garage_id: garageId, payment_id: payId, invoice_id: invoiceId, amount_minor: amount, created_at: now,
      });
      await supabase.from("invoices").update({
        amount_paid_minor: newPaid, balance_due_minor: newBalance, status: newStatus,
        paid_at: newBalance <= 0 ? now : null, updated_at: now,
      }).eq("id", invoiceId);
      await supabase.from("invoice_events").insert({
        garage_id: garageId, invoice_id: invoiceId, actor_user_id: user.id,
        event_type: "payment_received", safe_metadata: { amount, method: paymentMethod, partial: true }, created_at: now,
      });
      return new Response(JSON.stringify({ code: "OK", data: { paymentId: payId, status: newStatus, newBalance } }), { headers: corsHeaders });
    }

    if (action === "credit_note") {
      if (!invoiceId || !reason || !reasonCode) throw new Error("invoiceId, reason, reasonCode required");
      if (!["owner","manager"].includes(role)) throw new Error("Only owner/manager can create credit notes");
      const { data: inv } = await supabase.from("invoices").select("*").eq("id", invoiceId).eq("garage_id", garageId).maybeSingle();
      if (!inv) throw new Error("Invoice not found");
      const year = new Date().getFullYear();
      const { data: settings } = await supabase.from("garage_payment_accounts").select("invoice_prefix, next_number").eq("garage_id", garageId).maybeSingle();
      const prefix = "CN";
      const nextNum = (settings?.next_number ?? 1);
      const cnNumber = `${prefix}-${year}-${String(nextNum).padStart(6, "0")}`;
      await supabase.from("garage_payment_accounts").upsert({ garage_id: garageId, next_number: nextNum + 1, updated_at: now }, { onConflict: "garage_id" });

      let cnNet = 0, cnVat = 0, cnGross = 0;
      const cnId = crypto.randomUUID();
      if (creditLines && creditLines.length > 0) {
        for (const cl of creditLines) {
          const lineNet = cl.netTotalMinor ?? 0;
          const lineVat = cl.vatTotalMinor ?? 0;
          const lineGross = (cl.grossTotalMinor ?? 0) || (lineNet + lineVat);
          cnNet += lineNet; cnVat += lineVat; cnGross += lineGross;
          await supabase.from("credit_note_line_items").insert({
            garage_id: garageId, credit_note_id: cnId, invoice_line_id: cl.invoiceLineId ?? null,
            description: cl.description, quantity_milli: cl.quantityMilli ?? 1000,
            unit_price_minor: cl.unitPriceMinor ?? 0, discount_minor: cl.discountMinor ?? 0,
            vat_rate_basis_points: cl.vatRateBasisPoints ?? 2000,
            net_total_minor: lineNet, vat_total_minor: lineVat, gross_total_minor: lineGross,
            display_order: cl.displayOrder ?? 0, created_at: now,
          });
        }
      }

      await supabase.from("credit_notes").insert({
        id: cnId, garage_id: garageId, credit_number: cnNumber,
        invoice_id: invoiceId, customer_id: inv.customer_id, vehicle_id: inv.vehicle_id,
        reason_code: reasonCode, status: "issued", reason, notes: internalNote ?? null,
        amount: cnGross, gross_total_minor: cnGross, net_total_minor: cnNet, vat_total_minor: cnVat,
        currency: inv.currency ?? "GBP", issued_by: user.id, issued_at: now, created_at: now, updated_at: now,
      });
      await supabase.from("invoice_events").insert({
        garage_id: garageId, invoice_id: invoiceId, actor_user_id: user.id,
        event_type: "credit_note_issued", safe_metadata: { credit_note_id: cnId, credit_number: cnNumber, reason }, created_at: now,
      });
      return new Response(JSON.stringify({ code: "OK", data: { creditNoteId: cnId, creditNumber: cnNumber } }), { headers: corsHeaders });
    }

    if (action === "update_lines") {
      if (!invoiceId || !lines) throw new Error("invoiceId and lines required");
      const { data: inv } = await supabase.from("invoices").select("status").eq("id", invoiceId).eq("garage_id", garageId).maybeSingle();
      if (!inv) throw new Error("Invoice not found");
      if (inv.status !== "draft") throw new Error("Only draft invoices can be edited");
      // Delete existing lines and re-insert
      await supabase.from("invoice_line_items").delete().eq("invoice_id", invoiceId).eq("garage_id", garageId);
      let netTotal = 0, vatTotal = 0, grossTotal = 0;
      for (const line of lines) {
        const qty = line.quantity ?? 1;
        const up = line.unitPriceMinor ?? 0;
        const disc = line.discountMinor ?? 0;
        const vatRate = line.vatRateBasisPoints ?? 2000;
        const lineNet = Math.round(qty * up) - disc;
        const lineVat = Math.round(lineNet * vatRate / 10000);
        const lineGross = lineNet + lineVat;
        netTotal += lineNet; vatTotal += lineVat; grossTotal += lineGross;
        await supabase.from("invoice_line_items").insert({
          id: crypto.randomUUID(), garage_id: garageId, invoice_id: invoiceId, line_type: line.lineType ?? "service",
          source_labour_id: line.sourceLabourId, source_part_id: line.sourcePartId,
          source_quote_line_id: line.sourceQuoteLineId, description: line.description,
          quantity: qty, unit: line.unit ?? "each", unit_price_minor: up,
          discount_minor: disc, vat_rate_basis_points: vatRate,
          net_total_minor: lineNet, vat_total_minor: lineVat, gross_total_minor: lineGross,
          display_order: line.displayOrder ?? 0, created_at: now,
        });
      }
      await supabase.from("invoices").update({
        net_total_minor: netTotal, vat_total_minor: vatTotal, gross_total_minor: grossTotal,
        balance_due_minor: grossTotal - (inv.amount_paid_minor ?? 0), updated_at: now,
      }).eq("id", invoiceId);
      return new Response(JSON.stringify({ code: "OK", data: { netTotalMinor: netTotal, vatTotalMinor: vatTotal, grossTotalMinor: grossTotal } }), { headers: corsHeaders });
    }

    throw new Error("Unknown action: " + action);
  } catch (err) {
    return new Response(JSON.stringify({ code: "ERROR", message: err instanceof Error ? err.message : "Unknown error" }), { status: 400, headers: corsHeaders });
  }
});