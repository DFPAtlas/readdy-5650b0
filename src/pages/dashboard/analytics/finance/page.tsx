import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getFinanceDashboard } from '@/lib/dataClient';
import type { FinanceDashboardData, PeriodPreset } from '@/types/analytics';
import { PERIOD_PRESET_LABELS } from '@/types/analytics';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

const PRESETS: PeriodPreset[] = ['this_month', 'last_month', 'this_quarter', 'this_year'];

function fmtMinor(v: number): string { return `£${(v / 100).toLocaleString('en-GB', { minimumFractionDigits: 2 })}`; }

export default function AnalyticsFinance() {
  const { user } = useAuth();
  const [preset, setPreset] = useState<PeriodPreset>('this_month');
  const [data, setData] = useState<FinanceDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<'overview' | 'ageing' | 'trend' | 'invoices'>('overview');

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await getFinanceDashboard({ datePreset: preset })); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, [preset]);

  useEffect(() => { load(); }, [load]);

  const canSee = user?.role && ['owner', 'manager', 'accountant'].includes(user.role);

  if (!canSee) return <ErrorState message="Finance data requires owner, manager, or accountant permissions." />;
  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <ErrorState message="No data available" onRetry={load} />;

  const s = data.summary;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Finance Analytics</h1>
          <p className="mt-1 text-sm text-foreground-500">{data.period.start} – {data.period.end}</p>
        </div>
        <div className="flex items-center gap-2">
          {PRESETS.map(p => (
            <button key={p} onClick={() => setPreset(p)} className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${preset===p?'bg-primary-500 text-background-50':'bg-background-100 text-foreground-600 hover:bg-background-200'}`}>{PERIOD_PRESET_LABELS[p]}</button>
          ))}
          <Link to="/dashboard/analytics" className="text-sm text-foreground-400 hover:text-foreground-600 ml-2"><i className="ri-arrow-left-line"></i> Overview</Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 p-1 bg-background-100 rounded-full w-fit">
        {(['overview','ageing','trend','invoices'] as const).map(t => (
          <button key={t} onClick={()=>setTab(t)} className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${tab===t?'bg-background-50 text-foreground-900 shadow-sm':'text-foreground-500 hover:text-foreground-700'}`}>
            {t==='overview'?'Overview':t==='ageing'?'Ageing':t==='trend'?'Trend':'Invoices'}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
            <StatCard label="Issued Invoice Value" value={fmtMinor(s.issuedInvoiceValueMinor)} sub={`${s.totalCount} invoices`} color="text-foreground-950" />
            <StatCard label="Net Revenue" value={fmtMinor(s.netInvoiceValueMinor)} sub="Excluding VAT" color="text-foreground-950" />
            <StatCard label="VAT Charged" value={fmtMinor(s.vatChargedMinor)} sub="Output VAT" color="text-foreground-700" />
            <StatCard label="Payments Received" value={fmtMinor(s.paymentsReceivedMinor)} sub={`${s.paidCount} paid`} color="text-green-700" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
            <StatCard label="Outstanding" value={fmtMinor(s.outstandingBalanceMinor)} color="text-amber-600" />
            <StatCard label="Refunded" value={fmtMinor(s.refundedValueMinor)} sub={`${s.creditNoteCount} credit notes`} color="text-red-600" />
            <StatCard label="Avg Invoice" value={fmtMinor(s.averageInvoiceMinor)} color="text-foreground-800" />
            <StatCard label="Gross Margin" value={`${s.marginPercent}%`} sub={fmtMinor(s.grossMarginMinor)} color={s.marginPercent >= 30 ? 'text-green-700' : 'text-amber-600'} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <StatCard label="Labour Sales" value={fmtMinor(s.labourSalesMinor)} color="text-foreground-700" />
            <StatCard label="Parts Sales" value={fmtMinor(s.partsSalesMinor)} color="text-foreground-700" />
            <StatCard label="Parts Cost" value={fmtMinor(s.partsCostMinor)} color="text-foreground-700" />
          </div>

          {/* Xero sync card */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-foreground-500 mb-1">Xero Pending</p>
                  <p className="text-lg font-bold text-amber-600 font-heading">{data.xeroSync.pendingItems}</p>
                </div>
                <Link to="/dashboard/finance/sync" className="text-xs text-accent-600 hover:text-accent-700 font-medium">Sync Centre <i className="ri-arrow-right-line"></i></Link>
              </div>
            </div>
            <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-foreground-500 mb-1">Reconciliation Issues</p>
                  <p className="text-lg font-bold text-red-600 font-heading">{data.xeroSync.openReconciliationIssues}</p>
                </div>
                <Link to="/dashboard/accounting-sync/reconciliation" className="text-xs text-accent-600 hover:text-accent-700 font-medium">Resolve <i className="ri-arrow-right-line"></i></Link>
              </div>
            </div>
          </div>

          <p className="text-xs text-foreground-400 mt-4">{data.disclaimer}</p>
        </>
      )}

      {tab === 'ageing' && (
        <div className="space-y-3">
          {[
            { label: 'Current', value: data.ageing.currentMinor, color: 'text-green-700', bg: 'bg-green-50' },
            { label: '1–30 Days', value: data.ageing.days1to30Minor, color: 'text-amber-700', bg: 'bg-amber-50' },
            { label: '31–60 Days', value: data.ageing.days31to60Minor, color: 'text-orange-700', bg: 'bg-orange-50' },
            { label: '61–90 Days', value: data.ageing.days61to90Minor, color: 'text-red-600', bg: 'bg-red-50' },
            { label: '90+ Days', value: data.ageing.days90PlusMinor, color: 'text-red-700', bg: 'bg-red-50' },
          ].map(band => (
            <div key={band.label} className={`flex items-center justify-between p-4 rounded-lg ${band.bg} border border-background-200/70`}>
              <span className="text-sm font-medium text-foreground-700">{band.label}</span>
              <span className={`text-lg font-bold font-heading ${band.color}`}>{fmtMinor(band.value)}</span>
            </div>
          ))}
        </div>
      )}

      {tab === 'trend' && (
        <div className="bg-background-50 border border-background-200/70 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-background-200 bg-background-100">
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Month</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">Net Revenue</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">Gross Revenue</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">Payments</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">Invoices</th>
              </tr></thead>
              <tbody>
                {data.monthlyTrend.map((m, i) => (
                  <tr key={m.month} className={`border-b border-background-100 ${i%2===0?'bg-background-50':''}`}>
                    <td className="px-4 py-3 font-medium text-foreground-800">{m.month}</td>
                    <td className="px-4 py-3 text-right text-foreground-700">{fmtMinor(m.netRevenueMinor)}</td>
                    <td className="px-4 py-3 text-right text-foreground-700">{fmtMinor(m.grossRevenueMinor)}</td>
                    <td className="px-4 py-3 text-right text-green-700">{fmtMinor(m.paymentsMinor)}</td>
                    <td className="px-4 py-3 text-right text-foreground-600">{m.invoiceCount}</td>
                  </tr>
                ))}
                {data.monthlyTrend.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-foreground-400">No data</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'invoices' && (
        <div className="bg-background-50 border border-background-200/70 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-background-200 bg-background-100">
                <th className="text-left px-4 py-3 font-medium text-foreground-600">#</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Customer</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Issue</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">Gross</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">Paid</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">Balance</th>
                <th className="text-center px-4 py-3 font-medium text-foreground-600">Status</th>
              </tr></thead>
              <tbody>
                {data.invoices.map((inv, i) => (
                  <tr key={inv.id} className={`border-b border-background-100 ${i%2===0?'bg-background-50':''}`}>
                    <td className="px-4 py-3 font-medium text-foreground-800">{inv.invoiceNumber}</td>
                    <td className="px-4 py-3 text-foreground-600">{inv.customerName || '—'}</td>
                    <td className="px-4 py-3 text-foreground-600">{inv.issueDate?.slice(0,10) || '—'}</td>
                    <td className="px-4 py-3 text-right text-foreground-700">{fmtMinor(inv.grossTotalMinor)}</td>
                    <td className="px-4 py-3 text-right text-green-700">{fmtMinor(inv.amountPaidMinor)}</td>
                    <td className="px-4 py-3 text-right text-foreground-700">{fmtMinor(inv.balanceDueMinor)}</td>
                    <td className="px-4 py-3 text-center"><span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${inv.status==='paid'?'bg-green-100 text-green-700':inv.status==='overdue'?'bg-red-100 text-red-700':'bg-amber-100 text-amber-700'}`}>{inv.status}</span></td>
                  </tr>
                ))}
                {data.invoices.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-foreground-400">No invoices</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, sub, color }: { label: string; value: string; sub?: string; color: string }) {
  return (
    <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
      <p className="text-xs text-foreground-500 mb-1">{label}</p>
      <p className={`text-xl font-bold font-heading ${color}`}>{value}</p>
      {sub && <p className="text-xs text-foreground-400 mt-1">{sub}</p>}
    </div>
  );
}