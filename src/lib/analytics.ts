// GarageFlow — Consent-Aware Analytics
// Tracks funnel events only when cookie consent permits.
// Never includes PII (email, name, phone, payment references) in analytics properties.
// Respects the existing consent system from useConsent.

type AnalyticsEvent =
  | 'pricing_viewed'
  | 'founding_application_started'
  | 'founding_application_submitted'
  | 'demo_request_started'
  | 'demo_request_submitted'
  | 'support_request_submitted'
  | 'login_started'
  | 'authentication_completed'
  | 'checkout_started'
  | 'checkout_success'
  | 'checkout_failed'
  | 'page_view';

function getConsentState(): { analytics?: boolean; marketing?: boolean } {
  try {
    const raw = localStorage.getItem('garageflow_consent_v1');
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    const categories = parsed?.categories;
    return {
      analytics: categories?.analytics === true,
      marketing: categories?.marketing === true,
    };
  } catch {
    return {};
  }
}

function getBuildVersion(): string {
  try { return (window as any).__READDY_VERSION_ID__ || 'unknown'; } catch { return 'unknown'; }
}

function getEnvironment(): string {
  return import.meta.env.PROD ? 'production' : 'development';
}

interface EventProperties {
  route?: string;
  buildVersion?: string;
  environment?: string;
  [key: string]: string | number | boolean | undefined;
}

// Only track when analytics consent is granted
function shouldTrack(): boolean {
  const consent = getConsentState();
  return consent.analytics === true;
}

// Sanitise — never include PII in analytics
function sanitiseProperties(props?: Record<string, string | undefined>): EventProperties {
  if (!props) return {};
  const safe: EventProperties = {};
  for (const [key, value] of Object.entries(props)) {
    // Reject anything that looks like PII
    if (/email|name|phone|mobile|token|password|secret|card|address|postcode|vin|registration/i.test(key)) {
      continue;
    }
    if (value !== undefined && value.length < 200) {
      safe[key] = value;
    }
  }
  safe.buildVersion = getBuildVersion();
  safe.environment = getEnvironment();
  return safe;
}

export function trackEvent(event: AnalyticsEvent, props?: Record<string, string | undefined>): void {
  if (!shouldTrack()) return;

  const properties = sanitiseProperties(props);

  try {
    // Use Beacon API if available for non-blocking send
    const url = `${window.location.origin}/api/analytics`;
    const payload = JSON.stringify({
      event,
      timestamp: new Date().toISOString(),
      route: window.location.pathname,
      ...properties,
    });

    if (navigator.sendBeacon) {
      navigator.sendBeacon(url, payload);
    } else {
      // Fallback: fire-and-forget fetch
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => { /* silently fail — analytics must not break the app */ });
    }
  } catch {
    // Analytics failure must never crash the application
  }
}

// Page view tracking (called from router or page components)
export function trackPageView(route?: string): void {
  trackEvent('page_view', { route: route || window.location.pathname });
}

// Check if analytics consent is currently granted
export function isAnalyticsEnabled(): boolean {
  return shouldTrack();
}