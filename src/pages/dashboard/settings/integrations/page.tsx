import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getProviderStatuses } from '@/lib/dataClient';
import type { ProviderCardStatus } from '@/types/accounting';
import { PROVIDER_LABELS, PROVIDER_STATUS_LABELS, PROVIDER_STATUS_COLORS } from '@/types/accounting';

export default function IntegrationsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [providers, setProviders] = useState<ProviderCardStatus[]>([]);

  useEffect(() => {
    loadProviders();
  }, []);

  async function loadProviders() {
    try {
      setLoading(true);
      setError(null);
      const data = await getProviderStatuses();
      setProviders(data);
    } catch (e: any) {
      setError(e.message || 'Failed to load integrations');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={loadProviders} />;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Accounting Integrations</h1>
        <p className="text-sm text-foreground-600 mt-1">Connect GarageFlow to your accounting software for seamless invoice and payment sync.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {providers.map((p) => (
          <div
            key={p.provider}
            className={`rounded-lg border border-background-200 bg-background-50 p-5 ${p.isAvailable ? '' : 'opacity-60'}`}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-background-100 flex items-center justify-center">
                <i className={`${p.provider === 'xero' ? 'ri-cloud-line' : p.provider === 'quickbooks_online' ? 'ri-bank-line' : 'ri-calculator-line'} text-xl text-foreground-700`}></i>
              </div>
              <div>
                <h3 className="font-semibold text-foreground-950">{PROVIDER_LABELS[p.provider]}</h3>
                <span className={`inline-block mt-0.5 px-2 py-0.5 text-xs rounded-full ${PROVIDER_STATUS_COLORS[p.status]}`}>
                  {PROVIDER_STATUS_LABELS[p.status]}
                </span>
              </div>
            </div>

            {p.status === 'not_connected' && p.isAvailable && (
              <div className="space-y-3">
                <p className="text-sm text-foreground-600">Sync invoices, credit notes and payments automatically.</p>
                <Link
                  to={`/dashboard/settings/integrations/${p.provider}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 transition-colors whitespace-nowrap"
                >
                  Connect {PROVIDER_LABELS[p.provider]}
                </Link>
              </div>
            )}

            {p.status === 'not_connected' && !p.isAvailable && (
              <div className="p-3 rounded-md bg-background-100 text-sm text-foreground-500 text-center">
                {p.unavailableReason || 'Not yet available'}
              </div>
            )}

            {p.status !== 'not_connected' && (
              <div className="space-y-2">
                {p.organisationName && (
                  <div className="flex items-center gap-2 text-sm text-foreground-700">
                    <i className="ri-building-line"></i>
                    <span>{p.organisationName}</span>
                  </div>
                )}
                {p.lastSuccessfulSync && (
                  <div className="flex items-center gap-2 text-sm text-foreground-600">
                    <i className="ri-check-line text-green-600"></i>
                    <span>Last sync: {new Date(p.lastSuccessfulSync).toLocaleDateString()}</span>
                  </div>
                )}
                {(p.pendingRecords > 0 || p.failedRecords > 0) && (
                  <div className="flex items-center gap-4 text-xs mt-2">
                    {p.pendingRecords > 0 && (
                      <span className="text-amber-600">{p.pendingRecords} pending</span>
                    )}
                    {p.failedRecords > 0 && (
                      <span className="text-red-600">{p.failedRecords} failed</span>
                    )}
                  </div>
                )}
                <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-background-200">
                  <Link
                    to={`/dashboard/settings/integrations/${p.provider}`}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap"
                  >
                    Manage
                  </Link>
                  {p.status === 'connected' && (
                    <Link
                      to={`/dashboard/settings/integrations/${p.provider}/mapping`}
                      className="text-sm text-foreground-600 hover:text-foreground-800 whitespace-nowrap"
                    >
                      Mappings
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-10 p-5 rounded-lg border border-background-200 bg-background-50">
        <h2 className="text-lg font-semibold text-foreground-950 mb-3">About Accounting Integrations</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm text-foreground-600">
          <div>
            <h3 className="font-medium text-foreground-800 mb-1">What gets synced</h3>
            <ul className="space-y-1 list-disc list-inside">
              <li>Issued invoices with line items, VAT and customer details</li>
              <li>Issued credit notes linked to original invoices</li>
              <li>Completed payments with method and allocation</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium text-foreground-800 mb-1">What stays in GarageFlow</h3>
            <ul className="space-y-1 list-disc list-inside">
              <li>Workshop operational data and job cards</li>
              <li>Quotes, drafts and voided records</li>
              <li>Customer vehicle history</li>
              <li>Staff performance and technician notes</li>
            </ul>
          </div>
        </div>
        <p className="text-xs text-foreground-500 mt-4">
          CSV exports remain available at <Link to="/dashboard/reports/exports" className="text-primary-600 hover:text-primary-700">Reports → Exports</Link> if no provider is connected.
        </p>
      </div>
    </div>
  );
}