import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getProviderStatuses, getAccountingSyncPreview, requestAccountingSync, requestHistoricalSync } from '@/lib/dataClient';
import type { SyncPreviewData, ProviderCardStatus } from '@/types/accounting';

export default function FinanceSyncPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [xeroStatus, setXeroStatus] = useState<ProviderCardStatus | null>(null);
  const [preview, setPreview] = useState<SyncPreviewData | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<string | null>(null);
  const [showHistorical, setShowHistorical] = useState(false);
  const [histDateFrom, setHistDateFrom] = useState('');
  const [histDateTo, setHistDateTo] = useState('');

  useEffect(() => { loadStatus(); }, []);

  async function loadStatus() {
    try {
      setLoading(true);
      setError(null);
      const statuses = await getProviderStatuses();
      const xero = statuses.find((s: ProviderCardStatus) => s.provider === 'xero');
      setXeroStatus(xero || null);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadPreview() {
    try {
      setPreviewLoading(true);
      setError(null);
      const data = await getAccountingSyncPreview('xero');
      setPreview(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setPreviewLoading(false);
    }
  }

  async function handleSyncNow() {
    try {
      setSyncing(true);
      setError(null);
      const result = await requestAccountingSync('xero', 'invoices');
      setSyncResult(`Sync job created (ID: ${result.jobId.substring(0, 8)}...). Check the sync centre for progress.`);
      loadStatus();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSyncing(false);
    }
  }

  async function handleHistoricalSync() {
    try {
      setSyncing(true);
      setError(null);
      const result = await requestHistoricalSync('xero', histDateFrom || undefined, histDateTo || undefined);
      setSyncResult(`Historical sync started — ${result.totalRecords} records. Job ID: ${result.jobId.substring(0, 8)}...`);
      setShowHistorical(false);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSyncing(false);
    }
  }

  if (loading) return <PageLoading />;

  const isConnected = xeroStatus?.status === 'connected' || xeroStatus?.status === 'configuration_incomplete';

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Finance Sync</h1>
          <p className="text-sm text-foreground-600 mt-1">Manage your Xero accounting sync — invoices, payments, credit notes and supplier bills.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/dashboard/settings/integrations/xero" className="px-4 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
            Xero Settings
          </Link>
          <Link to="/dashboard/accounting-sync" className="px-4 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
            Sync Centre
          </Link>
        </div>
      </div>

      {error && (<div className="p-3 rounded-md bg-red-50 text-red-700 text-sm mb-4">{error}</div>)}
      {syncResult && (<div className="p-3 rounded-md bg-green-50 text-green-700 text-sm mb-4">{syncResult}</div>)}

      {/* Connection status */}
      <div className="rounded-lg border border-background-200 bg-background-50 p-5 mb-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : xeroStatus?.status === 'sync_paused' ? 'bg-amber-500' : 'bg-red-500'}`}></div>
            <div>
              <h2 className="font-semibold text-foreground-950 text-sm">
                {xeroStatus?.organisationName || 'Xero'} — {isConnected ? 'Connected' : xeroStatus?.status === 'sync_paused' ? 'Paused' : 'Not Connected'}
              </h2>
              <p className="text-xs text-foreground-500">
                {xeroStatus?.accountingModel === 'per_branch' ? 'Per-branch accounting' : 'Single organisation'}
                {xeroStatus?.lastSuccessfulSync ? ` · Last sync: ${new Date(xeroStatus.lastSuccessfulSync).toLocaleString()}` : ''}
              </p>
            </div>
          </div>
          {!isConnected && (
            <Link to="/dashboard/settings/integrations/xero/connect" className="px-4 py-2 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 transition-colors whitespace-nowrap">
              Connect Xero
            </Link>
          )}
        </div>
      </div>

      {isConnected && (
        <>
          {/* Sync stats */}
          <div className="grid grid-cols-4 gap-3 mb-5">
            <div className="rounded-lg border border-background-200 bg-background-50 p-4">
              <p className="text-xs text-foreground-500">Pending</p>
              <p className="text-2xl font-bold text-amber-700">{xeroStatus?.pendingRecords || 0}</p>
            </div>
            <div className="rounded-lg border border-background-200 bg-background-50 p-4">
              <p className="text-xs text-foreground-500">Failed</p>
              <p className="text-2xl font-bold text-red-700">{xeroStatus?.failedRecords || 0}</p>
            </div>
            <div className="rounded-lg border border-background-200 bg-background-50 p-4">
              <p className="text-xs text-foreground-500">Issues</p>
              <p className="text-2xl font-bold text-amber-700">{xeroStatus?.reconciliationIssues || 0}</p>
            </div>
            <div className="rounded-lg border border-background-200 bg-background-50 p-4">
              <p className="text-xs text-foreground-500">Auto Sync</p>
              <p className={`text-2xl font-bold ${xeroStatus?.autoSyncActive ? 'text-green-700' : 'text-foreground-500'}`}>
                {xeroStatus?.autoSyncActive ? 'On' : 'Off'}
              </p>
            </div>
          </div>

          {/* Quick actions */}
          <div className="grid grid-cols-3 gap-4 mb-5">
            <button onClick={handleSyncNow} disabled={syncing || !isConnected}
              className="rounded-lg border border-background-200 bg-background-50 p-5 text-left hover:border-primary-300 transition-colors disabled:opacity-50">
              <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center mb-3">
                <i className="ri-send-plane-line text-lg text-primary-600"></i>
              </div>
              <h3 className="font-medium text-foreground-950 text-sm mb-1">Sync Now</h3>
              <p className="text-xs text-foreground-500">Export eligible invoices, payments and credit notes to Xero.</p>
            </button>

            <button onClick={() => setShowHistorical(!showHistorical)}
              className="rounded-lg border border-background-200 bg-background-50 p-5 text-left hover:border-accent-300 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-accent-50 flex items-center justify-center mb-3">
                <i className="ri-history-line text-lg text-accent-600"></i>
              </div>
              <h3 className="font-medium text-foreground-950 text-sm mb-1">Historical Sync</h3>
              <p className="text-xs text-foreground-500">Select a date range to export past invoices.</p>
            </button>

            <Link to="/dashboard/accounting-sync/reconciliation"
              className="rounded-lg border border-background-200 bg-background-50 p-5 block hover:border-secondary-300 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-secondary-50 flex items-center justify-center mb-3">
                <i className="ri-scales-line text-lg text-secondary-600"></i>
              </div>
              <h3 className="font-medium text-foreground-950 text-sm mb-1">Reconciliation</h3>
              <p className="text-xs text-foreground-500">Review and resolve mismatches between systems.</p>
            </Link>
          </div>

          {/* Historical sync panel */}
          {showHistorical && (
            <div className="rounded-lg border border-background-200 bg-background-50 p-5 mb-5">
              <h3 className="font-semibold text-foreground-950 text-sm mb-3">Historical Sync</h3>
              <p className="text-xs text-foreground-500 mb-4">Select a date range for invoices to export. Already-linked invoices will be skipped.</p>
              <div className="flex items-end gap-3 mb-4">
                <div>
                  <label className="block text-xs text-foreground-600 mb-1">From</label>
                  <input type="date" value={histDateFrom} onChange={(e) => setHistDateFrom(e.target.value)}
                    className="px-3 py-1.5 rounded-md border border-background-200 bg-background-50 text-sm" />
                </div>
                <div>
                  <label className="block text-xs text-foreground-600 mb-1">To</label>
                  <input type="date" value={histDateTo} onChange={(e) => setHistDateTo(e.target.value)}
                    className="px-3 py-1.5 rounded-md border border-background-200 bg-background-50 text-sm" />
                </div>
                <button onClick={handleHistoricalSync} disabled={syncing}
                  className="px-4 py-1.5 rounded-md bg-accent-500 text-background-50 text-sm font-medium hover:bg-accent-600 transition-colors disabled:opacity-50 whitespace-nowrap">
                  Start Historical Sync
                </button>
              </div>
            </div>
          )}

          {/* Preview */}
          <div className="rounded-lg border border-background-200 bg-background-50 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground-950 text-sm">Sync Preview</h3>
              <button onClick={loadPreview} disabled={previewLoading}
                className="text-xs text-primary-600 font-medium whitespace-nowrap">
                {previewLoading ? 'Loading...' : 'Refresh'}
              </button>
            </div>

            {preview ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-foreground-500">Invoices Ready</p>
                  <p className="text-lg font-bold text-foreground-950">{preview.invoicesReady}</p>
                  {preview.invoicesBlocked > 0 && <p className="text-xs text-red-600">{preview.invoicesBlocked} blocked by mapping</p>}
                </div>
                <div>
                  <p className="text-xs text-foreground-500">Credit Notes</p>
                  <p className="text-lg font-bold text-foreground-950">{preview.creditNotesReady}</p>
                </div>
                <div>
                  <p className="text-xs text-foreground-500">Payments Ready</p>
                  <p className="text-lg font-bold text-foreground-950">{preview.paymentsReady}</p>
                </div>
                <div>
                  <p className="text-xs text-foreground-500">Missing Mappings</p>
                  <p className={`text-lg font-bold ${preview.missingMappings.length > 0 ? 'text-red-700' : 'text-green-700'}`}>
                    {preview.missingMappings.length}
                  </p>
                  {preview.missingMappings.length > 0 && (
                    <div className="mt-1">
                      {preview.missingMappings.map((m) => (
                        <span key={m} className="inline-block mr-1 mb-1 px-1.5 py-0.5 rounded text-xs bg-red-50 text-red-700">{m}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : previewLoading ? (
              <p className="text-sm text-foreground-500">Loading preview...</p>
            ) : (
              <p className="text-sm text-foreground-500">Click Refresh to load the sync preview.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}