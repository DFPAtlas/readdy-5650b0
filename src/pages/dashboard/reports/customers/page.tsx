import { useState, useEffect, useCallback } from 'react';
import { getCustomerReport } from '@/lib/dataClient';
import type { CustomerReportData, DatePreset } from '@/types/reports';
import { DATE_PRESET_LABELS } from '@/types/reports';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

const DATE_PRESETS: DatePreset[] = ['this_month', 'this_quarter', 'this_year'];

function fmtMinor(v: number): string { return `£${(v / 100).toLocaleString('en-GB', { minimumFractionDigits: 2 })}`; }

export default function CustomerReportPage() {
  const [preset, setPreset] = useState<DatePreset>('this_year');
  const [data, setData] = useState<CustomerReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<'overview' | 'list'>('overview');

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await getCustomerReport({ datePreset: preset })); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, [preset]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <ErrorState message="No data available" onRetry={load} />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Customer Insights</h1>
          <p className="mt-1 text-sm text-foreground-500">Retention, spending patterns, and service needs</p>
        </div>
        <div className="flex items-center gap-2">
          {DATE_PRESETS.map(p => (
            <button key={p} onClick={() => setPreset(p)} className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${preset===p?'bg-primary-500 text-background-50':'bg-background-100 text-foreground-600 hover:bg-background-200'}`}>
              {DATE_PRESET_LABELS[p]}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-1 mb-6 p-1 bg-background-100 rounded-full w-fit">
        {(['overview','list'] as const).map(t => (
          <button key={t} onClick={()=>setTab(t)} className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${tab===t?'bg-background-50 text-foreground-900 shadow-sm':'text-foreground-500 hover:text-foreground-700'}`}>
            {t==='overview'?'Overview':'Customer List'}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard label="Active Customers" value={String(data.activeCustomers)} />
            <StatCard label="New Customers" value={String(data.newCustomers)} />
            <StatCard label="Returning" value={String(data.returningCustomers)} />
            <StatCard label="Repeat Visit Rate" value={`${data.repeatVisitRate}%`} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard label="Avg Customer Value" value={fmtMinor(data.averageCustomerValueMinor)} />
            <StatCard label="Avg Vehicle Value" value={fmtMinor(data.averageVehicleValueMinor)} />
            <StatCard label="Portal Adoption" value={`${data.portalAdoption}%`} />
            <StatCard label="Communication Opt-outs" value={String(data.communicationOptOuts)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <StatCard label="Outstanding Balances" value={String(data.customersWithOutstanding)} />
            <StatCard label="MOT Due" value={String(data.customersMotDue)} />
            <StatCard label="Service Due" value={String(data.customersServiceDue)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard label="One-Visit Customers" value={String(data.oneVisitCustomers)} />
            <StatCard label="Dormant Customers" value={String(data.dormantCustomers)} />
            <StatCard label="Reminder → Booking" value={`${data.reminderToBookingRate}%`} />
          </div>
        </>
      )}

      {tab === 'list' && (
        <div className="bg-background-50 border border-background-200/70 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-background-200 bg-background-100">
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Customer</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">Visits</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">Total Spent</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Last Visit</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">Vehicles</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">Outstanding</th>
                <th className="text-center px-4 py-3 font-medium text-foreground-600">Portal</th>
              </tr></thead>
              <tbody>
                {data.customers?.map((c, i) => (
                  <tr key={c.id} className={`border-b border-background-100 ${i%2===0?'bg-background-50':''}`}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground-800">{c.name}</p>
                      {(c.email || c.phone) && <p className="text-xs text-foreground-400">{c.email || c.phone}</p>}
                    </td>
                    <td className="px-4 py-3 text-right text-foreground-700">{c.visitCount}</td>
                    <td className="px-4 py-3 text-right font-medium text-foreground-800">{fmtMinor(c.totalSpentMinor)}</td>
                    <td className="px-4 py-3 text-foreground-600">{c.lastVisit?.slice(0,10) || '—'}</td>
                    <td className="px-4 py-3 text-right text-foreground-600">{c.vehicleCount}</td>
                    <td className="px-4 py-3 text-right text-foreground-700">{fmtMinor(c.outstandingBalanceMinor)}</td>
                    <td className="px-4 py-3 text-center">{c.portalActive ? <i className="ri-check-line text-green-600"></i> : <i className="ri-close-line text-foreground-300"></i>}</td>
                  </tr>
                ))}
                {(!data.customers || data.customers.length === 0) && (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-foreground-400">No customers found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
      <p className="text-xs text-foreground-500 mb-1">{label}</p>
      <p className="text-xl font-bold text-foreground-950 font-heading">{value}</p>
    </div>
  );
}