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

    // ---- STOCK BALANCES & MOVEMENTS ----
    if (action === "list_balances") {
      const { data, error } = await supabase.from("stock_balances").select("*, part:parts(sku,name,category,unit,reorder_level_milli,reorder_quantity_milli,current_cost_minor,default_sale_price_minor,is_active,track_stock), location:stock_locations(name,location_type,status), bin:stock_bins(code,name)").eq("garage_id", garageId);
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }
    if (action === "list_movements") {
      let q = supabase.from("stock_movements").select("*, part:parts(sku,name), location:stock_locations(name)").eq("garage_id", garageId);
      if (payload.partId) q = q.eq("part_id", payload.partId);
      if (payload.jobId) q = q.eq("job_id", payload.jobId);
      if (payload.locationId) q = q.eq("stock_location_id", payload.locationId);
      q = q.order("created_at", { ascending: false }).limit(200);
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }
    if (action === "list_locations") {
      const { data, error } = await supabase.from("stock_locations").select("*, bins:stock_bins(id,code,name,is_active)").eq("garage_id", garageId).order("name");
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }
    if (action === "create_location") {
      if (!["owner","manager"].includes(role)) throw new Error("Permission denied");
      const { data, error } = await supabase.from("stock_locations").insert({
        garage_id: garageId, branch_id: payload.branchId || null, name: payload.name,
        location_type: payload.locationType || "other", is_active: true,
        status: payload.status || "available", description: payload.description || null,
      }).select().single();
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }
    if (action === "create_bin") {
      if (!["owner","manager"].includes(role)) throw new Error("Permission denied");
      const { data, error } = await supabase.from("stock_bins").insert({
        garage_id: garageId, stock_location_id: payload.locationId, code: payload.code, name: payload.name || null, is_active: true,
      }).select().single();
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    // ---- RESERVE / ISSUE / RELEASE / FIT / RETURN ----
    const stockPerms = ["owner","manager","service_advisor"];
    const techPerms = ["owner","manager","service_advisor","technician"];

    if (action === "reserve") {
      if (!stockPerms.includes(role)) throw new Error("Permission denied");
      const { partId, jobId, locationId, quantityMilli, reference } = payload;
      const qty = quantityMilli || 1000;
      const { data: bal } = await supabase.from("stock_balances").select("*").eq("garage_id", garageId).eq("part_id", partId).eq("stock_location_id", locationId).maybeSingle();
      if (!bal) throw new Error("No stock balance found");
      const available = bal.on_hand_milli - bal.reserved_milli;
      if (available < qty) throw new Error(`Insufficient stock. Available: ${(available / 1000).toFixed(2)}`);
      const newReserved = bal.reserved_milli + qty;
      await supabase.from("stock_balances").update({ reserved_milli: newReserved, available_milli: bal.on_hand_milli - newReserved, updated_at: new Date().toISOString() }).eq("id", bal.id);
      await supabase.from("stock_movements").insert({
        garage_id: garageId, branch_id: payload.branchId || null, part_id: partId, stock_location_id: locationId, stock_bin_id: bal.stock_bin_id,
        job_id: jobId, movement_type: "job_reservation", quantity_milli: qty,
        unit_cost_minor: bal.average_cost_minor, reference, actor_user_id: user.id,
        idempotency_key: payload.idempotencyKey || null,
      });
      const { data: jp } = await supabase.from("job_parts").select("*").eq("garage_id", garageId).eq("job_id", jobId).eq("part_id", partId).eq("status", "approved").maybeSingle();
      if (jp) {
        await supabase.from("job_parts").update({ quantity_reserved_milli: jp.quantity_reserved_milli + qty, status: "reserved", status_updated_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", jp.id);
      }
      return new Response(JSON.stringify({ code: "OK", data: { available: available - qty, reserved: newReserved } }), { headers: corsHeaders });
    }

    if (action === "issue") {
      if (!techPerms.includes(role)) throw new Error("Permission denied");
      const { partId, jobId, locationId, quantityMilli, reference } = payload;
      const qty = quantityMilli || 1000;
      const { data: bal } = await supabase.from("stock_balances").select("*").eq("garage_id", garageId).eq("part_id", partId).eq("stock_location_id", locationId).maybeSingle();
      if (!bal) throw new Error("No stock balance found");
      if (bal.on_hand_milli < qty) throw new Error("Insufficient on-hand stock");
      const newOnHand = bal.on_hand_milli - qty;
      const newReserved = Math.max(0, bal.reserved_milli - qty);
      await supabase.from("stock_balances").update({ on_hand_milli: newOnHand, reserved_milli: newReserved, available_milli: newOnHand - newReserved, updated_at: new Date().toISOString() }).eq("id", bal.id);
      await supabase.from("stock_movements").insert({
        garage_id: garageId, branch_id: payload.branchId || null, part_id: partId, stock_location_id: locationId, stock_bin_id: bal.stock_bin_id,
        job_id: jobId, movement_type: "job_issue", quantity_milli: qty,
        unit_cost_minor: bal.average_cost_minor, reference, actor_user_id: user.id,
        idempotency_key: payload.idempotencyKey || null,
      });
      const { data: jp } = await supabase.from("job_parts").select("*").eq("garage_id", garageId).eq("job_id", jobId).eq("part_id", partId).in("status", ["reserved","approved"]).maybeSingle();
      if (jp) {
        await supabase.from("job_parts").update({ quantity_issued_milli: jp.quantity_issued_milli + qty, status: "issued", status_updated_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", jp.id);
      }
      return new Response(JSON.stringify({ code: "OK", data: { onHand: newOnHand, issued: qty } }), { headers: corsHeaders });
    }

    if (action === "fit") {
      if (!techPerms.includes(role)) throw new Error("Permission denied");
      const { partId, jobId } = payload;
      const { data: jp } = await supabase.from("job_parts").select("*").eq("garage_id", garageId).eq("job_id", jobId).eq("part_id", partId).in("status", ["issued"]).maybeSingle();
      if (!jp) throw new Error("No issued job part found");
      await supabase.from("job_parts").update({ status: "fitted", status_updated_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", jp.id).eq("garage_id", garageId);
      await supabase.from("stock_movements").insert({
        garage_id: garageId, branch_id: payload.branchId || null, part_id: partId, stock_location_id: payload.locationId || null,
        job_id: jobId, movement_type: "job_issue", quantity_milli: 0, reference: "fitted", actor_user_id: user.id,
      });
      return new Response(JSON.stringify({ code: "OK", data: { status: "fitted" } }), { headers: corsHeaders });
    }

    if (action === "return_to_stock") {
      if (!techPerms.includes(role)) throw new Error("Permission denied");
      const { partId, jobId, locationId, quantityMilli } = payload;
      const qty = quantityMilli || 1000;
      const { data: bal } = await supabase.from("stock_balances").select("*").eq("garage_id", garageId).eq("part_id", partId).eq("stock_location_id", locationId).maybeSingle();
      if (bal) {
        const newOnHand = bal.on_hand_milli + qty;
        await supabase.from("stock_balances").update({ on_hand_milli: newOnHand, available_milli: newOnHand - bal.reserved_milli, updated_at: new Date().toISOString() }).eq("id", bal.id);
      } else {
        await supabase.from("stock_balances").insert({ garage_id: garageId, part_id: partId, stock_location_id: locationId, stock_bin_id: payload.binId || null, on_hand_milli: qty, reserved_milli: 0, available_milli: qty, average_cost_minor: payload.unitCostMinor || 0 });
      }
      await supabase.from("stock_movements").insert({
        garage_id: garageId, branch_id: payload.branchId || null, part_id: partId, stock_location_id: locationId, stock_bin_id: payload.binId || null,
        job_id: jobId, movement_type: "job_return", quantity_milli: qty,
        unit_cost_minor: payload.unitCostMinor || 0, reference: payload.reference, actor_user_id: user.id,
        idempotency_key: payload.idempotencyKey || null,
      });
      const { data: jp } = await supabase.from("job_parts").select("*").eq("garage_id", garageId).eq("job_id", jobId).eq("part_id", partId).in("status", ["issued","fitted"]).maybeSingle();
      if (jp) {
        await supabase.from("job_parts").update({ quantity_returned_milli: jp.quantity_returned_milli + qty, status: "returned", status_updated_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", jp.id);
      }
      return new Response(JSON.stringify({ code: "OK", data: { returned: qty } }), { headers: corsHeaders });
    }

    if (action === "release") {
      if (!stockPerms.includes(role)) throw new Error("Permission denied");
      const { partId, jobId, locationId, quantityMilli } = payload;
      const qty = quantityMilli || 1000;
      const { data: bal } = await supabase.from("stock_balances").select("*").eq("garage_id", garageId).eq("part_id", partId).eq("stock_location_id", locationId).maybeSingle();
      if (!bal) throw new Error("No stock balance found");
      const newReserved = Math.max(0, bal.reserved_milli - qty);
      await supabase.from("stock_balances").update({ reserved_milli: newReserved, available_milli: bal.on_hand_milli - newReserved, updated_at: new Date().toISOString() }).eq("id", bal.id);
      await supabase.from("stock_movements").insert({
        garage_id: garageId, branch_id: payload.branchId || null, part_id: partId, stock_location_id: locationId, stock_bin_id: bal.stock_bin_id,
        job_id: jobId || null, movement_type: "reservation_release", quantity_milli: qty, actor_user_id: user.id,
      });
      return new Response(JSON.stringify({ code: "OK", data: { reserved: newReserved } }), { headers: corsHeaders });
    }

    if (action === "adjust") {
      if (!["owner","manager"].includes(role)) throw new Error("Permission denied");
      const { partId, locationId, binId, countedQuantityMilli, reason, note } = payload;
      if (!reason) throw new Error("Adjustment reason required");
      const { data: bal } = await supabase.from("stock_balances").select("*").eq("garage_id", garageId).eq("part_id", partId).eq("stock_location_id", locationId).maybeSingle();
      if (!bal) throw new Error("No stock balance found");
      const diff = countedQuantityMilli - bal.on_hand_milli;
      if (diff === 0) return new Response(JSON.stringify({ code: "OK", data: { adjusted: 0, message: "No adjustment needed" } }), { headers: corsHeaders });
      const movementType = diff > 0 ? "adjustment_in" : "adjustment_out";
      const newOnHand = countedQuantityMilli;
      await supabase.from("stock_balances").update({ on_hand_milli: newOnHand, available_milli: newOnHand - bal.reserved_milli, stock_bin_id: binId || bal.stock_bin_id, updated_at: new Date().toISOString() }).eq("id", bal.id);
      await supabase.from("stock_movements").insert({
        garage_id: garageId, branch_id: payload.branchId || null, part_id: partId, stock_location_id: locationId, stock_bin_id: binId || bal.stock_bin_id,
        movement_type: movementType, quantity_milli: Math.abs(diff), reference: note, reason, actor_user_id: user.id,
        idempotency_key: payload.idempotencyKey || null,
      });
      return new Response(JSON.stringify({ code: "OK", data: { previousOnHand: bal.on_hand_milli, newOnHand: countedQuantityMilli, adjusted: diff } }), { headers: corsHeaders });
    }

    if (action === "transfer_location") {
      if (!["owner","manager"].includes(role)) throw new Error("Permission denied");
      const { partId, fromLocationId, toLocationId, quantityMilli, binId } = payload;
      if (!quantityMilli || quantityMilli <= 0) throw new Error("Quantity required");
      const { data: fromBal } = await supabase.from("stock_balances").select("*").eq("garage_id", garageId).eq("part_id", partId).eq("stock_location_id", fromLocationId).maybeSingle();
      if (!fromBal || fromBal.on_hand_milli < quantityMilli) throw new Error("Insufficient stock at source");
      const newFromOnHand = fromBal.on_hand_milli - quantityMilli;
      await supabase.from("stock_balances").update({ on_hand_milli: newFromOnHand, available_milli: newFromOnHand - fromBal.reserved_milli, updated_at: new Date().toISOString() }).eq("id", fromBal.id);
      await supabase.from("stock_movements").insert({ garage_id: garageId, part_id: partId, stock_location_id: fromLocationId, stock_bin_id: fromBal.stock_bin_id, movement_type: "transfer_out", quantity_milli: quantityMilli, reference: payload.reference, actor_user_id: user.id });
      const { data: toBal } = await supabase.from("stock_balances").select("*").eq("garage_id", garageId).eq("part_id", partId).eq("stock_location_id", toLocationId).maybeSingle();
      if (toBal) {
        const newToOnHand = toBal.on_hand_milli + quantityMilli;
        await supabase.from("stock_balances").update({ on_hand_milli: newToOnHand, available_milli: newToOnHand - toBal.reserved_milli, stock_bin_id: binId || toBal.stock_bin_id, updated_at: new Date().toISOString() }).eq("id", toBal.id);
      } else {
        await supabase.from("stock_balances").insert({ garage_id: garageId, part_id: partId, stock_location_id: toLocationId, stock_bin_id: binId || null, on_hand_milli: quantityMilli, reserved_milli: 0, available_milli: quantityMilli, average_cost_minor: fromBal.average_cost_minor });
      }
      await supabase.from("stock_movements").insert({ garage_id: garageId, part_id: partId, stock_location_id: toLocationId, stock_bin_id: binId || null, movement_type: "transfer_in", quantity_milli: quantityMilli, reference: payload.reference, actor_user_id: user.id });
      return new Response(JSON.stringify({ code: "OK", data: { transferred: quantityMilli } }), { headers: corsHeaders });
    }

    // ---- STOCK REPORT ----
    if (action === "stock_report") {
      const { data: balances } = await supabase.from("stock_balances").select("*, part:parts(sku,name,is_active,track_stock,reorder_level_milli,current_cost_minor,default_sale_price_minor)").eq("garage_id", garageId);
      const activeBalances = (balances || []).filter((b: any) => b.part?.is_active && b.part?.track_stock);
      const totalCost = activeBalances.reduce((s: number, b: any) => s + (b.on_hand_milli / 1000) * (b.average_cost_minor || 0), 0);
      const totalRetail = activeBalances.reduce((s: number, b: any) => s + (b.on_hand_milli / 1000) * ((b.part?.default_sale_price_minor || 0) / 100), 0);
      const totalOnHand = activeBalances.length;
      const lowStock = activeBalances.filter((b: any) => b.available_milli > 0 && b.available_milli <= (b.part?.reorder_level_milli || 0)).length;
      const outOfStock = activeBalances.filter((b: any) => b.on_hand_milli === 0 && (b.part?.reorder_level_milli || 0) > 0).length;
      const reserved = activeBalances.filter((b: any) => b.reserved_milli > 0).length;
      return new Response(JSON.stringify({ code: "OK", data: { totalStockValueAtCost: Math.round(totalCost), totalStockValueRetail: Math.round(totalRetail), totalOnHandItems: totalOnHand, lowStockItems: lowStock, outOfStockItems: outOfStock, reservedItems: reserved, itemsOnOrder: 0, slowMovingItems: 0, deadStockItems: 0, recentAdjustments: 0, recentWriteOffs: 0 } }), { headers: corsHeaders });
    }

    // ---- INVENTORY COUNTS ----
    if (action === "list_counts") {
      const { data, error } = await supabase.from("inventory_counts").select("*, location:stock_locations(name)").eq("garage_id", garageId).order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }
    if (action === "get_count") {
      const { data, error } = await supabase.from("inventory_counts").select("*, location:stock_locations(name), items:inventory_count_items(*, part:parts(sku,name,category), location:stock_locations(name), bin:stock_bins(code))").eq("garage_id", garageId).eq("id", payload.countId).maybeSingle();
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }
    if (action === "create_count") {
      if (!["owner","manager"].includes(role)) throw new Error("Permission denied");
      const year = new Date().getFullYear();
      const { count } = await supabase.from("inventory_counts").select("id", { count: "exact", head: true }).eq("garage_id", garageId);
      const seq = ((count ?? 0) + 1).toString().padStart(6, "0");
      const countNum = `INV-${year}-${seq}`;
      const { data, error } = await supabase.from("inventory_counts").insert({
        garage_id: garageId, branch_id: payload.branchId || null, count_number: countNum,
        count_type: payload.countType || "full", status: "draft",
        location_id: payload.locationId || null, category_filter: payload.categoryFilter || null,
        notes: payload.notes || null, created_by_user_id: user.id,
      }).select().single();
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }
    if (action === "add_count_items") {
      if (!["owner","manager"].includes(role)) throw new Error("Permission denied");
      const items = payload.items;
      if (!items || !Array.isArray(items)) throw new Error("Items array required");
      for (const item of items) {
        const { data: bal } = await supabase.from("stock_balances").select("*").eq("garage_id", garageId).eq("part_id", item.partId).eq("stock_location_id", item.stockLocationId).maybeSingle();
        await supabase.from("inventory_count_items").insert({
          garage_id: garageId, inventory_count_id: payload.countId, part_id: item.partId,
          stock_location_id: item.stockLocationId, stock_bin_id: item.stockBinId || null,
          expected_quantity_milli: bal?.on_hand_milli || 0,
        });
      }
      await supabase.from("inventory_counts").update({ status: "in_progress", started_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", payload.countId).eq("garage_id", garageId);
      return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
    }
    if (action === "submit_count") {
      if (!["owner","manager"].includes(role)) throw new Error("Permission denied");
      const { countId, countedItems } = payload;
      if (!countedItems || !Array.isArray(countedItems)) throw new Error("Counted items required");
      for (const ci of countedItems) {
        await supabase.from("inventory_count_items").update({
          counted_quantity_milli: ci.countedQuantityMilli, variance_milli: ci.varianceMilli,
          counted_by_user_id: user.id, counted_at: new Date().toISOString(),
        }).eq("id", ci.countItemId).eq("garage_id", garageId);
      }
      await supabase.from("inventory_counts").update({ status: "counting_complete", completed_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", countId).eq("garage_id", garageId);
      return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
    }
    if (action === "approve_count") {
      if (!["owner","manager"].includes(role)) throw new Error("Permission denied");
      const { countId, adjustments } = payload;
      if (adjustments && Array.isArray(adjustments)) {
        for (const adj of adjustments) {
          const diff = adj.varianceMilli;
          if (diff === 0) continue;
          const { data: bal } = await supabase.from("stock_balances").select("*").eq("garage_id", garageId).eq("part_id", adj.partId).eq("stock_location_id", adj.stockLocationId).maybeSingle();
          if (bal) {
            const newOnHand = bal.on_hand_milli + diff;
            await supabase.from("stock_balances").update({ on_hand_milli: newOnHand, available_milli: newOnHand - bal.reserved_milli, updated_at: new Date().toISOString() }).eq("id", bal.id);
          }
          await supabase.from("stock_movements").insert({
            garage_id: garageId, part_id: adj.partId, stock_location_id: adj.stockLocationId, stock_bin_id: adj.stockBinId || null,
            movement_type: diff > 0 ? "adjustment_in" : "adjustment_out", quantity_milli: Math.abs(diff),
            reason: adj.reason || `Inventory count adjustment`, reference: payload.countNumber,
            actor_user_id: user.id, inventory_count_item_id: adj.countItemId,
            idempotency_key: `count-${countId}-${adj.partId}`,
          });
          await supabase.from("inventory_count_items").update({ adjustment_posted: true, adjustment_reason: adj.reason || null }).eq("id", adj.countItemId).eq("garage_id", garageId);
        }
      }
      await supabase.from("inventory_counts").update({ status: "approved", approved_at: new Date().toISOString(), approved_by_user_id: user.id, updated_at: new Date().toISOString() }).eq("id", countId).eq("garage_id", garageId);
      return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
    }

    throw new Error("Unknown action: " + action);
  } catch (err: unknown) {
    return new Response(JSON.stringify({ code: "ERROR", message: err instanceof Error ? err.message : "Unknown error" }), { status: 400, headers: corsHeaders });
  }
});
