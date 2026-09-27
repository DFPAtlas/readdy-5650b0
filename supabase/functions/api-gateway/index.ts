import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const crypto = globalThis.crypto;

async function sha256(data: string): Promise<string> {
  const encoder = new TextEncoder();
  return crypto.subtle.digest("SHA-256", encoder.encode(data)).then((buf) =>
    Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("")
  );
}

// Rate limit state per key (in-memory, resets on cold start)
const rateLimitState = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(keyId: string, rpm: number): { allowed: boolean; retryAfter: number } {
  const now = Date.now();
  const entry = rateLimitState.get(keyId);
  if (!entry || now > entry.resetAt) {
    rateLimitState.set(keyId, { count: 1, resetAt: now + 60000 });
    return { allowed: true, retryAfter: 0 };
  }
  if (entry.count >= rpm) {
    return { allowed: false, retryAfter: Math.ceil((entry.resetAt - now) / 1000) };
  }
  entry.count++;
  return { allowed: true, retryAfter: 0 };
}

function resolveIp(req: Request): string {
  return req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

Deno.serve(async (req: Request) => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization,x-client-info,apikey,content-type,x-idempotency-key,x-garageflow-api-key",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  };
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { autoRefreshToken: false, persistSession: false } },
    );

    const correlationId = req.headers.get("x-correlation-id") || crypto.randomUUID();
    const url = new URL(req.url);
    // Supabase invokes Edge Functions under /functions/v1/<function-name>/...
    // so req.url does not necessarily begin with /api/v1/. Resolve the API
    // path from the marker wherever it appears and fail closed otherwise.
    const apiMarker = "/api/v1/";
    const apiMarkerIndex = url.pathname.indexOf(apiMarker);
    const path = apiMarkerIndex >= 0
      ? url.pathname.slice(apiMarkerIndex + apiMarker.length)
      : "";

    // ---- Extract API key ----
    const apiKeyHeader = req.headers.get("x-garageflow-api-key") || req.headers.get("apikey") || "";
    if (!apiKeyHeader) {
      return new Response(JSON.stringify({ error: "Missing API key. Provide header: X-GarageFlow-API-Key" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId },
      });
    }

    const keyHash = await sha256(apiKeyHeader.trim());
    const { data: apiKey, error: keyError } = await supabase.from("api_keys")
      .select("*").eq("key_hash", keyHash).eq("status", "active").single();

    if (keyError || !apiKey) {
      return new Response(JSON.stringify({ error: "Invalid or inactive API key" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId },
      });
    }

    if (apiKey.expires_at && new Date(apiKey.expires_at) < new Date()) {
      await supabase.from("api_keys").update({ status: "expired" }).eq("id", apiKey.id);
      return new Response(JSON.stringify({ error: "API key has expired" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId },
      });
    }

    // ---- Rate limiting ----
    const rpm = apiKey.rate_limit_rpm || 60;
    const rateCheck = checkRateLimit(apiKey.id, rpm);
    if (!rateCheck.allowed) {
      return new Response(JSON.stringify({ error: "Rate limit exceeded", retry_after_seconds: rateCheck.retryAfter }), {
        status: 429,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
          "x-correlation-id": correlationId,
          "x-ratelimit-limit": String(rpm),
          "x-ratelimit-remaining": "0",
          "retry-after": String(rateCheck.retryAfter),
        },
      });
    }

    const garageId = apiKey.garage_id;
    const branchId = apiKey.branch_id;
    const scopes: string[] = apiKey.scopes || [];
    const ip = resolveIp(req);

    // Record usage async (fire-and-forget)
    supabase.rpc("increment_api_key_usage", { p_key_id: apiKey.id, p_ip: ip }).catch(() => {});

    // ---- Route handling ----
    const method = req.method;

    // ---- CUSTOMERS ----
    if (path === "customers" && method === "GET") {
      if (!scopes.includes("customers:read")) {
        return new Response(JSON.stringify({ error: "Insufficient scope: customers:read required" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
      }
      const page = parseInt(url.searchParams.get("page") || "1");
      const perPage = Math.min(parseInt(url.searchParams.get("per_page") || "50"), 100);
      const offset = (page - 1) * perPage;
      const search = url.searchParams.get("search") || "";
      const status = url.searchParams.get("status") || "";

      let query = supabase.from("customers").select("*", { count: "exact" }).eq("garage_id", garageId);
      if (search) query = query.or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`);
      if (status) query = query.eq("status", status);
      query = query.order("last_name", { ascending: true }).range(offset, offset + perPage - 1);
      const { data, error, count } = await query;
      if (error) throw error;

      return new Response(JSON.stringify({
        data: (data || []).map((c: any) => ({ id: c.id, first_name: c.first_name, last_name: c.last_name, email: c.email, phone: c.phone, status: c.status, created_at: c.created_at })),
        pagination: { page, per_page: perPage, total: count, total_pages: Math.ceil((count || 0) / perPage) },
      }), { headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId, "x-ratelimit-remaining": String(rpm - 1) } });
    }

    // ---- VEHICLES ----
    if (path === "vehicles" && method === "GET") {
      if (!scopes.includes("vehicles:read")) {
        return new Response(JSON.stringify({ error: "Insufficient scope: vehicles:read required" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
      }
      const page = parseInt(url.searchParams.get("page") || "1");
      const perPage = Math.min(parseInt(url.searchParams.get("per_page") || "50"), 100);
      const offset = (page - 1) * perPage;
      const search = url.searchParams.get("search") || "";

      let query = supabase.from("vehicles").select("*", { count: "exact" }).eq("garage_id", garageId);
      if (search) query = query.or(`registration.ilike.%${search}%,make.ilike.%${search}%,model.ilike.%${search}%`);
      query = query.order("created_at", { ascending: false }).range(offset, offset + perPage - 1);
      const { data, error, count } = await query;
      if (error) throw error;
      return new Response(JSON.stringify({ data, pagination: { page, per_page: perPage, total: count, total_pages: Math.ceil((count || 0) / perPage) } }), { headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
    }

    // ---- BOOKINGS ----
    if (path === "bookings/availability" && method === "GET") {
      if (!scopes.includes("bookings:read")) {
        return new Response(JSON.stringify({ error: "Insufficient scope: bookings:read required" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
      }

      const date = (url.searchParams.get("date") || "").trim();
      const durationMinutes = Number(url.searchParams.get("duration_minutes") || "60");
      const intervalMinutes = Number(url.searchParams.get("interval_minutes") || "30");

      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return new Response(JSON.stringify({ error: "date must be YYYY-MM-DD" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
      }
      if (!Number.isInteger(durationMinutes) || durationMinutes <= 0 || durationMinutes > 1440) {
        return new Response(JSON.stringify({ error: "duration_minutes must be an integer between 1 and 1440" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
      }
      if (!Number.isInteger(intervalMinutes) || intervalMinutes < 5 || intervalMinutes > 240) {
        return new Response(JSON.stringify({ error: "interval_minutes must be an integer between 5 and 240" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
      }

      const { data, error } = await supabase.rpc("garageflow_booking_availability", {
        p_garage_id: garageId,
        p_date: date,
        p_duration_minutes: durationMinutes,
        p_interval_minutes: intervalMinutes,
      });
      if (error) {
        return new Response(JSON.stringify({ error: "Availability unavailable", detail: error.message }), { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
      }

      return new Response(JSON.stringify({
        data: data || [],
        date,
        duration_minutes: durationMinutes,
        interval_minutes: intervalMinutes,
        authoritative: true,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
    }

    if (path === "bookings" && method === "GET") {
      if (!scopes.includes("bookings:read")) {
        return new Response(JSON.stringify({ error: "Insufficient scope: bookings:read required" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
      }
      const page = parseInt(url.searchParams.get("page") || "1");
      const perPage = Math.min(parseInt(url.searchParams.get("per_page") || "50"), 100);
      const offset = (page - 1) * perPage;
      const status = url.searchParams.get("status") || "";
      const dateFrom = url.searchParams.get("date_from") || "";
      const dateTo = url.searchParams.get("date_to") || "";

      let query = supabase.from("workshop_bookings").select("*", { count: "exact" }).eq("garage_id", garageId);
      if (status) query = query.eq("status", status);
      if (dateFrom) query = query.gte("starts_at", dateFrom);
      if (dateTo) query = query.lte("starts_at", dateTo);
      query = query.order("starts_at", { ascending: true }).range(offset, offset + perPage - 1);
      const { data, error, count } = await query;
      if (error) throw error;
      return new Response(JSON.stringify({ data, pagination: { page, per_page: perPage, total: count, total_pages: Math.ceil((count || 0) / perPage) } }), { headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
    }

    if ((path === "bookings" || path.startsWith("bookings/create")) && method === "POST") {
      if (!scopes.includes("bookings:write")) {
        return new Response(JSON.stringify({ error: "Insufficient scope: bookings:write required" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
      }

      const idempotencyKey = (req.headers.get("x-idempotency-key") || "").trim();
      let payload: any;
      try {
        payload = await req.json();
      } catch {
        return new Response(JSON.stringify({ error: "Invalid JSON body" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
      }

      const required = ["customer_id", "vehicle_id", "service_type", "starts_at", "ends_at", "duration_minutes", "title"];
      const missing = required.filter((field) => payload[field] === undefined || payload[field] === null || payload[field] === "");
      if (missing.length) {
        return new Response(JSON.stringify({ error: `Missing required field(s): ${missing.join(", ")}` }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
      }

      const startAt = new Date(payload.starts_at);
      const endAt = new Date(payload.ends_at);
      const durationMinutes = Number(payload.duration_minutes);
      if (!Number.isFinite(startAt.getTime()) || !Number.isFinite(endAt.getTime()) || endAt <= startAt || !Number.isInteger(durationMinutes) || durationMinutes <= 0) {
        return new Response(JSON.stringify({ error: "Invalid booking time or duration" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
      }

      const allowedServiceTypes = new Set([
        "mot", "interim_service", "full_service", "major_service", "diagnostic", "repair",
        "tyres", "air_con", "electrical", "inspection", "recall_warranty", "other",
      ]);
      if (!allowedServiceTypes.has(String(payload.service_type))) {
        return new Response(JSON.stringify({ error: "Invalid service_type" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
      }

      const { data: customer } = await supabase.from("customers")
        .select("id").eq("id", payload.customer_id).eq("garage_id", garageId).single();
      if (!customer) {
        return new Response(JSON.stringify({ error: "Customer not found or not in your garage" }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
      }

      const { data: vehicle } = await supabase.from("vehicles")
        .select("id,customer_id").eq("id", payload.vehicle_id).eq("garage_id", garageId).single();
      if (!vehicle || vehicle.customer_id !== payload.customer_id) {
        return new Response(JSON.stringify({ error: "Vehicle not found, not in your garage, or not linked to this customer" }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
      }

      if (!apiKey.created_by) {
        return new Response(JSON.stringify({ error: "API key has no creating user; cannot attribute booking audit actor" }), { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
      }

      if (idempotencyKey) {
        const { data: existing } = await supabase.from("workshop_bookings")
          .select("id,starts_at,ends_at,status,created_at")
          .eq("garage_id", garageId)
          .eq("idempotency_key", idempotencyKey)
          .maybeSingle();
        if (existing) {
          return new Response(JSON.stringify({ data: existing, idempotent_replay: true }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
        }
      }

      const source = payload.source === "ai_receptionist" ? "ai_receptionist" : "online_booking";
      const { data: booking, error: insertError } = await supabase.from("workshop_bookings").insert({
        garage_id: garageId,
        branch_id: branchId || null,
        customer_id: payload.customer_id,
        vehicle_id: payload.vehicle_id,
        title: String(payload.title).slice(0, 200),
        service_type: payload.service_type,
        customer_description: payload.customer_description ? String(payload.customer_description).slice(0, 2000) : null,
        status: "provisional",
        priority: "normal",
        starts_at: payload.starts_at,
        ends_at: payload.ends_at,
        duration_minutes: durationMinutes,
        waiting_customer: Boolean(payload.waiting_customer),
        courtesy_car_requested: Boolean(payload.courtesy_car_requested),
        collection_required: Boolean(payload.collection_required),
        diagnosis_authorised: Boolean(payload.diagnosis_authorised),
        source,
        created_by_user_id: apiKey.created_by,
        idempotency_key: idempotencyKey || null,
      }).select("id,starts_at,ends_at,status,service_type,source,created_at").single();

      if (insertError) throw insertError;

      return new Response(JSON.stringify({ data: booking }), { status: 201, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
    }

    // ---- JOBS ----
    if (path === "jobs" && method === "GET") {
      if (!scopes.includes("jobs:read")) {
        return new Response(JSON.stringify({ error: "Insufficient scope: jobs:read required" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
      }
      const page = parseInt(url.searchParams.get("page") || "1");
      const perPage = Math.min(parseInt(url.searchParams.get("per_page") || "50"), 100);
      const offset = (page - 1) * perPage;
      const status = url.searchParams.get("status") || "";

      let query = supabase.from("jobs").select("*", { count: "exact" }).eq("garage_id", garageId);
      if (status) query = query.eq("status", status);
      query = query.order("created_at", { ascending: false }).range(offset, offset + perPage - 1);
      const { data, error, count } = await query;
      if (error) throw error;
      return new Response(JSON.stringify({ data, pagination: { page, per_page: perPage, total: count, total_pages: Math.ceil((count || 0) / perPage) } }), { headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
    }

    // ---- ESTIMATES ----
    if (path === "estimates" && method === "GET") {
      if (!scopes.includes("estimates:read")) {
        return new Response(JSON.stringify({ error: "Insufficient scope: estimates:read required" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
      }
      const page = parseInt(url.searchParams.get("page") || "1");
      const perPage = Math.min(parseInt(url.searchParams.get("per_page") || "50"), 100);
      const offset = (page - 1) * perPage;
      const status = url.searchParams.get("status") || "";

      let query = supabase.from("quotes").select("*", { count: "exact" }).eq("garage_id", garageId);
      if (status) query = query.eq("status", status);
      query = query.order("created_at", { ascending: false }).range(offset, offset + perPage - 1);
      const { data, error, count } = await query;
      if (error) throw error;
      return new Response(JSON.stringify({ data, pagination: { page, per_page: perPage, total: count, total_pages: Math.ceil((count || 0) / perPage) } }), { headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
    }

    // ---- INVOICES ----
    if (path === "invoices" && method === "GET") {
      if (!scopes.includes("invoices:read")) {
        return new Response(JSON.stringify({ error: "Insufficient scope: invoices:read required" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
      }
      const page = parseInt(url.searchParams.get("page") || "1");
      const perPage = Math.min(parseInt(url.searchParams.get("per_page") || "50"), 100);
      const offset = (page - 1) * perPage;
      const status = url.searchParams.get("status") || "";

      let query = supabase.from("invoices").select("*", { count: "exact" }).eq("garage_id", garageId);
      if (status) query = query.eq("status", status);
      query = query.order("created_at", { ascending: false }).range(offset, offset + perPage - 1);
      const { data, error, count } = await query;
      if (error) throw error;

      // Never return internal notes or cost data
      const cleaned = (data || []).map((inv: any) => ({
        id: inv.id, invoice_number: inv.invoice_number, customer_id: inv.customer_id,
        status: inv.status, net_total_minor: inv.net_total_minor, vat_total_minor: inv.vat_total_minor,
        gross_total_minor: inv.gross_total_minor, invoice_date: inv.invoice_date, due_date: inv.due_date,
        created_at: inv.created_at,
      }));
      return new Response(JSON.stringify({ data: cleaned, pagination: { page, per_page: perPage, total: count, total_pages: Math.ceil((count || 0) / perPage) } }), { headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
    }

    // ---- PAYMENTS ----
    if (path === "payments" && method === "GET") {
      if (!scopes.includes("payments:read")) {
        return new Response(JSON.stringify({ error: "Insufficient scope: payments:read required" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
      }
      const page = parseInt(url.searchParams.get("page") || "1");
      const perPage = Math.min(parseInt(url.searchParams.get("per_page") || "50"), 100);
      const offset = (page - 1) * perPage;

      let query = supabase.from("payments").select("*", { count: "exact" }).eq("garage_id", garageId).order("created_at", { ascending: false }).range(offset, offset + perPage - 1);
      const { data, error, count } = await query;
      if (error) throw error;
      const cleaned = (data || []).map((p: any) => ({
        id: p.id, invoice_id: p.invoice_id, amount_minor: p.amount_minor, method: p.method,
        status: p.status, payment_date: p.payment_date, created_at: p.created_at,
      }));
      return new Response(JSON.stringify({ data: cleaned, pagination: { page, per_page: perPage, total: count, total_pages: Math.ceil((count || 0) / perPage) } }), { headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
    }

    // ---- STOCK ----
    if (path === "stock" && method === "GET") {
      if (!scopes.includes("stock:read")) {
        return new Response(JSON.stringify({ error: "Insufficient scope: stock:read required" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
      }
      const page = parseInt(url.searchParams.get("page") || "1");
      const perPage = Math.min(parseInt(url.searchParams.get("per_page") || "50"), 100);
      const offset = (page - 1) * perPage;

      let query = supabase.from("stock_balances").select("*, part:parts(part_number,description,brand)").eq("garage_id", garageId);
      if (branchId) query = query.eq("branch_id", branchId);
      query = query.order("part_id", { ascending: true }).range(offset, offset + perPage - 1);
      const { data, error, count } = await query;
      if (error) throw error;

      // Never expose cost data through public API
      const cleaned = (data || []).map((s: any) => ({
        id: s.id, part_id: s.part_id, part_number: s.part?.part_number || null,
        description: s.part?.description || null, brand: s.part?.brand || null,
        quantity_on_hand_milli: s.quantity_on_hand_milli, quantity_reserved_milli: s.quantity_reserved_milli,
        quantity_available_milli: s.quantity_available_milli, location_id: s.location_id,
      }));
      return new Response(JSON.stringify({ data: cleaned, pagination: { page, per_page: perPage, total: count, total_pages: Math.ceil((count || 0) / perPage) } }), { headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });
    }

    // ---- Default: endpoint not found ----
    return new Response(JSON.stringify({
      error: "Not found",
      available_endpoints: ["customers", "vehicles", "bookings", "jobs", "estimates", "invoices", "payments", "stock"],
      documentation_url: "https://docs.garageflow.app/api/v1",
    }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json", "x-correlation-id": correlationId } });

  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || "Internal server error" }), {
      status: 500,
      headers: corsHeaders,
    });
  }
});