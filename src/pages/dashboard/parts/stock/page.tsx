import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listStockBalances, listStockLocations } from '@/lib/dataClient';
import type { StockBalance, StockLocation } from '@/types';
import { PART_CATEGORY_LABELS } from '@/types';

export default function StockOverview() {
  const { user } = useAuth();
  const [balances, setBalances] = useState<StockBalance[]>([]);
  const [locations, setLocations] = useState<StockLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [locFilter, setLocFilter] = useState('');

  useEffect(() => {
    if (!user?.garageId) return;
    (async () => {
      try {
        const [b, l] = await Promise.all([listStockBalances(user.garageId!), listStockLocations(user.garageId!)]);
        setBalances(b); setLocations(l);
      } catch (e) { /* */ }
      setLoading(false);
    })();
  }, [user?.garageId]);

  const filtered = balances.filter(b => {
    if (locFilter && b.stockLocationId !== locFilter) return false;
    if (search && !(b.partName || '').toLowerCase().includes(search.toLowerCase()) && !(b.partSku || '').toLowerCase().includes(search.toLowerCase())) return false;
    return b.partTrackStock;
  });

  const lowStockItems = filtered.filter(b => b.availableMilli <= (b.partReorderLevelMilli || 0) && b.availableMilli > 0);
  const outOfStockItems = filtered.filter(b => b.onHandMilli === 0 && (b.partReorderLevelMilli || 0) > 0);

  function fmt(m: number) { return (m / 1000).toFixed(m % 1000 === 0 ? 0 : 1); }
  function fmtMoney(c: number) { return (c / 100).toFixed(2); }

  if (loading) return <div className="flex items-center justify-center h-64"><i className="ri-loader-4-line animate-spin text-2xl text-foreground-400"></i></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Stock Overview</h1>
          <p className="text-sm text-foreground-500 mt-1">{filtered.length} stock lines across {locations.length} locations</p>
        </div>
        <Link to="/dashboard/parts" className="text-sm text-primary-600 hover:text-primary-700 whitespace-nowrap">Back to Dashboard</Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or SKU..." className="flex-1 px-4 py-2.5 border border-background-200 rounded-md text-sm bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-300" />
        <select value={locFilter} onChange={e => setLocFilter(e.target.value)} className="px-4 py-2.5 border border-background-200 rounded-md text-sm bg-background-50">
          <option value="">All Locations</option>
          {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </div>

      {(lowStockItems.length > 0 || outOfStockItems.length > 0) && (
        <div className="space-y-3">
          {lowStockItems.length > 0 && (
            <div className="bg-accent-50 border border-accent-200 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-accent-800 mb-2 flex items-center gap-2"><i className="ri-alert-line"></i> Low Stock ({lowStockItems.length})</h3>
              <div className="space-y-1">
                {lowStockItems.slice(0, 5).map(b => (
                  <Link key={b.id} to={`/dashboard/parts/${b.partId}`} className="flex items-center justify-between text-sm py-1 hover:text-accent-900">
                    <span>{b.partName} <span className="text-xs text-foreground-500">{b.partSku}</span></span>
                    <span className="text-accent-700">Available: {fmt(b.availableMilli)} / Reorder: {fmt(b.partReorderLevelMilli || 0)}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
          {outOfStockItems.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-red-700 mb-2 flex items-center gap-2"><i className="ri-close-circle-line"></i> Out of Stock ({outOfStockItems.length})</h3>
              <div className="space-y-1">
                {outOfStockItems.slice(0, 5).map(b => (
                  <Link key={b.id} to={`/dashboard/parts/${b.partId}`} className="flex items-center justify-between text-sm py-1 hover:text-red-800">
                    <span>{b.partName} <span className="text-xs text-foreground-500">{b.partSku}</span></span>
                    <span className="text-red-600">Reorder: {fmt(b.partReorderQuantityMilli || 0)}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-background-50 border-b border-background-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-foreground-600">Part</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground-600 hidden md:table-cell">Location</th>
                <th className="text-right px-4 py-3 font-semibold text-foreground-600">On Hand</th>
                <th className="text-right px-4 py-3 font-semibold text-foreground-600 hidden md:table-cell">Reserved</th>
                <th className="text-right px-4 py-3 font-semibold text-foreground-600">Available</th>
                <th className="text-right px-4 py-3 font-semibold text-foreground-600 hidden md:table-cell">Avg Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-background-100">
              {filtered.map(b => (
                <tr key={b.id} className="hover:bg-background-50 transition-colors">
                  <td className="px-4 py-3">
                    <Link to={`/dashboard/parts/${b.partId}`} className="text-sm font-medium text-foreground-900 hover:text-primary-600">{b.partName}</Link>
                    <p className="text-xs text-foreground-400">{b.partSku}</p>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="text-sm text-foreground-600">{b.locationName}</span>
                    {b.binCode && <span className="text-xs text-foreground-400 ml-1">({b.binCode})</span>}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-foreground-900">{fmt(b.onHandMilli)}</td>
                  <td className="px-4 py-3 text-right text-accent-600 hidden md:table-cell">{b.reservedMilli > 0 ? fmt(b.reservedMilli) : '-'}</td>
                  <td className="px-4 py-3 text-right font-medium text-primary-700">{fmt(b.availableMilli)}</td>
                  <td className="px-4 py-3 text-right text-foreground-600 hidden md:table-cell">£{fmtMoney(b.averageCostMinor)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <p className="text-sm text-foreground-400 py-8 text-center">No stock lines found</p>}
      </div>
    </div>
  );
}