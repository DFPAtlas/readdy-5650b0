import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getIntegrationHealth, adminListApiKeys, adminSuspendApiKey, adminListWebhookEndpoints, adminSuspendWebhookEndpoint } from '@/lib/dataClient';
import type { IntegrationHealthData, ApiKey, WebhookEndpoint } from '@/types/integration';
import { API_KEY_STATUS_LABELS, WEBHOOK_ENDPOINT_STATUS_LABELS } from '@/types/integration';

export default function AdminIntegrationsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [health, setHealth] = useState<IntegrationHealthData | null>(null);
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [endpoints, setEndpoints] = useState<WebhookEndpoint[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'keys' | 'webhooks'>('overview');

  useEffect(() => { loadAll(); }, []);

  async function loadAll() {
    try {
      setLoading(true); setError(null);
      const [h, k, ep] = await Promise.all([
        getIntegrationHealth(true),
        adminListApiKeys(),
        adminListWebhookEndpoints(),
      ]);
      setHealth(h);
      setKeys(k);
      setEndpoints(ep);
    } catch (e: any) { setError(e.message || 'Failed to load admin data'); }
    finally { setLoading(false); }
  }

  async function handleSuspendKey(keyId: string) {
    if (!window.confirm('Suspend this API key? It will stop working immediately for all garages.')) return;
    try { await adminSuspendApiKey(keyId); loadAll(); } catch (e: any) { alert(e.message); }
  }

  async function handleSuspendEndpoint(epId: string) {
    if (!window.confirm('Suspend this webhook endpoint?')) return;
    try { await adminSuspendWebhookEndpoint(epId); loadAll(); } catch (e: any) { alert(e.message); }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={loadAll} />;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Integration Health</h1>
          <p className="text-sm text-foreground-600 mt-1">Monitor API keys, webhook endpoints, and delivery health across all garages.</p>
        </div>
        <Link
          to="/admin/integrations/health"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary-500 text-background-50 dark:text-foreground-950 text-sm font-medium hover:bg-primary-600 transition-colors whitespace-nowrap cursor-pointer shrink-0"
        >
          <i className="ri-pulse-line"></i> Accounting Health
        </Link>
      </div>

      {/* Tab switcher */}
      <div className="flex items-center gap-1 bg-background-100 rounded-full p-1 mb-8 w-fit">
        {(['overview', 'keys', 'webhooks'] as const).map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 rounded-full text-sm font-medium capitalize whitespace-nowrap transition-colors cursor-pointer ${activeTab === tab ? 'bg-white text-foreground-950 shadow-sm' : 'text-foreground-600 hover:text-foreground-800'}`}>
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && health && <OverviewTab health={health} />}
      {activeTab === 'keys' && <KeysTab keys={keys} onSuspend={handleSuspendKey} />}
      {activeTab === 'webhooks' && <WebhooksTab endpoints={endpoints} onSuspend={handleSuspendEndpoint} />}
    </div>
  );
}

function OverviewTab({ health }: { health: IntegrationHealthData }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <StatCard label="Active API Keys" value={health.apiKeys.active} color="text-primary-600" />
      <StatCard label="Revoked Keys" value={health.apiKeys.revoked} color="text-accent-600" />
      <StatCard label="Active Endpoints" value={health.webhookEndpoints.active} color="text-primary-600" />
      <StatCard label="Failed Endpoints" value={health.webhookEndpoints.failed} color="text-accent-600" />
      <StatCard label="Pending Events" value={health.webhookEvents.pending} color="text-secondary-600" />
      <StatCard label="Failed Events" value={health.webhookEvents.failed} color="text-accent-600" />
      <StatCard label="Successful Deliveries" value={health.deliveryStats.success} color="text-primary-600" />
      <StatCard label="Failed Deliveries" value={health.deliveryStats.failed} color="text-accent-600" />
      <StatCard label="Pending Retries" value={health.deliveryStats.pending_retry} color="text-secondary-600" />
      <StatCard label="Rate Limit Events" value={health.rateLimitEvents} color="text-secondary-600" />
      <StatCard label="Suspicious Activity" value={health.suspiciousActivity} color="text-accent-600" />
      {health.webhookEvents.oldestPending && (
        <StatCard label="Oldest Pending" value={new Date(health.webhookEvents.oldestPending).toLocaleDateString()} color="text-foreground-600" />
      )}
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="rounded-lg border border-background-200 bg-background-50 p-4">
      <span className="text-xs text-foreground-500">{label}</span>
      <p className={`text-xl font-semibold mt-1 ${color}`}>{value}</p>
    </div>
  );
}

function KeysTab({ keys, onSuspend }: { keys: ApiKey[]; onSuspend: (id: string) => Promise<void> }) {
  return (
    <div className="space-y-3">
      {keys.length === 0 ? (
        <p className="text-sm text-foreground-400 py-8 text-center">No API keys found.</p>
      ) : (
        keys.map((k) => (
          <div key={k.id} className="rounded-lg border border-background-200 bg-background-50 p-4 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-medium text-foreground-950 text-sm truncate">{k.name}</h3>
                <span className={`px-2 py-0.5 text-xs rounded-full ${k.status === 'active' ? 'bg-primary-100 text-primary-800' : k.status === 'revoked' ? 'bg-accent-100 text-accent-800' : 'bg-foreground-100 text-foreground-700'}`}>
                  {API_KEY_STATUS_LABELS[k.status]}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-foreground-500">
                <code className="bg-background-100 px-1.5 py-0.5 rounded">{k.prefix}...{k.last_four}</code>
                {k.scopes?.map((s) => <span key={s} className="bg-background-100 px-1.5 py-0.5 rounded">{s}</span>)}
                {k.last_used_at && <span>Last: {new Date(k.last_used_at).toLocaleDateString()}</span>}
                <span>{k.usage_count} calls</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {k.status === 'active' && (
                <button onClick={() => onSuspend(k.id)} className="px-3 py-1.5 text-xs text-accent-600 hover:text-accent-700 rounded hover:bg-accent-50 whitespace-nowrap cursor-pointer">
                  Suspend
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

function WebhooksTab({ endpoints, onSuspend }: { endpoints: WebhookEndpoint[]; onSuspend: (id: string) => Promise<void> }) {
  return (
    <div className="space-y-3">
      {endpoints.length === 0 ? (
        <p className="text-sm text-foreground-400 py-8 text-center">No webhook endpoints found.</p>
      ) : (
        endpoints.map((ep) => (
          <div key={ep.id} className="rounded-lg border border-background-200 bg-background-50 p-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-medium text-foreground-950 text-sm truncate">{ep.description || 'Untitled'}</h3>
                  <span className={`px-2 py-0.5 text-xs rounded-full ${ep.status === 'active' ? 'bg-primary-100 text-primary-800' : 'bg-accent-100 text-accent-800'}`}>
                    {WEBHOOK_ENDPOINT_STATUS_LABELS[ep.status]}
                  </span>
                </div>
                <code className="text-xs text-foreground-500 break-all block">{ep.url}</code>
                <div className="flex items-center gap-4 text-xs text-foreground-400 mt-1">
                  {ep.last_success_at && <span className="text-primary-600">Success: {new Date(ep.last_success_at).toLocaleDateString()}</span>}
                  {ep.last_error_at && <span className="text-accent-600">Error: {new Date(ep.last_error_at).toLocaleDateString()}</span>}
                  <span>{ep.consecutive_failures} consecutive failures</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {ep.status === 'active' && (
                  <button onClick={() => onSuspend(ep.id)} className="px-3 py-1.5 text-xs text-accent-600 hover:text-accent-700 rounded hover:bg-accent-50 whitespace-nowrap cursor-pointer">
                    Suspend
                  </button>
                )}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}