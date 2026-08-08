import { useState, useEffect, useCallback } from 'react';
import { getWorkshopReport } from '@/lib/dataClient';
import type { WorkshopReportData, DatePreset } from '@/types/reports';
import { DATE_PRESET_LABELS } from '@/types/reports';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

const DATE_PRESETS: DatePreset[] = ['today', 'this_week', 'this_month', 'last_month'];

export default function WorkshopReportPage() {
  const [preset, setPreset] = useState<DatePreset>('this_month');
  const [data, setData] = useState<WorkshopReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await getWorkshopReport({ datePreset: preset })); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, [preset]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <ErrorState message="No data available" onRetry={load} />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Workshop Performance</h1>
          <p className="mt-1 text-sm text-foreground-500">Jobs, bay utilisation, and cycle times</p>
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
        <StatCard label="Jobs Opened" value={String(data.jobsOpened)} />
        <StatCard label="Jobs Completed" value={String(data.jobsCompleted)} />
        <StatCard label="Jobs Carried Over" value={String(data.jobsCarriedOver)} />
        <StatCard label="On-Time Completion" value={data.onTimeCompletionPercent > 0 ? `${data.onTimeCompletionPercent}%` : 'No data'} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Bay Utilisation" value={`${data.bayUtilisationPercent}%`} sub={`${data.bookedHours}h booked / ${data.availableHours}h available`} />
        <StatCard label="Avg Active Labour" value={data.averageActiveLabourHours > 0 ? `${data.averageActiveLabourHours}h` : 'No data'} />
        <StatCard label="Waiting Jobs" value={String(data.waitingJobsCount)} />
        <StatCard label="Vehicles Ready" value={String(data.vehiclesReadyCount)} />
      </div>

      <div className="bg-background-50 border border-background-200/70 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-background-200">
          <h3 className="text-sm font-semibold text-foreground-800">Jobs this period</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-background-200 bg-background-100">
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Job #</th>
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Title</th>
              <th className="text-center px-4 py-3 font-medium text-foreground-600">Status</th>
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Opened</th>
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Completed</th>
              <th className="text-right px-4 py-3 font-medium text-foreground-600">Labour (min)</th>
            </tr></thead>
            <tbody>
              {data.jobs?.map((j, i) => (
                <tr key={j.id} className={`border-b border-background-100 ${i%2===0?'bg-background-50':''}`}>
                  <td className="px-4 py-3 font-medium text-foreground-800">{j.jobNumber || '—'}</td>
                  <td className="px-4 py-3 text-foreground-600">{j.title}</td>
                  <td className="px-4 py-3 text-center"><span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${j.status==='completed'?'bg-green-100 text-green-700':j.status==='in_progress'?'bg-blue-100 text-blue-700':'bg-amber-100 text-amber-700'}`}>{j.status}</span></td>
                  <td className="px-4 py-3 text-foreground-600">{j.openedAt?.slice(0,10) || '—'}</td>
                  <td className="px-4 py-3 text-foreground-600">{j.completedAt?.slice(0,10) || '—'}</td>
                  <td className="px-4 py-3 text-right text-foreground-600">{j.totalLabourMinutes || '—'}</td>
                </tr>
              ))}
              {(!data.jobs || data.jobs.length === 0) && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-foreground-400">No jobs in this period</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
      <p className="text-xs text-foreground-500 mb-1">{label}</p>
      <p className="text-xl font-bold text-foreground-950 font-heading">{value}</p>
      {sub && <p className="text-xs text-foreground-400 mt-1">{sub}</p>}
    </div>
  );
}