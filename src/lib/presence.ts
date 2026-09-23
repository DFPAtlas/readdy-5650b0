// =============================================================================
// GarageFlow — Consented Anonymous Visitor Presence
// =============================================================================
// Sends minimal, consent-gated visitor-presence signals (page_view / heartbeat)
// to the GarageFlow presence relay for the DFP Command wallboard.
//
// Privacy invariants:
// - Only an anonymous random session identifier and the event type are sent.
//   No URLs, query strings, identities, page content or fingerprints.
// - No presence request is made, and no identifier is created, unless the
//   visitor has granted analytics consent.
// - The identifier is shared across tabs, expires after inactivity and is never
//   permanent.
// - Failures are silent and never affect the website.
// =============================================================================

// Fixed relay URL (server-side credential is held by the relay, never here).
const RELAY_URL =
  'https://owlniwaytpeiiulwwusr.supabase.co/functions/v1/garageflow-presence-relay';

// Shared across tabs via localStorage.
const SESSION_STORAGE_KEY = 'garageflow_presence_session_v1';

// A session identifier is considered expired after this much inactivity.
const SESSION_IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

// Heartbeat cadence while the page is visible.
const HEARTBEAT_INTERVAL_MS = 60 * 1000; // ~60 seconds

const SESSION_ID_REGEX = /^[A-Za-z0-9_-]{16,128}$/;

// Verified production GarageFlow origins only. Readdy preview and localhost are
// deliberately absent, so preview activity can never inflate production counts.
const PRODUCTION_HOSTS = new Set(['garageflow.uk', 'www.garageflow.uk']);

type PresenceEvent = 'page_view' | 'heartbeat';

interface SessionRecord {
  id: string;
  lastActivity: number;
}

// ---------------------------------------------------------------------------
// Host detection
// ---------------------------------------------------------------------------

export function isProductionHost(): boolean {
  try {
    // __IS_PREVIEW__ is a build-time flag that is true in Readdy preview builds.
    // The hostname allowlist remains the authoritative origin check.
    if (typeof __IS_PREVIEW__ !== 'undefined' && __IS_PREVIEW__) return false;
    return PRODUCTION_HOSTS.has(window.location.hostname);
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Session identifier helpers
// ---------------------------------------------------------------------------

function generateSessionId(): string {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
    return cryptoObj.randomUUID();
  }
  // Fallback: build a UUID-shaped string from getRandomValues.
  const bytes = new Uint8Array(16);
  cryptoObj.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function readSession(): SessionRecord | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SessionRecord>;
    if (!parsed || typeof parsed.id !== 'string' || !SESSION_ID_REGEX.test(parsed.id)) {
      return null;
    }
    const lastActivity = typeof parsed.lastActivity === 'number' ? parsed.lastActivity : 0;
    return { id: parsed.id, lastActivity };
  } catch {
    return null;
  }
}

function writeSession(record: SessionRecord): void {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Storage unavailable (private mode, quota, etc.) — presence is best-effort.
  }
}

function touchActivity(): void {
  const existing = readSession();
  if (existing) {
    writeSession({ id: existing.id, lastActivity: Date.now() });
  }
}

/** Removes the presence identifier — called on consent withdrawal. */
export function clearPresenceIdentifier(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // ignore
  }
}

// Obtain a shared session identifier, creating one only if none exists or the
// existing one has expired through inactivity. A Web Lock serialises concurrent
// first-load across tabs so they cannot mint competing identifiers.
async function ensureSessionId(): Promise<string | null> {
  const now = Date.now();
  const existing = readSession();
  if (existing && now - existing.lastActivity <= SESSION_IDLE_TIMEOUT_MS) {
    return existing.id;
  }

  const create = (): string => {
    // Re-check inside the lock — another tab may have created one meanwhile.
    const again = readSession();
    if (again && now - again.lastActivity <= SESSION_IDLE_TIMEOUT_MS) {
      return again.id;
    }
    const id = generateSessionId();
    writeSession({ id, lastActivity: Date.now() });
    return id;
  };

  if (typeof navigator !== 'undefined' && 'locks' in navigator && navigator.locks) {
    try {
      return await navigator.locks.request('garageflow-presence-session', async () => create());
    } catch {
      return create();
    }
  }
  return create();
}

// ---------------------------------------------------------------------------
// Presence engine
// ---------------------------------------------------------------------------

export class PresenceEngine {
  private sessionId: string | null = null;
  private heartbeatTimer: number | null = null;
  private inFlight = false;
  private started = false;
  private disposed = false;

  private handleVisibilityChange = (): void => {
    if (document.visibilityState === 'visible') {
      this.resumeFromHidden();
    } else {
      this.stopHeartbeat();
    }
  };

  // Adopt identifier changes made by another tab (rotation after expiry or a
  // consent-withdrawal clear) so tabs never drift apart.
  private handleStorage = (event: StorageEvent): void => {
    if (event.key !== SESSION_STORAGE_KEY) return;
    if (event.newValue === null) {
      this.sessionId = null;
      return;
    }
    try {
      const record = JSON.parse(event.newValue) as Partial<SessionRecord>;
      if (record && typeof record.id === 'string' && SESSION_ID_REGEX.test(record.id)) {
        if (record.id !== this.sessionId) this.sessionId = record.id;
      }
    } catch {
      // ignore
    }
  };

  async start(): Promise<void> {
    if (this.started || this.disposed) return;
    this.started = true;
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    window.addEventListener('storage', this.handleStorage);

    const id = await ensureSessionId();
    if (this.disposed || !id) return;
    this.sessionId = id;

    this.send('page_view');
    this.startHeartbeat();
  }

  stop(): void {
    this.disposed = true;
    this.started = false;
    this.stopHeartbeat();
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    window.removeEventListener('storage', this.handleStorage);
    this.sessionId = null;
  }

  notifyRouteChange(): void {
    if (!this.started || this.disposed || !this.sessionId) return;
    this.send('page_view');
  }

  private send(event: PresenceEvent): void {
    if (this.disposed || !this.sessionId || this.inFlight) return;
    if (event === 'heartbeat' && document.visibilityState !== 'visible') return;

    const sessionId = this.sessionId;
    this.inFlight = true;
    try {
      fetch(RELAY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId, event }),
        keepalive: true,
      })
        .catch(() => {
          // Presence failures are silent and must never break the site.
        })
        .finally(() => {
          this.inFlight = false;
        });
    } catch {
      this.inFlight = false;
    }
    touchActivity();
  }

  private startHeartbeat(): void {
    this.stopHeartbeat();
    if (document.visibilityState !== 'visible') return;
    this.heartbeatTimer = window.setInterval(() => {
      this.send('heartbeat');
    }, HEARTBEAT_INTERVAL_MS);
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer !== null) {
      window.clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  private resumeFromHidden(): void {
    if (this.disposed || !this.sessionId) return;

    // Rotate the identifier after a long idle gap so a returning visitor begins
    // a fresh anonymous session — the identifier is never permanent.
    const existing = readSession();
    if (existing && existing.id === this.sessionId) {
      if (Date.now() - existing.lastActivity > SESSION_IDLE_TIMEOUT_MS) {
        const newId = generateSessionId();
        writeSession({ id: newId, lastActivity: Date.now() });
        this.sessionId = newId;
      }
    }

    this.startHeartbeat();
    this.send('heartbeat');
  }
}