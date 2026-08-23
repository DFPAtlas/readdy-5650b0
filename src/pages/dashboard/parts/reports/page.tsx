import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getStockReport } from '@/lib/dataClientInventory';
import type { StockReportData } from '@/types/inventory';

export default function StockReports() {
  const { user } = useAuth();
  const [report, setReport] = useState<StockReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.garageId) return;
    getStockReport(user.garageId).then(setReport).finally(() => setLoading(false));
  }, [user?.garageId]);

  if (loading) return <div className="flex items-center justify-center h-64"><i className="ri-loader-4-line animate-spin text-2xl text-foreground-400"></i></div>;

  const valuation = report?.totalStockValueAtCost || 0;
  const retail = report?.totalStockValueRetail || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Stock Reports</h1>
          <p className="text-sm text-foreground-500 mt-1">Inventory valuation, low stock, and movement summaries</p>
        </div>
        <Link to="/dashboard/parts" className="text-sm text-primary-600 hover:text-primary-700 whitespace-nowrap">Dashboard</Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-background-50 border border-background-200 rounded-lg p-4 text-center">
          <p className="text-xs text-foreground-500 mb-1">Stock Value (Cost)</p>
          <p className="text-xl font-bold text-foreground-950">£{valuation.toFixed(2)}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4 text-center">
          <p className="text-xs text-foreground-500 mb-1">Stock Value (Retail)</p>
          <p className="text-xl font-bold text-primary-600">£{retail.toFixed(2)}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4 text-center">
          <p className="text-xs text-foreground-500 mb-1">Active Lines</p>
          <p className="text-xl font-bold text-foreground-950">{report?.totalOnHandItems || 0}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4 text-center">
          <p className="text-xs text-foreground-500 mb-1">Low Stock</p>
          <p className={`text-xl font-bold ${(report?.lowStockItems || 0) > 0 ? 'text-accent-600' : 'text-foreground-950'}`}>{report?.lowStockItems || 0}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4 text-center">
          <p className="text-xs text-foreground-500 mb-1">Reserved</p>
          <p className="text-xl font-bold text-foreground-950">{report?.reservedItems || 0}</p>
        </div>
      </div>

      <div className="bg-background-50 border border-background-200 rounded-lg p-6">
        <h3 className="text-sm font-semibold text-foreground-700 mb-4">Related Views</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <Link to="/dashboard/parts/stock" className="bg-background-50 border border-background-200 rounded-lg p-4 hover:border-primary-200 transition-colors">
            <i className="ri-stock-line text-2xl text-primary-500 mb-2 block"></i>
            <p className="text-sm font-semibold text-foreground-900">Stock Overview</p>
            <p className="text-xs text-foreground-500 mt-1">View all stock balances, filter by location, search by part</p>
          </Link>
          <Link to="/dashboard/parts/purchase-orders" className="bg-background-50 border border-background-200 rounded-lg p-4 hover:border-primary-200 transition-colors">
            <i className="ri-file-list-3-line text-2xl text-accent-500 mb-2 block"></i>
            <p className="text-sm font-semibold text-foreground-900">Purchase Orders</p>
            <p className="text-xs text-foreground-500 mt-1">View outstanding orders, pending approvals, delivery status</p>
          </Link>
          <Link to="/dashboard/parts/deliveries" className="bg-background-50 border border-background-200 rounded-lg p-4 hover:border-primary-200 transition-colors">
            <i className="ri-inbox-line text-2xl text-secondary-500 mb-2 block"></i>
            <p className="text-sm font-semibold text-foreground-900">Goods Receiving</p>
            <p className="text-xs text-foreground-500 mt-1">Receive deliveries, record discrepancies</p>
          </Link>
        </div>
      </div>
    </div>
  );
}