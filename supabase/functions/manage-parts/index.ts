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
      const { data, error } = await supabase.from("parts").select("*, default_supplier:suppliers(name)").eq("garage_id", garageId).order("name");
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    if (action === "get") {
      const { data, error } = await supabase.from("parts").select("*, default_supplier:suppliers(name)").eq("garage_id", garageId).eq("id", payload.partId).maybeSingle();
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    if (action === "create") {
      if (!["owner","manager","service_advisor"].includes(role)) throw new Error("Permission denied");
      const sku = payload.sku || `SKU-${Date.now().toString(36).toUpperCase()}`;
      const { data: existing } = await supabase.from("parts").select("id").eq("garage_id", garageId).eq("sku", sku).maybeSingle();
      if (existing) throw new Error("SKU already exists in this garage");
      const { data, error } = await supabase.from("parts").insert({
        garage_id: garageId, sku, name: payload.name, description: payload.description,
        manufacturer: payload.manufacturer, manufacturer_part_number: payload.manufacturerPartNumber,
        barcode: payload.barcode, category: payload.category || "other", unit: payload.unit || "each",
        track_stock: payload.trackStock ?? true, default_supplier_id: payload.defaultSupplierId,
        current_cost_minor: payload.currentCostMinor || 0, default_sale_price_minor: payload.defaultSalePriceMinor || 0,
        vat_rate_basis_points: payload.vatRateBasisPoints || 2000,
        reorder_level_milli: payload.reorderLevelMilli || 0, reorder_quantity_milli: payload.reorderQuantityMilli || 0,
        is_active: true, created_by_user_id: user.id,
      }).select().single();
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    if (action === "update") {
      if (!["owner","manager","service_advisor"].includes(role)) throw new Error("Permission denied");
      const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (payload.name !== undefined) updates.name = payload.name;
      if (payload.description !== undefined) updates.description = payload.description;
      if (payload.manufacturer !== undefined) updates.manufacturer = payload.manufacturer;
      if (payload.manufacturerPartNumber !== undefined) updates.manufacturer_part_number = payload.manufacturerPartNumber;
      if (payload.barcode !== undefined) updates.barcode = payload.barcode;
      if (payload.category !== undefined) updates.category = payload.category;
      if (payload.unit !== undefined) updates.unit = payload.unit;
      if (payload.trackStock !== undefined) updates.track_stock = payload.trackStock;
      if (payload.defaultSupplierId !== undefined) updates.default_supplier_id = payload.defaultSupplierId;
      if (payload.currentCostMinor !== undefined) updates.current_cost_minor = payload.currentCostMinor;
      if (payload.defaultSalePriceMinor !== undefined) updates.default_sale_price_minor = payload.defaultSalePriceMinor;
      if (payload.vatRateBasisPoints !== undefined) updates.vat_rate_basis_points = payload.vatRateBasisPoints;
      if (payload.reorderLevelMilli !== undefined) updates.reorder_level_milli = payload.reorderLevelMilli;
      if (payload.reorderQuantityMilli !== undefined) updates.reorder_quantity_milli = payload.reorderQuantityMilli;
      if (payload.isActive !== undefined) updates.is_active = payload.isActive;
      const { data, error } = await supabase.from("parts").update(updates).eq("id", payload.partId).eq("garage_id", garageId).select().single();
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    if (action === "search") {
      let q = supabase.from("parts").select("*, default_supplier:suppliers(name)").eq("garage_id", garageId).eq("is_active", true);
      if (payload.query) q = q.or(`name.ilike.%${payload.query}%,sku.ilike.%${payload.query}%,barcode.ilike.%${payload.query}%,manufacturer_part_number.ilike.%${payload.query}%`);
      if (payload.category) q = q.eq("category", payload.category);
      q = q.order("name").limit(50);
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      return new Response(JSON.stringify({ code: "OK", data }), { headers: corsHeaders });
    }

    throw new Error("Unknown action: " + action);
  } catch (err: unknown) {
    return new Response(JSON.stringify({ code: "ERROR", message: err instanceof Error ? err.message : "Unknown error" }), { status: 400, headers: corsHeaders });
  }
});