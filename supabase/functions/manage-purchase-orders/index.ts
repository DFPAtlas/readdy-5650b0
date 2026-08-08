import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const token = req.headers.get("Authorization")?.replace("Bearer ", "");
    if (!token) throw new Error("Missing auth token");
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) throw new Error("Invalid authentication");
    const { data: member } = await supabase.from("garage_members").select("*").eq("user_id", user.id).eq("status", "active").maybeSingle();
    if (!member) throw new Error("No active garage membership");
    const garageId = member.garage_id;
    const role = member.role;

    const { action, ...payload } = await req.json();

    if (action === "list") {
      let q = supabase.from("purchase_orders").select("*, supplier:suppliers(name)").eq("garage_id", garageId).order("created_at", { ascending: false });
      if (payload.status) q = q.eq("status", payload.status);
      if (payload.supplierId) q = q.eq("supplier_id", payload.supplierId);
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    if (action === "get") {
      const { data, error } = await supabase.from("purchase_orders").select("*, supplier:suppliers(*), lines:purchase_order_lines(*, part:parts(sku,name), job:jobs(job_number, title))").eq("garage_id", garageId).eq("id", payload.poId).maybeSingle();
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    if (action === "create") {
      if (!["owner","manager","service_advisor"].includes(role)) throw new Error("Permission denied");
      const year = new Date().getFullYear();
      const { count } = await supabase.from("purchase_orders").select("id", { count: "exact", head: true }).eq("garage_id", garageId);
      const seq = ((count ?? 0) + 1).toString().padStart(6, "0");
      const poNumber = `PO-${year}-${seq}`;

      const { data, error } = await supabase.from("purchase_orders").insert({
        garage_id: garageId, po_number: poNumber, supplier_id: payload.supplierId,
        status: "draft", expected_at: payload.expectedAt, supplier_reference: payload.supplierReference,
        delivery_location_id: payload.deliveryLocationId, internal_notes: payload.internalNotes,
        created_by_user_id: user.id,
      }).select().single();
      if (error) throw new Error(error.message);

      if (payload.lines && Array.isArray(payload.lines)) {
        for (const line of payload.lines) {
          const qty = line.quantityOrderedMilli || 1000;
          const up = line.unitCostMinor || 0;
          const vr = line.vatRateBasisPoints || 2000;
          const net = Math.round((qty / 1000) * up);
          const vat = Math.round(net * vr / 10000);
          await supabase.from("purchase_order_lines").insert({
            garage_id: garageId, purchase_order_id: data.id, part_id: line.partId,
            job_id: line.jobId, job_part_id: line.jobPartId,
            description: line.description, supplier_part_number: line.supplierPartNumber,
            quantity_ordered_milli: qty, unit_cost_minor: up, vat_rate_basis_points: vr,
            net_total_minor: net, vat_total_minor: vat, gross_total_minor: net + vat,
          });
        }
        // Recalculate PO totals
        const { data: lines } = await supabase.from("purchase_order_lines").select("*").eq("purchase_order_id", data.id);
        if (lines) {
          const totalNet = lines.reduce((s: number, l: any) => s + (l.net_total_minor || 0), 0);
          const totalVat = lines.reduce((s: number, l: any) => s + (l.vat_total_minor || 0), 0);
          await supabase.from("purchase_orders").update({ net_total_minor: totalNet, vat_total_minor: totalVat, gross_total_minor: totalNet + totalVat }).eq("id", data.id);
        }
      }

      return new Response(JSON.stringify({ code: "OK", data: { id: data.id, poNumber } }), { headers: corsHeaders });
    }

    if (action === "update") {
      if (!["owner","manager","service_advisor"].includes(role)) throw new Error("Permission denied");
      const { data: po } = await supabase.from("purchase_orders").select("*").eq("id", payload.poId).eq("garage_id", garageId).single();
      if (!po) throw new Error("PO not found");
      if (!["draft","pending_approval"].includes(po.status)) throw new Error("Only draft or pending-approval POs can be edited");

      const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (payload.supplierId !== undefined) updates.supplier_id = payload.supplierId;
      if (payload.expectedAt !== undefined) updates.expected_at = payload.expectedAt;
      if (payload.internalNotes !== undefined) updates.internal_notes = payload.internalNotes;
      if (payload.deliveryLocationId !== undefined) updates.delivery_location_id = payload.deliveryLocationId;

      if (payload.lines && Array.isArray(payload.lines)) {
        await supabase.from("purchase_order_lines").delete().eq("purchase_order_id", payload.poId);
        let totalNet = 0, totalVat = 0;
        for (const line of payload.lines) {
          const qty = line.quantityOrderedMilli || 1000;
          const up = line.unitCostMinor || 0;
          const vr = line.vatRateBasisPoints || 2000;
          const net = Math.round((qty / 1000) * up);
          const vat = Math.round(net * vr / 10000);
          totalNet += net; totalVat += vat;
          await supabase.from("purchase_order_lines").insert({
            garage_id: garageId, purchase_order_id: payload.poId, part_id: line.partId,
            job_id: line.jobId, job_part_id: line.jobPartId,
            description: line.description, supplier_part_number: line.supplierPartNumber,
            quantity_ordered_milli: qty, unit_cost_minor: up, vat_rate_basis_points: vr,
            net_total_minor: net, vat_total_minor: vat, gross_total_minor: net + vat,
          });
        }
        updates.net_total_minor = totalNet; updates.vat_total_minor = totalVat; updates.gross_total_minor = totalNet + totalVat;
      }

      const { error } = await supabase.from("purchase_orders").update(updates).eq("id", payload.poId).eq("garage_id", garageId);
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
    }

    if (action === "submit_approval") {
      if (!["owner","manager","service_advisor"].includes(role)) throw new Error("Permission denied");
      await supabase.from("purchase_orders").update({ status: "pending_approval", updated_at: new Date().toISOString() }).eq("id", payload.poId).eq("garage_id", garageId);
      return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
    }

    if (action === "approve") {
      if (!["owner","manager"].includes(role)) throw new Error("Permission denied");
      await supabase.from("purchase_orders").update({
        status: "approved", approved_by_user_id: user.id, approved_at: new Date().toISOString(), updated_at: new Date().toISOString()
      }).eq("id", payload.poId).eq("garage_id", garageId);
      return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
    }

    if (action === "mark_ordered") {
      if (!["owner","manager","service_advisor"].includes(role)) throw new Error("Permission denied");
      await supabase.from("purchase_orders").update({ status: "ordered", ordered_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", payload.poId).eq("garage_id", garageId);
      return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
    }

    if (action === "cancel") {
      if (!["owner","manager"].includes(role)) throw new Error("Permission denied");
      if (!payload.reason) throw new Error("Cancellation reason required");
      await supabase.from("purchase_orders").update({ status: "cancelled", cancelled_at: new Date().toISOString(), cancellation_reason: payload.reason, updated_at: new Date().toISOString() }).eq("id", payload.poId).eq("garage_id", garageId);
      return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
    }

    if (action === "add_line") {
      if (!["owner","manager","service_advisor"].includes(role)) throw new Error("Permission denied");
      const { data: po } = await supabase.from("purchase_orders").select("status").eq("id", payload.poId).eq("garage_id", garageId).single();
      if (!po || !["draft","pending_approval"].includes(po.status)) throw new Error("Cannot add lines in current status");
      const qty = payload.quantityOrderedMilli || 1000; const up = payload.unitCostMinor || 0;
      const vr = payload.vatRateBasisPoints || 2000;
      const net = Math.round((qty / 1000) * up); const vat = Math.round(net * vr / 10000);
      await supabase.from("purchase_order_lines").insert({
        garage_id: garageId, purchase_order_id: payload.poId, part_id: payload.partId,
        job_id: payload.jobId, job_part_id: payload.jobPartId,
        description: payload.description, supplier_part_number: payload.supplierPartNumber,
        quantity_ordered_milli: qty, unit_cost_minor: up, vat_rate_basis_points: vr,
        net_total_minor: net, vat_total_minor: vat, gross_total_minor: net + vat,
      });
      const { data: lines } = await supabase.from("purchase_order_lines").select("*").eq("purchase_order_id", payload.poId);
      if (lines) {
        const tn = lines.reduce((s: number, l: any) => s + (l.net_total_minor || 0), 0);
        const tv = lines.reduce((s: number, l: any) => s + (l.vat_total_minor || 0), 0);
        await supabase.from("purchase_orders").update({ net_total_minor: tn, vat_total_minor: tv, gross_total_minor: tn + tv }).eq("id", payload.poId);
      }
      return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
    }

    throw new Error("Unknown action: " + action);
  } catch (err: unknown) {
    return new Response(JSON.stringify({ code: "ERROR", message: err instanceof Error ? err.message : "Unknown error" }), { status: 400, headers: corsHeaders });
  }
});