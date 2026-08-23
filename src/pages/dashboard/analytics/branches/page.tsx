import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getBranchComparison } from '@/lib/dataClient';
import type { BranchComparisonData, PeriodPreset } from '@/types/analytics';
import { PERIOD_PRESET_LABELS } from '@/types/analytics';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

const PRESETS: PeriodPreset[] = ['this_month', 'last_month', 'this_quarter', 'this_year'];

function fmtMinor(v: number): string { return `£${(v / 100).toLocaleString('en-GB', { minimumFractionDigits: 2 })}`; }

export default function AnalyticsBranches() {
  const { user } = useAuth();
  const [preset, setPreset] = useState<PeriodPreset>('this_month');
  const [data, setData] = useState<BranchComparisonData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await getBranchComparison({ datePreset: preset })); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, [preset]);

  useEffect(() => { load(); }, [load]);

  const canSee = user?.role && ['owner', 'manager'].includes(user.role);

  if (!canSee) return <ErrorState message="Branch comparison requires owner or manager permissions." />;
  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <ErrorState message="No data available" onRetry={load} />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Branch Comparison</h1>
          <p className="mt-1 text-sm text-foreground-500">{data.period.start} – {data.period.end}</p>
        </div>
        <div className="flex items-center gap-2">
          {PRESETS.map(p => (
            <button key={p} onClick={() => setPreset(p)} className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${preset===p?'bg-primary-500 text-background-50':'bg-background-100 text-foreground-600 hover:bg-background-200'}`}>{PERIOD_PRESET_LABELS[p]}</button>
          ))}
          <Link to="/dashboard/analytics" className="text-sm text-foreground-400 hover:text-foreground-600 ml-2"><i className="ri-arrow-left-line"></i> Overview</Link>
        </div>
      </div>

      {data.branches.length === 0 ? (
        <div className="p-8 text-center bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-sm text-foreground-500">No active branches found. Branches are available for multi-site garage groups.</p>
        </div>
      ) : (
        <div className="bg-background-50 border border-background-200/70 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-background-200 bg-background-100">
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Branch</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">Bookings</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">Completed</th>
                {data.canSeeFinance && <th className="text-right px-4 py-3 font-medium text-foreground-600">Invoice Value</th>}
                {data.canSeeFinance && <th className="text-right px-4 py-3 font-medium text-foreground-600">Paid</th>}
                {data.canSeeFinance && <th className="text-right px-4 py-3 font-medium text-foreground-600">Avg Invoice</th>}
                <th className="text-right px-4 py-3 font-medium text-foreground-600">Quote Conv.</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">Utilisation</th>
                {data.canSeeFinance && <th className="text-right px-4 py-3 font-medium text-foreground-600">Outstanding</th>}
              </tr></thead>
              <tbody>
                {data.branches.map((b, i) => (
                  <tr key={b.branchId} className={`border-b border-background-100 ${i%2===0?'bg-background-50':''}`}>
                    <td className="px-4 py-3 font-medium text-foreground-800">{b.branchName}</td>
                    <td className="px-4 py-3 text-right text-foreground-700">{b.bookings}</td>
                    <td className="px-4 py-3 text-right text-foreground-700">{b.completedJobs}</td>
                    {data.canSeeFinance && <td className="px-4 py-3 text-right text-foreground-700">{b.invoiceValueMinor !== null ? fmtMinor(b.invoiceValueMinor) : '—'}</td>}
                    {data.canSeeFinance && <td className="px-4 py-3 text-right text-green-700">{b.paidValueMinor !== null ? fmtMinor(b.paidValueMinor) : '—'}</td>}
                    {data.canSeeFinance && <td className="px-4 py-3 text-right text-foreground-600">{b.averageInvoiceMinor !== null ? fmtMinor(b.averageInvoiceMinor) : '—'}</td>}
                    <td className="px-4 py-3 text-right text-foreground-700">{b.quoteConversion}%</td>
                    <td className="px-4 py-3 text-right text-foreground-700">{b.utilisationPercent}%</td>
                    {data.canSeeFinance && <td className="px-4 py-3 text-right text-foreground-700">{b.outstandingMinor !== null ? fmtMinor(b.outstandingMinor) : '—'}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <p className="text-xs text-foreground-400 mt-4">{data.note}</p>
    </div>
  );
}