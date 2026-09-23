// GarageFlow — Visitor Presence Relay
// Forwards anonymous visitor-presence events from the public website to the
// DFP Command wallboard receiver. The upstream credential is held server-side
// only and is never exposed to the browser or written to source control.

// Server-side upstream receiver. No legacy/shared-project default is permitted.
const UPSTREAM_URL = Deno.env.get("GARAGEFLOW_PRESENCE_RECEIVER_URL") || "";

// Backend secret holding the upstream credential (provisioned manually by the
// owner in Supabase Dashboard → Edge Functions → Secrets).
const SECRET_NAME = "GARAGEFLOW_PRESENCE_AUTH_TOKEN";

// Verified production GarageFlow origins only. Readdy preview and localhost are
// deliberately absent, so they can never send production presence.
const ALLOWED_ORIGINS = new Set([
  "https://garageflow.uk",
  "https://www.garageflow.uk",
]);

const ALLOWED_EVENTS = new Set(["page_view", "heartbeat"]);
const SESSION_ID_REGEX = /^[A-Za-z0-9_-]{16,128}$/;

const MAX_BODY_BYTES = 4096;
const UPSTREAM_TIMEOUT_MS = 5000;

// Best-effort in-memory per-IP rate limit (resets on cold start; per-instance).
const RATE_LIMIT = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_MAX = 60;
const RATE_LIMIT_WINDOW_MS = 60_000;

function clientIp(req: Request): string {
  return req.headers.get("x-real-ip")
    || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || "unknown";
}

function corsHeaders(origin: string): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}

function json(status: number, body: unknown, origin: string): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders(origin) },
  });
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");

  // Preflight — only allowed origins may proceed.
  if (req.method === "OPTIONS") {
    if (origin && ALLOWED_ORIGINS.has(origin)) {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    return new Response(null, { status: 403 });
  }

  // Only POST.
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Enforce production origin only (fail closed). CORS headers alone are not
  // authentication or abuse protection — a missing or disallowed Origin is
  // rejected outright so preview/localhost cannot send production presence.
  if (!origin || !ALLOWED_ORIGINS.has(origin)) {
    return new Response(JSON.stringify({ error: "Origin not allowed" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Content type.
  const contentType = req.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    return json(415, { error: "Unsupported content type" }, origin);
  }

  // Body size bound.
  const bodyText = await req.text();
  if (bodyText.length > MAX_BODY_BYTES) {
    return json(413, { error: "Request too large" }, origin);
  }

  // Parse JSON.
  let body: unknown;
  try {
    body = JSON.parse(bodyText);
  } catch {
    return json(400, { error: "Invalid JSON" }, origin);
  }

  // Shape validation.
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return json(400, { error: "Invalid payload" }, origin);
  }
  const record = body as Record<string, unknown>;

  // Reject unexpected fields — only session_id and event are accepted.
  const keys = Object.keys(record);
  if (keys.length !== 2 || !("session_id" in record) || !("event" in record)) {
    return json(400, { error: "Unexpected fields" }, origin);
  }

  const sessionId = record.session_id;
  const event = record.event;

  if (typeof sessionId !== "string" || !SESSION_ID_REGEX.test(sessionId)) {
    return json(400, { error: "Invalid session_id" }, origin);
  }
  if (typeof event !== "string" || !ALLOWED_EVENTS.has(event)) {
    return json(400, { error: "Invalid event" }, origin);
  }

  // Rate limiting (best-effort per IP).
  const ip = clientIp(req);
  const now = Date.now();
  const entry = RATE_LIMIT.get(ip);
  if (entry && now < entry.resetAt && entry.count >= RATE_LIMIT_MAX) {
    return json(429, { error: "Too many requests" }, origin);
  }
  if (!entry || now >= entry.resetAt) {
    RATE_LIMIT.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    entry.count++;
  }

  // Fail closed unless both upstream destination and credential are configured.
  const token = Deno.env.get(SECRET_NAME);
  if (!UPSTREAM_URL || !token) {
    // Never log the secret, upstream URL or session identifier.
    return json(503, { error: "Presence relay not configured" }, origin);
  }

  // Forward to the configured upstream with a bounded timeout.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    const upstreamRes = await fetch(UPSTREAM_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ session_id: sessionId, event }),
      signal: controller.signal,
    });

    const upstreamText = await upstreamRes.text();

    if (!upstreamRes.ok) {
      // Report failure accurately — never acknowledge a failed upstream write.
      return json(502, { error: "Upstream rejected event" }, origin);
    }

    // Strictly validate the acknowledgement body, not just the HTTP status.
    // A 2xx that does not confirm a successful write must not be reported as
    // success to the browser. Only an explicit production acknowledgement
    // (ok === true, received === true, environment === "production") counts.
    // Empty bodies, malformed JSON, missing fields, explicit errors, or a
    // different environment are all sanitised to a 502 — no raw upstream body
    // or credential is ever exposed.
    let acknowledged = false;
    const trimmed = upstreamText.trim();
    if (trimmed.length > 0) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          const ack = parsed as Record<string, unknown>;
          acknowledged =
            ack.ok === true &&
            ack.received === true &&
            ack.environment === "production";
        }
      } catch {
        // Malformed JSON is never a valid acknowledgement.
        acknowledged = false;
      }
    }

    if (!acknowledged) {
      return json(502, { error: "Upstream acknowledgement invalid" }, origin);
    }

    // Success only when the upstream confirmed a production write.
    return json(200, { ok: true }, origin);
  } catch {
    return json(502, { error: "Upstream unreachable" }, origin);
  } finally {
    clearTimeout(timeout);
  }
});