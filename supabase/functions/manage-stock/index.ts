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

    if (action === "reserve") {
      if (!["owner","manager","service_advisor"].includes(role)) throw new Error("Permission denied");
      const partId = payload.partId; const jobId = payload.jobId; const locationId = payload.locationId;
      const qtyMilli = payload.quantityMilli || 1000;

      const { data: bal } = await supabase.from("stock_balances").select("*").eq("garage_id", garageId).eq("part_id", partId).eq("stock_location_id", locationId).maybeSingle();
      if (!bal) throw new Error("No stock balance found for this part and location");
      const available = bal.on_hand_milli - bal.reserved_milli;
      if (available < qtyMilli) throw new Error(`Insufficient stock. Available: ${(available / 1000).toFixed(2)}, Requested: ${(qtyMilli / 1000).toFixed(2)}`);

      const newReserved = bal.reserved_milli + qtyMilli;
      const { error: updErr } = await supabase.from("stock_balances").update({
        reserved_milli: newReserved, available_milli: bal.on_hand_milli - newReserved, updated_at: new Date().toISOString()
      }).eq("id", bal.id);
      if (updErr) throw new Error(updErr.message);

      await supabase.from("stock_movements").insert({
        garage_id: garageId, part_id: partId, stock_location_id: locationId, stock_bin_id: bal.stock_bin_id,
        job_id: jobId, movement_type: "job_reservation", quantity_milli: qtyMilli,
        unit_cost_minor: bal.average_cost_minor, reference: payload.reference, actor_user_id: user.id,
      });

      const { data: jp } = await supabase.from("job_parts").select("*").eq("garage_id", garageId).eq("job_id", jobId).eq("part_id", partId).eq("status", "approved").maybeSingle();
      if (jp) {
        await supabase.from("job_parts").update({ quantity_reserved_milli: jp.quantity_reserved_milli + qtyMilli, status: "reserved", updated_at: new Date().toISOString() }).eq("id", jp.id);
      }

      return new Response(JSON.stringify({ code: "OK", data: { available: available - qtyMilli, reserved: newReserved } }), { headers: corsHeaders });
    }

    if (action === "issue") {
      if (!["owner","manager","service_advisor","technician"].includes(role)) throw new Error("Permission denied");
      const partId = payload.partId; const jobId = payload.jobId; const locationId = payload.locationId;
      const qtyMilli = payload.quantityMilli || 1000;

      const { data: bal } = await supabase.from("stock_balances").select("*").eq("garage_id", garageId).eq("part_id", partId).eq("stock_location_id", locationId).maybeSingle();
      if (!bal) throw new Error("No stock balance found");
      if (bal.on_hand_milli < qtyMilli) throw new Error("Insufficient on-hand stock");
      const newOnHand = bal.on_hand_milli - qtyMilli;
      const newReserved = Math.max(0, bal.reserved_milli - qtyMilli);

      const { error: updErr } = await supabase.from("stock_balances").update({
        on_hand_milli: newOnHand, reserved_milli: newReserved, available_milli: newOnHand - newReserved, updated_at: new Date().toISOString()
      }).eq("id", bal.id);
      if (updErr) throw new Error(updErr.message);

      await supabase.from("stock_movements").insert({
        garage_id: garageId, part_id: partId, stock_location_id: locationId, stock_bin_id: bal.stock_bin_id,
        job_id: jobId, movement_type: "job_issue", quantity_milli: qtyMilli,
        unit_cost_minor: bal.average_cost_minor, reference: payload.reference, actor_user_id: user.id,
      });

      const { data: jp } = await supabase.from("job_parts").select("*").eq("garage_id", garageId).eq("job_id", jobId).eq("part_id", partId).in("status", ["reserved","approved"]).maybeSingle();
      if (jp) {
        await supabase.from("job_parts").update({ quantity_issued_milli: jp.quantity_issued_milli + qtyMilli, status: "issued", updated_at: new Date().toISOString() }).eq("id", jp.id);
      }

      return new Response(JSON.stringify({ code: "OK", data: { onHand: newOnHand, issued: qtyMilli } }), { headers: corsHeaders });
    }

    if (action === "release") {
      if (!["owner","manager","service_advisor"].includes(role)) throw new Error("Permission denied");
      const partId = payload.partId; const locationId = payload.locationId;
      const qtyMilli = payload.quantityMilli || 1000;

      const { data: bal } = await supabase.from("stock_balances").select("*").eq("garage_id", garageId).eq("part_id", partId).eq("stock_location_id", locationId).maybeSingle();
      if (!bal) throw new Error("No stock balance found");
      const newReserved = Math.max(0, bal.reserved_milli - qtyMilli);
      const { error: updErr } = await supabase.from("stock_balances").update({
        reserved_milli: newReserved, available_milli: bal.on_hand_milli - newReserved, updated_at: new Date().toISOString()
      }).eq("id", bal.id);
      if (updErr) throw new Error(updErr.message);

      await supabase.from("stock_movements").insert({
        garage_id: garageId, part_id: partId, stock_location_id: locationId, stock_bin_id: bal.stock_bin_id,
        movement_type: "reservation_release", quantity_milli: qtyMilli, actor_user_id: user.id,
      });
      return new Response(JSON.stringify({ code: "OK", data: { reserved: newReserved } }), { headers: corsHeaders });
    }

    if (action === "transfer") {
      if (!["owner","manager"].includes(role)) throw new Error("Permission denied");
      const { partId, fromLocationId, toLocationId, quantityMilli, binId } = payload;
      if (!quantityMilli || quantityMilli <= 0) throw new Error("Quantity required");

      const { data: fromBal } = await supabase.from("stock_balances").select("*").eq("garage_id", garageId).eq("part_id", partId).eq("stock_location_id", fromLocationId).maybeSingle();
      if (!fromBal || fromBal.on_hand_milli < quantityMilli) throw new Error("Insufficient stock at source location");

      const newFromOnHand = fromBal.on_hand_milli - quantityMilli;
      await supabase.from("stock_balances").update({ on_hand_milli: newFromOnHand, available_milli: newFromOnHand - fromBal.reserved_milli, updated_at: new Date().toISOString() }).eq("id", fromBal.id);

      await supabase.from("stock_movements").insert({
        garage_id: garageId, part_id: partId, stock_location_id: fromLocationId, stock_bin_id: fromBal.stock_bin_id,
        movement_type: "transfer_out", quantity_milli: quantityMilli, reference: payload.reference, actor_user_id: user.id,
      });

      const { data: toBal } = await supabase.from("stock_balances").select("*").eq("garage_id", garageId).eq("part_id", partId).eq("stock_location_id", toLocationId).maybeSingle();
      if (toBal) {
        const newToOnHand = toBal.on_hand_milli + quantityMilli;
        await supabase.from("stock_balances").update({ on_hand_milli: newToOnHand, available_milli: newToOnHand - toBal.reserved_milli, stock_bin_id: binId || toBal.stock_bin_id, updated_at: new Date().toISOString() }).eq("id", toBal.id);
      } else {
        await supabase.from("stock_balances").insert({
          garage_id: garageId, part_id: partId, stock_location_id: toLocationId, stock_bin_id: binId || null,
          on_hand_milli: quantityMilli, reserved_milli: 0, available_milli: quantityMilli, average_cost_minor: fromBal.average_cost_minor,
        });
      }

      await supabase.from("stock_movements").insert({
        garage_id: garageId, part_id: partId, stock_location_id: toLocationId, stock_bin_id: binId || null,
        movement_type: "transfer_in", quantity_milli: quantityMilli, reference: payload.reference, actor_user_id: user.id,
      });

      return new Response(JSON.stringify({ code: "OK", data: { transferred: quantityMilli } }), { headers: corsHeaders });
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
      await supabase.from("stock_balances").update({
        on_hand_milli: newOnHand, available_milli: newOnHand - bal.reserved_milli, stock_bin_id: binId || bal.stock_bin_id, updated_at: new Date().toISOString()
      }).eq("id", bal.id);

      await supabase.from("stock_movements").insert({
        garage_id: garageId, part_id: partId, stock_location_id: locationId, stock_bin_id: binId || bal.stock_bin_id,
        movement_type: movementType, quantity_milli: Math.abs(diff), reference: note, reason, actor_user_id: user.id,
      });

      return new Response(JSON.stringify({ code: "OK", data: { previousOnHand: bal.on_hand_milli, newOnHand: countedQuantityMilli, adjusted: diff } }), { headers: corsHeaders });
    }

    if (action === "list_balances") {
      const { data, error } = await supabase.from("stock_balances").select("*, part:parts(sku,name,category,unit,reorder_level_milli,reorder_quantity_milli,current_cost_minor,default_sale_price_minor,is_active,track_stock), location:stock_locations(name,location_type), bin:stock_bins(code,name)").eq("garage_id", garageId).order("part(name)");
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    if (action === "list_movements") {
      const partId = payload.partId; const jobId = payload.jobId;
      let q = supabase.from("stock_movements").select("*, part:parts(sku,name), location:stock_locations(name)").eq("garage_id", garageId);
      if (partId) q = q.eq("part_id", partId);
      if (jobId) q = q.eq("job_id", jobId);
      q = q.order("created_at", { ascending: false }).limit(100);
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    if (action === "list_locations") {
      const { data, error } = await supabase.from("stock_locations").select("*, bins:stock_bins(id,code,name,is_active)").eq("garage_id", garageId).eq("is_active", true).order("name");
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    if (action === "create_location") {
      if (!["owner","manager"].includes(role)) throw new Error("Permission denied");
      const { data, error } = await supabase.from("stock_locations").insert({
        garage_id: garageId, name: payload.name, location_type: payload.locationType || "other", is_active: true,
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

    throw new Error("Unknown action: " + action);
  } catch (err: unknown) {
    return new Response(JSON.stringify({ code: "ERROR", message: err instanceof Error ? err.message : "Unknown error" }), { status: 400, headers: corsHeaders });
  }
});