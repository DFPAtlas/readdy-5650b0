import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function response(code: string, data: unknown, status = 200) {
  return new Response(JSON.stringify(code === "OK" ? { code, data } : { code, message: data }), {
    status,
    headers: corsHeaders,
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return response("ERROR", "POST only", 405);

  try {
    const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
    if (!token) return response("ERROR", "Not authenticated", 401);

    const admin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } },
    );

    const { data: { user }, error: userErr } = await admin.auth.getUser(token);
    if (userErr || !user) return response("ERROR", "Not authenticated", 401);

    const { data: member, error: memberErr } = await admin
      .from("garage_members")
      .select("garage_id, role, status")
      .eq("user_id", user.id)
      .eq("status", "active")
      .maybeSingle();

    if (memberErr || !member) return response("ERROR", "Not an active garage member", 403);
    if (!["owner", "manager", "service_advisor"].includes(member.role)) {
      return response("ERROR", "Insufficient permissions", 403);
    }

    const garageId = member.garage_id;
    const body = await req.json();
    const {
      action, invoiceId, jobId, quoteId, customerId, vehicleId, title,
      customerNote, internalNote, dueDate, lines, paymentMethod,
      paymentReference, amountMinor, reason, reasonCode, correctionReason,
    } = body;

    if (action === "create") {
      if (!customerId) throw new Error("customerId required");
      if (!Array.isArray(lines) || lines.length === 0) throw new Error("At least one invoice line is required");

      const { data: customer } = await admin
        .from("customers")
        .select("id,name,email,phone")
        .eq("id", customerId)
        .eq("garage_id", garageId)
        .maybeSingle();
      if (!customer) throw new Error("Customer not found in this garage");

      let vehicle: { registration?: string; make?: string; model?: string; customer_id?: string } | null = null;
      if (vehicleId) {
        const { data } = await admin
          .from("vehicles")
          .select("registration,make,model,customer_id")
          .eq("id", vehicleId)
          .eq("garage_id", garageId)
          .maybeSingle();
        if (!data || data.customer_id !== customerId) throw new Error("Vehicle not found for this customer");
        vehicle = data;
      }

      if (jobId) {
        const { data: job } = await admin
          .from("jobs")
          .select("id,customer_id,vehicle_id")
          .eq("id", jobId)
          .eq("garage_id", garageId)
          .maybeSingle();
        if (!job) throw new Error("Job not found in this garage");
        if (job.customer_id !== customerId) throw new Error("Job customer does not match invoice customer");
        if (vehicleId && job.vehicle_id !== vehicleId) throw new Error("Job vehicle does not match invoice vehicle");
      }

      const { data: garage } = await admin
        .from("garages")
        .select("name,address,phone")
        .eq("id", garageId)
        .maybeSingle();

      const { data, error } = await admin.rpc("create_garage_invoice", {
        p_garage_id: garageId,
        p_job_id: jobId ?? null,
        p_quote_id: quoteId ?? null,
        p_customer_id: customerId,
        p_vehicle_id: vehicleId ?? null,
        p_description: title ?? "",
        p_customer_notes: customerNote ?? null,
        p_internal_notes: internalNote ?? null,
        p_due_date: dueDate || null,
        p_customer_name_snapshot: JSON.stringify({ name: customer.name }),
        p_customer_email_snapshot: customer.email ?? null,
        p_customer_phone_snapshot: customer.phone ?? null,
        p_vehicle_snapshot: JSON.stringify(vehicle ?? {}),
        p_garage_details_snapshot: JSON.stringify(garage ?? {}),
        p_lines: lines,
        p_actor_user_id: user.id,
      });
      if (error) throw new Error(error.message);
      return response("OK", data);
    }

    if (!invoiceId) throw new Error("invoiceId required");

    const { data: invoice } = await admin
      .from("invoices")
      .select("id,status,balance_due_minor")
      .eq("id", invoiceId)
      .eq("garage_id", garageId)
      .maybeSingle();
    if (!invoice) throw new Error("Invoice not found");

    if (action === "update_lines") {
      if (!Array.isArray(lines) || lines.length === 0) throw new Error("At least one invoice line is required");
      const { data, error } = await admin.rpc("update_garage_invoice_lines", {
        p_garage_id: garageId,
        p_invoice_id: invoiceId,
        p_lines: lines,
        p_actor_user_id: user.id,
      });
      if (error) throw new Error(error.message);
      return response("OK", data);
    }

    if (action === "issue") {
      const { data, error } = await admin.rpc("issue_garage_invoice", {
        p_garage_id: garageId,
        p_invoice_id: invoiceId,
        p_actor_user_id: user.id,
      });
      if (error) throw new Error(error.message);
      return response("OK", data);
    }

    if (action === "void") {
      if (!["owner", "manager"].includes(member.role)) {
        return response("ERROR", "Only owner/manager can void invoices", 403);
      }
      const { data, error } = await admin.rpc("void_garage_invoice", {
        p_garage_id: garageId,
        p_invoice_id: invoiceId,
        p_reason: correctionReason ?? "",
        p_actor_user_id: user.id,
      });
      if (error) throw new Error(error.message);
      return response("OK", data);
    }

    if (action === "record_payment" || action === "record_partial_payment") {
      if (!paymentMethod) throw new Error("paymentMethod required");
      const paymentAmount = action === "record_partial_payment"
        ? Number(amountMinor)
        : Number(invoice.balance_due_minor);

      if (!Number.isInteger(paymentAmount) || paymentAmount <= 0) {
        throw new Error("Payment amount must be a positive integer in minor units");
      }

      const { data, error } = await admin.rpc("record_manual_invoice_payment", {
        p_garage_id: garageId,
        p_invoice_id: invoiceId,
        p_amount_minor: paymentAmount,
        p_method: paymentMethod,
        p_reference: paymentReference ?? null,
        p_notes: internalNote ?? null,
        p_actor_user_id: user.id,
      });
      if (error) throw new Error(error.message);
      return response("OK", data);
    }

    if (action === "credit_note") {
      if (!["owner", "manager"].includes(member.role)) {
        return response("ERROR", "Only owner/manager can create credit notes", 403);
      }
      const { data, error } = await admin.rpc("create_full_garage_credit_note", {
        p_garage_id: garageId,
        p_invoice_id: invoiceId,
        p_reason: reason ?? "",
        p_reason_code: reasonCode ?? null,
        p_notes: internalNote ?? null,
        p_actor_user_id: user.id,
      });
      if (error) throw new Error(error.message);
      return response("OK", data);
    }

    throw new Error("Unknown action");
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return response("ERROR", message, 400);
  }
});
