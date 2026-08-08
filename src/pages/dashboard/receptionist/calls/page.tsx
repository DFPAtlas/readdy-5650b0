import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getReceptionistDashboard } from '@/lib/dataClient';
import type { CallSession } from '@/types';
import { CALL_STATUS_LABELS, CALL_OUTCOME_LABELS } from '@/types';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

export default function ReceptionistCalls() {
  const [calls, setCalls] = useState<CallSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [outcomeFilter, setOutcomeFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const data = await getReceptionistDashboard();
        setCalls(data.recentCalls || []);
        setError(null);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = calls.filter((c) => {
    if (outcomeFilter !== 'all' && c.outcome !== outcomeFilter) return false;
    if (search) {
      const s = search.toLowerCase();
      return (c.callerNumberNormalised || '').includes(s) || (c.summary || '').toLowerCase().includes(s);
    }
    return true;
  });

  const outcomes = Array.from(new Set(calls.filter((c) => c.outcome).map((c) => c.outcome!)));

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Call History</h1>
          <p className="text-sm text-foreground-600 mt-1">View and search all AI receptionist calls</p>
        </div>
        <Link to="/dashboard/receptionist" className="text-sm text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap">
          <i className="ri-arrow-left-line mr-1"></i>Back to Dashboard
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-foreground-400 text-sm"></i>
          <input
            type="text"
            placeholder="Search by number or summary..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-background-200 rounded-lg bg-background-50 text-foreground-900 placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-300"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setOutcomeFilter('all')} className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${outcomeFilter === 'all' ? 'bg-primary-500 text-background-50' : 'bg-background-100 text-foreground-600 hover:bg-background-200'}`}>All</button>
          {outcomes.slice(0, 8).map((o) => (
            <button key={o} onClick={() => setOutcomeFilter(o)} className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${outcomeFilter === o ? 'bg-primary-500 text-background-50' : 'bg-background-100 text-foreground-600 hover:bg-background-200'}`}>{CALL_OUTCOME_LABELS[o] || o}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-background-50">
              <tr className="border-b border-background-200">
                <th className="text-left px-5 py-3 text-xs font-medium text-foreground-500 uppercase">Caller</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-foreground-500 uppercase">Status</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-foreground-500 uppercase">Outcome</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-foreground-500 uppercase">Duration</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-foreground-500 uppercase">Summary</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-foreground-500 uppercase">Date</th>
                <th className="text-right px-5 py-3 text-xs font-medium text-foreground-500 uppercase"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-5 py-12 text-center text-foreground-500">No calls found</td></tr>
              ) : (
                filtered.map((call) => (
                  <tr key={call.id} className="border-b border-background-100 hover:bg-background-50">
                    <td className="px-5 py-3 font-medium text-foreground-900">{call.callerNumberNormalised || 'Unknown'}</td>
                    <td className="px-5 py-3"><span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-background-100 text-foreground-600">{CALL_STATUS_LABELS[call.status] || call.status}</span></td>
                    <td className="px-5 py-3">{call.outcome ? <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-background-100 text-foreground-600">{CALL_OUTCOME_LABELS[call.outcome] || call.outcome}</span> : <span className="text-foreground-400">—</span>}</td>
                    <td className="px-5 py-3 text-foreground-600">{call.durationSeconds ? `${Math.floor(call.durationSeconds / 60)}m ${call.durationSeconds % 60}s` : '—'}</td>
                    <td className="px-5 py-3 text-foreground-600 max-w-xs truncate">{call.summary || '—'}</td>
                    <td className="px-5 py-3 text-foreground-600 whitespace-nowrap">{call.startedAt ? new Date(call.startedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                    <td className="px-5 py-3 text-right">
                      <Link to={`/dashboard/receptionist/calls/${call.id}`} className="text-primary-600 hover:text-primary-700 text-xs font-medium whitespace-nowrap">View Details</Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}