import { useState, useEffect, useCallback } from 'react';
import { listReportExports, requestReportExport, getExportDownloadUrl } from '@/lib/dataClient';
import type { ReportExportJob, ExportType } from '@/types/reports';
import { EXPORT_TYPE_LABELS, EXPORT_FORMAT_LABELS } from '@/types/reports';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

const EXPORT_TYPES: ExportType[] = ['sales_invoices', 'payments', 'vat_summary', 'customers_export', 'suppliers', 'aged_receivables', 'accounting_pack'];

export default function ExportsPage() {
  const [jobs, setJobs] = useState<ReportExportJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exportType, setExportType] = useState<ExportType>('sales_invoices');
  const [exportFormat, setExportFormat] = useState<'csv' | 'excel_csv' | 'pdf'>('csv');
  const [requesting, setRequesting] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setJobs(await listReportExports()); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleRequest() {
    setRequesting(true); setRequestError(null); setSuccessMsg(null);
    try {
      const result = await requestReportExport({ exportType, format: exportFormat, filterConfiguration: {} });
      setSuccessMsg(`Export job created (${result.jobId}). Processing...`);
      await load();
    } catch (e: any) { setRequestError(e.message); } finally { setRequesting(false); }
  }

  async function handleDownload(jobId: string) {
    try {
      const { url } = await getExportDownloadUrl(jobId);
      window.open(url, '_blank');
    } catch (e: any) { setRequestError(e.message); }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Accounting Exports</h1>
          <p className="mt-1 text-sm text-foreground-500">Download data for accounting and analysis</p>
        </div>
        <button onClick={load} className="w-9 h-9 flex items-center justify-center rounded-md border border-background-200 hover:bg-background-100 transition-colors" title="Refresh">
          <i className="ri-refresh-line text-foreground-600"></i>
        </button>
      </div>

      {/* Request export */}
      <div className="p-5 bg-background-50 border border-background-200/70 rounded-lg mb-8">
        <h2 className="text-sm font-semibold text-foreground-800 mb-4">Request New Export</h2>
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="flex-1">
            <label className="block text-xs font-medium text-foreground-600 mb-1">Export Type</label>
            <select value={exportType} onChange={e => setExportType(e.target.value as ExportType)} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-800 focus:outline-none focus:ring-2 focus:ring-primary-400">
              {EXPORT_TYPES.map(t => <option key={t} value={t}>{EXPORT_TYPE_LABELS[t]}</option>)}
            </select>
          </div>
          <div className="w-full sm:w-48">
            <label className="block text-xs font-medium text-foreground-600 mb-1">Format</label>
            <div className="flex rounded-md border border-background-200 overflow-hidden">
              {(['csv','excel_csv','pdf'] as const).map(f => (
                <button key={f} onClick={() => setExportFormat(f)} className={`flex-1 px-3 py-2 text-sm font-medium transition-colors ${exportFormat===f?'bg-primary-500 text-background-50':'bg-background-50 text-foreground-600 hover:bg-background-100'}`}>
                  {EXPORT_FORMAT_LABELS[f]}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-end">
            <button onClick={handleRequest} disabled={requesting} className="px-5 py-2 rounded-md bg-primary-500 text-background-50 text-sm font-medium whitespace-nowrap hover:bg-primary-600 transition-colors disabled:opacity-50">
              {requesting ? 'Requesting...' : 'Generate Export'}
            </button>
          </div>
        </div>
        {requestError && <p className="text-sm text-red-600">{requestError}</p>}
        {successMsg && <p className="text-sm text-green-600">{successMsg}</p>}
      </div>

      {/* Export history */}
      <div className="bg-background-50 border border-background-200/70 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-background-200">
          <h2 className="text-sm font-semibold text-foreground-800">Export History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-background-200 bg-background-100">
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Type</th>
              <th className="text-center px-4 py-3 font-medium text-foreground-600">Format</th>
              <th className="text-center px-4 py-3 font-medium text-foreground-600">Status</th>
              <th className="text-right px-4 py-3 font-medium text-foreground-600">Rows</th>
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Requested</th>
              <th className="text-center px-4 py-3 font-medium text-foreground-600">Action</th>
            </tr></thead>
            <tbody>
              {jobs.map((j, i) => (
                <tr key={j.id} className={`border-b border-background-100 ${i%2===0?'bg-background-50':''}`}>
                  <td className="px-4 py-3 font-medium text-foreground-800">{EXPORT_TYPE_LABELS[j.reportType as ExportType] || j.reportType}</td>
                  <td className="px-4 py-3 text-center text-foreground-600">{j.format?.toUpperCase()}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${j.status==='completed'?'bg-green-100 text-green-700':j.status==='failed'?'bg-red-100 text-red-700':j.status==='processing'?'bg-blue-100 text-blue-700':'bg-background-200 text-foreground-600'}`}>
                      {j.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-foreground-600">{j.rowCount ?? '—'}</td>
                  <td className="px-4 py-3 text-foreground-500 text-xs">{j.requestedAt?.slice(0,16) || '—'}</td>
                  <td className="px-4 py-3 text-center">
                    {j.status === 'completed' ? (
                      <button onClick={() => handleDownload(j.id)} className="text-sm font-medium text-primary-600 hover:text-primary-700 whitespace-nowrap">
                        <i className="ri-download-line mr-1"></i>Download
                      </button>
                    ) : j.status === 'failed' ? (
                      <span className="text-xs text-red-500">{j.errorCode || 'Error'}</span>
                    ) : (
                      <span className="text-xs text-foreground-400">Processing...</span>
                    )}
                  </td>
                </tr>
              ))}
              {jobs.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-foreground-400">No export history</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}