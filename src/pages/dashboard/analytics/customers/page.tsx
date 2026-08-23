import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getCustomerDashboard } from '@/lib/dataClient';
import type { CustomerDashboardData, PeriodPreset } from '@/types/analytics';
import { PERIOD_PRESET_LABELS } from '@/types/analytics';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

const PRESETS: PeriodPreset[] = ['this_month', 'this_quarter', 'this_year'];

function fmtMinor(v: number): string { return `£${(v / 100).toLocaleString('en-GB', { minimumFractionDigits: 2 })}`; }

export default function AnalyticsCustomers() {
  const [preset, setPreset] = useState<PeriodPreset>('this_year');
  const [data, setData] = useState<CustomerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await getCustomerDashboard({ datePreset: preset })); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, [preset]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <ErrorState message="No data available" onRetry={load} />;

  const s = data.summary;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Customer Analytics</h1>
          <p className="mt-1 text-sm text-foreground-500">{data.period.start} – {data.period.end}</p>
        </div>
        <div className="flex items-center gap-2">
          {PRESETS.map(p => (
            <button key={p} onClick={() => setPreset(p)} className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${preset===p?'bg-primary-500 text-background-50':'bg-background-100 text-foreground-600 hover:bg-background-200'}`}>{PERIOD_PRESET_LABELS[p]}</button>
          ))}
          <Link to="/dashboard/analytics" className="text-sm text-foreground-400 hover:text-foreground-600 ml-2"><i className="ri-arrow-left-line"></i> Overview</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <StatCard label="Total Customers" value={String(s.totalCustomers)} color="text-foreground-950" />
        <StatCard label="New (Period)" value={String(s.newCustomers)} color="text-green-700" />
        <StatCard label="Returning" value={String(s.returningCustomers)} color="text-foreground-800" />
        <StatCard label="One-Visit" value={String(s.oneVisitCustomers)} color="text-amber-600" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <StatCard label="Avg Customer Value" value={fmtMinor(s.averageCustomerValueMinor)} color="text-foreground-950" />
        <StatCard label="Reminder Conversion" value={`${s.reminderConversionRate}%`} color="text-foreground-800" />
        <StatCard label="Dormant Customers" value={String(s.dormantCustomers)} color="text-red-600" />
        <StatCard label="Opt-Outs" value={String(s.communicationOptOuts)} color="text-foreground-700" />
      </div>

      {/* Customer list */}
      <div className="bg-background-50 border border-background-200/70 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-background-200">
          <h3 className="text-sm font-semibold text-foreground-800">Top Customers by Spend</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-background-200 bg-background-100">
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Customer</th>
              <th className="text-right px-4 py-3 font-medium text-foreground-600">Visits</th>
              <th className="text-right px-4 py-3 font-medium text-foreground-600">Total Spent</th>
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Last Visit</th>
            </tr></thead>
            <tbody>
              {data.customers.map((c, i) => (
                <tr key={c.id} className={`border-b border-background-100 ${i%2===0?'bg-background-50':''}`}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground-800">{c.name}</p>
                    {c.email && <p className="text-xs text-foreground-400">{c.email}</p>}
                  </td>
                  <td className="px-4 py-3 text-right text-foreground-700">{c.visitCount}</td>
                  <td className="px-4 py-3 text-right font-medium text-foreground-800">{fmtMinor(c.totalSpentMinor)}</td>
                  <td className="px-4 py-3 text-foreground-600">{c.lastVisit?.slice(0,10) || '—'}</td>
                </tr>
              ))}
              {data.customers.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-sm text-foreground-400">No customers found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
      <p className="text-xs text-foreground-500 mb-1">{label}</p>
      <p className={`text-xl font-bold font-heading ${color}`}>{value}</p>
    </div>
  );
}