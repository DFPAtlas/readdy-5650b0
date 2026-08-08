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

    if (action === "list_receivable") {
      const { data, error } = await supabase.from("purchase_orders").select("*, supplier:suppliers(name)").eq("garage_id", garageId).in("status", ["ordered","part_received"]).order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    if (action === "get_po_lines") {
      const { data, error } = await supabase.from("purchase_order_lines").select("*, part:parts(sku,name,category), job:jobs(job_number)").eq("garage_id", garageId).eq("purchase_order_id", payload.poId);
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    if (action === "receive") {
      if (!["owner","manager"].includes(role)) throw new Error("Permission denied");
      const { poId, lines, deliveryReference, deliveryLocationId } = payload;
      if (!lines || !Array.isArray(lines) || lines.length === 0) throw new Error("No line items to receive");

      const { data: po } = await supabase.from("purchase_orders").select("*").eq("id", poId).eq("garage_id", garageId).single();
      if (!po || !["ordered","part_received"].includes(po.status)) throw new Error("PO is not in receivable status");

      let allFullyReceived = true;
      for (const line of lines) {
        const lineId = line.lineId; const qtyRcvd = line.quantityReceivedMilli || 0;
        const unitCost = line.unitCostMinor || 0; const binId = line.binId; const condition = line.condition || "accepted";
        if (qtyRcvd <= 0) continue;

        const { data: poLine } = await supabase.from("purchase_order_lines").select("*").eq("id", lineId).eq("garage_id", garageId).single();
        if (!poLine) continue;

        const newReceived = poLine.quantity_received_milli + qtyRcvd;
        if (newReceived > poLine.quantity_ordered_milli && !payload.confirmOverReceive) throw new Error(`Over-receipt on line ${poLine.description}: ordered ${poLine.quantity_ordered_milli}, receiving ${qtyRcvd}`);

        await supabase.from("purchase_order_lines").update({ quantity_received_milli: newReceived, unit_cost_minor: unitCost, updated_at: new Date().toISOString() }).eq("id", lineId);

        if (newReceived < poLine.quantity_ordered_milli) allFullyReceived = false;

        const locationId = deliveryLocationId || po.delivery_location_id;
        if (condition === "accepted" && locationId) {
          // Create or update stock balance
          const partId = poLine.part_id;
          if (partId) {
            const destLocation = condition === "damaged" || condition === "incorrect" ? null : locationId;
            const actualLoc = destLocation;

            if (actualLoc) {
              const { data: bal } = await supabase.from("stock_balances").select("*").eq("garage_id", garageId).eq("part_id", partId).eq("stock_location_id", actualLoc).maybeSingle();
              if (bal) {
                const newOnHand = bal.on_hand_milli + qtyRcvd;
                // Weighted average cost
                const oldTotal = bal.on_hand_milli * (bal.average_cost_minor || unitCost);
                const newTotal = qtyRcvd * unitCost;
                const newAvgCost = Math.round((oldTotal + newTotal) / newOnHand);
                await supabase.from("stock_balances").update({
                  on_hand_milli: newOnHand, available_milli: newOnHand - bal.reserved_milli,
                  average_cost_minor: newAvgCost, stock_bin_id: binId || bal.stock_bin_id, updated_at: new Date().toISOString()
                }).eq("id", bal.id);
              } else {
                await supabase.from("stock_balances").insert({
                  garage_id: garageId, part_id: partId, stock_location_id: actualLoc, stock_bin_id: binId || null,
                  on_hand_milli: qtyRcvd, reserved_milli: 0, available_milli: qtyRcvd, average_cost_minor: unitCost,
                });
              }

              await supabase.from("stock_movements").insert({
                garage_id: garageId, part_id: partId, stock_location_id: actualLoc, stock_bin_id: binId || null,
                purchase_order_id: poId, movement_type: "purchase_receipt", quantity_milli: qtyRcvd,
                unit_cost_minor: unitCost, reference: deliveryReference || `PO ${po.po_number}`, actor_user_id: user.id,
              });

              // Update supplier part
              const { data: sp } = await supabase.from("supplier_parts").select("*").eq("garage_id", garageId).eq("part_id", partId).eq("supplier_id", po.supplier_id).maybeSingle();
              if (sp) {
                await supabase.from("supplier_parts").update({ last_cost_minor: unitCost, last_ordered_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", sp.id);
              }
            }

            // Update job_parts if linked
            if (poLine.job_part_id) {
              await supabase.from("job_parts").update({ unit_cost_minor: unitCost, status: "part_received", updated_at: new Date().toISOString() }).eq("id", poLine.job_part_id).eq("garage_id", garageId);
            }
          }
        }

        if (condition === "damaged" || condition === "incorrect") {
          // Move to quarantine — create movement but don't add to available stock
          await supabase.from("stock_movements").insert({
            garage_id: garageId, part_id: poLine.part_id, stock_location_id: deliveryLocationId || po.delivery_location_id,
            purchase_order_id: poId, movement_type: condition === "damaged" ? "damaged" : "supplier_return",
            quantity_milli: qtyRcvd, reference: `${condition} - ${deliveryReference || ""}`, actor_user_id: user.id,
          });
        }
      }

      const newStatus = allFullyReceived ? "received" : "part_received";
      const receivedAt = allFullyReceived ? new Date().toISOString() : po.received_at;
      await supabase.from("purchase_orders").update({ status: newStatus, received_at: receivedAt, supplier_reference: deliveryReference || po.supplier_reference, updated_at: new Date().toISOString() }).eq("id", poId);

      return new Response(JSON.stringify({ code: "OK", data: { status: newStatus, allFullyReceived } }), { headers: corsHeaders });
    }

    throw new Error("Unknown action: " + action);
  } catch (err: unknown) {
    return new Response(JSON.stringify({ code: "ERROR", message: err instanceof Error ? err.message : "Unknown error" }), { status: 400, headers: corsHeaders });
  }
});