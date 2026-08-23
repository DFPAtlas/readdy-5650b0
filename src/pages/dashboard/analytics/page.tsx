import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getOwnerDashboard } from '@/lib/dataClient';
import type { OwnerDashboardData, PeriodPreset } from '@/types/analytics';
import { PERIOD_PRESET_LABELS } from '@/types/analytics';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

const PERIODS: PeriodPreset[] = ['today', 'this_week', 'this_month', 'last_month', 'this_quarter', 'this_year'];

function fmtMinor(v: number): string { return `£${(v / 100).toLocaleString('en-GB', { minimumFractionDigits: 2 })}`; }
function fmtNum(v: number): string { return v.toLocaleString('en-GB'); }

export default function AnalyticsOwnerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [preset, setPreset] = useState<PeriodPreset>('this_month');
  const [data, setData] = useState<OwnerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const canSeeFinance = user?.role && ['owner', 'manager', 'accountant'].includes(user.role);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await getOwnerDashboard({ datePreset: preset })); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, [preset]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <ErrorState message="No data available" onRetry={load} />;

  const { kpis, weeklyTrend, stockAlerts, reminders, xeroSync, warnings } = data;

  const maxWeeklyRev = Math.max(1, ...weeklyTrend.map((w: any) => w.netRevenueMinor));

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Analytics</h1>
          <p className="mt-1 text-sm text-foreground-500">{data.period.start} – {data.period.end}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/dashboard/analytics/targets" className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-secondary-100 text-secondary-700 hover:bg-secondary-200 whitespace-nowrap transition-colors"><i className="ri-flag-line"></i> Targets</Link>
          <Link to="/dashboard/analytics/branches" className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-secondary-100 text-secondary-700 hover:bg-secondary-200 whitespace-nowrap transition-colors"><i className="ri-git-branch-line"></i> Branches</Link>
        </div>
      </div>

      {/* Date range */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {PERIODS.map(p => (
          <button key={p} onClick={() => setPreset(p)} className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${preset===p?'bg-primary-500 text-background-50':'bg-background-100 text-foreground-600 hover:bg-background-200'}`}>{PERIOD_PRESET_LABELS[p]}</button>
        ))}
      </div>

      {/* Key warnings */}
      {warnings.length > 0 && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-sm font-medium text-amber-800 mb-2">Attention needed</p>
          <ul className="space-y-1">
            {warnings.map((w, i) => <li key={i} className="text-sm text-amber-700 flex items-center gap-2"><i className="ri-alert-line text-amber-500"></i> {w}</li>)}
          </ul>
        </div>
      )}

      {/* Primary KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-8">
        {canSeeFinance && (
          <KpiCard label="Net Revenue" value={fmtMinor(kpis.netRevenueMinor)} delta={kpis.netRevenueDelta} to="/dashboard/analytics/finance" />
        )}
        {canSeeFinance && (
          <KpiCard label="Payments" value={fmtMinor(kpis.paymentsCollectedMinor)} delta={kpis.paymentsDelta} to="/dashboard/analytics/finance" />
        )}
        <KpiCard label="Jobs Completed" value={fmtNum(kpis.jobsCompleted)} delta={kpis.jobsCompletedDelta} to="/dashboard/analytics/workshop" />
        <KpiCard label="Quote Conversion" value={`${kpis.quoteConversion}%`} to="/dashboard/reports/quotes" />
        <KpiCard label="New Customers" value={fmtNum(kpis.newCustomers)} to="/dashboard/analytics/customers" />
      </div>

      {/* Secondary row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-8">
        <button onClick={() => navigate('/dashboard/analytics/finance')} className="p-4 bg-background-50 border border-background-200/70 rounded-lg text-left hover:border-background-300 transition-colors cursor-pointer">
          <p className="text-xs text-foreground-500 mb-1">Outstanding</p>
          <p className="text-lg font-bold text-red-700 font-heading">{fmtMinor(kpis.outstandingBalanceMinor)}</p>
        </button>
        {canSeeFinance && (
          <button onClick={() => navigate('/dashboard/analytics/finance')} className="p-4 bg-background-50 border border-background-200/70 rounded-lg text-left hover:border-background-300 transition-colors cursor-pointer">
            <p className="text-xs text-foreground-500 mb-1">Avg Invoice</p>
            <p className="text-lg font-bold text-foreground-950 font-heading">{fmtMinor(kpis.averageInvoiceMinor)}</p>
          </button>
        )}
        <button onClick={() => navigate('/dashboard/analytics/workshop')} className="p-4 bg-background-50 border border-background-200/70 rounded-lg text-left hover:border-background-300 transition-colors cursor-pointer">
          <p className="text-xs text-foreground-500 mb-1">Utilisation</p>
          <p className="text-lg font-bold text-foreground-950 font-heading">{kpis.workshopUtilisation}%</p>
        </button>
        <button onClick={() => navigate('/dashboard/reminders')} className="p-4 bg-background-50 border border-background-200/70 rounded-lg text-left hover:border-background-300 transition-colors cursor-pointer">
          <p className="text-xs text-foreground-500 mb-1">MOT Due</p>
          <p className="text-lg font-bold text-amber-600 font-heading">{fmtNum(kpis.motVehiclesDue)}</p>
        </button>
        <button onClick={() => navigate('/dashboard/reminders')} className="p-4 bg-background-50 border border-background-200/70 rounded-lg text-left hover:border-background-300 transition-colors cursor-pointer">
          <p className="text-xs text-foreground-500 mb-1">Service Due</p>
          <p className="text-lg font-bold text-foreground-950 font-heading">{fmtNum(kpis.serviceVehiclesDue)}</p>
        </button>
      </div>

      {/* Weekly trend chart */}
      <div className="bg-background-50 border border-background-200/70 rounded-lg p-5 mb-8">
        <h3 className="text-sm font-semibold text-foreground-800 mb-4">Weekly Revenue Trend</h3>
        <div className="flex items-end gap-1 h-32">
          {weeklyTrend.map((w: any) => {
            const h = maxWeeklyRev > 0 ? Math.max(4, Math.round((w.netRevenueMinor / maxWeeklyRev) * 100)) : 0;
            return (
              <div key={w.week} className="flex-1 flex flex-col items-center gap-1 min-w-0">
                <span className="text-[10px] text-foreground-400 whitespace-nowrap">{w.label}</span>
                <div className="w-full bg-primary-500 rounded-t-sm transition-all" style={{ height: `${h}%` }} title={fmtMinor(w.netRevenueMinor)}></div>
              </div>
            );
          })}
        </div>
        <div className="flex justify-between mt-2">
          <span className="text-xs text-foreground-400">{weeklyTrend[0]?.label}</span>
          <span className="text-xs text-foreground-400">{weeklyTrend[weeklyTrend.length-1]?.label}</span>
        </div>
      </div>

      {/* Alerts and status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stock alerts */}
        <div className="bg-background-50 border border-background-200/70 rounded-lg p-5">
          <h3 className="text-sm font-semibold text-foreground-800 mb-3">Stock Health</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground-600">Low stock items</span>
              <span className={`text-sm font-semibold ${stockAlerts.lowStock > 0 ? 'text-amber-600' : 'text-green-600'}`}>{stockAlerts.lowStock}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground-600">Out of stock</span>
              <span className={`text-sm font-semibold ${stockAlerts.outOfStock > 0 ? 'text-red-600' : 'text-green-600'}`}>{stockAlerts.outOfStock}</span>
            </div>
            <Link to="/dashboard/analytics/stock" className="text-xs text-accent-600 hover:text-accent-700 font-medium inline-flex items-center gap-1 mt-2">View stock dashboard <i className="ri-arrow-right-line"></i></Link>
          </div>
        </div>

        {/* Xero sync */}
        <div className="bg-background-50 border border-background-200/70 rounded-lg p-5">
          <h3 className="text-sm font-semibold text-foreground-800 mb-3">Xero Sync</h3>
          {xeroSync.connected ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-foreground-600">Status</span>
                <span className="text-sm font-semibold text-green-600 flex items-center gap-1"><i className="ri-checkbox-circle-fill"></i> Connected</span>
              </div>
              {xeroSync.lastSyncAt && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foreground-600">Last sync</span>
                  <span className="text-sm text-foreground-700">{new Date(xeroSync.lastSyncAt).toLocaleDateString('en-GB')}</span>
                </div>
              )}
              {xeroSync.pendingItems > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foreground-600">Pending</span>
                  <span className="text-sm font-semibold text-amber-600">{xeroSync.pendingItems}</span>
                </div>
              )}
              {xeroSync.failedItems > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foreground-600">Failed</span>
                  <span className="text-sm font-semibold text-red-600">{xeroSync.failedItems}</span>
                </div>
              )}
              {xeroSync.openReconciliationIssues > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foreground-600">Reconciliation issues</span>
                  <span className="text-sm font-semibold text-red-600">{xeroSync.openReconciliationIssues}</span>
                </div>
              )}
              <Link to="/dashboard/accounting-sync/reconciliation" className="text-xs text-accent-600 hover:text-accent-700 font-medium inline-flex items-center gap-1 mt-2">View reconciliation <i className="ri-arrow-right-line"></i></Link>
            </div>
          ) : (
            <div>
              <p className="text-sm text-foreground-500 mb-2">Xero is not connected.</p>
              <Link to="/dashboard/settings/integrations/xero" className="text-xs text-accent-600 hover:text-accent-700 font-medium">Connect Xero</Link>
            </div>
          )}
        </div>
      </div>

      {/* Drill-down links */}
      <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { to: '/dashboard/analytics/workshop', icon: 'ri-tools-line', label: 'Workshop', sub: 'Jobs, bays & cycle times' },
          { to: '/dashboard/analytics/finance', icon: 'ri-money-pound-circle-line', label: 'Finance', sub: 'Revenue, ageing & margin' },
          { to: '/dashboard/analytics/customers', icon: 'ri-team-line', label: 'Customers', sub: 'Retention & value' },
          { to: '/dashboard/analytics/stock', icon: 'ri-shopping-cart-line', label: 'Stock', sub: 'Value, low stock & write-offs' },
        ].map(item => (
          <Link key={item.to} to={item.to} className="p-4 bg-background-50 border border-background-200/70 rounded-lg hover:border-background-300 transition-colors cursor-pointer">
            <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-accent-100 text-accent-700 mb-2">
              <i className={item.icon}></i>
            </div>
            <p className="text-sm font-semibold text-foreground-900">{item.label}</p>
            <p className="text-xs text-foreground-500 mt-0.5">{item.sub}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

function KpiCard({ label, value, delta, to }: { label: string; value: string; delta?: number | null; to?: string }) {
  const inner = (
    <>
      <p className="text-xs text-foreground-500 mb-1">{label}</p>
      <p className="text-xl font-bold text-foreground-950 font-heading">{value}</p>
      {delta !== undefined && delta !== null && delta !== 0 && (
        <p className={`text-xs mt-1 ${delta > 0 ? 'text-green-600' : 'text-red-600'}`}>
          <i className={`${delta > 0 ? 'ri-arrow-up-line' : 'ri-arrow-down-line'}`}></i> {Math.abs(delta)}%
        </p>
      )}
    </>
  );

  if (to) {
    return (
      <Link to={to} className="block p-4 bg-background-50 border border-background-200/70 rounded-lg hover:border-background-300 transition-colors cursor-pointer">
        {inner}
      </Link>
    );
  }
  return <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">{inner}</div>;
}