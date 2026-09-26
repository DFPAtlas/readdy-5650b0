import { useState, useEffect } from 'react';
import { useBranch } from '@/contexts/BranchContext';
import ErrorState from '@/components/feature/ErrorState';
import { supabase } from '@/lib/supabase';
import { formatMinorCurrency } from '@/types';
import type { BranchReportEntry, GroupReportTotals } from '@/types/branch';

export default function GroupReportsPage() {
  const { currentGroup, availableBranches } = useBranch();
  const [entries, setEntries] = useState<BranchReportEntry[]>([]);
  const [totals, setTotals] = useState<GroupReportTotals | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState('this_month');

  useEffect(() => {
    if (!currentGroup) { setLoading(false); return; }
    loadReports();
  }, [currentGroup, period]);

  async function loadReports() {
    setLoading(true);
    setError('');
    try {
      // Build date range
      const now = new Date();
      let start: Date;
      switch (period) {
        case 'this_week': start = new Date(now); start.setDate(now.getDate() - now.getDay()); start.setHours(0,0,0,0); break;
        case 'last_month': start = new Date(now.getFullYear(), now.getMonth() - 1, 1); break;
        case 'last_quarter': start = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3 - 3, 1); break;
        default: start = new Date(now.getFullYear(), now.getMonth(), 1); // this_month
      }
      const startISO = start.toISOString();

      // For each branch, get summary stats
      const branchEntries: BranchReportEntry[] = [];

      for (const branch of availableBranches) {
        const branchId = branch.garageId;

        // Jobs
        const { count: jobsCount } = await supabase
          .from('jobs')
          .select('id', { count: 'exact', head: true })
          .eq('garage_id', branchId)
          .gte('created_at', startISO);

        // Bookings
        const { count: bookingsCount } = await supabase
          .from('workshop_bookings')
          .select('id', { count: 'exact', head: true })
          .eq('garage_id', branchId)
          .gte('created_at', startISO);

        // Invoices
        const { data: invoices } = await supabase
          .from('invoices')
          .select('gross_total_minor, amount_paid_minor, balance_due_minor')
          .eq('garage_id', branchId)
          .gte('created_at', startISO);

        const revenueMinor = (invoices || []).reduce((s, i) => s + (i.gross_total_minor || 0), 0);
        const paymentsMinor = (invoices || []).reduce((s, i) => s + (i.amount_paid_minor || 0), 0);
        const outstandingMinor = (invoices || []).reduce((s, i) => s + (i.balance_due_minor || 0), 0);
        const avgInvoiceMinor = (invoices || []).length > 0 ? Math.round(revenueMinor / invoices!.length) : 0;

        // Stock
        const { data: stock } = await supabase
          .from('stock_balances')
          .select('on_hand_milli, part_id, parts(average_cost_minor)')
          .eq('garage_id', branchId)
          .gt('on_hand_milli', 0);

        const stockValueMinor = (stock || []).reduce((s, sb) => {
          const partRow = Array.isArray(sb.parts) ? sb.parts[0] : sb.parts;
          const cost = partRow?.average_cost_minor || 0;
          return s + ((sb.on_hand_milli * cost) / 1000);
        }, 0);

        branchEntries.push({
          branchId,
          branchName: branch.displayName,
          revenueMinor,
          paymentsMinor,
          outstandingMinor,
          jobsCompleted: jobsCount || 0,
          bookingsCount: bookingsCount || 0,
          utilisationPercent: 0,
          avgInvoiceValueMinor: avgInvoiceMinor,
          stockValueMinor,
          lowStockItems: 0,
          activeTechnicians: 0,
        });
      }

      setEntries(branchEntries);
      setTotals({
        revenueMinor: branchEntries.reduce((s, e) => s + e.revenueMinor, 0),
        paymentsMinor: branchEntries.reduce((s, e) => s + e.paymentsMinor, 0),
        outstandingMinor: branchEntries.reduce((s, e) => s + e.outstandingMinor, 0),
        jobsCompleted: branchEntries.reduce((s, e) => s + e.jobsCompleted, 0),
        bookingsCount: branchEntries.reduce((s, e) => s + e.bookingsCount, 0),
        avgUtilisationPercent: 0,
        stockValueMinor: branchEntries.reduce((s, e) => s + e.stockValueMinor, 0),
        lowStockItems: branchEntries.reduce((s, e) => s + e.lowStockItems, 0),
      });
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  if (!currentGroup) return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-foreground-950 font-heading mb-6">Group Reports</h1>
      <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
        <i className="ri-file-chart-line text-5xl text-foreground-400 mb-4 block"></i>
        <h2 className="text-lg font-semibold text-foreground-800 mb-2">Single Branch Mode</h2>
        <p className="text-foreground-500">Group reports are available when you have multiple branches. Upgrade to the Network plan to access multi-site reporting.</p>
      </div>
    </div>
  );

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-foreground-500">Loading reports...</p></div>;
  if (error) return <ErrorState message={error} onRetry={loadReports} />;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Group Reports</h1>
          <p className="text-sm text-foreground-500 mt-1">{currentGroup.name}</p>
        </div>
        <select value={period} onChange={(e) => setPeriod(e.target.value)} className="px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50 text-foreground-800">
          <option value="this_week">This Week</option>
          <option value="this_month">This Month</option>
          <option value="last_month">Last Month</option>
          <option value="last_quarter">Last Quarter</option>
        </select>
      </div>

      {totals && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          <div className="bg-background-50 border border-background-200 rounded-lg p-3 text-center">
            <p className="text-xs text-foreground-500 mb-1">Total Revenue</p>
            <p className="text-lg font-bold text-foreground-950 font-heading">{formatMinorCurrency(totals.revenueMinor)}</p>
          </div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-3 text-center">
            <p className="text-xs text-foreground-500 mb-1">Payments Collected</p>
            <p className="text-lg font-bold text-green-700 font-heading">{formatMinorCurrency(totals.paymentsMinor)}</p>
          </div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-3 text-center">
            <p className="text-xs text-foreground-500 mb-1">Outstanding</p>
            <p className="text-lg font-bold text-amber-700 font-heading">{formatMinorCurrency(totals.outstandingMinor)}</p>
          </div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-3 text-center">
            <p className="text-xs text-foreground-500 mb-1">Total Jobs</p>
            <p className="text-lg font-bold text-foreground-950 font-heading">{totals.jobsCompleted}</p>
          </div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-3 text-center">
            <p className="text-xs text-foreground-500 mb-1">Total Bookings</p>
            <p className="text-lg font-bold text-foreground-950 font-heading">{totals.bookingsCount}</p>
          </div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-3 text-center">
            <p className="text-xs text-foreground-500 mb-1">Stock Value</p>
            <p className="text-lg font-bold text-foreground-950 font-heading">{formatMinorCurrency(totals.stockValueMinor)}</p>
          </div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-3 text-center">
            <p className="text-xs text-foreground-500 mb-1">Avg Invoice Value</p>
            <p className="text-lg font-bold text-foreground-950 font-heading">{totals.jobsCompleted > 0 ? formatMinorCurrency(Math.round(totals.revenueMinor / totals.jobsCompleted)) : '—'}</p>
          </div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-3 text-center">
            <p className="text-xs text-foreground-500 mb-1">Branches</p>
            <p className="text-lg font-bold text-foreground-950 font-heading">{entries.length}</p>
          </div>
        </div>
      )}

      <h2 className="text-base font-semibold text-foreground-900 mb-3">By Branch</h2>
      <div className="bg-background-50 border border-background-200 rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-background-100 text-left">
            <tr>
              <th className="px-4 py-3 font-medium text-foreground-700 whitespace-nowrap">Branch</th>
              <th className="px-4 py-3 font-medium text-foreground-700 text-right whitespace-nowrap">Revenue</th>
              <th className="px-4 py-3 font-medium text-foreground-700 text-right whitespace-nowrap">Payments</th>
              <th className="px-4 py-3 font-medium text-foreground-700 text-right whitespace-nowrap">Outstanding</th>
              <th className="px-4 py-3 font-medium text-foreground-700 text-right whitespace-nowrap">Jobs</th>
              <th className="px-4 py-3 font-medium text-foreground-700 text-right whitespace-nowrap">Bookings</th>
              <th className="px-4 py-3 font-medium text-foreground-700 text-right whitespace-nowrap">Avg Invoice</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.branchId} className="border-t border-background-200">
                <td className="px-4 py-3 font-medium text-foreground-800 whitespace-nowrap">{entry.branchName}</td>
                <td className="px-4 py-3 text-right text-foreground-700 whitespace-nowrap">{formatMinorCurrency(entry.revenueMinor)}</td>
                <td className="px-4 py-3 text-right text-green-700 whitespace-nowrap">{formatMinorCurrency(entry.paymentsMinor)}</td>
                <td className="px-4 py-3 text-right text-amber-700 whitespace-nowrap">{formatMinorCurrency(entry.outstandingMinor)}</td>
                <td className="px-4 py-3 text-right text-foreground-700 whitespace-nowrap">{entry.jobsCompleted}</td>
                <td className="px-4 py-3 text-right text-foreground-700 whitespace-nowrap">{entry.bookingsCount}</td>
                <td className="px-4 py-3 text-right text-foreground-700 whitespace-nowrap">{entry.avgInvoiceValueMinor > 0 ? formatMinorCurrency(entry.avgInvoiceValueMinor) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}