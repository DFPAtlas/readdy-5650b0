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

    // ---- PARTS ----
    if (action === "list_parts") {
      const { data, error } = await supabase.from("parts").select("*, default_supplier:suppliers(name)").eq("garage_id", garageId).order("name");
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }
    if (action === "get_part") {
      const { data, error } = await supabase.from("parts").select("*, default_supplier:suppliers(name), supplier_parts(*, supplier:suppliers(name))").eq("garage_id", garageId).eq("id", payload.partId).maybeSingle();
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }
    if (action === "create_part") {
      if (!["owner","manager","service_advisor"].includes(role)) throw new Error("Permission denied");
      const sku = payload.sku || `SKU-${Date.now().toString(36).toUpperCase()}`;
      const { data: existing } = await supabase.from("parts").select("id").eq("garage_id", garageId).eq("sku", sku).maybeSingle();
      if (existing) throw new Error("SKU already exists in this garage");
      const { data, error } = await supabase.from("parts").insert({
        garage_id: garageId, sku, name: payload.name, description: payload.description || null,
        manufacturer: payload.manufacturer || null, manufacturer_part_number: payload.manufacturerPartNumber || null,
        barcode: payload.barcode || null, category: payload.category || "other", unit: payload.unit || "each",
        track_stock: payload.trackStock ?? true, default_supplier_id: payload.defaultSupplierId || null,
        current_cost_minor: payload.currentCostMinor || 0, default_sale_price_minor: payload.defaultSalePriceMinor || 0,
        vat_rate_basis_points: payload.vatRateBasisPoints || 2000,
        reorder_level_milli: payload.reorderLevelMilli || 0, reorder_quantity_milli: payload.reorderQuantityMilli || 0,
        is_active: true, created_by_user_id: user.id,
        branch_id: payload.branchId || null, compatibility_notes: payload.compatibilityNotes || null,
      }).select().single();
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }
    if (action === "update_part") {
      if (!["owner","manager","service_advisor"].includes(role)) throw new Error("Permission denied");
      const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
      const fields = ["name","description","manufacturer","manufacturerPartNumber","barcode","category","unit","trackStock","defaultSupplierId","currentCostMinor","defaultSalePriceMinor","vatRateBasisPoints","reorderLevelMilli","reorderQuantityMilli","isActive","branchId","compatibilityNotes"];
      const dbMap: Record<string, string> = { manufacturerPartNumber: "manufacturer_part_number", trackStock: "track_stock", defaultSupplierId: "default_supplier_id", currentCostMinor: "current_cost_minor", defaultSalePriceMinor: "default_sale_price_minor", vatRateBasisPoints: "vat_rate_basis_points", reorderLevelMilli: "reorder_level_milli", reorderQuantityMilli: "reorder_quantity_milli", isActive: "is_active", branchId: "branch_id", compatibilityNotes: "compatibility_notes" };
      for (const f of fields) {
        const v = (payload as any)[f];
        if (v !== undefined) updates[dbMap[f] || f] = v;
      }
      const { data, error } = await supabase.from("parts").update(updates).eq("id", payload.partId).eq("garage_id", garageId).select().single();
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }
    if (action === "search_parts") {
      let q = supabase.from("parts").select("*, default_supplier:suppliers(name)").eq("garage_id", garageId).eq("is_active", true);
      if (payload.query) q = q.or(`name.ilike.%${payload.query}%,sku.ilike.%${payload.query}%,barcode.ilike.%${payload.query}%,manufacturer_part_number.ilike.%${payload.query}%`);
      if (payload.category) q = q.eq("category", payload.category);
      q = q.order("name").limit(payload.limit || 50);
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    // ---- SUPPLIERS ----
    if (action === "list_suppliers") {
      const { data, error } = await supabase.from("suppliers").select("*").eq("garage_id", garageId).eq("is_active", true).order("name");
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }
    if (action === "get_supplier") {
      const { data, error } = await supabase.from("suppliers").select("*, supplier_parts(*, part:parts(sku,name,category,current_cost_minor,default_sale_price_minor))").eq("garage_id", garageId).eq("id", payload.supplierId).maybeSingle();
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }
    if (action === "create_supplier") {
      if (!["owner","manager"].includes(role)) throw new Error("Permission denied");
      const { data, error } = await supabase.from("suppliers").insert({
        garage_id: garageId, name: payload.name, account_number: payload.accountNumber || null,
        contact_name: payload.contactName || null, email: payload.email || null,
        phone: payload.phone || null, website: payload.website || null,
        address_line1: payload.addressLine1 || null, address_line2: payload.addressLine2 || null,
        city: payload.city || null, postcode: payload.postcode || null, country: payload.country || "GB",
        payment_terms_days: payload.paymentTermsDays ?? 30, delivery_notes: payload.deliveryNotes || null,
        is_active: true, notes: payload.notes || null, status: "active",
      }).select().single();
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }
    if (action === "update_supplier") {
      if (!["owner","manager"].includes(role)) throw new Error("Permission denied");
      const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
      const sf = ["name","accountNumber","contactName","email","phone","website","addressLine1","addressLine2","city","postcode","country","paymentTermsDays","deliveryNotes","isActive","notes"];
      const sm: Record<string, string> = { accountNumber: "account_number", contactName: "contact_name", addressLine1: "address_line1", addressLine2: "address_line2", paymentTermsDays: "payment_terms_days", deliveryNotes: "delivery_notes", isActive: "is_active" };
      for (const f of sf) {
        const v = (payload as any)[f];
        if (v !== undefined) updates[sm[f] || f] = v;
      }
      const { error } = await supabase.from("suppliers").update(updates).eq("id", payload.supplierId).eq("garage_id", garageId);
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
    }

    // ---- SUPPLIER PARTS ----
    if (action === "link_supplier_part") {
      if (!["owner","manager"].includes(role)) throw new Error("Permission denied");
      const { data, error } = await supabase.from("supplier_parts").insert({
        garage_id: garageId, supplier_id: payload.supplierId, part_id: payload.partId,
        supplier_part_number: payload.supplierPartNumber || "", last_cost_minor: payload.lastCostMinor || 0,
        standard_delivery_days: payload.standardDeliveryDays || null, is_preferred: payload.isPreferred ?? false,
      }).select().single();
      if (error) throw new Error(error.message);
      if (payload.isPreferred) {
        await supabase.from("parts").update({ default_supplier_id: payload.supplierId, current_cost_minor: payload.lastCostMinor || 0 }).eq("id", payload.partId).eq("garage_id", garageId);
      }
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }
    if (action === "unlink_supplier_part") {
      if (!["owner","manager"].includes(role)) throw new Error("Permission denied");
      await supabase.from("supplier_parts").delete().eq("id", payload.supplierPartId).eq("garage_id", garageId);
      return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
    }

    // ---- SUPPLIER RETURNS ----
    if (action === "list_returns") {
      let q = supabase.from("supplier_returns").select("*, supplier:suppliers(name), part:parts(sku,name)").eq("garage_id", garageId).order("created_at", { ascending: false });
      if (payload.status) q = q.eq("status", payload.status);
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }
    if (action === "create_return") {
      if (!["owner","manager"].includes(role)) throw new Error("Permission denied");
      const year = new Date().getFullYear();
      const { count } = await supabase.from("supplier_returns").select("id", { count: "exact", head: true }).eq("garage_id", garageId);
      const seq = ((count ?? 0) + 1).toString().padStart(6, "0");
      const retNum = `RET-${year}-${seq}`;
      const { data, error } = await supabase.from("supplier_returns").insert({
        garage_id: garageId, branch_id: payload.branchId || null, supplier_id: payload.supplierId,
        return_number: retNum, part_id: payload.partId || null, goods_receipt_id: payload.goodsReceiptId || null,
        job_id: payload.jobId || null, quantity_milli: payload.quantityMilli,
        unit_cost_minor: payload.unitCostMinor || 0, reason: payload.reason,
        condition: payload.condition || "returned", status: "draft",
        expected_credit_minor: payload.expectedCreditMinor || 0, created_by_user_id: user.id,
      }).select().single();
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }
    if (action === "update_return") {
      if (!["owner","manager"].includes(role)) throw new Error("Permission denied");
      const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (payload.status) updates.status = payload.status;
      if (payload.returnReference) updates.return_reference = payload.returnReference;
      if (payload.dispatchedAt) updates.dispatched_at = payload.dispatchedAt;
      if (payload.creditReceivedMinor !== undefined) updates.credit_received_minor = payload.creditReceivedMinor;
      if (payload.resolutionNotes) updates.resolution_notes = payload.resolutionNotes;
      const { error } = await supabase.from("supplier_returns").update(updates).eq("id", payload.returnId).eq("garage_id", garageId);
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK" }), { headers: corsHeaders });
    }

    throw new Error("Unknown action: " + action);
  } catch (err: unknown) {
    return new Response(JSON.stringify({ code: "ERROR", message: err instanceof Error ? err.message : "Unknown error" }), { status: 400, headers: corsHeaders });
  }
});
