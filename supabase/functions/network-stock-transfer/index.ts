import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const token = req.headers.get("Authorization")?.replace("Bearer ", "");
    if (!token) throw new Error("Unauthorized");
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) throw new Error("Unauthorized");

    const body = await req.json();
    const { action } = body;

    if (action === "list_transfers") {
      const { data: transfers, error } = await supabase.from("stock_transfers").select("*, items:stock_transfer_items(*), source:garages!stock_transfers_source_garage_id_fkey(name), dest:garages!stock_transfers_destination_garage_id_fkey(name)").eq("organisation_id", body.organisationId).order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data: transfers || [] }), { headers: corsHeaders });
    }

    if (action === "get_transfer") {
      const { data, error } = await supabase.from("stock_transfers").select("*, items:stock_transfer_items(*), source:garages!stock_transfers_source_garage_id_fkey(name), dest:garages!stock_transfers_destination_garage_id_fkey(name)").eq("id", body.transferId).single();
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    if (action === "create_transfer") {
      const { organisationId, sourceGarageId, destinationGarageId, items, notes } = body;
      // Validate both locations in same org
      const { data: orgLocs } = await supabase.from("organisation_locations").select("garage_id").eq("organisation_id", organisationId).eq("status", "active");
      const orgGarageIds = (orgLocs || []).map((l: any) => l.garage_id);
      if (!orgGarageIds.includes(sourceGarageId) || !orgGarageIds.includes(destinationGarageId)) throw new Error("Both locations must belong to the organisation");

      // Generate transfer number
      const seq = Date.now().toString(36).toUpperCase();
      const transferNumber = `TRF-${seq}`;

      const { data: transfer, error } = await supabase.from("stock_transfers").insert({
        organisation_id: organisationId, source_garage_id: sourceGarageId,
        destination_garage_id: destinationGarageId, transfer_number: transferNumber,
        status: "draft", requested_by: user.id, notes
      }).select().single();
      if (error) throw new Error(error.message);

      // Insert items
      for (const item of (items || [])) {
        await supabase.from("stock_transfer_items").insert({
          stock_transfer_id: transfer.id, source_stock_item_id: item.stockItemId,
          part_number_snapshot: item.partNumber, description_snapshot: item.description,
          quantity_requested: item.quantity, unit_cost_minor_snapshot: item.unitCostMinor || 0
        });
      }

      await supabase.from("organisation_audit_events").insert({ organisation_id: organisationId, garage_id: sourceGarageId, actor_user_id: user.id, event_type: "stock_transfer_created", safe_metadata: { transferId: transfer.id } });
      return new Response(JSON.stringify({ code: "OK", data: transfer }), { headers: corsHeaders });
    }

    if (action === "request_transfer") {
      const { transferId } = body;
      const { error } = await supabase.from("stock_transfers").update({ status: "requested", updated_at: new Date().toISOString() }).eq("id", transferId);
      if (error) throw new Error(error.message);
      await supabase.from("organisation_audit_events").insert({ actor_user_id: user.id, event_type: "stock_transfer_requested", safe_metadata: { transferId } });
      return new Response(JSON.stringify({ code: "OK", data: { updated: true } }), { headers: corsHeaders });
    }

    if (action === "approve_transfer") {
      const now = new Date().toISOString();
      const { error } = await supabase.from("stock_transfers").update({ status: "approved", approved_by: user.id, approved_at: now, updated_at: now }).eq("id", body.transferId);
      if (error) throw new Error(error.message);
      await supabase.from("organisation_audit_events").insert({ actor_user_id: user.id, event_type: "stock_transfer_approved", safe_metadata: { transferId: body.transferId } });
      return new Response(JSON.stringify({ code: "OK", data: { updated: true } }), { headers: corsHeaders });
    }

    if (action === "reject_transfer") {
      const { transferId } = body;
      const { error } = await supabase.from("stock_transfers").update({ status: "rejected", updated_at: new Date().toISOString() }).eq("id", transferId);
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data: { updated: true } }), { headers: corsHeaders });
    }

    if (action === "dispatch_transfer") {
      const { transferId, dispatchItems } = body;
      const now = new Date().toISOString();
      // Update items with dispatched quantities
      for (const item of (dispatchItems || [])) {
        await supabase.from("stock_transfer_items").update({ quantity_dispatched: item.quantityDispatched, updated_at: now }).eq("id", item.id);
        // Reduce source stock
        if (item.sourceStockBalanceId && item.quantityDispatched > 0) {
          const { data: balance } = await supabase.from("stock_balances").select("on_hand_milli, reserved_milli").eq("id", item.sourceStockBalanceId).single();
          if (balance && balance.on_hand_milli >= item.quantityDispatched) {
            await supabase.from("stock_balances").update({ on_hand_milli: balance.on_hand_milli - item.quantityDispatched, updated_at: now }).eq("id", item.sourceStockBalanceId);
            await supabase.from("stock_movements").insert({
              garage_id: (await supabase.from("stock_balances").select("garage_id").eq("id", item.sourceStockBalanceId).single()).data?.garage_id,
              part_id: (await supabase.from("stock_balances").select("part_id").eq("id", item.sourceStockBalanceId).single()).data?.part_id,
              stock_location_id: (await supabase.from("stock_balances").select("stock_location_id").eq("id", item.sourceStockBalanceId).single()).data?.stock_location_id,
              movement_type: "transfer_out", quantity_milli: item.quantityDispatched,
              reference: `TRF-${transferId}`, actor_user_id: user.id
            });
          }
        }
      }
      await supabase.from("stock_transfers").update({ status: "dispatched", dispatched_by: user.id, dispatched_at: now, updated_at: now }).eq("id", transferId);
      await supabase.from("organisation_audit_events").insert({ actor_user_id: user.id, event_type: "stock_transfer_dispatched", safe_metadata: { transferId } });
      return new Response(JSON.stringify({ code: "OK", data: { updated: true } }), { headers: corsHeaders });
    }

    if (action === "receive_transfer") {
      const { transferId, receiveItems } = body;
      const now = new Date().toISOString();
      let allFullyReceived = true;
      for (const item of (receiveItems || [])) {
        await supabase.from("stock_transfer_items").update({ quantity_received: item.quantityReceived, updated_at: now }).eq("id", item.id);
        // Get dispatch quantity to check if fully received
        const { data: ti } = await supabase.from("stock_transfer_items").select("quantity_dispatched").eq("id", item.id).single();
        if (ti && item.quantityReceived < ti.quantity_dispatched) allFullyReceived = false;
        // Add to destination stock if destinationStockBalanceId provided
        if (item.destinationStockBalanceId && item.quantityReceived > 0) {
          const { data: destBalance } = await supabase.from("stock_balances").select("on_hand_milli, garage_id, part_id, stock_location_id").eq("id", item.destinationStockBalanceId).single();
          if (destBalance) {
            await supabase.from("stock_balances").update({ on_hand_milli: destBalance.on_hand_milli + item.quantityReceived, updated_at: now }).eq("id", item.destinationStockBalanceId);
            await supabase.from("stock_movements").insert({
              garage_id: destBalance.garage_id, part_id: destBalance.part_id,
              stock_location_id: destBalance.stock_location_id,
              movement_type: "transfer_in", quantity_milli: item.quantityReceived,
              reference: `TRF-${transferId}`, actor_user_id: user.id
            });
          }
        }
      }
      const newStatus = allFullyReceived ? "received" : "partially_received";
      await supabase.from("stock_transfers").update({ status: newStatus, received_by: user.id, received_at: allFullyReceived ? now : null, updated_at: now }).eq("id", transferId);
      await supabase.from("organisation_audit_events").insert({ actor_user_id: user.id, event_type: "stock_transfer_received", safe_metadata: { transferId, fully: allFullyReceived } });
      return new Response(JSON.stringify({ code: "OK", data: { updated: true, status: newStatus } }), { headers: corsHeaders });
    }

    if (action === "cancel_transfer") {
      const now = new Date().toISOString();
      const { error } = await supabase.from("stock_transfers").update({ status: "cancelled", cancelled_at: now, updated_at: now }).eq("id", body.transferId);
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data: { updated: true } }), { headers: corsHeaders });
    }

    throw new Error(`Unknown action: ${action}`);
  } catch (err: any) {
    return new Response(JSON.stringify({ code: "Error", message: err.message }), { status: 400, headers: corsHeaders });
  }
});