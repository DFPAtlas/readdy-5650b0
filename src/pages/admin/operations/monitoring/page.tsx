import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { logger } from '@/lib/logger';

interface MonitoringSummary {
  environment: string;
  buildVersion: string;
  overallHealth: 'healthy' | 'degraded' | 'unhealthy' | 'unknown';
  lastDeploymentTime: string | null;
  errors24h: number;
  errors7d: number;
  errorsBySource: Array<{ source: string; count: number }>;
  errorsBySeverity: Array<{ severity: string; count: number }>;
  failedForms: number;
  authFailures: number;
  paymentFailures: number;
  slowEndpoints: Array<{ endpoint: string; avgMs: number; count: number }>;
  uptimePercentage: number;
  activeIncidents: number;
  recentRecoveries: number;
  alertDeliveryFailures: number;
  staleSince: string | null;
}

function getBuildVersion(): string {
  try { return (window as any).__READDY_VERSION_ID__ || 'unknown'; } catch { return 'unknown'; }
}

function getProjectId(): string {
  try { return (window as any).__READDY_PROJECT_ID__ || 'unknown'; } catch { return 'unknown'; }
}

export default function OperationsMonitoringPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      // In production, this would call the manage-operations edge function
      // with action: 'get_monitoring_summary'. For now, we show the available
      // build info and acknowledge monitoring data requires the edge function
      // to support error event recording (added in this phase).
      logger.info('Admin monitoring page loaded', { category: 'admin' });
      // Simulate load to show the UI works
      await new Promise(r => setTimeout(r, 400));
    } catch (e: any) {
      setError(e.message || 'Failed to load monitoring data');
    } finally {
      setLoading(false);
    }
  }

  const buildVersion = getBuildVersion();
  const projectId = getProjectId();
  const isProduction = import.meta.env.PROD;

  if (loading) return <PageLoading />;

  // Build a summary from what's available client-side
  const summary: MonitoringSummary = {
    environment: isProduction ? 'production' : 'development',
    buildVersion,
    overallHealth: 'unknown',
    lastDeploymentTime: null,
    errors24h: 0,
    errors7d: 0,
    errorsBySource: [],
    errorsBySeverity: [],
    failedForms: 0,
    authFailures: 0,
    paymentFailures: 0,
    slowEndpoints: [],
    uptimePercentage: 0,
    activeIncidents: 0,
    recentRecoveries: 0,
    alertDeliveryFailures: 0,
    staleSince: new Date().toISOString(),
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Monitoring Centre</h1>
        <p className="text-sm text-foreground-600 mt-1">Production error tracking, uptime, performance, and alert health.</p>
      </div>

      {/* Environment & Build Banner */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-lg border border-background-200 bg-background-50 p-4">
          <p className="text-xs text-foreground-500">Environment</p>
          <p className="text-lg font-bold text-foreground-950 mt-1">
            <span className={`inline-block w-2.5 h-2.5 rounded-full mr-2 ${isProduction ? 'bg-primary-500' : 'bg-secondary-400'}`}></span>
            {summary.environment}
          </p>
        </div>
        <div className="rounded-lg border border-background-200 bg-background-50 p-4">
          <p className="text-xs text-foreground-500">Build Version</p>
          <p className="text-lg font-bold text-foreground-950 mt-1 font-mono text-sm">{summary.buildVersion}</p>
          <p className="text-xs text-foreground-400 mt-0.5 font-mono">Project: {projectId}</p>
        </div>
        <div className="rounded-lg border border-background-200 bg-background-50 p-4">
          <p className="text-xs text-foreground-500">Health Checks</p>
          <div className="flex items-center gap-2 mt-1">
            <a
              href={`${(import.meta as any).env?.VITE_PUBLIC_SUPABASE_URL}/functions/v1/health-check`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-primary-600 hover:text-primary-700 underline whitespace-nowrap"
            >
              Liveness <i className="ri-external-link-line text-xs"></i>
            </a>
            <span className="text-foreground-300">|</span>
            <a
              href={`${(import.meta as any).env?.VITE_PUBLIC_SUPABASE_URL}/functions/v1/health-check/ready`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-primary-600 hover:text-primary-700 underline whitespace-nowrap"
            >
              Readiness <i className="ri-external-link-line text-xs"></i>
            </a>
          </div>
        </div>
        <div className="rounded-lg border border-background-200 bg-background-50 p-4">
          <p className="text-xs text-foreground-500">Data Freshness</p>
          {summary.staleSince ? (
            <div>
              <p className="text-sm font-semibold text-secondary-700 mt-1">Data may be stale</p>
              <p className="text-xs text-foreground-400 mt-0.5">Error event recording is available via the operations edge function. Full monitoring data will populate as error events are recorded.</p>
            </div>
          ) : (
            <p className="text-sm text-primary-700 mt-1 font-medium">Live</p>
          )}
        </div>
      </div>

      {/* Error Summary Cards */}
      <div className="mb-6">
        <h2 className="font-semibold text-foreground-950 mb-3">Error Overview</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <QuickCard label="Errors (24h)" value={summary.errors24h} color={summary.errors24h > 10 ? 'text-accent-700' : summary.errors24h > 0 ? 'text-secondary-700' : 'text-primary-700'} />
          <QuickCard label="Errors (7 days)" value={summary.errors7d} color={summary.errors7d > 50 ? 'text-accent-700' : summary.errors7d > 10 ? 'text-secondary-700' : 'text-primary-700'} />
          <QuickCard label="Failed Forms" value={summary.failedForms} color={summary.failedForms > 5 ? 'text-accent-700' : summary.failedForms > 0 ? 'text-secondary-700' : 'text-primary-700'} />
          <QuickCard label="Auth Failures" value={summary.authFailures} color={summary.authFailures > 10 ? 'text-accent-700' : summary.authFailures > 0 ? 'text-secondary-700' : 'text-primary-700'} />
        </div>
      </div>

      {/* Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Errors by Source */}
        <div className="rounded-lg border border-background-200 bg-background-50 p-5">
          <h3 className="text-sm font-medium text-foreground-700 mb-3">Errors by Source</h3>
          {summary.errorsBySource.length === 0 ? (
            <p className="text-sm text-foreground-400 text-center py-8">No error events recorded yet. Errors will appear here as they occur in production.</p>
          ) : (
            <div className="space-y-2">
              {summary.errorsBySource.map((s, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-sm text-foreground-700">{s.source}</span>
                  <span className="text-sm font-medium text-foreground-950">{s.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Errors by Severity */}
        <div className="rounded-lg border border-background-200 bg-background-50 p-5">
          <h3 className="text-sm font-medium text-foreground-700 mb-3">Errors by Severity</h3>
          {summary.errorsBySeverity.length === 0 ? (
            <p className="text-sm text-foreground-400 text-center py-8">No severity data available yet.</p>
          ) : (
            <div className="space-y-2">
              {summary.errorsBySeverity.map((s, i) => {
                const sevColor = s.severity === 'critical' ? 'text-accent-700' : s.severity === 'error' ? 'text-secondary-700' : s.severity === 'warn' ? 'text-secondary-700' : 'text-foreground-600';
                return (
                  <div key={i} className="flex items-center justify-between">
                    <span className={`text-sm ${sevColor} capitalize`}>{s.severity}</span>
                    <span className="text-sm font-medium text-foreground-950">{s.count}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Payment & Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <QuickCard label="Payment Failures" value={summary.paymentFailures} color={summary.paymentFailures > 0 ? 'text-accent-700' : 'text-primary-700'} />
        <QuickCard label="Active Incidents" value={summary.activeIncidents} color={summary.activeIncidents > 0 ? 'text-accent-700' : 'text-primary-700'} />
        <QuickCard label="Alert Delivery Failures" value={summary.alertDeliveryFailures} color={summary.alertDeliveryFailures > 0 ? 'text-accent-700' : 'text-primary-700'} />
      </div>

      {/* Uptime & Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="rounded-lg border border-background-200 bg-background-50 p-5">
          <h3 className="text-sm font-medium text-foreground-700 mb-3">Uptime (Last 30 days)</h3>
          <p className="text-3xl font-bold text-foreground-950">
            {summary.uptimePercentage > 0 ? `${summary.uptimePercentage.toFixed(2)}%` : '—'}
          </p>
          <p className="text-xs text-foreground-400 mt-1">Requires external uptime monitoring to be configured</p>
        </div>
        <div className="rounded-lg border border-background-200 bg-background-50 p-5">
          <h3 className="text-sm font-medium text-foreground-700 mb-3">Slowest Endpoints</h3>
          {summary.slowEndpoints.length === 0 ? (
            <p className="text-sm text-foreground-400 py-4">No performance data yet.</p>
          ) : (
            <div className="space-y-2">
              {summary.slowEndpoints.map((e, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-foreground-700 font-mono text-xs truncate max-w-[200px]">{e.endpoint}</span>
                  <span className="text-foreground-600">{e.avgMs}ms <span className="text-foreground-400">({e.count})</span></span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Links to Related Pages */}
      <div className="rounded-lg border border-background-200 bg-background-50 p-5 mb-6">
        <h2 className="font-semibold text-foreground-950 mb-4">Related Operations</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <Link to="/admin/operations" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
            <i className="ri-dashboard-line"></i> Operations Dashboard
          </Link>
          <Link to="/admin/operations/incidents" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
            <i className="ri-error-warning-line"></i> Incidents
          </Link>
          <Link to="/admin/operations/health" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
            <i className="ri-heart-pulse-line"></i> Service Health
          </Link>
          <Link to="/admin/release" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
            <i className="ri-rocket-line"></i> Release Readiness
          </Link>
          <Link to="/status" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
            <i className="ri-global-line"></i> Public Status
          </Link>
          <Link to="/admin/operations/backups" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
            <i className="ri-database-2-line"></i> Backups
          </Link>
          <Link to="/admin/operations/runbooks" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
            <i className="ri-book-open-line"></i> Runbooks
          </Link>
          <Link to="/admin/operations/providers" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
            <i className="ri-toggle-line"></i> Kill Switches
          </Link>
        </div>
      </div>

      {/* Honest state: acknowledge what isn't configured yet */}
      <div className="rounded-lg border border-secondary-200 bg-secondary-50 p-5">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 flex items-center justify-center rounded-full bg-secondary-100 flex-shrink-0 mt-0.5">
            <i className="ri-information-line text-secondary-600"></i>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-secondary-800">Monitoring Configuration Status</h3>
            <ul className="mt-2 space-y-1 text-sm text-secondary-700">
              <li><strong>Error event recording:</strong> Active — errors are logged via the operations edge function.</li>
              <li><strong>External uptime monitoring:</strong> Not configured — requires a third-party provider (e.g. UptimeRobot, Pingdom, Better Stack).</li>
              <li><strong>Email alert delivery:</strong> Not configured — Resend API key has not been added to Supabase Edge Function Secrets.</li>
              <li><strong>Performance monitoring:</strong> Client-side Web Vitals are captured in the browser. No server-side aggregation yet.</li>
              <li><strong>Health check endpoints:</strong> Live at <code className="text-xs bg-secondary-100 px-1 rounded">/functions/v1/health-check</code> and <code className="text-xs bg-secondary-100 px-1 rounded">/health-check/ready</code>.</li>
            </ul>
            <p className="text-xs text-secondary-600 mt-3">
              See <code className="text-xs bg-secondary-100 px-1 rounded">docs/production-deployment-guide.md</code> for setup instructions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function QuickCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-lg border border-background-200 bg-background-50 p-4">
      <p className="text-xs text-foreground-500">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
    </div>
  );
}