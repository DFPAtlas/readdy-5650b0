// GarageFlow Production Logger
// Structured, redacting, correlation-aware logger.
// debug is suppressed in production. Sensitive values are recursively sanitised.
// Duplicate errors are rate-limited to avoid log storms.

export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'critical';

const LOG_LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
  critical: 4,
};

const isProduction = import.meta.env.PROD;

// Sensitive key patterns to redact
const SENSITIVE_KEY_PATTERNS = [
  /password/i, /secret/i, /token/i, /key/i, /authorization/i,
  /cookie/i, /session/i, /credential/i,
  /card/i, /cvv/i, /cvc/i, /cvc2/i,
  /email/i, /phone/i, /mobile/i, /telephone/i,
  /name/i, /address/i, /postcode/i, /zip/i,
  /registration/i, /vin/i,
];

function redactValue(val: unknown): unknown {
  if (typeof val === 'string') {
    if (val.length > 500) return '[REDACTED: value too long]';
    return '[REDACTED]';
  }
  if (typeof val === 'number') return val;
  if (val === null || val === undefined) return val;
  if (typeof val === 'boolean') return val;
  return '[REDACTED]';
}

function sanitise(data: Record<string, unknown> | undefined): Record<string, unknown> | undefined {
  if (!data) return data;
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    const shouldRedact = SENSITIVE_KEY_PATTERNS.some(p => p.test(key));
    if (shouldRedact) {
      out[key] = redactValue(value);
    } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      out[key] = sanitise(value as Record<string, unknown>);
    } else if (Array.isArray(value)) {
      out[key] = value.map(v => {
        if (typeof v === 'object' && v !== null) {
          return sanitise(v as Record<string, unknown>);
        }
        return redactValue(v);
      });
    } else {
      out[key] = value;
    }
  }
  return out;
}

// Rate-limit duplicate errors: same category + route within 10 seconds = suppress
const recentErrors = new Map<string, number>();
const RATE_LIMIT_WINDOW_MS = 10_000;
const MAX_RATE_LIMIT_SIZE = 200;

function shouldSuppress(category: string, route: string): boolean {
  const key = `${category}::${route}`;
  const last = recentErrors.get(key);
  const now = Date.now();
  if (last && now - last < RATE_LIMIT_WINDOW_MS) return true;
  recentErrors.set(key, now);
  // Periodic cleanup
  if (recentErrors.size > MAX_RATE_LIMIT_SIZE) {
    const cutoff = now - RATE_LIMIT_WINDOW_MS * 2;
    for (const [k, t] of recentErrors) {
      if (t < cutoff) recentErrors.delete(k);
    }
  }
  return false;
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  category?: string;
  route?: string;
  correlationId?: string;
  buildVersion?: string;
  data?: Record<string, unknown>;
}

function getBuildVersion(): string {
  try {
    return (window as any).__READDY_VERSION_ID__ || 'unknown';
  } catch {
    return 'unknown';
  }
}

function getCurrentRoute(): string {
  try {
    return window.location.pathname;
  } catch {
    return 'unknown';
  }
}

function formatTimestamp(): string {
  return new Date().toISOString();
}

function log(level: LogLevel, message: string, opts?: {
  category?: string;
  route?: string;
  correlationId?: string;
  data?: Record<string, unknown>;
}) {
  // Suppress debug in production
  if (isProduction && level === 'debug') return;

  // Rate-limit error/critical in production
  if (isProduction && (level === 'error' || level === 'critical')) {
    const cat = opts?.category || 'general';
    const rt = opts?.route || getCurrentRoute();
    if (shouldSuppress(cat, rt)) return;
  }

  const entry: LogEntry = {
    timestamp: formatTimestamp(),
    level,
    message: message.substring(0, 1000),
    category: opts?.category,
    route: opts?.route || getCurrentRoute(),
    correlationId: opts?.correlationId,
    buildVersion: getBuildVersion(),
    data: sanitise(opts?.data),
  };

  // In development, pretty-print. In production, output minimal structured JSON.
  if (isProduction) {
    const consoleMethod = level === 'debug' ? 'debug' : level === 'info' ? 'info' : level === 'warn' ? 'warn' : 'error';
    (console as any)[consoleMethod](`[${entry.level.toUpperCase()}] [${entry.category || 'app'}] ${entry.message}`, {
      route: entry.route,
      correlationId: entry.correlationId,
      build: entry.buildVersion,
    });
  } else {
    const prefix = `[${entry.level.toUpperCase()}]`;
    if (level === 'error' || level === 'critical') {
      console.error(prefix, entry.message, entry);
    } else if (level === 'warn') {
      console.warn(prefix, entry.message, entry);
    } else {
      console.log(prefix, entry.message, entry);
    }
  }
}

export const logger = {
  debug(message: string, opts?: { category?: string; route?: string; correlationId?: string; data?: Record<string, unknown> }) {
    log('debug', message, opts);
  },
  info(message: string, opts?: { category?: string; route?: string; correlationId?: string; data?: Record<string, unknown> }) {
    log('info', message, opts);
  },
  warn(message: string, opts?: { category?: string; route?: string; correlationId?: string; data?: Record<string, unknown> }) {
    log('warn', message, opts);
  },
  error(message: string, opts?: { category?: string; route?: string; correlationId?: string; data?: Record<string, unknown> }) {
    log('error', message, opts);
  },
  critical(message: string, opts?: { category?: string; route?: string; correlationId?: string; data?: Record<string, unknown> }) {
    log('critical', message, opts);
  },
};

// Generate a correlation ID (8 chars, URL-safe)
export function generateCorrelationId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let out = '';
  const arr = new Uint8Array(8);
  crypto.getRandomValues(arr);
  for (let i = 0; i < 8; i++) {
    out += chars[arr[i] % chars.length];
  }
  return out;
}

// Generate a safe public reference ID (e.g. "ERR-abc12345" — 12 chars)
export function generateErrorReference(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  const arr = new Uint8Array(4);
  crypto.getRandomValues(arr);
  // 2 words of 4 chars each = 8 chars
  for (let i = 0; i < 4; i++) {
    out += chars[arr[i] % chars.length];
  }
  // Second word
  const arr2 = new Uint8Array(4);
  crypto.getRandomValues(arr2);
  for (let i = 0; i < 4; i++) {
    out += chars[arr2[i] % chars.length];
  }
  return `ERR-${out}`;
}

// Record an error event via the operations edge function
export async function recordErrorEvent(data: {
  severity: string;
  source: string;
  category: string;
  route?: string;
  message: string;
  correlationId?: string;
  errorReference?: string;
}): Promise<void> {
  try {
    const url = (import.meta as any).env?.VITE_PUBLIC_SUPABASE_URL;
    if (!url) return;
    const res = await fetch(`${url}/functions/v1/manage-operations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'record_error_event',
        severity: data.severity,
        source: data.source,
        category: data.category,
        route: data.route || getCurrentRoute(),
        message: data.message.substring(0, 500),
        correlationId: data.correlationId,
        errorReference: data.errorReference,
        buildVersion: getBuildVersion(),
        environment: isProduction ? 'production' : 'development',
      }),
    });
    // Silently fail — monitoring must never crash the app
    if (!res.ok) {
      // Even console is suppressed in production for this
    }
  } catch {
    // Monitoring failure must never crash the customer application
  }
}