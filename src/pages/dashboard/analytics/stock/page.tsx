import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getStockDashboard } from '@/lib/dataClient';
import type { StockDashboardData } from '@/types/analytics';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

function fmtMinor(v: number): string { return `£${(v / 100).toLocaleString('en-GB', { minimumFractionDigits: 2 })}`; }

export default function AnalyticsStock() {
  const [data, setData] = useState<StockDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [catFilter, setCatFilter] = useState('All');

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await getStockDashboard({})); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <ErrorState message="No data available" onRetry={load} />;

  const s = data.summary;
  const filtered = catFilter === 'All' ? data.stockItems : data.stockItems.filter(i => i.category === catFilter);
  const cats = ['All', ...new Set(data.stockItems.map(i => i.category))].filter(Boolean);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Stock Analytics</h1>
          <p className="mt-1 text-sm text-foreground-500">{data.valuationMethod}</p>
        </div>
        <Link to="/dashboard/analytics" className="text-sm text-foreground-400 hover:text-foreground-600"><i className="ri-arrow-left-line"></i> Overview</Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <StatCard label="Stock Value (Cost)" value={fmtMinor(s.stockValueCostMinor)} color="text-foreground-950" />
        <StatCard label="Retail Value" value={fmtMinor(s.retailValueMinor)} color="text-foreground-800" />
        <StatCard label="Potential Margin" value={fmtMinor(s.potentialMarginMinor)} color="text-green-700" />
        <StatCard label="Reserved Value" value={fmtMinor(s.reservedValueMinor)} color="text-amber-600" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="p-3 bg-background-50 border border-background-200/70 rounded-lg text-center">
          <p className="text-xs text-foreground-500">Low Stock</p>
          <p className="text-lg font-bold text-amber-600 font-heading">{s.lowStockItems}</p>
        </div>
        <div className="p-3 bg-background-50 border border-background-200/70 rounded-lg text-center">
          <p className="text-xs text-foreground-500">Out of Stock</p>
          <p className="text-lg font-bold text-red-600 font-heading">{s.outOfStockItems}</p>
        </div>
        <div className="p-3 bg-background-50 border border-background-200/70 rounded-lg text-center">
          <p className="text-xs text-foreground-500">Write-Offs</p>
          <p className="text-lg font-bold text-foreground-950 font-heading">{s.writeOffs}</p>
        </div>
        <div className="p-3 bg-background-50 border border-background-200/70 rounded-lg text-center">
          <p className="text-xs text-foreground-500">Adjustments</p>
          <p className="text-lg font-bold text-foreground-950 font-heading">{s.adjustments}</p>
        </div>
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap items-center gap-1.5 mb-4">
        {cats.map(c => (
          <button key={c} onClick={() => setCatFilter(c)} className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${catFilter===c?'bg-primary-500 text-background-50':'bg-background-100 text-foreground-500 hover:bg-background-200'}`}>
            {c === 'All' ? 'All' : c}
          </button>
        ))}
      </div>

      {/* Stock items */}
      <div className="bg-background-50 border border-background-200/70 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-background-200 bg-background-100">
              <th className="text-left px-4 py-3 font-medium text-foreground-600">SKU</th>
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Name</th>
              <th className="text-right px-4 py-3 font-medium text-foreground-600">On Hand</th>
              <th className="text-right px-4 py-3 font-medium text-foreground-600">Available</th>
              <th className="text-right px-4 py-3 font-medium text-foreground-600">Cost</th>
              <th className="text-right px-4 py-3 font-medium text-foreground-600">Sale</th>
              <th className="text-right px-4 py-3 font-medium text-foreground-600">Value</th>
            </tr></thead>
            <tbody>
              {filtered.map((item, i) => (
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
              {filtered.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-foreground-400">No stock items found</td></tr>}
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