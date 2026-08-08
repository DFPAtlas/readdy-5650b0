import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getReportsSummary } from '@/lib/dataClient';
import type { ReportsSummary, DatePreset } from '@/types/reports';
import { REPORT_TYPE_LABELS, DATE_PRESET_LABELS } from '@/types/reports';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

const DATE_PRESETS: DatePreset[] = ['today', 'this_week', 'this_month', 'last_month', 'this_quarter', 'this_year'];

function formatCurrency(minor: number): string {
  return `£${(minor / 100).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatPercent(val: number): string {
  return `${val}%`;
}

export default function ReportsHome() {
  const [preset, setPreset] = useState<DatePreset>('this_month');
  const [comparison, setComparison] = useState(false);
  const [summary, setSummary] = useState<ReportsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getReportsSummary({ datePreset: preset, comparisonEnabled: comparison });
      setSummary(data);
    } catch (e: any) {
      setError(e.message || 'Failed to load report summary');
    } finally {
      setLoading(false);
    }
  }, [preset, comparison]);

  useEffect(() => { load(); }, [load]);

  const cards = summary ? [
    { label: 'Net Invoiced Revenue', value: formatCurrency(summary.netInvoicedRevenue), delta: summary.netInvoicedRevenueDelta, to: '/dashboard/reports/financial' },
    { label: 'Gross Invoiced Revenue', value: formatCurrency(summary.grossInvoicedRevenue), delta: summary.grossInvoicedRevenueDelta, to: '/dashboard/reports/financial' },
    { label: 'Payments Collected', value: formatCurrency(summary.paymentsCollected), delta: summary.paymentsCollectedDelta, to: '/dashboard/reports/financial' },
    { label: 'Outstanding Balance', value: formatCurrency(summary.outstandingBalance), delta: summary.outstandingBalanceDelta, to: '/dashboard/reports/financial' },
    { label: 'Overdue Balance', value: formatCurrency(summary.overdueBalance), delta: summary.overdueBalanceDelta, to: '/dashboard/reports/financial' },
    { label: 'Gross Profit Estimate', value: formatCurrency(summary.grossProfitEstimate), delta: summary.grossProfitEstimateDelta, to: '/dashboard/reports/financial' },
    { label: 'Jobs Completed', value: String(summary.jobsCompleted), delta: summary.jobsCompletedDelta, to: '/dashboard/reports/workshop' },
    { label: 'Average Invoice Value', value: formatCurrency(summary.averageInvoiceValue), delta: summary.averageInvoiceValueDelta, to: '/dashboard/reports/financial' },
    { label: 'Quote Conversion', value: formatPercent(summary.quoteConversion), delta: summary.quoteConversionDelta, to: '/dashboard/reports/quotes' },
    { label: 'Workshop Utilisation', value: formatPercent(summary.workshopUtilisation), delta: summary.workshopUtilisationDelta, to: '/dashboard/reports/workshop' },
  ] : [];

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Reports</h1>
          <p className="mt-1 text-sm text-foreground-500">
            Business performance and analytics{summary?.periodLabel ? ` — ${summary.periodLabel}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/dashboard/reports/exports" className="flex items-center gap-2 px-4 py-2 rounded-md bg-secondary-500 text-background-50 text-sm font-medium whitespace-nowrap hover:bg-secondary-600 transition-colors">
            <i className="ri-download-2-line"></i> Exports
          </Link>
          <button onClick={load} className="w-9 h-9 flex items-center justify-center rounded-md border border-background-200 hover:bg-background-100 transition-colors" title="Refresh">
            <i className="ri-refresh-line text-foreground-600"></i>
          </button>
        </div>
      </div>

      {/* Date range controls */}
      <div className="flex flex-wrap items-center gap-2 mb-6 p-3 bg-background-50 rounded-lg border border-background-200/70">
        {DATE_PRESETS.map((p) => (
          <button
            key={p}
            onClick={() => setPreset(p)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${preset === p ? 'bg-primary-500 text-background-50' : 'bg-background-100 text-foreground-600 hover:bg-background-200'}`}
          >
            {DATE_PRESET_LABELS[p]}
          </button>
        ))}
        <div className="w-px h-6 bg-background-200 mx-1" />
        <button
          onClick={() => setComparison(!comparison)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${comparison ? 'bg-accent-500 text-background-50' : 'bg-background-100 text-foreground-600 hover:bg-background-200'}`}
        >
          <i className={`${comparison ? 'ri-checkbox-circle-fill' : 'ri-checkbox-blank-circle-line'} text-base`}></i>
          Compare
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {cards.map((card) => (
          <Link key={card.label} to={card.to} className="block p-4 bg-background-50 border border-background-200/70 rounded-lg hover:border-background-300 transition-colors cursor-pointer">
            <p className="text-xs text-foreground-500 mb-1">{card.label}</p>
            <p className="text-xl font-bold text-foreground-950 font-heading">{card.value === '£0.00' && summary ? 'No data' : card.value}</p>
            {card.delta !== undefined && card.delta !== 0 && (
              <p className={`text-xs mt-1 ${card.delta > 0 ? 'text-green-600' : 'text-red-600'}`}>
                <i className={`${card.delta > 0 ? 'ri-arrow-up-line' : 'ri-arrow-down-line'}`}></i> {Math.abs(card.delta)}% vs previous
              </p>
            )}
          </Link>
        ))}
      </div>

      {/* Report type grid */}
      <h2 className="text-lg font-semibold text-foreground-900 font-heading mb-4">Detailed Reports</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(REPORT_TYPE_LABELS).filter(([k]) => k !== 'exports').map(([key, label]) => (
          <Link
            key={key}
            to={`/dashboard/reports/${key}`}
            className="flex items-center gap-4 p-5 bg-background-50 border border-background-200/70 rounded-lg hover:border-background-300 transition-colors cursor-pointer"
          >
            <div className="w-11 h-11 flex items-center justify-center rounded-xl bg-accent-100 text-accent-700 flex-shrink-0">
              <i className={`${REPORT_ICONS[key as keyof typeof REPORT_ICONS] || 'ri-file-chart-line'} text-xl`}></i>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground-900">{label}</p>
              <p className="text-xs text-foreground-500 mt-0.5 truncate">
                {REPORT_DESCRIPTIONS[key as keyof typeof REPORT_DESCRIPTIONS] || 'View detailed report'}
              </p>
            </div>
            <i className="ri-arrow-right-s-line text-foreground-400 ml-auto flex-shrink-0"></i>
          </Link>
        ))}
        <Link
          to="/dashboard/reports/saved"
          className="flex items-center gap-4 p-5 bg-background-50 border border-dashed border-background-300 rounded-lg hover:border-background-400 transition-colors cursor-pointer"
        >
          <div className="w-11 h-11 flex items-center justify-center rounded-xl bg-secondary-100 text-secondary-700 flex-shrink-0">
            <i className="ri-bookmark-line text-xl"></i>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground-900">Saved Reports</p>
            <p className="text-xs text-foreground-500 mt-0.5">Your bookmarked report configurations</p>
          </div>
          <i className="ri-arrow-right-s-line text-foreground-400 ml-auto flex-shrink-0"></i>
        </Link>
      </div>

      {/* Data Quality alert */}
      <div className="mt-8 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
        <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-amber-100 text-amber-700 flex-shrink-0">
          <i className="ri-alert-line"></i>
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-amber-800">Data Quality</p>
          <p className="text-xs text-amber-600 mt-0.5">Review data quality issues that may affect report accuracy.</p>
        </div>
        <Link to="/dashboard/settings/reporting" className="flex-shrink-0 text-sm font-medium text-amber-700 hover:text-amber-800 whitespace-nowrap mt-1">View issues <i className="ri-arrow-right-line ml-1"></i></Link>
      </div>
    </div>
  );
}

const REPORT_ICONS: Record<string, string> = {
  financial: 'ri-money-pound-circle-line',
  vat: 'ri-file-list-3-line',
  workshop: 'ri-tools-line',
  technicians: 'ri-user-settings-line',
  quotes: 'ri-file-text-line',
  customers: 'ri-team-line',
  stock: 'ri-shopping-cart-line',
  reminders: 'ri-notification-3-line',
  receptionist: 'ri-robot-2-line',
};

const REPORT_DESCRIPTIONS: Record<string, string> = {
  financial: 'Revenue, payments, outstanding balances, and trends',
  vat: 'VAT summary by rate with invoice drill-down',
  workshop: 'Jobs, bay utilisation, cycle times, and workload',
  technicians: 'Productivity, timers, and completion rates',
  quotes: 'Conversion rates, approval times, and declined items',
  customers: 'Retention, spending, MOT/service due, and portal adoption',
  stock: 'Stock value, margins, fast movers, and dead stock',
  reminders: 'MOT/service reminder delivery and booking conversion',
  receptionist: 'Call outcomes, costs, and escalation handling',
};