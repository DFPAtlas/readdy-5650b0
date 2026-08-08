import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listParts, listStockBalances, listPurchaseOrders, searchParts } from '@/lib/dataClient';
import type { Part, StockBalance, PurchaseOrder } from '@/types';
import { PART_CATEGORY_LABELS, PO_STATUS_LABELS, STOCK_LOCATION_TYPE_LABELS } from '@/types';

export default function PartsDashboard() {
  const { user } = useAuth();
  const [parts, setParts] = useState<Part[]>([]);
  const [stockBalances, setStockBalances] = useState<StockBalance[]>([]);
  const [pos, setPos] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchResults, setSearchResults] = useState<Part[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!user?.garageId) return;
    (async () => {
      try {
        const [p, s, o] = await Promise.all([
          listParts(user.garageId!),
          listStockBalances(user.garageId!),
          listPurchaseOrders(user.garageId!),
        ]);
        setParts(p);
        setStockBalances(s);
        setPos(o);
      } catch (e) { /* silent */ }
      setLoading(false);
    })();
  }, [user?.garageId]);

  const totalParts = parts.length;
  const stockValue = stockBalances.reduce((s, b) => s + (b.onHandMilli / 1000) * (b.averageCostMinor / 100), 0);
  const lowStock = stockBalances.filter(b => b.partTrackStock && b.availableMilli <= (b.partReorderLevelMilli || 0)).length;
  const outOfStock = stockBalances.filter(b => b.partTrackStock && b.onHandMilli === 0).length;
  const reservedCount = stockBalances.filter(b => b.reservedMilli > 0).length;
  const posAwaiting = pos.filter(p => p.status === 'pending_approval').length;
  const posOrdered = pos.filter(p => ['ordered', 'part_received'].includes(p.status)).length;
  const partialDeliveries = pos.filter(p => p.status === 'part_received').length;

  function handleSearch(q: string) {
    setSearchQuery(q);
    if (q.length < 2) { setSearchResults([]); return; }
    searchParts(user?.garageId || '', q).then(setSearchResults).catch(() => {});
  }

  if (loading) return <div className="flex items-center justify-center h-64"><i className="ri-loader-4-line animate-spin text-2xl text-foreground-400"></i></div>;

  const kpis = [
    { label: 'Active Parts', value: totalParts, icon: 'ri-tools-line', color: 'accent' },
    { label: 'Stock Value', value: `£${stockValue.toFixed(2)}`, icon: 'ri-money-pound-circle-line', color: 'primary' },
    { label: 'Low Stock', value: lowStock, icon: 'ri-alert-line', color: lowStock > 0 ? 'accent' : 'secondary' },
    { label: 'Out of Stock', value: outOfStock, icon: 'ri-close-circle-line', color: outOfStock > 0 ? 'accent' : 'secondary' },
    { label: 'Reserved Items', value: reservedCount, icon: 'ri-lock-line', color: 'secondary' },
    { label: 'POs Awaiting Approval', value: posAwaiting, icon: 'ri-file-text-line', color: posAwaiting > 0 ? 'accent' : 'secondary' },
    { label: 'Orders Awaiting', value: posOrdered, icon: 'ri-truck-line', color: posOrdered > 0 ? 'primary' : 'secondary' },
    { label: 'Partial Deliveries', value: partialDeliveries, icon: 'ri-inbox-line', color: partialDeliveries > 0 ? 'accent' : 'secondary' },
  ];

  const colorMap: Record<string, string> = { accent: 'bg-accent-50 border-accent-200', primary: 'bg-primary-50 border-primary-200', secondary: 'bg-secondary-50 border-secondary-200' };
  const iconColorMap: Record<string, string> = { accent: 'text-accent-600', primary: 'text-primary-600', secondary: 'text-secondary-600' };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Parts & Stock</h1>
          <p className="text-sm text-foreground-500 mt-1">Manage your garage parts catalogue, stock levels, suppliers and purchase orders</p>
        </div>
        <div className="flex gap-2">
          <Link to="/dashboard/parts/catalogue" className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 transition-colors whitespace-nowrap">
            <i className="ri-add-line"></i> Add Part
          </Link>
          <Link to="/dashboard/parts/purchase-orders" className="inline-flex items-center gap-2 px-4 py-2.5 bg-secondary-500 text-background-50 rounded-md text-sm font-medium hover:bg-secondary-600 transition-colors whitespace-nowrap">
            <i className="ri-file-add-line"></i> New PO
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className={`${colorMap[kpi.color]} border rounded-lg p-4`}>
            <div className="flex items-center gap-2 mb-2">
              <i className={`${kpi.icon} ${iconColorMap[kpi.color]} text-lg`}></i>
              <span className="text-xs text-foreground-500 font-medium">{kpi.label}</span>
            </div>
            <p className="text-2xl font-bold text-foreground-950">{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-background-50 border border-background-200 rounded-lg p-4 sm:p-6">
        <h3 className="text-sm font-semibold text-foreground-700 mb-3 flex items-center gap-2"><i className="ri-search-line"></i> Quick Part Search</h3>
        <input type="text" value={searchQuery} onChange={e => handleSearch(e.target.value)} placeholder="Search by name, SKU or barcode..." className="w-full px-4 py-2.5 border border-background-200 rounded-md text-sm text-foreground-900 bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-300" />
        {searchResults.length > 0 && (
          <div className="mt-3 border border-background-200 rounded-md divide-y divide-background-100 max-h-64 overflow-y-auto">
            {searchResults.map(p => (
              <Link key={p.id} to={`/dashboard/parts/${p.id}`} className="flex items-center justify-between px-4 py-2.5 hover:bg-background-50 transition-colors">
                <div><span className="text-sm font-medium text-foreground-900">{p.name}</span><span className="text-xs text-foreground-500 ml-2">{p.sku}</span></div>
                <div className="flex items-center gap-3 text-xs text-foreground-500">
                  <span>{PART_CATEGORY_LABELS[p.category]}</span>
                  <span>£{(p.defaultSalePriceMinor / 100).toFixed(2)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-background-50 border border-background-200 rounded-lg p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground-700">Recent Stock Movements</h3>
            <Link to="/dashboard/parts/stock" className="text-xs text-primary-600 hover:text-primary-700 whitespace-nowrap">View All</Link>
          </div>
          <div className="text-sm text-foreground-500">Connect to stock data via the <Link to="/dashboard/parts/stock" className="text-primary-600">Stock Overview</Link></div>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground-700">Open Purchase Orders</h3>
            <Link to="/dashboard/parts/purchase-orders" className="text-xs text-primary-600 hover:text-primary-700 whitespace-nowrap">View All</Link>
          </div>
          {pos.filter(p => !['received','cancelled'].includes(p.status)).slice(0, 5).map(po => (
            <Link key={po.id} to={`/dashboard/parts/purchase-orders/${po.id}`} className="flex items-center justify-between py-2 border-b border-background-100 last:border-0 hover:bg-background-50 transition-colors px-2 -mx-2 rounded">
              <div className="flex items-center gap-2">
                <span className="text-sm font-mono font-medium text-foreground-900">{po.poNumber}</span>
                <span className="text-xs text-foreground-500">{po.supplierName}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs px-2 py-0.5 rounded-full bg-secondary-100 text-secondary-700">{PO_STATUS_LABELS[po.status]}</span>
                <span className="text-xs text-foreground-500">£{(po.grossTotalMinor / 100).toFixed(2)}</span>
              </div>
            </Link>
          ))}
          {pos.filter(p => !['received','cancelled'].includes(p.status)).length === 0 && (
            <p className="text-sm text-foreground-400 py-4 text-center">No open purchase orders</p>
          )}
        </div>
      </div>
    </div>
  );
}