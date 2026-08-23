import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const XERO_CLIENT_ID = Deno.env.get("XERO_CLIENT_ID") || "";
const XERO_CLIENT_SECRET = Deno.env.get("XERO_CLIENT_SECRET") || "";
const XERO_REDIRECT_URI = Deno.env.get("XERO_REDIRECT_URI") || "";
const ENCRYPTION_SECRET = Deno.env.get("ACCOUNTING_ENCRYPTION_SECRET") || "";

const corsHeaders = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type, apikey" };

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace("Bearer ", "");
    if (!token) throw new Error("Missing authorization token");

    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) throw new Error("Invalid token");

    const { action, ...params } = await req.json();

    switch (action) {
      case "begin_authorisation": return json(await beginAuthorisation(supabase, user.id, params));
      case "complete_authorisation": return json(await completeAuthorisation(supabase, user.id, params));
      case "list_organisations": return json(await listOrganisations(supabase, user.id, params));
      case "select_organisation": return json(await selectOrganisation(supabase, user.id, params));
      case "test_connection": return json(await testConnection(supabase, user.id, params));
      case "get_accounts": return json(await getAccounts(supabase, user.id, params));
      case "get_tax_rates": return json(await getTaxRates(supabase, user.id, params));
      case "get_contacts": return json(await getContacts(supabase, user.id, params));
      case "disconnect_provider": return json(await disconnectProvider(supabase, user.id, params));
      case "refresh_token": return json(await refreshToken(supabase, user.id, params));
      default: throw new Error("Unknown action: " + action);
    }
  } catch (err: any) {
    return new Response(JSON.stringify({ code: "ERROR", message: err.message }), { status: 400, headers: corsHeaders });
  }
});

function json(data: any) { return new Response(JSON.stringify({ code: "OK", data }), { status: 200, headers: corsHeaders }); }

async function getGarageId(supabase: any, userId: string): Promise<{ garageId: string; role: string }> {
  const { data } = await supabase.from("garage_members").select("garage_id, role").eq("user_id", userId).eq("status", "active").single();
  if (!data) throw new Error("No active garage membership");
  return { garageId: data.garage_id, role: data.role };
}

async function getActiveConnection(supabase: any, garageId: string): Promise<any> {
  const { data } = await supabase.from("accounting_connections").select("*").eq("garage_id", garageId).eq("provider", "xero").in("status", ["connected","configuration_incomplete","sync_paused"]).maybeSingle();
  if (!data) throw new Error("No active Xero connection");
  return data;
}

async function getStoredTokens(supabase: any, connection: any): Promise<{ accessToken: string; refreshToken: string; tenantId: string }> {
  if (!connection.token_secret_reference) throw new Error("No token reference found");

  const { data: secret } = await supabase.rpc("get_accounting_token", { p_token_reference: connection.token_secret_reference });
  if (!secret) throw new Error("Unable to retrieve stored tokens");

  const decrypted = await decryptToken(secret);
  return decrypted;
}

async function decryptToken(encryptedBase64: string): Promise<any> {
  if (!ENCRYPTION_SECRET) {
    // Fallback: if no encryption secret configured, treat as plain (transitional)
    try {
      return JSON.parse(atob(encryptedBase64));
    } catch {
      throw new Error("Token encryption not configured and token is not plaintext");
    }
  }

  const encryptedBuffer = Uint8Array.from(atob(encryptedBase64), (c) => c.charCodeAt(0));
  const iv = encryptedBuffer.slice(0, 12);
  const authTag = encryptedBuffer.slice(encryptedBuffer.length - 16);
  const ciphertext = encryptedBuffer.slice(12, encryptedBuffer.length - 16);

  const keyMaterial = await crypto.subtle.importKey("raw", new TextEncoder().encode(ENCRYPTION_SECRET).slice(0, 32), { name: "AES-GCM" }, false, ["decrypt"]);
  const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv, additionalData: new Uint8Array(0), tagLength: 128 }, keyMaterial, new Uint8Array([...ciphertext, ...authTag]));

  return JSON.parse(new TextDecoder().decode(decrypted));
}

async function encryptToken(tokenData: any): Promise<string> {
  if (!ENCRYPTION_SECRET) {
    return btoa(JSON.stringify(tokenData));
  }

  const iv = crypto.getRandomValues(new Uint8Array(12));
  const keyMaterial = await crypto.subtle.importKey("raw", new TextEncoder().encode(ENCRYPTION_SECRET).slice(0, 32), { name: "AES-GCM" }, false, ["encrypt"]);
  const plaintext = new TextEncoder().encode(JSON.stringify(tokenData));
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: new Uint8Array(0), tagLength: 128 }, keyMaterial, plaintext);

  const result = new Uint8Array(iv.length + encrypted.byteLength);
  result.set(iv);
  result.set(new Uint8Array(encrypted), iv.length);
  return btoa(String.fromCharCode(...result));
}

async function storeTokens(supabase: any, garageId: string, connectionId: string, tokenData: any): Promise<string> {
  const encrypted = await encryptToken(tokenData);
  const tokenRef = `xero_${garageId}_${Date.now()}`;

  const { error } = await supabase.rpc("store_accounting_token", {
    p_token_reference: tokenRef,
    p_encrypted_token: encrypted,
    p_connection_id: connectionId,
  });

  if (error) throw new Error("Failed to store token: " + error.message);

  await supabase.from("accounting_connections").update({
    token_secret_reference: tokenRef,
    updated_at: new Date().toISOString(),
  }).eq("id", connectionId);

  return tokenRef;
}

async function callXeroApi(accessToken: string, tenantId: string, endpoint: string, method = "GET", body?: any) {
  const headers: Record<string,string> = {
    "Authorization": `Bearer ${accessToken}`,
    "Xero-tenant-id": tenantId,
    "Accept": "application/json",
  };
  if (body && method !== "GET") {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`https://api.xero.com/api.xro/2.0/${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 429) {
    const retryAfter = parseInt(res.headers.get("Retry-After") || "60");
    throw new Error(`RATE_LIMITED:${retryAfter}`);
  }

  if (res.status === 401) throw new Error("TOKEN_EXPIRED");
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Xero API error ${res.status}: ${errText.substring(0, 200)}`);
  }

  return res.json();
}

async function refreshXeroTokens(clientId: string, clientSecret: string, refreshToken: string) {
  const res = await fetch("https://identity.xero.com/connect/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "Authorization": "Basic " + btoa(`${clientId}:${clientSecret}`) },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refreshToken }).toString(),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error("Token refresh failed: " + errText);
  }

  return res.json();
}

async function ensureValidTokens(supabase: any, connection: any): Promise<{ accessToken: string; tenantId: string }> {
  if (!XERO_CLIENT_ID || !XERO_CLIENT_SECRET) throw new Error("Xero credentials not configured");

  let tokens = await getStoredTokens(supabase, connection);
  const now = Date.now();
  const expiresAt = connection.token_expires_at ? new Date(connection.token_expires_at).getTime() : 0;

  if (now > expiresAt - 300000) {
    const newTokens = await refreshXeroTokens(XERO_CLIENT_ID, XERO_CLIENT_SECRET, tokens.refreshToken);
    tokens = {
      accessToken: newTokens.access_token,
      refreshToken: newTokens.refresh_token || tokens.refreshToken,
      tenantId: tokens.tenantId,
    };
    const expiresIn = (newTokens.expires_in || 1800) * 1000;
    await storeTokens(supabase, connection.garage_id, connection.id, tokens);
    await supabase.from("accounting_connections").update({
      token_expires_at: new Date(now + expiresIn).toISOString(),
      last_refreshed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }).eq("id", connection.id);
  }

  return { accessToken: tokens.accessToken, tenantId: tokens.tenantId };
}

async function beginAuthorisation(supabase: any, userId: string, params: any) {
  const { role } = await getGarageId(supabase, userId);
  if (!["owner","accountant"].includes(role)) throw new Error("Insufficient permissions");
  if (!XERO_CLIENT_ID) throw new Error("Xero client ID not configured. Please add XERO_CLIENT_ID to your Supabase secrets.");

  const state = crypto.randomUUID();
  const stateHash = await hashString(state);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 10 * 60 * 1000);

  const { garageId } = await getGarageId(supabase, userId);

  await supabase.from("accounting_oauth_states").insert({
    garage_id: garageId, provider: "xero", user_id: userId,
    state_hash: stateHash, return_path: params.returnPath || "/dashboard/settings/integrations/xero",
    expires_at: expiresAt.toISOString(), created_at: now.toISOString(),
  });

  const scopes = params.scopes || "offline_access accounting.transactions accounting.contacts accounting.settings accounting.attachments";
  const authUrl = `https://login.xero.com/identity/connect/authorize?response_type=code&client_id=${encodeURIComponent(XERO_CLIENT_ID)}&redirect_uri=${encodeURIComponent(XERO_REDIRECT_URI)}&scope=${encodeURIComponent(scopes)}&state=${encodeURIComponent(state)}`;

  return { authUrl, state };
}

async function completeAuthorisation(supabase: any, userId: string, params: any) {
  const { code, state } = params;
  if (!code || !state) throw new Error("Missing code or state parameter");

  const stateHash = await hashString(state);
  const { data: oauthState } = await supabase.from("accounting_oauth_states").select("*").eq("state_hash", stateHash).eq("user_id", userId).is("consumed_at", null).maybeSingle();
  if (!oauthState) throw new Error("Invalid or expired OAuth state");
  if (new Date(oauthState.expires_at) < new Date()) throw new Error("OAuth state expired");

  const now = new Date().toISOString();
  await supabase.from("accounting_oauth_states").update({ consumed_at: now }).eq("id", oauthState.id);

  if (!XERO_CLIENT_SECRET) throw new Error("Xero client secret not configured");

  const tokenResponse = await fetch("https://identity.xero.com/connect/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "Authorization": "Basic " + btoa(`${XERO_CLIENT_ID}:${XERO_CLIENT_SECRET}`) },
    body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: XERO_REDIRECT_URI }).toString(),
  });

  if (!tokenResponse.ok) {
    const errText = await tokenResponse.text();
    throw new Error("Token exchange failed: " + errText.substring(0, 300));
  }

  const tokens = await tokenResponse.json();
  const tokenData = { accessToken: tokens.access_token, refreshToken: tokens.refresh_token, tenantId: "" };

  const { data: existing } = await supabase.from("accounting_connections").select("id").eq("garage_id", oauthState.garage_id).eq("provider", "xero").maybeSingle();

  let connectionId: string;
  if (existing) {
    connectionId = existing.id;
    await supabase.from("accounting_connections").update({
      status: "connected", connected_by: userId, connected_at: now,
      last_refreshed_at: now, scopes: tokens.scope || params._scope,
      token_expires_at: new Date(Date.now() + (tokens.expires_in || 1800) * 1000).toISOString(),
      updated_at: now,
    }).eq("id", existing.id);
  } else {
    const { data: created } = await supabase.from("accounting_connections").insert({
      garage_id: oauthState.garage_id, provider: "xero", environment: "production",
      status: "connected", connected_by: userId, connected_at: now,
      last_refreshed_at: now, scopes: tokens.scope || "",
      token_expires_at: new Date(Date.now() + (tokens.expires_in || 1800) * 1000).toISOString(),
      created_at: now, updated_at: now,
    }).select("id").single();
    connectionId = created.id;
  }

  await storeTokens(supabase, oauthState.garage_id, connectionId, tokenData);

  // Fetch organisations
  let orgs: any[] = [];
  try {
    const orgsResponse = await fetch("https://api.xero.com/connections", {
      headers: { Authorization: `Bearer ${tokens.access_token}`, Accept: "application/json" },
    });
    if (orgsResponse.ok) {
      orgs = await orgsResponse.json();
    }
  } catch { /* org fetch is best-effort */ }

  return { connected: true, provider: "xero", organisations: orgs || [] };
}

async function listOrganisations(supabase: any, userId: string, params: any) {
  const { garageId } = await getGarageId(supabase, userId);
  const conn = await getActiveConnection(supabase, garageId);
  const { accessToken, tenantId: _ } = await ensureValidTokens(supabase, conn);

  try {
    const orgsResponse = await fetch("https://api.xero.com/connections", {
      headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/json" },
    });
    if (!orgsResponse.ok) throw new Error("Failed to fetch organisations");
    const orgs = await orgsResponse.json();
    return { organisations: orgs };
  } catch (e: any) {
    if (e.message === "TOKEN_EXPIRED") throw new Error("Token expired. Please reconnect.");
    throw e;
  }
}

async function selectOrganisation(supabase: any, userId: string, params: any) {
  const { role, garageId } = await getGarageId(supabase, userId);
  if (!["owner","accountant"].includes(role)) throw new Error("Insufficient permissions");

  const conn = await getActiveConnection(supabase, garageId);

  // Store tenant ID in encrypted tokens
  const tokens = await getStoredTokens(supabase, conn);
  tokens.tenantId = params.tenantId;
  await storeTokens(supabase, garageId, conn.id, tokens);

  const now = new Date().toISOString();
  await supabase.from("accounting_connections").update({
    external_organisation_id: params.organisationId,
    external_organisation_name: params.organisationName,
    status: "configuration_incomplete",
    updated_at: now,
  }).eq("id", conn.id);

  return { selected: true, organisationName: params.organisationName, tenantId: params.tenantId };
}

async function testConnection(supabase: any, userId: string, params: any) {
  const { garageId } = await getGarageId(supabase, userId);
  const conn = await getActiveConnection(supabase, garageId);

  try {
    const { accessToken, tenantId } = await ensureValidTokens(supabase, conn);
    await callXeroApi(accessToken, tenantId, "Organisation");

    const now = new Date().toISOString();
    await supabase.from("accounting_connections").update({
      last_refreshed_at: now, updated_at: now,
      status: conn.status === "configuration_incomplete" ? "configuration_incomplete" : "connected",
    }).eq("id", conn.id);

    return { connected: true, organisation: conn.external_organisation_name, refreshedAt: now };
  } catch (e: any) {
    if (e.message === "TOKEN_EXPIRED") {
      await supabase.from("accounting_connections").update({
        status: "token_refresh_failed", updated_at: new Date().toISOString(),
      }).eq("id", conn.id);
      throw new Error("Token refresh failed. Please reconnect Xero.");
    }
    throw e;
  }
}

async function getAccounts(supabase: any, userId: string, params: any) {
  const { garageId } = await getGarageId(supabase, userId);
  const conn = await getActiveConnection(supabase, garageId);
  const { accessToken, tenantId } = await ensureValidTokens(supabase, conn);

  try {
    const result = await callXeroApi(accessToken, tenantId, "Accounts");
    const accounts = result?.Accounts || [];
    return { accounts };
  } catch (e: any) {
    return { accounts: [], error: e.message || "Failed to load accounts" };
  }
}

async function getTaxRates(supabase: any, userId: string, params: any) {
  const { garageId } = await getGarageId(supabase, userId);
  const conn = await getActiveConnection(supabase, garageId);
  const { accessToken, tenantId } = await ensureValidTokens(supabase, conn);

  try {
    const result = await callXeroApi(accessToken, tenantId, "TaxRates");
    const taxRates = result?.TaxRates || [];
    return { taxRates };
  } catch (e: any) {
    return { taxRates: [], error: e.message || "Failed to load tax rates" };
  }
}

async function getContacts(supabase: any, userId: string, params: any) {
  const { garageId } = await getGarageId(supabase, userId);
  const conn = await getActiveConnection(supabase, garageId);
  const { accessToken, tenantId } = await ensureValidTokens(supabase, conn);

  try {
    const result = await callXeroApi(accessToken, tenantId, `Contacts?where=IsCustomer=true&page=${params.page || 1}&pageSize=100`);
    const contacts = result?.Contacts || [];
    return { contacts };
  } catch (e: any) {
    return { contacts: [], error: e.message || "Failed to load contacts" };
  }
}

async function disconnectProvider(supabase: any, userId: string, params: any) {
  const { role, garageId } = await getGarageId(supabase, userId);
  if (!["owner"].includes(role)) throw new Error("Insufficient permissions");

  const conn = await getActiveConnection(supabase, garageId);
  const now = new Date().toISOString();

  await supabase.from("accounting_connections").update({
    status: "disconnected", disconnected_at: now, updated_at: now,
  }).eq("id", conn.id);

  // Cancel pending sync items
  await supabase.from("accounting_sync_items").update({
    status: "skipped", safe_error_message: "Connection disconnected", updated_at: now,
  }).eq("garage_id", garageId).eq("status", "pending");

  return { disconnected: true };
}

async function refreshToken(supabase: any, userId: string, params: any) {
  const { garageId } = await getGarageId(supabase, userId);
  const conn = await getActiveConnection(supabase, garageId);
  const { accessToken, tenantId } = await ensureValidTokens(supabase, conn);
  return { refreshed: true };
}

async function hashString(str: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(str);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}
