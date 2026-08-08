import { useState, useEffect, useCallback } from 'react';
import { getQuoteReport } from '@/lib/dataClient';
import type { QuoteReportData, DatePreset } from '@/types/reports';
import { DATE_PRESET_LABELS } from '@/types/reports';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

const DATE_PRESETS: DatePreset[] = ['this_month', 'last_month', 'this_quarter', 'this_year'];

function fmtMinor(v: number): string { return `£${(v / 100).toLocaleString('en-GB', { minimumFractionDigits: 2 })}`; }

export default function QuoteReportPage() {
  const [preset, setPreset] = useState<DatePreset>('this_month');
  const [data, setData] = useState<QuoteReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await getQuoteReport({ datePreset: preset })); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, [preset]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <ErrorState message="No data available" onRetry={load} />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Quote Conversion</h1>
          <p className="mt-1 text-sm text-foreground-500">Approval rates, value analysis, and declined items</p>
        </div>
        <div className="flex items-center gap-2">
          {DATE_PRESETS.map(p => (
            <button key={p} onClick={() => setPreset(p)} className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${preset===p?'bg-primary-500 text-background-50':'bg-background-100 text-foreground-600 hover:bg-background-200'}`}>
              {DATE_PRESET_LABELS[p]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Conversion Rate</p>
          <p className="text-2xl font-bold text-foreground-950 font-heading">{data.conversionRate}%</p>
          <p className="text-xs text-foreground-400 mt-1">{data.quotesApproved + data.quotesPartiallyApproved} approved, {data.quotesRejected} declined</p>
        </div>
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Quote Value</p>
          <p className="text-2xl font-bold text-foreground-950 font-heading">{fmtMinor(data.quoteValueMinor)}</p>
          <p className="text-xs text-foreground-400 mt-1">{data.quotesCreated} quotes created</p>
        </div>
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Approved Value</p>
          <p className="text-2xl font-bold text-green-700 font-heading">{fmtMinor(data.approvedValueMinor)}</p>
          <p className="text-xs text-foreground-400 mt-1">Awaiting: {data.quotesAwaitingResponse}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div className="p-3 bg-background-50 border border-background-200/70 rounded-lg text-center">
          <p className="text-xs text-foreground-500">Created</p>
          <p className="text-lg font-bold text-foreground-950 font-heading">{data.quotesCreated}</p>
        </div>
        <div className="p-3 bg-background-50 border border-background-200/70 rounded-lg text-center">
          <p className="text-xs text-foreground-500">Sent</p>
          <p className="text-lg font-bold text-foreground-950 font-heading">{data.quotesSent}</p>
        </div>
        <div className="p-3 bg-background-50 border border-background-200/70 rounded-lg text-center">
          <p className="text-xs text-foreground-500">Viewed</p>
          <p className="text-lg font-bold text-foreground-950 font-heading">{data.quotesViewed}</p>
        </div>
        <div className="p-3 bg-background-50 border border-background-200/70 rounded-lg text-center">
          <p className="text-xs text-foreground-500">Expired</p>
          <p className="text-lg font-bold text-foreground-950 font-heading">{data.quotesExpired}</p>
        </div>
      </div>

      {/* Definition */}
      <div className="mb-6 p-4 bg-background-50 border border-background-200/70 rounded-lg">
        <p className="text-xs text-foreground-500 font-medium mb-1">Conversion Rate Definition</p>
        <p className="text-xs text-foreground-500">{data.conversionRateDefinition}</p>
      </div>

      {/* Quote list */}
      <div className="bg-background-50 border border-background-200/70 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-background-200">
          <h3 className="text-sm font-semibold text-foreground-800">Quotes this period</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-background-200 bg-background-100">
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Quote #</th>
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Title</th>
              <th className="text-right px-4 py-3 font-medium text-foreground-600">Net Value</th>
              <th className="text-center px-4 py-3 font-medium text-foreground-600">Status</th>
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Responded</th>
            </tr></thead>
            <tbody>
              {data.quotes?.map((q, i) => (
                <tr key={q.id} className={`border-b border-background-100 ${i%2===0?'bg-background-50':''}`}>
                  <td className="px-4 py-3 font-medium text-foreground-800">{q.quoteNumber}</td>
                  <td className="px-4 py-3 text-foreground-600 max-w-xs truncate">{q.title}</td>
                  <td className="px-4 py-3 text-right text-foreground-700">{fmtMinor(q.netTotalMinor)}</td>
                  <td className="px-4 py-3 text-center"><span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${q.status==='approved'?'bg-green-100 text-green-700':q.status==='declined'?'bg-red-100 text-red-700':q.status==='expired'?'bg-background-200 text-foreground-500':'bg-amber-100 text-amber-700'}`}>{q.status}</span></td>
                  <td className="px-4 py-3 text-foreground-600">{q.respondedAt?.slice(0,10) || '—'}</td>
                </tr>
              ))}
              {(!data.quotes || data.quotes.length === 0) && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-foreground-400">No quotes in this period</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}