import { useState, useEffect, useCallback } from 'react';
import { getStockReport } from '@/lib/dataClient';
import type { StockReportData, DatePreset } from '@/types/reports';
import { DATE_PRESET_LABELS } from '@/types/reports';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

const DATE_PRESETS: DatePreset[] = ['this_month', 'this_quarter', 'this_year'];
const CATEGORIES = ['All', 'service', 'brakes', 'suspension', 'steering', 'engine', 'cooling', 'electrical', 'exhaust', 'transmission', 'tyres', 'fluids', 'filters', 'bulbs', 'consumables', 'body', 'other'];

function fmtMinor(v: number): string { return `£${(v / 100).toLocaleString('en-GB', { minimumFractionDigits: 2 })}`; }

export default function StockReportPage() {
  const [preset, setPreset] = useState<DatePreset>('this_month');
  const [data, setData] = useState<StockReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [catFilter, setCatFilter] = useState('All');

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await getStockReport({ datePreset: preset })); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, [preset]);

  useEffect(() => { load(); }, [load]);

  const filteredItems = (data?.stockItems || []).filter(i => catFilter === 'All' || i.category === catFilter);

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <ErrorState message="No data available" onRetry={load} />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Stock &amp; Parts</h1>
          <p className="mt-1 text-sm text-foreground-500">Stock value, margins, and movement analysis</p>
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
        <StatCard label="Stock Value (Cost)" value={fmtMinor(data.currentStockValueCostMinor)} />
        <StatCard label="Retail Value" value={fmtMinor(data.retailValueMinor)} />
        <StatCard label="Potential Margin" value={fmtMinor(data.potentialMarginMinor)} sub={`${data.potentialMarginPercent}%`} />
        <StatCard label="Supplier Spend" value={fmtMinor(data.supplierSpendMinor)} />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div className="p-3 bg-background-50 border border-background-200/70 rounded-lg text-center">
          <p className="text-xs text-foreground-500">Low Stock</p>
          <p className="text-lg font-bold text-amber-600 font-heading">{data.lowStockItems}</p>
        </div>
        <div className="p-3 bg-background-50 border border-background-200/70 rounded-lg text-center">
          <p className="text-xs text-foreground-500">Out of Stock</p>
          <p className="text-lg font-bold text-red-600 font-heading">{data.outOfStockItems}</p>
        </div>
        <div className="p-3 bg-background-50 border border-background-200/70 rounded-lg text-center">
          <p className="text-xs text-foreground-500">Dead Stock</p>
          <p className="text-lg font-bold text-foreground-950 font-heading">{data.deadStockItems}</p>
        </div>
        <div className="p-3 bg-background-50 border border-background-200/70 rounded-lg text-center">
          <p className="text-xs text-foreground-500">Missing Cost Data</p>
          <p className="text-lg font-bold text-orange-600 font-heading">{data.partsWithMissingCost}</p>
        </div>
      </div>

      {/* Missing cost warning */}
      {data.partsWithMissingCost > 0 && (
        <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-lg">
          <p className="text-sm text-orange-800">
            <strong>{data.partsWithMissingCost}</strong> parts have missing cost data affecting {fmtMinor(data.partsWithMissingCostValueMinor)} in value. Margins are incomplete until costs are recorded.
          </p>
        </div>
      )}

      {/* Stock list */}
      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setCatFilter(c)} className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${catFilter===c?'bg-primary-500 text-background-50':'bg-background-100 text-foreground-500 hover:bg-background-200'}`}>
            {c === 'All' ? 'All' : c.charAt(0).toUpperCase() + c.slice(1).replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      <div className="bg-background-50 border border-background-200/70 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-background-200 bg-background-100">
              <th className="text-left px-4 py-3 font-medium text-foreground-600">SKU</th>
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Name</th>
              <th className="text-right px-4 py-3 font-medium text-foreground-600">On Hand</th>
              <th className="text-right px-4 py-3 font-medium text-foreground-600">Available</th>
              <th className="text-right px-4 py-3 font-medium text-foreground-600">Cost</th>
              <th className="text-right px-4 py-3 font-medium text-foreground-600">Sale Price</th>
              <th className="text-right px-4 py-3 font-medium text-foreground-600">Stock Value</th>
            </tr></thead>
            <tbody>
              {filteredItems.map((item, i) => (
                <tr key={item.partId} className={`border-b border-background-100 ${i%2===0?'bg-background-50':''}`}>
                  <td className="px-4 py-3 font-medium text-foreground-800">{item.sku}</td>
                  <td className="px-4 py-3 text-foreground-600">{item.name}</td>
                  <td className="px-4 py-3 text-right text-foreground-700">{item.onHand.toFixed(2)}</td>
                  <td className="px-4 py-3 text-right text-foreground-700">{item.available.toFixed(2)}</td>
                  <td className="px-4 py-3 text-right text-foreground-600">{fmtMinor(item.costMinor)}</td>
                  <td className="px-4 py-3 text-right text-foreground-600">{fmtMinor(item.salePriceMinor)}</td>
                  <td className="px-4 py-3 text-right font-medium text-foreground-800">{fmtMinor(item.stockValueMinor)}</td>
                </tr>
              ))}
              {filteredItems.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-foreground-400">No stock items found</td></tr>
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