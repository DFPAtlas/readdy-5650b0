import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const crypto = globalThis.crypto;

function sha256(data: string): Promise<string> {
  const encoder = new TextEncoder();
  return crypto.subtle.digest("SHA-256", encoder.encode(data)).then((buf) => {
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  });
}

async function hmacSha256(key: string, message: string): Promise<string> {
  const encoder = new TextEncoder();
  const keyBytes = encoder.encode(key);
  const msgBytes = encoder.encode(message);
  const importedKey = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", importedKey, msgBytes);
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function generateToken(length: number): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars[bytes[i] % chars.length];
  }
  return result;
}

function generateWebhookSecret(): string {
  const prefix = "whsec_";
  const token = generateToken(40);
  return prefix + token;
}

function buildApiKeyString(): string {
  const prefix = "gf_";
  const token = generateToken(48);
  return prefix + token;
}

function resolveGarageId(req: Request): string | null {
  const header = req.headers.get("x-garageflow-garage-id");
  if (header) return header;
  // fallback: try from JWT user metadata
  try {
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace("Bearer ", "");
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload?.user_metadata?.garage_id || payload?.app_metadata?.garage_id || null;
  } catch {
    return null;
  }
}

// ---- SSRF validation ----
function isUrlSafe(urlStr: string): { safe: boolean; reason?: string } {
  try {
    const u = new URL(urlStr);
    if (u.protocol !== "https:") {
      return { safe: false, reason: "Only HTTPS URLs are permitted" };
    }
    if (u.username || u.password) {
      return { safe: false, reason: "URLs must not contain embedded credentials" };
    }
    const blocklist = /^(localhost|127\.|10\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.|0\.0\.0\.0|\[::1\]|\[fc00:|\[fe80:)/i;
    if (blocklist.test(u.hostname)) {
      return { safe: false, reason: "URL must not point to a private or loopback address" };
    }
    return { safe: true };
  } catch {
    return { safe: false, reason: "Invalid URL" };
  }
}

const scopeToTable: Record<string, string> = {
  "customers:read": "customers",
  "vehicles:read": "vehicles",
  "bookings:read": "workshop_bookings",
  "jobs:read": "jobs",
  "estimates:read": "quotes",
  "invoices:read": "invoices",
  "payments:read": "payments",
  "stock:read": "stock_balances",
};

Deno.serve(async (req: Request) => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization,x-client-info,apikey,content-type,x-garageflow-garage-id,x-idempotency-key",
    "Access-Control-Allow-Methods": "POST,OPTIONS",
  };
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { autoRefreshToken: false, persistSession: false } },
    );

    const body = await req.json();
    const { action } = body || {};
    const garageId = resolveGarageId(req);
    if (!garageId) throw new Error("Missing garage context");

    // ---- API KEYS ----
    if (action === "list_api_keys") {
      const { status, branch_id } = body;
      let query = supabase.from("api_keys").select("*").eq("garage_id", garageId).order("created_at", { ascending: false });
      if (status) query = query.eq("status", status);
      if (branch_id) query = query.eq("branch_id", branch_id);
      const { data, error } = await query;
      if (error) throw error;
      return new Response(JSON.stringify({ keys: data }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "create_api_key") {
      const { name, scopes, expires_at, branch_id, rate_limit_rpm } = body;
      if (!name || !scopes || !scopes.length) throw new Error("Name and at least one scope are required");

      const rawKey = buildApiKeyString();
      const keyHash = await sha256(rawKey);
      const prefix = rawKey.substring(0, 7);
      const lastFour = rawKey.slice(-4);

      const { error } = await supabase.from("api_keys").insert({
        garage_id: garageId,
        branch_id: branch_id || null,
        name,
        key_hash: keyHash,
        prefix,
        last_four: lastFour,
        scopes,
        permissions: scopes,
        status: "active",
        expires_at: expires_at || null,
        rate_limit_rpm: rate_limit_rpm || 60,
        created_by: body.created_by || null,
      });
      if (error) throw error;

      return new Response(JSON.stringify({
        name,
        prefix,
        secret: rawKey,
        scopes,
        expires_at: expires_at || null,
        created_at: new Date().toISOString(),
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "revoke_api_key") {
      const { key_id } = body;
      if (!key_id) throw new Error("key_id required");
      const { error } = await supabase.from("api_keys")
        .update({ status: "revoked", revoked_at: new Date().toISOString(), revoked_by: body.user_id, updated_at: new Date().toISOString() })
        .eq("id", key_id).eq("garage_id", garageId);
      if (error) throw error;
      return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "rotate_api_key") {
      const { key_id } = body;
      if (!key_id) throw new Error("key_id required");

      const rawKey = buildApiKeyString();
      const keyHash = await sha256(rawKey);
      const prefix = rawKey.substring(0, 7);
      const lastFour = rawKey.slice(-4);

      const { error } = await supabase.from("api_keys")
        .update({ key_hash: keyHash, prefix, last_four: lastFour, updated_at: new Date().toISOString() })
        .eq("id", key_id).eq("garage_id", garageId);
      if (error) throw error;

      return new Response(JSON.stringify({ prefix, secret: rawKey }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "pause_api_key") {
      const { key_id } = body;
      const { error } = await supabase.from("api_keys")
        .update({ status: "paused", updated_at: new Date().toISOString() })
        .eq("id", key_id).eq("garage_id", garageId);
      if (error) throw error;
      return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "resume_api_key") {
      const { key_id } = body;
      const { data: key } = await supabase.from("api_keys").select("expires_at").eq("id", key_id).eq("garage_id", garageId).single();
      const newStatus = key?.expires_at && new Date(key.expires_at) < new Date() ? "expired" : "active";
      const { error } = await supabase.from("api_keys")
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq("id", key_id).eq("garage_id", garageId);
      if (error) throw error;
      return new Response(JSON.stringify({ ok: true, status: newStatus }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ---- API KEY AUTH CHECK ----
    if (action === "validate_api_key") {
      const { key_hash, required_scopes } = body;
      if (!key_hash) throw new Error("key_hash required");
      const { data: key, error } = await supabase.from("api_keys")
        .select("*").eq("key_hash", key_hash).eq("status", "active").single();
      if (error || !key) {
        return new Response(JSON.stringify({ valid: false, reason: "Invalid or inactive key" }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      if (key.expires_at && new Date(key.expires_at) < new Date()) {
        await supabase.from("api_keys").update({ status: "expired", updated_at: new Date().toISOString() }).eq("id", key.id);
        return new Response(JSON.stringify({ valid: false, reason: "Key expired" }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      if (required_scopes?.length) {
        const hasAll = required_scopes.every((s: string) => key.scopes.includes(s));
        if (!hasAll) {
          return new Response(JSON.stringify({ valid: false, reason: "Insufficient scope" }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
        }
      }
      return new Response(JSON.stringify({ valid: true, garage_id: key.garage_id, branch_id: key.branch_id, scopes: key.scopes, rate_limit_rpm: key.rate_limit_rpm || 60 }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "record_api_usage") {
      const { key_id, ip } = body;
      await supabase.from("api_keys").update({
        last_used_at: new Date().toISOString(),
        last_used_ip: ip || null,
        usage_count: (await supabase.from("api_keys").select("usage_count").eq("id", key_id).single()).data?.usage_count + 1 || 0,
        updated_at: new Date().toISOString(),
      }).eq("id", key_id);
      return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ---- WEBHOOK ENDPOINTS ----
    if (action === "list_webhook_endpoints") {
      const { status } = body;
      let query = supabase.from("webhook_endpoints").select("*").eq("garage_id", garageId).order("created_at", { ascending: false });
      if (status) query = query.eq("status", status);
      const { data, error } = await query;
      if (error) throw error;
      return new Response(JSON.stringify({ endpoints: data }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "create_webhook_endpoint") {
      const { url, description, events, branch_id } = body;
      if (!url) throw new Error("URL is required");
      if (!events || !events.length) throw new Error("At least one event is required");

      const urlCheck = isUrlSafe(url);
      if (!urlCheck.safe) throw new Error(urlCheck.reason);

      const secret = generateWebhookSecret();
      const secretHash = await sha256(secret);
      const secretPrefix = secret.substring(0, 10) + "...";

      const { data, error } = await supabase.from("webhook_endpoints").insert({
        garage_id: garageId,
        branch_id: branch_id || null,
        url,
        description: description || null,
        events,
        signing_secret_hash: secretHash,
        signing_secret_prefix: secretPrefix,
        status: "active",
        created_by: body.created_by || null,
      }).select("id, created_at").single();
      if (error) throw error;

      return new Response(JSON.stringify({
        id: data.id,
        url,
        description: description || null,
        events,
        signing_secret: secret,
        signing_secret_prefix: secretPrefix,
        created_at: data.created_at,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "update_webhook_endpoint") {
      const { endpoint_id, description, events, status: newStatus } = body;
      const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (description !== undefined) updates.description = description;
      if (events !== undefined) updates.events = events;
      if (newStatus) updates.status = newStatus;
      if (newStatus === "paused") { updates.paused_at = new Date().toISOString(); }

      const { error } = await supabase.from("webhook_endpoints")
        .update(updates).eq("id", endpoint_id).eq("garage_id", garageId);
      if (error) throw error;
      return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "delete_webhook_endpoint") {
      const { endpoint_id } = body;
      const { error } = await supabase.from("webhook_endpoints")
        .update({ status: "revoked", updated_at: new Date().toISOString() })
        .eq("id", endpoint_id).eq("garage_id", garageId);
      if (error) throw error;
      return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "rotate_webhook_secret") {
      const { endpoint_id } = body;
      const secret = generateWebhookSecret();
      const secretHash = await sha256(secret);
      const secretPrefix = secret.substring(0, 10) + "...";

      const { error } = await supabase.from("webhook_endpoints")
        .update({ signing_secret_hash: secretHash, signing_secret_prefix: secretPrefix, updated_at: new Date().toISOString() })
        .eq("id", endpoint_id).eq("garage_id", garageId);
      if (error) throw error;

      return new Response(JSON.stringify({ signing_secret: secret, signing_secret_prefix: secretPrefix }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ---- WEBHOOK EVENTS & DELIVERIES ----
    if (action === "list_webhook_events") {
      const { status, event_type, limit, offset } = body;
      let query = supabase.from("webhook_events").select("*", { count: "exact" }).eq("garage_id", garageId).order("created_at", { ascending: false });
      if (status) query = query.eq("status", status);
      if (event_type) query = query.eq("event_type", event_type);
      query = query.range(offset || 0, (offset || 0) + (limit || 50) - 1);
      const { data, error, count } = await query;
      if (error) throw error;
      return new Response(JSON.stringify({ events: data, count }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "list_webhook_deliveries") {
      const { event_id, endpoint_id, status, limit, offset } = body;
      let query = supabase.from("webhook_deliveries").select("*", { count: "exact" }).eq("garage_id", garageId).order("created_at", { ascending: false });
      if (event_id) query = query.eq("webhook_event_id", event_id);
      if (endpoint_id) query = query.eq("webhook_endpoint_id", endpoint_id);
      if (status) query = query.eq("status", status);
      query = query.range(offset || 0, (offset || 0) + (limit || 50) - 1);
      const { data, error, count } = await query;
      if (error) throw error;
      return new Response(JSON.stringify({ deliveries: data, count }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "retry_delivery") {
      const { delivery_id } = body;
      const { data: delivery } = await supabase.from("webhook_deliveries").select("*").eq("id", delivery_id).eq("garage_id", garageId).single();
      if (!delivery) throw new Error("Delivery not found");

      const { data: endpoint } = await supabase.from("webhook_endpoints").select("*").eq("id", delivery.webhook_endpoint_id).single();
      if (!endpoint) throw new Error("Endpoint not found");

      if (endpoint.status !== "active") throw new Error("Endpoint is not active");

      const urlCheck = isUrlSafe(endpoint.url);
      if (!urlCheck.safe) throw new Error(urlCheck.reason);

      const eventId = crypto.randomUUID();
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const payload = delivery.request_body || {};
      const bodyStr = JSON.stringify(payload);
      const signedPayload = `${eventId}.${timestamp}.${bodyStr}`;
      const signature = await hmacSha256(endpoint.signing_secret_hash.substring(0, 32) || "default-fallback-key-32chars!", signedPayload);

      const attemptStart = Date.now();
      try {
        const res = await fetch(endpoint.url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-GarageFlow-Event-Id": eventId,
            "X-GarageFlow-Event-Type": delivery.request_body?.type || "test",
            "X-GarageFlow-Timestamp": timestamp,
            "X-GarageFlow-Signature": `t=${timestamp},v1=${signature}`,
            "X-GarageFlow-API-Version": "v1",
            "X-GarageFlow-Test": "true",
          },
          body: bodyStr,
        });

        const duration = Date.now() - attemptStart;
        let responseText = "";
        try { responseText = await res.text(); } catch { /* ignore */ }
        const responseSummary = responseText.substring(0, 500);

        await supabase.from("webhook_deliveries").update({
          status: res.ok ? "success" : "failed",
          http_status: res.status,
          duration_ms: duration,
          response_summary: responseSummary,
          response_body: responseText.substring(0, 2000),
          completed_at: new Date().toISOString(),
          next_retry_at: res.ok ? null : new Date(Date.now() + 60000).toISOString(),
        }).eq("id", delivery_id);

        if (res.ok) {
          await supabase.from("webhook_endpoints").update({
            consecutive_failures: 0,
            last_success_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }).eq("id", endpoint.id);
        } else {
          await supabase.from("webhook_endpoints").update({
            failure_count: (endpoint.failure_count || 0) + 1,
            consecutive_failures: (endpoint.consecutive_failures || 0) + 1,
            last_error_at: new Date().toISOString(),
            last_error_summary: `HTTP ${res.status}`,
            status: endpoint.consecutive_failures >= 9 ? "failed" : endpoint.status,
            updated_at: new Date().toISOString(),
          }).eq("id", endpoint.id);
        }

        return new Response(JSON.stringify({ ok: true, http_status: res.status }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      } catch (err: any) {
        const duration = Date.now() - attemptStart;
        await supabase.from("webhook_deliveries").update({
          status: "failed",
          duration_ms: duration,
          error_message: err.message || "Network error",
          completed_at: new Date().toISOString(),
          next_retry_at: new Date(Date.now() + 60000).toISOString(),
        }).eq("id", delivery_id);

        await supabase.from("webhook_endpoints").update({
          failure_count: (endpoint.failure_count || 0) + 1,
          consecutive_failures: (endpoint.consecutive_failures || 0) + 1,
          last_error_at: new Date().toISOString(),
          last_error_summary: err.message || "Network error",
          status: endpoint.consecutive_failures >= 9 ? "failed" : endpoint.status,
          updated_at: new Date().toISOString(),
        }).eq("id", endpoint.id);

        return new Response(JSON.stringify({ ok: false, error: err.message }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
    }

    if (action === "send_test_event") {
      const { endpoint_id } = body;
      const { data: endpoint } = await supabase.from("webhook_endpoints").select("*").eq("id", endpoint_id).eq("garage_id", garageId).single();
      if (!endpoint) throw new Error("Endpoint not found");

      const testPayload = {
        type: "test.ping",
        garage_id: garageId,
        timestamp: new Date().toISOString(),
        test: true,
        message: "This is a test webhook from GarageFlow. It does not represent real data.",
      };

      const idempotencyKey = `test-${endpoint_id}-${Date.now()}`;
      const { data: event } = await supabase.from("webhook_events").insert({
        garage_id: garageId,
        event_type: "test.ping" as any,
        event_payload: testPayload,
        idempotency_key: idempotencyKey,
        status: "pending",
      }).select("id").single();

      const { data: delivery } = await supabase.from("webhook_deliveries").insert({
        webhook_event_id: event!.id,
        webhook_endpoint_id: endpoint_id,
        garage_id: garageId,
        attempt_number: 1,
        status: "pending",
        request_url: endpoint.url,
        request_body: testPayload,
      }).select("id").single();

      return new Response(JSON.stringify({ event_id: event?.id, delivery_id: delivery?.id }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ---- INTEGRATION HEALTH ----
    if (action === "get_integration_health") {
      const isAdmin = body.admin === true;

      let apiKeyFilter = { garage_id: garageId };
      let whFilter = { garage_id: garageId };
      if (isAdmin) { apiKeyFilter = {} as any; whFilter = {} as any; }

      const [{ data: activeKeys }, { data: revokedKeys }, { data: expiredKeys }] = await Promise.all([
        supabase.from("api_keys").select("id", { count: "exact" }).eq("status", "active").match(isAdmin ? {} : { garage_id: garageId }),
        supabase.from("api_keys").select("id", { count: "exact" }).eq("status", "revoked").match(isAdmin ? {} : { garage_id: garageId }),
        supabase.from("api_keys").select("id", { count: "exact" }).eq("status", "expired").match(isAdmin ? {} : { garage_id: garageId }),
      ]);

      const [{ data: activeEp }, { data: pausedEp }, { data: failedEp }] = await Promise.all([
        supabase.from("webhook_endpoints").select("id", { count: "exact" }).eq("status", "active").match(isAdmin ? {} : { garage_id: garageId }),
        supabase.from("webhook_endpoints").select("id", { count: "exact" }).eq("status", "paused").match(isAdmin ? {} : { garage_id: garageId }),
        supabase.from("webhook_endpoints").select("id", { count: "exact" }).eq("status", "failed").match(isAdmin ? {} : { garage_id: garageId }),
      ]);

      const [{ data: pendingEv }, { data: failedEv }] = await Promise.all([
        supabase.from("webhook_events").select("id", { count: "exact" }).eq("status", "pending").match(isAdmin ? {} : { garage_id: garageId }),
        supabase.from("webhook_events").select("id", { count: "exact" }).eq("status", "failed").match(isAdmin ? {} : { garage_id: garageId }),
      ]);

      const [{ data: successDel }, { data: failedDel }, { data: pendingRetry }] = await Promise.all([
        supabase.from("webhook_deliveries").select("id", { count: "exact" }).eq("status", "success").match(isAdmin ? {} : { garage_id: garageId }),
        supabase.from("webhook_deliveries").select("id", { count: "exact" }).eq("status", "failed").match(isAdmin ? {} : { garage_id: garageId }),
        supabase.from("webhook_deliveries").select("id", { count: "exact" }).not("next_retry_at", "is", null).match(isAdmin ? {} : { garage_id: garageId }),
      ]);

      const { data: oldestPending } = await supabase.from("webhook_events")
        .select("created_at").eq("status", "pending").match(isAdmin ? {} : { garage_id: garageId })
        .order("created_at", { ascending: true }).limit(1).single();

      return new Response(JSON.stringify({
        apiKeys: { active: activeKeys?.length || 0, revoked: revokedKeys?.length || 0, expired: expiredKeys?.length || 0 },
        webhookEndpoints: { active: activeEp?.length || 0, paused: pausedEp?.length || 0, failed: failedEp?.length || 0 },
        webhookEvents: { pending: pendingEv?.length || 0, failed: failedEv?.length || 0, oldestPending: oldestPending?.created_at || null },
        deliveryStats: { total: (successDel?.length || 0) + (failedDel?.length || 0), success: successDel?.length || 0, failed: failedDel?.length || 0, pending_retry: pendingRetry?.length || 0 },
        rateLimitEvents: 0,
        suspiciousActivity: 0,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "admin_list_api_keys") {
      const { data, error } = await supabase.from("api_keys").select("*, garage:garages(name)").order("created_at", { ascending: false }).limit(100);
      if (error) throw error;
      return new Response(JSON.stringify({ keys: data }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "admin_suspend_key") {
      const { key_id } = body;
      const { error } = await supabase.from("api_keys").update({ status: "revoked", revoked_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", key_id);
      if (error) throw error;
      return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "admin_list_webhook_endpoints") {
      const { data, error } = await supabase.from("webhook_endpoints").select("*, garage:garages(name)").order("created_at", { ascending: false }).limit(100);
      if (error) throw error;
      return new Response(JSON.stringify({ endpoints: data }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "admin_suspend_endpoint") {
      const { endpoint_id } = body;
      const { error } = await supabase.from("webhook_endpoints").update({ status: "paused", paused_at: new Date().toISOString(), paused_reason: "Admin suspension", updated_at: new Date().toISOString() }).eq("id", endpoint_id);
      if (error) throw error;
      return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    throw new Error(`Unknown action: ${action}`);
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || "Unknown error" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});