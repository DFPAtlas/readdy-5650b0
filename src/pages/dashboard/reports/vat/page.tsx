import { useState, useEffect, useCallback } from 'react';
import { getVATReport } from '@/lib/dataClient';
import type { VATReportData, DatePreset } from '@/types/reports';
import { DATE_PRESET_LABELS } from '@/types/reports';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

const DATE_PRESETS: DatePreset[] = ['this_month', 'last_month', 'this_quarter', 'this_year'];

function fmtMinor(v: number): string { return `£${(v / 100).toLocaleString('en-GB', { minimumFractionDigits: 2 })}`; }
function vatRateLabel(bp: number): string { return bp === 2000 ? '20%' : bp === 500 ? '5%' : '0%'; }

export default function VATReportPage() {
  const [preset, setPreset] = useState<DatePreset>('this_quarter');
  const [data, setData] = useState<VATReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<'summary' | 'invoices'>('summary');

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await getVATReport({ datePreset: preset })); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, [preset]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <ErrorState message="No data available" onRetry={load} />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">VAT Summary</h1>
          <p className="mt-1 text-sm text-foreground-500">
            {data.garageVatRegistered ? `VAT Reg: ${data.vatNumber || 'Not set'}` : 'Not VAT registered'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {DATE_PRESETS.map(p => (
            <button key={p} onClick={() => setPreset(p)} className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${preset===p?'bg-primary-500 text-background-50':'bg-background-100 text-foreground-600 hover:bg-background-200'}`}>
              {DATE_PRESET_LABELS[p]}
            </button>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      {!data.garageVatRegistered && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-sm text-amber-800"><strong>Not VAT registered.</strong> This report shows non-VAT sales summaries. Any invoice containing VAT should be reviewed.</p>
        </div>
      )}
      {data.dataQualityWarnings?.map((w, i) => (
        <div key={i} className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-700">{w}</div>
      ))}

      {/* Tabs */}
      <div className="flex gap-1 mb-6 p-1 bg-background-100 rounded-full w-fit">
        {(['summary','invoices'] as const).map(t => (
          <button key={t} onClick={()=>setTab(t)} className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${tab===t?'bg-background-50 text-foreground-900 shadow-sm':'text-foreground-500 hover:text-foreground-700'}`}>
            {t==='summary'?'VAT Summary':'Included Invoices'}
          </button>
        ))}
      </div>

      {tab === 'summary' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
              <p className="text-xs text-foreground-500 mb-1">Total Net Sales</p>
              <p className="text-xl font-bold text-foreground-950 font-heading">{fmtMinor(data.netSalesByRate.reduce((s,r)=>s+r.netTotalMinor,0))}</p>
            </div>
            <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
              <p className="text-xs text-foreground-500 mb-1">Total Output VAT</p>
              <p className="text-xl font-bold text-foreground-950 font-heading">{fmtMinor(data.totalOutputVAT)}</p>
            </div>
            <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
              <p className="text-xs text-foreground-500 mb-1">Total Gross Sales</p>
              <p className="text-xl font-bold text-foreground-950 font-heading">{fmtMinor(data.netSalesByRate.reduce((s,r)=>s+r.grossTotalMinor,0))}</p>
            </div>
            <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
              <p className="text-xs text-foreground-500 mb-1">Transactions (No VAT)</p>
              <p className="text-xl font-bold text-foreground-950 font-heading">{data.transactionsWithoutVAT}</p>
            </div>
          </div>

          <div className="bg-background-50 border border-background-200/70 rounded-lg overflow-hidden mb-8">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-background-200 bg-background-100">
                  <th className="text-left px-4 py-3 font-medium text-foreground-600">VAT Rate</th>
                  <th className="text-right px-4 py-3 font-medium text-foreground-600">Net Sales</th>
                  <th className="text-right px-4 py-3 font-medium text-foreground-600">Output VAT</th>
                  <th className="text-right px-4 py-3 font-medium text-foreground-600">Gross Sales</th>
                  <th className="text-right px-4 py-3 font-medium text-foreground-600">Transactions</th>
                </tr></thead>
                <tbody>
                  {data.netSalesByRate.map((r, i) => (
                    <tr key={r.vatRateBasisPoints} className={`border-b border-background-100 ${i%2===0?'bg-background-50':''}`}>
                      <td className="px-4 py-3 font-medium text-foreground-800">{vatRateLabel(r.vatRateBasisPoints)}</td>
                      <td className="px-4 py-3 text-right text-foreground-700">{fmtMinor(r.netTotalMinor)}</td>
                      <td className="px-4 py-3 text-right text-foreground-700">{fmtMinor(r.vatTotalMinor)}</td>
                      <td className="px-4 py-3 text-right font-medium text-foreground-800">{fmtMinor(r.grossTotalMinor)}</td>
                      <td className="px-4 py-3 text-right text-foreground-600">{r.transactionCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-5 bg-background-50 border border-background-200/70 rounded-lg">
            <p className="text-sm text-foreground-600 italic">
              This report is a summary of GarageFlow records and should be reviewed by the garage or its accountant before submission.
            </p>
          </div>
        </>
      )}

      {tab === 'invoices' && (
        <div className="bg-background-50 border border-background-200/70 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-background-200 bg-background-100">
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Invoice #</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Issue Date</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">Net</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">VAT</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">Gross</th>
                <th className="text-center px-4 py-3 font-medium text-foreground-600">VAT Rate</th>
              </tr></thead>
              <tbody>
                {data.includedInvoices?.map((inv, i) => (
                  <tr key={inv.id} className={`border-b border-background-100 ${i%2===0?'bg-background-50':''}`}>
                    <td className="px-4 py-3 font-medium text-foreground-800">{inv.invoiceNumber}</td>
                    <td className="px-4 py-3 text-foreground-600">{inv.issueDate?.slice(0,10) || '—'}</td>
                    <td className="px-4 py-3 text-right text-foreground-700">{fmtMinor(inv.netTotalMinor)}</td>
                    <td className="px-4 py-3 text-right text-foreground-700">{fmtMinor(inv.vatTotalMinor)}</td>
                    <td className="px-4 py-3 text-right font-medium text-foreground-800">{fmtMinor(inv.grossTotalMinor)}</td>
                    <td className="px-4 py-3 text-center text-foreground-600">{vatRateLabel(inv.vatRateBasisPoints)}</td>
                  </tr>
                ))}
                {(!data.includedInvoices || data.includedInvoices.length === 0) && (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-foreground-400">No invoices in this period</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}