import { useState, useEffect, useCallback } from 'react';
import { getReceptionistReport } from '@/lib/dataClient';
import type { ReceptionistReportData, DatePreset } from '@/types/reports';
import { DATE_PRESET_LABELS } from '@/types/reports';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

const DATE_PRESETS: DatePreset[] = ['this_month', 'last_month', 'this_quarter', 'this_year'];
const OUTCOME_LABELS: Record<string, string> = {
  completed: 'Completed', booking_created: 'Booking', booking_requested: 'Requested',
  message_left: 'Message', escalated: 'Escalated', transferred: 'Transferred',
  voicemail: 'Voicemail', missed: 'Missed', failed: 'Failed',
  hangup: 'Hang Up', spam: 'Spam', wrong_number: 'Wrong Number',
};

function fmtMinor(v: number): string { return `£${(v / 100).toLocaleString('en-GB', { minimumFractionDigits: 2 })}`; }

export default function ReceptionistReportPage() {
  const [preset, setPreset] = useState<DatePreset>('this_month');
  const [data, setData] = useState<ReceptionistReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await getReceptionistReport({ datePreset: preset })); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, [preset]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <ErrorState message="No data available" onRetry={load} />;

  const totalCalls = data.callsAnswered + data.callsMissed;
  const answerRate = totalCalls > 0 ? Math.round((data.callsAnswered / totalCalls) * 100) : 0;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">AI Receptionist</h1>
          <p className="mt-1 text-sm text-foreground-500">Call outcomes, costs, and handling analysis</p>
        </div>
        <div className="flex items-center gap-2">
          {DATE_PRESETS.map(p => (
            <button key={p} onClick={() => setPreset(p)} className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${preset===p?'bg-primary-500 text-background-50':'bg-background-100 text-foreground-600 hover:bg-background-200'}`}>
              {DATE_PRESET_LABELS[p]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Calls Answered</p>
          <p className="text-xl font-bold text-green-700 font-heading">{data.callsAnswered}</p>
          <p className="text-xs text-foreground-400 mt-1">{answerRate}% answer rate</p>
        </div>
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Missed / Failed</p>
          <p className="text-xl font-bold text-red-600 font-heading">{data.callsMissed}</p>
        </div>
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Bookings Created</p>
          <p className="text-xl font-bold text-foreground-950 font-heading">{data.bookingRequests + data.confirmedBookings}</p>
        </div>
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Escalations</p>
          <p className="text-xl font-bold text-amber-600 font-heading">{data.escalationsCount}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Avg Duration</p>
          <p className="text-lg font-bold text-foreground-950 font-heading">{Math.round(data.averageDurationSeconds / 60)}m {data.averageDurationSeconds % 60}s</p>
        </div>
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Provider Cost</p>
          <p className="text-lg font-bold text-foreground-950 font-heading">{fmtMinor(data.estimatedProviderCostMinor)}</p>
        </div>
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">AI Cost</p>
          <p className="text-lg font-bold text-foreground-950 font-heading">{fmtMinor(data.estimatedAICostMinor)}</p>
        </div>
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Unmatched Callers</p>
          <p className="text-lg font-bold text-foreground-950 font-heading">{data.unmatchedCallers}</p>
        </div>
      </div>

      {/* Call log */}
      <div className="bg-background-50 border border-background-200/70 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-background-200">
          <h3 className="text-sm font-semibold text-foreground-800">Recent Calls</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-background-200 bg-background-100">
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Caller</th>
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Customer</th>
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Started</th>
              <th className="text-right px-4 py-3 font-medium text-foreground-600">Duration</th>
              <th className="text-center px-4 py-3 font-medium text-foreground-600">Outcome</th>
            </tr></thead>
            <tbody>
              {data.calls?.map((c, i) => (
                <tr key={c.id} className={`border-b border-background-100 ${i%2===0?'bg-background-50':''}`}>
                  <td className="px-4 py-3 font-medium text-foreground-800">{c.callerNumber || 'Unknown'}</td>
                  <td className="px-4 py-3 text-foreground-600">{c.matchedCustomerName || '—'}</td>
                  <td className="px-4 py-3 text-foreground-600">{c.startedAt?.slice(0,16) || '—'}</td>
                  <td className="px-4 py-3 text-right text-foreground-600">{Math.round((c.durationSeconds || 0) / 60)}m {(c.durationSeconds || 0) % 60}s</td>
                  <td className="px-4 py-3 text-center"><span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${c.outcome?.includes('booking')?'bg-green-100 text-green-700':c.outcome==='completed'?'bg-blue-100 text-blue-700':c.outcome==='escalated'?'bg-amber-100 text-amber-700':c.outcome==='missed'||c.outcome==='failed'?'bg-red-100 text-red-700':'bg-background-200 text-foreground-600'}`}>{OUTCOME_LABELS[c.outcome || ''] || c.outcome || '—'}</span></td>
                </tr>
              ))}
              {(!data.calls || data.calls.length === 0) && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-foreground-400">No calls in this period</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}