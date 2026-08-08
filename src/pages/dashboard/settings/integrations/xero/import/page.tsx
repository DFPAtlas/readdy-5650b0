import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getAccountingSyncPreview, requestHistoricalSync } from '@/lib/dataClient';
import type { SyncPreviewData } from '@/types/accounting';

export default function XeroImportPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<SyncPreviewData | null>(null);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<string | null>(null);

  useEffect(() => {
    // Default to last 3 months
    const to = new Date();
    const from = new Date();
    from.setMonth(from.getMonth() - 3);
    setDateFrom(from.toISOString().split('T')[0]);
    setDateTo(to.toISOString().split('T')[0]);
    loadPreview();
  }, []);

  async function loadPreview() {
    try {
      setLoading(true);
      setError(null);
      const data = await getAccountingSyncPreview('xero');
      setPreview(data);
    } catch (e: any) {
      setError(e.message || 'Failed to load preview');
    } finally {
      setLoading(false);
    }
  }

  async function handleStartSync() {
    if (!dateFrom || !dateTo) return;
    try {
      setSyncing(true);
      setSyncResult(null);
      setError(null);
      const result = await requestHistoricalSync('xero', dateFrom, dateTo);
      setSyncResult(`Sync started. Job ID: ${result.jobId}. ${result.totalRecords} records queued.`);
      setTimeout(() => navigate('/dashboard/accounting-sync/' + result.jobId), 2000);
    } catch (e: any) {
      setError(e.message || 'Failed to start sync');
    } finally {
      setSyncing(false);
    }
  }

  if (loading) return <PageLoading />;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <Link to="/dashboard/settings/integrations/xero" className="text-sm text-foreground-500 hover:text-foreground-700 mb-2 inline-flex items-center gap-1">
          <i className="ri-arrow-left-line"></i> Xero Integration
        </Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Historical Import</h1>
        <p className="text-sm text-foreground-600 mt-1">Sync historical invoices and credit notes to Xero.</p>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-red-50 text-red-700 text-sm mb-4">{error}</div>
      )}
      {syncResult && (
        <div className="p-3 rounded-md bg-green-50 text-green-700 text-sm mb-4">{syncResult}</div>
      )}

      {/* Preview card */}
      {preview && (
        <div className="rounded-lg border border-background-200 bg-background-50 p-6 mb-5">
          <h2 className="font-semibold text-foreground-950 mb-4">Sync Preview</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            <div className="p-3 rounded-md bg-background-100">
              <p className="text-2xl font-bold text-foreground-950">{preview.invoicesReady}</p>
              <p className="text-xs text-foreground-500">Invoices Ready</p>
            </div>
            <div className="p-3 rounded-md bg-background-100">
              <p className="text-2xl font-bold text-foreground-950">{preview.creditNotesReady}</p>
              <p className="text-xs text-foreground-500">Credit Notes Ready</p>
            </div>
            <div className="p-3 rounded-md bg-background-100">
              <p className="text-2xl font-bold text-foreground-950">{preview.contactsRequiringMatching}</p>
              <p className="text-xs text-foreground-500">Contacts to Match</p>
            </div>
          </div>

          {preview.missingMappings.length > 0 && (
            <div className="p-3 rounded-md bg-amber-50 text-amber-800 text-sm mb-4">
              <strong>Missing mappings:</strong> {preview.missingMappings.join(', ')}
              <Link to="/dashboard/settings/integrations/xero/mapping" className="ml-2 text-primary-600 hover:text-primary-700 font-medium">
                Configure mappings
              </Link>
            </div>
          )}

          <div className="text-sm text-foreground-600 space-y-1">
            <p>Estimated API operations: <strong>{preview.estimatedApiOperations}</strong></p>
            <p>Xero organisation: <strong>{preview.selectedOrganisation}</strong></p>
          </div>
        </div>
      )}

      {/* Date range */}
      <div className="rounded-lg border border-background-200 bg-background-50 p-6 mb-5">
        <h2 className="font-semibold text-foreground-950 mb-4">Date Range</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground-800 mb-1">From</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground-800 mb-1">To</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-400"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <p className="text-xs text-foreground-500">Invoices will not be duplicated if already synced.</p>
        <button
          onClick={handleStartSync}
          disabled={syncing || !dateFrom || !dateTo || (preview?.invoicesReady || 0) === 0}
          className="px-5 py-2.5 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 disabled:opacity-50 transition-colors whitespace-nowrap"
        >
          {syncing ? 'Starting Sync...' : 'Start Historical Sync'}
        </button>
      </div>
    </div>
  );
}