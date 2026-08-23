import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getProviderStatuses, getIntegrationHealth } from '@/lib/dataClient';
import type { ProviderCardStatus } from '@/types/accounting';
import { PROVIDER_LABELS, PROVIDER_STATUS_LABELS, PROVIDER_STATUS_COLORS } from '@/types/accounting';
import type { IntegrationHealthData } from '@/types/integration';
import { INTEGRATION_PROVIDERS } from '@/types/integration';

export default function IntegrationsHubPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [providers, setProviders] = useState<ProviderCardStatus[]>([]);
  const [health, setHealth] = useState<IntegrationHealthData | null>(null);
  const [activeTab, setActiveTab] = useState<'providers' | 'developers'>('providers');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      setError(null);
      const [pData, hData] = await Promise.all([
        getProviderStatuses(),
        getIntegrationHealth().catch(() => null),
      ]);
      setProviders(pData);
      setHealth(hData);
    } catch (e: any) {
      setError(e.message || 'Failed to load integrations');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={loadData} />;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Integrations</h1>
        <p className="text-sm text-foreground-600 mt-1">Connect GarageFlow to your existing tools and systems.</p>
      </div>

      {/* Tab switcher */}
      <div className="flex items-center gap-1 bg-background-100 rounded-full p-1 mb-8 w-fit">
        <button onClick={() => setActiveTab('providers')} className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${activeTab === 'providers' ? 'bg-white text-foreground-950 shadow-sm' : 'text-foreground-600 hover:text-foreground-800'}`}>
          Providers
        </button>
        <button onClick={() => setActiveTab('developers')} className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${activeTab === 'developers' ? 'bg-white text-foreground-950 shadow-sm' : 'text-foreground-600 hover:text-foreground-800'}`}>
          Developer Tools
        </button>
      </div>

      {activeTab === 'providers' && (
        <ProvidersTab providers={providers} health={health} />
      )}
      {activeTab === 'developers' && (
        <DevelopersTab health={health} />
      )}
    </div>
  );
}

function ProvidersTab({ providers, health }: { providers: ProviderCardStatus[]; health: IntegrationHealthData | null }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {INTEGRATION_PROVIDERS.map((p) => {
          const accountingProvider = providers.find((ap) => ap.provider === (p.key === 'xero' ? 'xero' : p.key));
          const cardStatus = (p.key === 'xero' || p.key === 'stripe') ? (accountingProvider?.status || 'not_connected') : 'not_connected';
          const connected = cardStatus === 'connected' || cardStatus === 'active';

          return (
            <div key={p.key} className="rounded-lg border border-background-200 bg-background-50 p-5 flex flex-col">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-background-100 flex items-center justify-center">
                  <i className={`${p.icon} text-xl text-foreground-700`}></i>
                </div>
                <div>
                  <h3 className="font-semibold text-foreground-950 text-sm">{p.name}</h3>
                  <span className={`inline-block mt-0.5 px-2 py-0.5 text-xs rounded-full ${connected ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                    {connected ? 'Connected' : 'Not Connected'}
                  </span>
                </div>
              </div>
              <p className="text-xs text-foreground-500 mb-4 flex-1">{p.description}</p>

              <div className="mt-auto pt-3 border-t border-background-200">
                {p.key === 'xero' && (
                  <Link to="/dashboard/settings/integrations/xero" className="inline-flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap">
                    {connected ? 'Manage Xero' : 'Connect Xero'} <i className="ri-arrow-right-line text-xs"></i>
                  </Link>
                )}
                {p.key === 'stripe' && (
                  <Link to="/dashboard/settings/payments" className="inline-flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap">
                    Manage Stripe <i className="ri-arrow-right-line text-xs"></i>
                  </Link>
                )}
                {p.key === 'api' && (
                  <Link to="/dashboard/settings/developers/api-keys" className="inline-flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap">
                    Manage API Keys <i className="ri-arrow-right-line text-xs"></i>
                  </Link>
                )}
                {p.key === 'webhooks' && (
                  <Link to="/dashboard/settings/developers/webhooks" className="inline-flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap">
                    Manage Webhooks <i className="ri-arrow-right-line text-xs"></i>
                  </Link>
                )}
                {p.key === 'n8n' && (
                  <Link to="/dashboard/settings/integrations/n8n" className="inline-flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap">
                    n8n Setup Guide <i className="ri-arrow-right-line text-xs"></i>
                  </Link>
                )}
                {p.key === 'email' && (
                  <span className="text-xs text-foreground-400">Coming soon</span>
                )}
                {p.key === 'sms' && (
                  <span className="text-xs text-foreground-400">Coming soon</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {health && (
        <div className="mt-8 p-5 rounded-lg border border-background-200 bg-background-50">
          <h2 className="text-base font-semibold text-foreground-950 mb-3">Health Summary</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-foreground-500">API Keys Active</span>
              <p className="text-lg font-semibold text-foreground-950">{health.apiKeys.active}</p>
            </div>
            <div>
              <span className="text-foreground-500">Webhook Endpoints</span>
              <p className="text-lg font-semibold text-foreground-950">{health.webhookEndpoints.active}</p>
            </div>
            <div>
              <span className="text-foreground-500">Pending Events</span>
              <p className="text-lg font-semibold text-amber-600">{health.webhookEvents.pending}</p>
            </div>
            <div>
              <span className="text-foreground-500">Failed Deliveries</span>
              <p className="text-lg font-semibold text-red-600">{health.deliveryStats.failed}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DevelopersTab({ health }: { health: IntegrationHealthData | null }) {
  const devTools = [
    { key: 'api-keys', name: 'API Keys', icon: 'ri-key-2-line', desc: 'Create scoped keys for programmatic access to your garage data', link: '/dashboard/settings/developers/api-keys' },
    { key: 'webhooks', name: 'Webhooks', icon: 'ri-link', desc: 'Receive real-time event notifications in your systems', link: '/dashboard/settings/developers/webhooks' },
    { key: 'webhook-logs', name: 'Webhook Logs', icon: 'ri-file-list-3-line', desc: 'View delivery history, retries and errors', link: '/dashboard/settings/developers/webhook-logs' },
    { key: 'api-docs', name: 'API Documentation', icon: 'ri-book-open-line', desc: 'Explore the GarageFlow v1 REST API endpoints', link: '#' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {devTools.map((t) => (
        <Link key={t.key} to={t.link} className="rounded-lg border border-background-200 bg-background-50 p-5 hover:border-background-300 transition-colors cursor-pointer group">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-accent-100 flex items-center justify-center shrink-0">
              <i className={`${t.icon} text-xl text-accent-700`}></i>
            </div>
            <div>
              <h3 className="font-semibold text-foreground-950 text-sm group-hover:text-accent-700 transition-colors">{t.name}</h3>
              <p className="text-xs text-foreground-500 mt-1">{t.desc}</p>
            </div>
            <i className="ri-arrow-right-s-line text-foreground-400 group-hover:text-foreground-700 transition-colors text-lg ml-auto shrink-0 mt-1"></i>
          </div>
        </Link>
      ))}
    </div>
  );
}