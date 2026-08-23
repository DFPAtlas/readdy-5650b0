import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getWorkshopDashboard } from '@/lib/dataClient';
import type { WorkshopDashboardData, PeriodPreset } from '@/types/analytics';
import { PERIOD_PRESET_LABELS } from '@/types/analytics';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

const PRESETS: PeriodPreset[] = ['today', 'this_week', 'this_month'];

export default function AnalyticsWorkshop() {
  const [preset, setPreset] = useState<PeriodPreset>('today');
  const [data, setData] = useState<WorkshopDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await getWorkshopDashboard({ datePreset: preset })); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, [preset]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <ErrorState message="No data available" onRetry={load} />;

  const sc = data.statusCounts;

  const statusCards = [
    { label: 'Booked Today', value: sc.bookedToday, color: 'text-foreground-950', to: '/dashboard/workshop/bookings' },
    { label: 'Checked In', value: sc.checkedIn, color: 'text-blue-700', to: '/dashboard/workshop' },
    { label: 'In Progress', value: sc.inProgress, color: 'text-amber-600', to: '/dashboard/jobs' },
    { label: 'Awaiting Parts', value: sc.awaitingParts, color: 'text-orange-600', to: '/dashboard/jobs' },
    { label: 'Awaiting Approval', value: sc.awaitingApproval, color: 'text-purple-600', to: '/dashboard/jobs' },
    { label: 'Overdue', value: sc.overdue, color: 'text-red-600', to: '/dashboard/jobs' },
    { label: 'Ready for Collection', value: sc.readyForCollection, color: 'text-green-600', to: '/dashboard/jobs' },
    { label: 'Completed Today', value: sc.completedToday, color: 'text-emerald-600', to: '/dashboard/jobs' },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Workshop Analytics</h1>
          <p className="mt-1 text-sm text-foreground-500">{data.period.start} – {data.period.end}</p>
        </div>
        <div className="flex items-center gap-2">
          {PRESETS.map(p => (
            <button key={p} onClick={() => setPreset(p)} className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${preset===p?'bg-primary-500 text-background-50':'bg-background-100 text-foreground-600 hover:bg-background-200'}`}>{PERIOD_PRESET_LABELS[p]}</button>
          ))}
          <Link to="/dashboard/analytics" className="text-sm text-foreground-400 hover:text-foreground-600 ml-2"><i className="ri-arrow-left-line"></i> Overview</Link>
        </div>
      </div>

      {/* Status grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3 mb-8">
        {statusCards.map(c => (
          <Link key={c.label} to={c.to} className="p-4 bg-background-50 border border-background-200/70 rounded-lg hover:border-background-300 transition-colors cursor-pointer">
            <p className="text-xs text-foreground-500 mb-1">{c.label}</p>
            <p className={`text-2xl font-bold font-heading ${c.color}`}>{c.value}</p>
          </Link>
        ))}
      </div>

      {/* Metrics row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        <StatCard label="Bay Utilisation" value={`${data.bayUtilisationPercent}%`} sub={`${data.bookedHours}h booked / ${data.availableHours}h available`} />
        <StatCard label="Avg Cycle Time" value={data.averageCycleHours > 0 ? `${data.averageCycleHours}h` : 'No data'} sub="Created to completed" />
        <StatCard label="Jobs Opened" value={String(data.jobsOpened)} sub="In this period" />
        <StatCard label="Jobs Completed" value={String(data.jobsCompleted)} sub="In this period" />
      </div>

      {/* Job list */}
      <div className="bg-background-50 border border-background-200/70 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-background-200">
          <h3 className="text-sm font-semibold text-foreground-800">Recent Jobs</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-background-200 bg-background-100">
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Job #</th>
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Title</th>
              <th className="text-center px-4 py-3 font-medium text-foreground-600">Status</th>
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Opened</th>
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Completed</th>
            </tr></thead>
            <tbody>
              {data.jobs.map((j, i) => (
                <tr key={j.id} className={`border-b border-background-100 ${i%2===0?'bg-background-50':''}`}>
                  <td className="px-4 py-3 font-medium text-foreground-800">{j.jobNumber || '—'}</td>
                  <td className="px-4 py-3 text-foreground-600">{j.title}</td>
                  <td className="px-4 py-3 text-center"><span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${j.status==='completed'?'bg-green-100 text-green-700':j.status==='in_progress'?'bg-blue-100 text-blue-700':'bg-amber-100 text-amber-700'}`}>{j.status}</span></td>
                  <td className="px-4 py-3 text-foreground-600">{j.openedAt?.slice(0,10) || '—'}</td>
                  <td className="px-4 py-3 text-foreground-600">{j.completedAt?.slice(0,10) || '—'}</td>
                </tr>
              ))}
              {data.jobs.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-foreground-400">No jobs in this period</td></tr>}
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