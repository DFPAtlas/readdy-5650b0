import { useState, useEffect, useCallback } from 'react';
import { getFinancialReport } from '@/lib/dataClient';
import type { FinancialReportData, DatePreset } from '@/types/reports';
import { DATE_PRESET_LABELS } from '@/types/reports';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

const DATE_PRESETS: DatePreset[] = ['this_month', 'last_month', 'this_quarter', 'this_year'];

function fmtMinor(v: number): string { return `£${(v / 100).toLocaleString('en-GB', { minimumFractionDigits: 2 })}`; }

export default function FinancialReportPage() {
  const [preset, setPreset] = useState<DatePreset>('this_month');
  const [comparison, setComparison] = useState(false);
  const [data, setData] = useState<FinancialReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<'overview' | 'invoices' | 'trend'>('overview');

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await getFinancialReport({ datePreset: preset, comparisonEnabled: comparison })); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, [preset, comparison]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <ErrorState message="No data available" onRetry={load} />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Financial Performance</h1>
          <p className="mt-1 text-sm text-foreground-500">Revenue, payments, and outstanding balances</p>
        </div>
        <div className="flex items-center gap-2">
          {DATE_PRESETS.map(p => (
            <button key={p} onClick={() => setPreset(p)} className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${preset===p?'bg-primary-500 text-background-50':'bg-background-100 text-foreground-600 hover:bg-background-200'}`}>
              {DATE_PRESET_LABELS[p]}
            </button>
          ))}
          <button onClick={() => setComparison(!comparison)} className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap ${comparison?'bg-accent-500 text-background-50':'bg-background-100 text-foreground-600 hover:bg-background-200'}`}>
            <i className={comparison?'ri-checkbox-circle-fill':'ri-checkbox-blank-circle-line'}></i> Compare
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 p-1 bg-background-100 rounded-full w-fit">
        {(['overview','invoices','trend'] as const).map(t => (
          <button key={t} onClick={()=>setTab(t)} className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${tab===t?'bg-background-50 text-foreground-900 shadow-sm':'text-foreground-500 hover:text-foreground-700'}`}>
            {t==='overview'?'Overview':t==='invoices'?'Invoices':'Monthly Trend'}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard label="Net Invoice Value" value={fmtMinor(data.netInvoiceValue)} sub="Excludes drafts, void invoices, and VAT" />
            <StatCard label="VAT Charged" value={fmtMinor(data.vatCharged)} sub="Output VAT on issued invoices" />
            <StatCard label="Gross Invoice Value" value={fmtMinor(data.grossInvoiceValue)} sub="Net + VAT, excluding drafts and voids" />
            <StatCard label="Payments Received" value={fmtMinor(data.paymentsReceived)} sub="Cash collected in this period" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard label="Outstanding Balance" value={fmtMinor(data.outstandingBalances)} sub="All unpaid issued invoices" />
            <StatCard label="Overdue Balance" value={fmtMinor(data.overdueBalances)} sub="Past due date" />
            <StatCard label="Avg Invoice Value" value={fmtMinor(data.averageInvoiceValue)} sub="Average gross per invoice" />
            <StatCard label="Invoices" value={`${data.paidInvoices} paid / ${data.unpaidInvoices} unpaid`} sub="Excluding drafts and voids" />
          </div>

          {data.comparison && (
            <div className="p-5 bg-background-50 border border-background-200/70 rounded-lg mb-8">
              <h3 className="text-sm font-semibold text-foreground-800 mb-3">Period Comparison</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <CompRow label="Net Revenue" current={fmtMinor(data.netInvoiceValue)} prev={fmtMinor(data.comparison.netInvoiceValue)} delta={data.comparison.netInvoiceValueDelta} />
                <CompRow label="Gross Revenue" current={fmtMinor(data.grossInvoiceValue)} prev={fmtMinor(data.comparison.grossInvoiceValue)} delta={data.comparison.grossInvoiceValueDelta} />
                <CompRow label="Payments" current={fmtMinor(data.paymentsReceived)} prev={fmtMinor(data.comparison.paymentsReceived)} delta={data.comparison.paymentsReceivedDelta} />
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'invoices' && (
        <div className="bg-background-50 border border-background-200/70 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-background-200 bg-background-100">
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Invoice #</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Customer</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Issue Date</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">Net</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">VAT</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">Gross</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">Paid</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">Balance</th>
                <th className="text-center px-4 py-3 font-medium text-foreground-600">Status</th>
              </tr></thead>
              <tbody>
                {data.invoices?.map((inv, i) => (
                  <tr key={inv.id} className={`border-b border-background-100 ${i%2===0?'bg-background-50':''}`}>
                    <td className="px-4 py-3 font-medium text-foreground-800">{inv.invoiceNumber}</td>
                    <td className="px-4 py-3 text-foreground-600">{inv.customerName || '—'}</td>
                    <td className="px-4 py-3 text-foreground-600">{inv.issueDate?.slice(0,10) || '—'}</td>
                    <td className="px-4 py-3 text-right text-foreground-700">{fmtMinor(inv.netTotalMinor)}</td>
                    <td className="px-4 py-3 text-right text-foreground-700">{fmtMinor(inv.vatTotalMinor)}</td>
                    <td className="px-4 py-3 text-right font-medium text-foreground-800">{fmtMinor(inv.grossTotalMinor)}</td>
                    <td className="px-4 py-3 text-right text-green-700">{fmtMinor(inv.amountPaidMinor)}</td>
                    <td className="px-4 py-3 text-right text-foreground-700">{fmtMinor(inv.balanceDueMinor)}</td>
                    <td className="px-4 py-3 text-center"><span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${inv.status==='paid'?'bg-green-100 text-green-700':inv.status==='overdue'?'bg-red-100 text-red-700':inv.status==='voided'?'bg-background-200 text-foreground-500':'bg-amber-100 text-amber-700'}`}>{inv.status}</span></td>
                  </tr>
                ))}
                {(!data.invoices || data.invoices.length === 0) && (
                  <tr><td colSpan={9} className="px-4 py-8 text-center text-sm text-foreground-400">No invoices in this period</td></tr>
                )}
              </tbody>
            </table>
          </div>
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
              </tr></thead>
              <tbody>
                {data.monthlyTrend?.map((m, i) => (
                  <tr key={m.month} className={`border-b border-background-100 ${i%2===0?'bg-background-50':''}`}>
                    <td className="px-4 py-3 font-medium text-foreground-800">{m.month}</td>
                    <td className="px-4 py-3 text-right text-foreground-700">{fmtMinor(m.net)}</td>
                    <td className="px-4 py-3 text-right text-foreground-700">{fmtMinor(m.gross)}</td>
                    <td className="px-4 py-3 text-right text-green-700">{fmtMinor(m.payments)}</td>
                  </tr>
                ))}
                {(!data.monthlyTrend || data.monthlyTrend.length === 0) && (
                  <tr><td colSpan={4} className="px-4 py-8 text-center text-sm text-foreground-400">No data available</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
      <p className="text-xs text-foreground-500 mb-1">{label}</p>
      <p className="text-xl font-bold text-foreground-950 font-heading">{value}</p>
      <p className="text-xs text-foreground-400 mt-1">{sub}</p>
    </div>
  );
}

function CompRow({ label, current, prev, delta }: { label: string; current: string; prev: string; delta: number }) {
  return (
    <div>
      <p className="text-xs text-foreground-500 mb-1">{label}</p>
      <div className="flex items-baseline gap-2">
        <span className="text-sm font-semibold text-foreground-900">{current}</span>
        <span className="text-xs text-foreground-400">was {prev}</span>
        <span className={`text-xs font-medium ${delta>=0?'text-green-600':'text-red-600'}`}>
          {delta>=0?'+':''}{delta}%
        </span>
      </div>
    </div>
  );
}