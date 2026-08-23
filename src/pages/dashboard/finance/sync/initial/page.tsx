import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getProviderStatuses, getInitialSyncPreview, requestHistoricalSync, getAccountingMappings } from '@/lib/dataClient';
import type { InitialSyncPreview, ProviderCardStatus } from '@/types/accounting';

export default function InitialSyncPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [xeroStatus, setXeroStatus] = useState<ProviderCardStatus | null>(null);
  const [preview, setPreview] = useState<InitialSyncPreview | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [cutOffDate, setCutOffDate] = useState(new Date().toISOString().split('T')[0]);
  const [dateFrom, setDateFrom] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => { loadStatus(); }, []);

  async function loadStatus() {
    try {
      setLoading(true);
      const statuses = await getProviderStatuses();
      setXeroStatus(statuses.find((s: any) => s.provider === 'xero') || null);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadPreview() {
    try {
      setPreviewLoading(true);
      const data = await getInitialSyncPreview('xero', dateFrom || undefined, cutOffDate);
      setPreview(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setPreviewLoading(false);
    }
  }

  async function handleStartSync() {
    if (!confirmed) return;
    try {
      setSyncing(true);
      const result = await requestHistoricalSync('xero', dateFrom || undefined, cutOffDate);
      navigate('/dashboard/accounting-sync/' + result.jobId);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSyncing(false);
    }
  }

  if (loading) return <PageLoading />;
  const isConnected = xeroStatus?.status === 'connected' || xeroStatus?.status === 'configuration_incomplete';

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <Link to="/dashboard/finance/sync" className="text-sm text-foreground-500 hover:text-foreground-700 mb-2 inline-flex items-center gap-1">
          <i className="ri-arrow-left-line"></i> Finance Sync
        </Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Initial Sync Setup</h1>
        <p className="text-sm text-foreground-600 mt-1">Configure how your first sync with Xero should work.</p>
      </div>

      {error && (<div className="p-3 rounded-md bg-red-50 text-red-700 text-sm mb-4">{error}</div>)}

      {!isConnected ? (
        <div className="rounded-lg border border-background-200 bg-background-50 p-8 text-center">
          <i className="ri-cloud-off-line text-3xl text-foreground-400 mb-3 block"></i>
          <p className="text-foreground-600 mb-4">Xero is not connected. Connect your Xero organisation first.</p>
          <Link to="/dashboard/settings/integrations/xero/connect" className="px-4 py-2 rounded-md bg-primary-500 text-background-50 text-sm font-medium whitespace-nowrap">
            Connect Xero
          </Link>
        </div>
      ) : (
        <>
          {/* Step 1: Date range */}
          <div className="rounded-lg border border-background-200 bg-background-50 p-5 mb-5">
            <h2 className="font-semibold text-foreground-950 text-sm mb-3">1. Choose Date Range</h2>
            <p className="text-xs text-foreground-500 mb-4">Select the invoices you want to export to Xero. The default is everything up to today.</p>
            <div className="flex items-end gap-4 mb-4">
              <div>
                <label className="block text-xs text-foreground-600 mb-1">From (optional)</label>
                <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
                  className="px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" />
              </div>
              <div>
                <label className="block text-xs text-foreground-600 mb-1">Up to</label>
                <input type="date" value={cutOffDate} onChange={(e) => setCutOffDate(e.target.value)}
                  className="px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" />
              </div>
              <button onClick={loadPreview} disabled={previewLoading}
                className="px-4 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
                {previewLoading ? 'Loading...' : 'Preview'}
              </button>
            </div>
          </div>

          {/* Step 2: Preview */}
          {preview && (
            <div className="rounded-lg border border-background-200 bg-background-50 p-5 mb-5">
              <h2 className="font-semibold text-foreground-950 text-sm mb-3">2. Review Preview</h2>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-xs text-foreground-500">Eligible Invoices</p>
                  <p className="text-xl font-bold text-foreground-950">{preview.totalEligible}</p>
                </div>
                <div>
                  <p className="text-xs text-foreground-500">Total Value (GBP)</p>
                  <p className="text-xl font-bold text-foreground-950">&pound;{(preview.totalGrossMinor / 100).toFixed(2)}</p>
                </div>
              </div>

              {preview.unmappedCustomers > 0 && (
                <div className="p-3 rounded-md bg-amber-50 text-amber-700 text-xs mb-3">
                  {preview.unmappedCustomers} customer{preview.unmappedCustomers !== 1 ? 's' : ''} need{preview.unmappedCustomers === 1 ? 's' : ''} Xero contact linking before export.
                </div>
              )}

              {preview.missingMappings.length > 0 && (
                <div className="p-3 rounded-md bg-red-50 text-red-700 text-xs mb-3">
                  Missing mappings: {preview.missingMappings.join(', ')}. Visit the mapping page to configure these.
                </div>
              )}

              {preview.canProceed ? (
                <div className="p-3 rounded-md bg-green-50 text-green-700 text-xs">All checks passed — ready to sync.</div>
              ) : (
                <div className="p-3 rounded-md bg-amber-50 text-amber-700 text-xs">Some items need attention before sync can proceed.</div>
              )}
            </div>
          )}

          {/* Step 3: Confirm */}
          <div className="rounded-lg border border-background-200 bg-background-50 p-5 mb-5">
            <h2 className="font-semibold text-foreground-950 text-sm mb-3">3. Confirm &amp; Start</h2>
            <label className="flex items-start gap-3 mb-4 cursor-pointer">
              <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-background-300 text-primary-500 focus:ring-primary-400" />
              <span className="text-sm text-foreground-700">
                I confirm I want to export eligible invoices to Xero. I understand invoices already in Xero will be skipped, and I have reviewed the mappings, contacts and totals.
              </span>
            </label>
            <button
              onClick={handleStartSync}
              disabled={!confirmed || !preview?.canProceed || syncing}
              className="px-5 py-2.5 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              {syncing ? 'Starting Sync...' : 'Start Initial Sync'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}