// GarageFlow — Health Check Endpoints
// Provides liveness (is the function alive?) and readiness (are critical deps available?)
// Never exposes credentials, connection strings, schema details, or customer data.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://garageflow.uk",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "3600",
};

const BUILD_VERSION = "garageflow-2026";

interface HealthResponse {
  status: "healthy" | "unhealthy";
  service: string;
  timestamp: string;
  buildVersion: string;
  checks?: Record<string, { status: string; latencyMs?: number }>;
}

serve(async (req: Request) => {
  // Handle preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  // Only GET
  if (req.method !== "GET") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const url = new URL(req.url);
  const path = url.pathname;
  const isLiveness = path.endsWith("/health/live") || path.endsWith("/health");
  const isReadiness = path.endsWith("/health/ready");

  const timestamp = new Date().toISOString();

  if (isLiveness) {
    // Liveness — just confirms the function is responding
    const response: HealthResponse = {
      status: "healthy",
      service: "garageflow-health",
      timestamp,
      buildVersion: BUILD_VERSION,
    };

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }

  if (isReadiness) {
    // Readiness — checks critical dependencies
    const checks: Record<string, { status: string; latencyMs?: number }> = {};
    let overallHealthy = true;

    // Check 1: Database connectivity
    try {
      const t0 = Date.now();
      const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
        auth: { persistSession: false },
      });
      const { data, error } = await supabase.from("service_components").select("id").limit(1);
      const latency = Date.now() - t0;
      if (error) {
        checks.database = { status: "unavailable", latencyMs: latency };
        overallHealthy = false;
      } else {
        checks.database = { status: "ok", latencyMs: latency };
      }
    } catch {
      checks.database = { status: "unavailable" };
      overallHealthy = false;
    }

    // Check 2: Essential configuration present
    const requiredEnvVars = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"];
    for (const env of requiredEnvVars) {
      if (!Deno.env.get(env)) {
        checks.configuration = { status: "unavailable" };
        overallHealthy = false;
        break;
      }
    }
    if (!checks.configuration) {
      checks.configuration = { status: "ok" };
    }

    const response: HealthResponse = {
      status: overallHealthy ? "healthy" : "unhealthy",
      service: "garageflow-health",
      timestamp,
      buildVersion: BUILD_VERSION,
      checks,
    };

    return new Response(JSON.stringify(response), {
      status: overallHealthy ? 200 : 503,
      headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }

  // Unknown path
  return new Response(JSON.stringify({ error: "Not found" }), {
    status: 404,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
