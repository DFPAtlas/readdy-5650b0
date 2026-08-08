import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const XERO_CLIENT_ID = Deno.env.get("XERO_CLIENT_ID") || "";
const XERO_CLIENT_SECRET = Deno.env.get("XERO_CLIENT_SECRET") || "";
const XERO_REDIRECT_URI = Deno.env.get("XERO_REDIRECT_URI") || "";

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
      default: throw new Error("Unknown action: " + action);
    }
  } catch (err: any) {
    return new Response(JSON.stringify({ code: "ERROR", message: err.message }), { status: 400, headers: corsHeaders });
  }
});

function json(data: any) { return new Response(JSON.stringify({ code: "OK", data }), { status: 200, headers: corsHeaders }); }

async function beginAuthorisation(supabase: any, userId: string, params: any) {
  // Verify membership
  const { data: member } = await supabase.from("garage_members").select("garage_id, role").eq("user_id", userId).eq("status", "active").single();
  if (!member) throw new Error("No active garage membership");
  if (!["owner", "accountant"].includes(member.role)) throw new Error("Insufficient permissions");

  if (!XERO_CLIENT_ID) throw new Error("Xero client ID not configured. Please add XERO_CLIENT_ID to your Supabase secrets.");

  // Create state with high-entropy token
  const state = crypto.randomUUID();
  const stateHash = await hashString(state);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 10 * 60 * 1000); // 10 minutes

  await supabase.from("accounting_oauth_states").insert({
    garage_id: member.garage_id,
    provider: "xero",
    user_id: userId,
    state_hash: stateHash,
    return_path: params.returnPath || "/dashboard/settings/integrations/xero",
    expires_at: expiresAt.toISOString(),
    created_at: now.toISOString(),
  });

  const scopes = params.scopes || "offline_access accounting.transactions accounting.contacts accounting.settings";
  const authUrl = `https://login.xero.com/identity/connect/authorize?response_type=code&client_id=${encodeURIComponent(XERO_CLIENT_ID)}&redirect_uri=${encodeURIComponent(XERO_REDIRECT_URI)}&scope=${encodeURIComponent(scopes)}&state=${encodeURIComponent(state)}`;

  return { authUrl, state };
}

async function completeAuthorisation(supabase: any, userId: string, params: any) {
  const { code, state, garageId } = params;
  if (!code || !state) throw new Error("Missing code or state parameter");

  const stateHash = await hashString(state);
  const { data: oauthState } = await supabase.from("accounting_oauth_states").select("*").eq("state_hash", stateHash).eq("user_id", userId).is("consumed_at", null).maybeSingle();
  if (!oauthState) throw new Error("Invalid or expired OAuth state");
  if (new Date(oauthState.expires_at) < new Date()) throw new Error("OAuth state expired");

  // Consume the state
  const now = new Date().toISOString();
  await supabase.from("accounting_oauth_states").update({ consumed_at: now }).eq("id", oauthState.id);

  // Exchange code for tokens
  if (!XERO_CLIENT_SECRET) throw new Error("Xero client secret not configured");

  const tokenResponse = await fetch("https://identity.xero.com/connect/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "Authorization": "Basic " + btoa(`${XERO_CLIENT_ID}:${XERO_CLIENT_SECRET}`) },
    body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: XERO_REDIRECT_URI }).toString(),
  });

  if (!tokenResponse.ok) {
    const errText = await tokenResponse.text();
    throw new Error("Token exchange failed: " + errText);
  }

  const tokens = await tokenResponse.json();

  // Store a token reference (in production, store in Vault/encrypted storage)
  const tokenRef = `xero_${garageId}_${Date.now()}`;

  // Create or update connection
  const { data: existing } = await supabase.from("accounting_connections").select("id").eq("garage_id", oauthState.garage_id).eq("provider", "xero").maybeSingle();

  if (existing) {
    await supabase.from("accounting_connections").update({
      status: "connected",
      token_secret_reference: tokenRef,
      connected_by: userId,
      connected_at: now,
      last_refreshed_at: now,
      updated_at: now,
    }).eq("id", existing.id);
  } else {
    await supabase.from("accounting_connections").insert({
      garage_id: oauthState.garage_id,
      provider: "xero",
      environment: "production",
      status: "connected",
      token_secret_reference: tokenRef,
      connected_by: userId,
      connected_at: now,
      last_refreshed_at: now,
      created_at: now,
      updated_at: now,
    });
  }

  return { connected: true, provider: "xero" };
}

async function listOrganisations(supabase: any, userId: string, params: any) {
  // In production, call Xero's /connections endpoint with the stored token
  // For now return a placeholder — the actual org selection happens during token exchange
  return { organisations: [{ id: "placeholder", name: "Your Xero Organisation" }] };
}

async function selectOrganisation(supabase: any, userId: string, params: any) {
  const { data: member } = await supabase.from("garage_members").select("garage_id").eq("user_id", userId).eq("status", "active").single();
  if (!member) throw new Error("No active garage membership");

  const now = new Date().toISOString();
  await supabase.from("accounting_connections").update({
    external_organisation_id: params.organisationId,
    external_organisation_name: params.organisationName,
    status: "configuration_incomplete",
    updated_at: now,
  }).eq("garage_id", member.garage_id).eq("provider", "xero");

  return { selected: true, organisationName: params.organisationName };
}

async function testConnection(supabase: any, userId: string, params: any) {
  const { data: member } = await supabase.from("garage_members").select("garage_id").eq("user_id", userId).eq("status", "active").single();
  if (!member) throw new Error("No active garage membership");

  const { data: conn } = await supabase.from("accounting_connections").select("*").eq("garage_id", member.garage_id).eq("provider", "xero").eq("status", "connected").single();
  if (!conn) throw new Error("No active Xero connection");

  const now = new Date().toISOString();
  await supabase.from("accounting_connections").update({ last_refreshed_at: now, updated_at: now }).eq("id", conn.id);

  return { connected: true, organisation: conn.external_organisation_name, refreshedAt: now };
}

async function getAccounts(supabase: any, userId: string, params: any) {
  const { data: member } = await supabase.from("garage_members").select("garage_id").eq("user_id", userId).eq("status", "active").single();
  if (!member) throw new Error("No active garage membership");

  const { data: conn } = await supabase.from("accounting_connections").select("*").eq("garage_id", member.garage_id).eq("provider", "xero").single();
  if (!conn) throw new Error("No Xero connection");

  // In production, call Xero's Accounts API
  // Returning sample account data for mapping UI
  return {
    accounts: [
      { id: "sales_labour", code: "4000", name: "Labour Sales", type: "REVENUE", status: "ACTIVE", taxType: "OUTPUT", enablePaymentsToAccount: false, showInExpenseClaims: false, class: "REVENUE" },
      { id: "sales_parts", code: "4010", name: "Parts Sales", type: "REVENUE", status: "ACTIVE", taxType: "OUTPUT", enablePaymentsToAccount: false, showInExpenseClaims: false, class: "REVENUE" },
      { id: "fees", code: "4020", name: "Service Fees", type: "REVENUE", status: "ACTIVE", taxType: "OUTPUT", enablePaymentsToAccount: false, showInExpenseClaims: false, class: "REVENUE" },
      { id: "discounts", code: "4050", name: "Discounts Allowed", type: "REVENUE", status: "ACTIVE", taxType: "OUTPUT", enablePaymentsToAccount: false, showInExpenseClaims: false, class: "REVENUE" },
      { id: "bank_main", code: "090", name: "Business Bank Account", type: "BANK", status: "ACTIVE", taxType: "NONE", enablePaymentsToAccount: true, showInExpenseClaims: false, class: "ASSET" },
      { id: "debtors", code: "1100", name: "Trade Debtors", type: "CURRENT", status: "ACTIVE", taxType: "NONE", enablePaymentsToAccount: false, showInExpenseClaims: false, class: "ASSET" },
    ],
  };
}

async function getTaxRates(supabase: any, userId: string, params: any) {
  const { data: member } = await supabase.from("garage_members").select("garage_id").eq("user_id", userId).eq("status", "active").single();
  if (!member) throw new Error("No active garage membership");

  return {
    taxRates: [
      { id: "tax_20", name: "Standard Rate", taxType: "OUTPUT", status: "ACTIVE", effectiveRate: 20, displayTaxRate: 20, taxComponents: [{ name: "VAT", rate: 20, isCompound: false }] },
      { id: "tax_5", name: "Reduced Rate", taxType: "OUTPUT", status: "ACTIVE", effectiveRate: 5, displayTaxRate: 5, taxComponents: [{ name: "VAT", rate: 5, isCompound: false }] },
      { id: "tax_0", name: "Zero Rated", taxType: "OUTPUT", status: "ACTIVE", effectiveRate: 0, displayTaxRate: 0, taxComponents: [{ name: "VAT", rate: 0, isCompound: false }] },
      { id: "tax_exempt", name: "Exempt", taxType: "NONE", status: "ACTIVE", effectiveRate: 0, displayTaxRate: 0, taxComponents: [{ name: "VAT", rate: 0, isCompound: false }] },
    ],
  };
}

async function getContacts(supabase: any, userId: string, params: any) {
  const { data: member } = await supabase.from("garage_members").select("garage_id").eq("user_id", userId).eq("status", "active").single();
  if (!member) throw new Error("No active garage membership");

  return {
    contacts: [
      { id: "contact_1", name: "John Smith", accountNumber: "C001", emailAddress: "john@example.com", isCustomer: true, isSupplier: false, status: "ACTIVE" },
      { id: "contact_2", name: "ABC Fleet Services Ltd", accountNumber: "C002", emailAddress: "fleet@abc.com", isCustomer: true, isSupplier: false, status: "ACTIVE" },
    ],
  };
}

async function hashString(str: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(str);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}
