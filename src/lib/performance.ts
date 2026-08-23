// GarageFlow — Performance Monitoring
// Captures Core Web Vitals (LCP, INP, CLS) and custom performance metrics.
// Never includes PII. Results are grouped by route and device category.
// Monitoring failures must never affect the user experience.

interface PerformanceEntry {
  metric: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  route: string;
  deviceCategory: 'mobile' | 'tablet' | 'desktop';
  buildVersion: string;
  timestamp: string;
}

function getBuildVersion(): string {
  try { return (window as any).__READDY_VERSION_ID__ || 'unknown'; } catch { return 'unknown'; }
}

function getCurrentRoute(): string {
  try { return window.location.pathname; } catch { return 'unknown'; }
}

function getDeviceCategory(): 'mobile' | 'tablet' | 'desktop' {
  try {
    const w = window.innerWidth;
    if (w < 768) return 'mobile';
    if (w < 1024) return 'tablet';
    return 'desktop';
  } catch {
    return 'desktop';
  }
}

// LCP thresholds (ms)
const LCP_THRESHOLDS = { good: 2500, poor: 4000 };
// INP thresholds (ms)
const INP_THRESHOLDS = { good: 200, poor: 500 };
// CLS thresholds
const CLS_THRESHOLDS = { good: 0.1, poor: 0.25 };
// TTFB thresholds (ms)
const TTFB_THRESHOLDS = { good: 800, poor: 1800 };

function rating(value: number, thresholds: { good: number; poor: number }): 'good' | 'needs-improvement' | 'poor' {
  if (value <= thresholds.good) return 'good';
  if (value <= thresholds.poor) return 'needs-improvement';
  return 'poor';
}

function recordMetric(entry: PerformanceEntry): void {
  try {
    // Use console in dev; in production, send via Beacon API
    if (import.meta.env.DEV) {
      console.log(`[Perf] ${entry.metric}: ${entry.value} (${entry.rating}) — ${entry.route}`);
    }

    // Submit via beacon if available
    const url = `${window.location.origin}/api/performance`;
    const payload = JSON.stringify(entry);

    if (navigator.sendBeacon) {
      navigator.sendBeacon(url, payload);
    }
  } catch {
    // Performance monitoring must never crash the app
  }
}

// Observe Largest Contentful Paint
function observeLCP(): void {
  try {
    if (!('PerformanceObserver' in window)) return;

    let lcpValue = 0;
    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      if (entries.length > 0) {
        const lastEntry = entries[entries.length - 1] as PerformanceEntry & { startTime: number };
        lcpValue = lastEntry.startTime;
      }
    });

    observer.observe({ type: 'largest-contentful-paint', buffered: true });

    // Report LCP when page is hidden or after a reasonable timeout
    const reportLCP = () => {
      if (lcpValue > 0) {
        recordMetric({
          metric: 'LCP',
          value: Math.round(lcpValue),
          rating: rating(lcpValue, LCP_THRESHOLDS),
          route: getCurrentRoute(),
          deviceCategory: getDeviceCategory(),
          buildVersion: getBuildVersion(),
          timestamp: new Date().toISOString(),
        });
      }
      observer.disconnect();
    };

    // Report on page hide
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') reportLCP();
    }, { once: true });

    // Fallback: report after 30s
    setTimeout(reportLCP, 30000);
  } catch {
    // Silently fail
  }
}

// Observe Cumulative Layout Shift
function observeCLS(): void {
  try {
    if (!('PerformanceObserver' in window)) return;

    let clsValue = 0;
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const layoutShiftEntry = entry as any;
        if (!layoutShiftEntry.hadRecentInput) {
          clsValue += layoutShiftEntry.value;
        }
      }
    });

    observer.observe({ type: 'layout-shift', buffered: true });

    const reportCLS = () => {
      if (clsValue > 0) {
        recordMetric({
          metric: 'CLS',
          value: Math.round(clsValue * 1000) / 1000,
          rating: rating(clsValue, CLS_THRESHOLDS),
          route: getCurrentRoute(),
          deviceCategory: getDeviceCategory(),
          buildVersion: getBuildVersion(),
          timestamp: new Date().toISOString(),
        });
      }
      observer.disconnect();
    };

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') reportCLS();
    }, { once: true });

    setTimeout(reportCLS, 30000);
  } catch {
    // Silently fail
  }
}

// Observe Interaction to Next Paint
function observeINP(): void {
  try {
    if (!('PerformanceObserver' in window)) return;

    let inpValue = 0;
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const eventEntry = entry as any;
        if (eventEntry.interactionId) {
          const duration = eventEntry.duration || 0;
          if (duration > inpValue) inpValue = duration;
        }
      }
    });

    observer.observe({ type: 'event', buffered: true, durationThreshold: 16 });

    const reportINP = () => {
      if (inpValue > 0) {
        recordMetric({
          metric: 'INP',
          value: Math.round(inpValue),
          rating: rating(inpValue, INP_THRESHOLDS),
          route: getCurrentRoute(),
          deviceCategory: getDeviceCategory(),
          buildVersion: getBuildVersion(),
          timestamp: new Date().toISOString(),
        });
      }
      observer.disconnect();
    };

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') reportINP();
    }, { once: true });

    setTimeout(reportINP, 60000);
  } catch {
    // Silently fail
  }
}

// Measure Time to First Byte from Navigation Timing
function measureTTFB(): void {
  try {
    if (!('PerformanceNavigationTiming' in window)) return;

    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries() as PerformanceNavigationTiming[];
      for (const entry of entries) {
        if (entry.responseStart > 0) {
          const ttfb = entry.responseStart - entry.requestStart;
          recordMetric({
            metric: 'TTFB',
            value: Math.round(ttfb),
            rating: rating(ttfb, TTFB_THRESHOLDS),
            route: getCurrentRoute(),
            deviceCategory: getDeviceCategory(),
            buildVersion: getBuildVersion(),
            timestamp: new Date().toISOString(),
          });
        }
      }
    });

    observer.observe({ type: 'navigation', buffered: true });

    setTimeout(() => observer.disconnect(), 15000);
  } catch {
    // Silently fail
  }
}

// Initialize all performance observers
export function initPerformanceMonitoring(): void {
  // Don't run in SSR or test environments
  if (typeof window === 'undefined') return;

  // Delay slightly to avoid competing with critical rendering
  setTimeout(() => {
    observeLCP();
    observeCLS();
    observeINP();
    measureTTFB();
  }, 100);
}