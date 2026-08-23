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
    const poPerms = ["owner","manager","service_advisor"];
    const apprPerms = ["owner","manager"];

    // ---- LIST & GET ----
    if (action === "list") {
      let q = supabase.from("purchase_orders").select("*, supplier:suppliers(name), lines:purchase_order_lines(*, part:parts(sku,name,category), job:jobs(job_number, title))").eq("garage_id", garageId).order("created_at", { ascending: false });
      if (payload.status) q = q.eq("status", payload.status);
      if (payload.supplierId) q = q.eq("supplier_id", payload.supplierId);
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }
    if (action === "get") {
      const { data, error } = await supabase.from("purchase_orders").select("*, supplier:suppliers(*), lines:purchase_order_lines(*, part:parts(sku,name,category), job:jobs(job_number, title)), receipts:goods_receipts(*, items:goods_receipt_items(*, part:parts(sku,name)))").eq("garage_id", garageId).eq("id", payload.poId).maybeSingle();
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    // ---- CREATE ----
    if (action === "create") {
      if (!poPerms.includes(role)) throw new Error("Permission denied");
      const year = new Date().getFullYear();
      const { count } = await supabase.from("purchase_orders").select("id", { count: "exact", head: true }).eq("garage_id", garageId);
      const seq = ((count ?? 0) + 1).toString().padStart(6, "0");
      const poNumber = `PO-${year}-${seq}`;
      const { data, error } = await supabase.from("purchase_orders").insert({
        garage_id: garageId, branch_id: payload.branchId || null, po_number: poNumber,
        supplier_id: payload.supplierId, status: "draft", expected_at: payload.expectedAt || null,
        supplier_reference: payload.supplierReference || null,
        delivery_location_id: payload.deliveryLocationId || null,
        internal_notes: payload.internalNotes || null, created_by_user_id: user.id,
        net_total_minor: 0, vat_total_minor: 0, gross_total_minor: 0, currency: "GBP",
      }).select().single();
      if (error) throw new Error(error.message);
      if (payload.lines && Array.isArray(payload.lines)) {
        let tn = 0, tv = 0;
        for (const line of payload.lines) {
          const qty = line.quantityOrderedMilli || 1000; const up = line.unitCostMinor || 0;
          const vr = line.vatRateBasisPoints || 2000;
          const net = Math.round((qty / 1000) * up); const vat = Math.round(net * vr / 10000);
          tn += net; tv += vat;
          await supabase.from("purchase_order_lines").insert({
            garage_id: garageId, purchase_order_id: data.id, part_id: line.partId || null,
            job_id: line.jobId || null, job_part_id: line.jobPartId || null,
            description: line.description, supplier_part_number: line.supplierPartNumber || null,
            quantity_ordered_milli: qty, quantity_received_milli: 0,
            unit_cost_minor: up, vat_rate_basis_points: vr,
            net_total_minor: net, vat_total_minor: vat, gross_total_minor: net + vat,
          });
        }
        await supabase.from("purchase_orders").update({ net_total_minor: tn, vat_total_minor: tv, gross_total_minor: tn + tv }).eq("id", data.id);
      }
      return new Response(JSON.stringify({ code: "OK", data: { id: data.id, poNumber } }), { headers: corsHeaders });
    }

    // ---- UPDATE (draft/pending only) ----
    if (action === "update") {
      if (!poPerms.includes(role)) throw new Error("Permission denied");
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
        let tn = 0, tv = 0;
        for (const line of payload.lines) {
          const qty = line.quantityOrderedMilli || 1000; const up = line.unitCostMinor || 0;
          const vr = line.vatRateBasisPoints || 2000;
          const net = Math.round((qty / 1000) * up); const vat = Math.round(net * vr / 10000);
          tn += net; tv += vat;
          await supabase.from("purchase_order_lines").insert({
            garage_id: garageId, purchase_order_id: payload.poId, part_id: line.partId || null,
            job_id: line.jobId || null, job_part_id: line.jobPartId || null,
            description: line.description, supplier_part_number: line.supplierPartNumber || null,
            quantity_ordered_milli: qty, quantity_received_milli: line.quantityReceivedMilli || 0,
            unit_cost_minor: up, vat_rate_basis_points: vr,
            net_total_minor: net, vat_total_minor: vat, gross_total_minor: net + vat,
          });
        }
        updates.net_total_minor = tn; updates.vat_total_minor = tv; updates.gross_total_minor = tn + tv;
        updates.revision_number = (po.revision_number || 1) + 1;
      }
      if (payload.supplierReference !== undefined) updates.supplier_reference = payload.supplierReference;
      await supabase.from("purchase_orders").update(updates).eq("id", payload.poId).eq("garage_id", garageId);
      return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
    }

    if (action === "add_line") {
      if (!poPerms.includes(role)) throw new Error("Permission denied");
      const { data: po } = await supabase.from("purchase_orders").select("status").eq("id", payload.poId).eq("garage_id", garageId).single();
      if (!po || !["draft","pending_approval"].includes(po.status)) throw new Error("Cannot add lines in current status");
      const qty = payload.quantityOrderedMilli || 1000; const up = payload.unitCostMinor || 0;
      const vr = payload.vatRateBasisPoints || 2000;
      const net = Math.round((qty / 1000) * up); const vat = Math.round(net * vr / 10000);
      await supabase.from("purchase_order_lines").insert({
        garage_id: garageId, purchase_order_id: payload.poId, part_id: payload.partId || null,
        job_id: payload.jobId || null, job_part_id: payload.jobPartId || null,
        description: payload.description, supplier_part_number: payload.supplierPartNumber || null,
        quantity_ordered_milli: qty, quantity_received_milli: 0,
        unit_cost_minor: up, vat_rate_basis_points: vr,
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

    // ---- APPROVAL WORKFLOW ----
    if (action === "submit_approval") {
      if (!poPerms.includes(role)) throw new Error("Permission denied");
      await supabase.from("purchase_orders").update({ status: "pending_approval", updated_at: new Date().toISOString() }).eq("id", payload.poId).eq("garage_id", garageId);
      return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
    }
    if (action === "approve") {
      if (!apprPerms.includes(role)) throw new Error("Permission denied");
      const { data: po } = await supabase.from("purchase_orders").select("created_by_user_id").eq("id", payload.poId).eq("garage_id", garageId).single();
      if (!po) throw new Error("PO not found");
      if (po.created_by_user_id === user.id && payload.forceApprove !== true) throw new Error("Cannot approve your own purchase order. Separation of duties required.");
      await supabase.from("purchase_orders").update({ status: "approved", approved_by_user_id: user.id, approved_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", payload.poId).eq("garage_id", garageId);
      return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
    }
    if (action === "reject") {
      if (!apprPerms.includes(role)) throw new Error("Permission denied");
      if (!payload.reason) throw new Error("Rejection reason required");
      await supabase.from("purchase_orders").update({ status: "draft", rejection_reason: payload.reason, approved_by_user_id: null, approved_at: null, updated_at: new Date().toISOString() }).eq("id", payload.poId).eq("garage_id", garageId);
      return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
    }
    if (action === "mark_ordered") {
      if (!poPerms.includes(role)) throw new Error("Permission denied");
      await supabase.from("purchase_orders").update({ status: "ordered", ordered_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", payload.poId).eq("garage_id", garageId);
      return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
    }
    if (action === "cancel") {
      if (!apprPerms.includes(role)) throw new Error("Permission denied");
      if (!payload.reason) throw new Error("Cancellation reason required");
      await supabase.from("purchase_orders").update({ status: "cancelled", cancelled_at: new Date().toISOString(), cancellation_reason: payload.reason, updated_at: new Date().toISOString() }).eq("id", payload.poId).eq("garage_id", garageId);
      return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
    }
    if (action === "close") {
      if (!apprPerms.includes(role)) throw new Error("Permission denied");
      await supabase.from("purchase_orders").update({ status: "received", received_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", payload.poId).eq("garage_id", garageId);
      return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
    }

    // ---- GOODS RECEIVING ----
    if (action === "list_receivable") {
      const { data, error } = await supabase.from("purchase_orders").select("*, supplier:suppliers(name)").eq("garage_id", garageId).in("status", ["ordered","part_received"]).order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }
    if (action === "receive_delivery") {
      if (!apprPerms.includes(role)) throw new Error("Permission denied");
      const { poId, lines, deliveryReference, deliveryLocationId, confirmOverReceive } = payload;
      if (!lines || !Array.isArray(lines) || lines.length === 0) throw new Error("No line items to receive");
      const { data: po } = await supabase.from("purchase_orders").select("*").eq("id", poId).eq("garage_id", garageId).single();
      if (!po || !["ordered","part_received"].includes(po.status)) throw new Error("PO is not in receivable status");

      const year = new Date().getFullYear();
      const { count: rc } = await supabase.from("goods_receipts").select("id", { count: "exact", head: true }).eq("garage_id", garageId);
      const rseq = ((rc ?? 0) + 1).toString().padStart(6, "0");
      const receiptNum = `GRN-${year}-${rseq}`;

      const { data: receipt } = await supabase.from("goods_receipts").insert({
        garage_id: garageId, branch_id: payload.branchId || null, purchase_order_id: poId,
        receipt_number: receiptNum, supplier_delivery_ref: deliveryReference || null,
        received_by_user_id: user.id, status: "complete",
        notes: payload.notes || null,
      }).select().single();
      if (!receipt) throw new Error("Failed to create receipt");

      let allFullyReceived = true;
      let hasDiscrepancy = false;

      for (const line of lines) {
        const lineId = line.lineId; const qtyRcvd = line.quantityReceivedMilli || 0;
        const unitCost = line.unitCostMinor || 0; const binId = line.binId;
        const condition = line.condition || "accepted";
        if (qtyRcvd <= 0) continue;

        const { data: poLine } = await supabase.from("purchase_order_lines").select("*").eq("id", lineId).eq("garage_id", garageId).single();
        if (!poLine) continue;

        const newReceived = poLine.quantity_received_milli + qtyRcvd;
        if (newReceived > poLine.quantity_ordered_milli && !confirmOverReceive) throw new Error(`Over-receipt on ${poLine.description}`);

        await supabase.from("purchase_order_lines").update({ quantity_received_milli: newReceived, updated_at: new Date().toISOString() }).eq("id", lineId);
        if (newReceived < poLine.quantity_ordered_milli) allFullyReceived = false;

        const locationId = deliveryLocationId || po.delivery_location_id;
        const { data: gItem } = await supabase.from("goods_receipt_items").insert({
          garage_id: garageId, goods_receipt_id: receipt.id, purchase_order_line_id: lineId,
          part_id: poLine.part_id, quantity_received_milli: qtyRcvd, unit_cost_minor: unitCost,
          condition, stock_location_id: locationId, stock_bin_id: binId || null,
          batch_number: line.batchNumber || null, serial_number: line.serialNumber || null,
          discrepancy_reason: condition !== "accepted" ? line.discrepancyReason || null : null,
        }).select().single();

        if (condition !== "accepted") hasDiscrepancy = true;

        if (condition === "accepted" && locationId && poLine.part_id) {
          const partId = poLine.part_id;
          const { data: bal } = await supabase.from("stock_balances").select("*").eq("garage_id", garageId).eq("part_id", partId).eq("stock_location_id", locationId).maybeSingle();
          if (bal) {
            const newOnHand = bal.on_hand_milli + qtyRcvd;
            const oldTotal = bal.on_hand_milli * (bal.average_cost_minor || unitCost);
            const newTotal = qtyRcvd * unitCost;
            const newAvgCost = Math.round((oldTotal + newTotal) / newOnHand);
            await supabase.from("stock_balances").update({ on_hand_milli: newOnHand, available_milli: newOnHand - bal.reserved_milli, average_cost_minor: newAvgCost, stock_bin_id: binId || bal.stock_bin_id, updated_at: new Date().toISOString() }).eq("id", bal.id);
          } else {
            await supabase.from("stock_balances").insert({ garage_id: garageId, part_id: partId, stock_location_id: locationId, stock_bin_id: binId || null, on_hand_milli: qtyRcvd, reserved_milli: 0, available_milli: qtyRcvd, average_cost_minor: unitCost });
          }
          await supabase.from("stock_movements").insert({
            garage_id: garageId, part_id: partId, stock_location_id: locationId, stock_bin_id: binId || null,
            purchase_order_id: poId, movement_type: "purchase_receipt", quantity_milli: qtyRcvd,
            unit_cost_minor: unitCost, reference: `GRN ${receiptNum}`, actor_user_id: user.id,
            goods_receipt_item_id: gItem?.id || null, idempotency_key: `grn-${receipt.id}-${lineId}`,
          });
          const { data: sp } = await supabase.from("supplier_parts").select("*").eq("garage_id", garageId).eq("part_id", partId).eq("supplier_id", po.supplier_id).maybeSingle();
          if (sp) {
            await supabase.from("supplier_parts").update({ last_cost_minor: unitCost, last_ordered_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", sp.id);
          }
          if (poLine.job_part_id) {
            await supabase.from("job_parts").update({ unit_cost_minor: unitCost, status: "part_received", status_updated_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", poLine.job_part_id).eq("garage_id", garageId);
          }
        }

        if (condition === "damaged" || condition === "incorrect") {
          const discLoc = locationId || null;
          await supabase.from("delivery_discrepancies").insert({
            garage_id: garageId, goods_receipt_id: receipt.id, goods_receipt_item_id: gItem?.id || null,
            purchase_order_id: poId, part_id: poLine.part_id,
            discrepancy_type: condition === "damaged" ? "damaged_part" : "wrong_part",
            expected_quantity_milli: qtyRcvd, actual_quantity_milli: qtyRcvd,
            expected_cost_minor: unitCost, actual_cost_minor: unitCost,
            description: line.discrepancyReason || `${condition} part received`,
            status: "open",
          });
        }
      }

      const newStatus = allFullyReceived ? "received" : "part_received";
      const finalStatus = hasDiscrepancy ? "part_received" : newStatus;
      await supabase.from("purchase_orders").update({ status: finalStatus, received_at: allFullyReceived ? new Date().toISOString() : po.received_at, supplier_reference: deliveryReference || po.supplier_reference, updated_at: new Date().toISOString() }).eq("id", poId);
      await supabase.from("goods_receipts").update({ status: hasDiscrepancy ? "disputed" : (allFullyReceived ? "complete" : "partial") }).eq("id", receipt.id);

      return new Response(JSON.stringify({ code: "OK", data: { receiptNumber: receiptNum, status: finalStatus, allFullyReceived, hasDiscrepancy } }), { headers: corsHeaders });
    }

    // ---- DISCREPANCIES ----
    if (action === "list_discrepancies") {
      const { data, error } = await supabase.from("delivery_discrepancies").select("*, part:parts(sku,name), purchase_order:purchase_orders(po_number,supplier_id,supplier:suppliers(name))").eq("garage_id", garageId).order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }
    if (action === "update_discrepancy") {
      if (!apprPerms.includes(role)) throw new Error("Permission denied");
      const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (payload.status) updates.status = payload.status;
      if (payload.resolutionNotes !== undefined) updates.resolution_notes = payload.resolutionNotes;
      if (payload.status === "resolved" || payload.status === "written_off") {
        updates.resolved_at = new Date().toISOString();
        updates.resolved_by_user_id = user.id;
      }
      await supabase.from("delivery_discrepancies").update(updates).eq("id", payload.discrepancyId).eq("garage_id", garageId);
      return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
    }

    throw new Error("Unknown action: " + action);
  } catch (err: unknown) {
    return new Response(JSON.stringify({ code: "ERROR", message: err instanceof Error ? err.message : "Unknown error" }), { status: 400, headers: corsHeaders });
  }
});
