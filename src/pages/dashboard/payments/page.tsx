import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getInvoiceSummary, listPayments, listInvoiceLines } from '@/lib/dataClient';
import StatusBadge from '@/components/feature/StatusBadge';
import Button from '@/components/base/Button';
import type { InvoiceSummary, Payment } from '@/types';
import { PAYMENT_METHOD_LABELS } from '@/types';

function formatCurrency(pence: number): string { return `£${(pence / 100).toFixed(2)}`; }

export default function DashboardPayments() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<InvoiceSummary | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'recent' | 'outstanding'>('overview');
  const garageId = user?.garageId || '';

  const load = useCallback(async () => {
    if (!garageId) return;
    setLoading(true);
    try {
      const [s, p] = await Promise.all([getInvoiceSummary(garageId), listPayments(garageId)]);
      setSummary(s);
      setPayments(p);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load');
    } finally { setLoading(false); }
  }, [garageId]);

  useEffect(() => { load(); }, [load]);

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Payments</h1>
        <div className="mt-8 bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-sm text-foreground-500">Loading payment data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Payments</h1>
        <div className="mt-8 bg-red-50 border border-red-200 rounded-lg p-8 text-center">
          <p className="text-sm text-red-700 mb-3">{error}</p>
          <Button variant="outline" size="sm" onClick={load}>Retry</Button>
        </div>
      </div>
    );
  }

  const recentPayments = payments.slice(0, 10);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Payments</h1>
          <p className="mt-1 text-sm text-foreground-500">Track revenue, outstanding invoices, and payment activity.</p>
        </div>
        <Link to="/dashboard/settings/payments" className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-foreground-600 hover:text-foreground-800 hover:bg-background-100 rounded-lg transition-colors whitespace-nowrap">
          <i className="ri-settings-3-line" aria-hidden="true"></i>
          Payment Settings
        </Link>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-background-50 border border-background-200 rounded-lg p-5">
            <p className="text-xs text-foreground-500 uppercase tracking-wide">Total Collected</p>
            <p className="text-2xl font-bold text-accent-600 font-heading mt-1">{formatCurrency(summary.totalCollected)}</p>
            <p className="text-xs text-foreground-400 mt-1">{summary.paidCount} paid invoices</p>
          </div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-5">
            <p className="text-xs text-foreground-500 uppercase tracking-wide">Outstanding</p>
            <p className="text-2xl font-bold text-foreground-950 font-heading mt-1">{formatCurrency(summary.outstanding)}</p>
            <p className="text-xs text-foreground-400 mt-1">{summary.issuedCount} unpaid</p>
          </div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-5">
            <p className="text-xs text-foreground-500 uppercase tracking-wide">Overdue</p>
            <p className="text-2xl font-bold text-red-600 font-heading mt-1">{formatCurrency(summary.overdue)}</p>
            <p className="text-xs text-foreground-400 mt-1">{summary.overdueCount} overdue</p>
          </div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-5">
            <p className="text-xs text-foreground-500 uppercase tracking-wide">Collection Rate</p>
            <p className="text-2xl font-bold text-foreground-950 font-heading mt-1">
              {summary.totalInvoiced > 0 ? Math.round((summary.totalCollected / summary.totalInvoiced) * 100) : 0}%
            </p>
            <div className="mt-2 w-full bg-background-200 rounded-full h-2">
              <div className="bg-accent-500 h-2 rounded-full transition-all" style={{ width: `${summary.totalInvoiced > 0 ? Math.round((summary.totalCollected / Math.max(summary.totalInvoiced, 1)) * 100) : 0}%` }} />
            </div>
          </div>
        </div>
      )}

      {/* Tab Switcher */}
      <div className="mb-6">
        <div className="inline-flex items-center bg-background-200 rounded-full p-1" role="tablist">
          {[
            { id: 'overview' as const, label: 'Overview' },
            { id: 'recent' as const, label: 'Recent Payments' },
            { id: 'outstanding' as const, label: 'Outstanding' },
          ].map(tab => (
            <button key={tab.id} type="button" role="tab" aria-selected={activeTab === tab.id} onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-sm font-semibold rounded-full transition-all whitespace-nowrap ${activeTab === tab.id ? 'bg-background-50 text-foreground-950 shadow-sm' : 'text-foreground-600 hover:text-foreground-800'}`}>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'overview' && summary && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {[
              { label: 'Drafts', value: summary.draftCount, icon: 'ri-draft-line', color: 'text-foreground-500' },
              { label: 'Active', value: summary.issuedCount, icon: 'ri-file-list-3-line', color: 'text-primary-600' },
              { label: 'Paid', value: summary.paidCount, icon: 'ri-check-double-line', color: 'text-accent-600' },
              { label: 'Voided', value: summary.voidedCount, icon: 'ri-close-circle-line', color: 'text-red-500' },
            ].map(item => (
              <div key={item.label} className="text-center">
                <div className={`w-10 h-10 flex items-center justify-center rounded-xl bg-background-100 ${item.color} mx-auto mb-2`}>
                  <i className={`${item.icon} text-lg`} aria-hidden="true"></i>
                </div>
                <p className="text-2xl font-bold text-foreground-950 font-heading">{item.value}</p>
                <p className="text-xs text-foreground-500 mt-1">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'recent' && (
        <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
          {recentPayments.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-accent-50 text-accent-600 mx-auto mb-4">
                <i className="ri-check-double-line text-2xl" aria-hidden="true"></i>
              </div>
              <h3 className="text-lg font-semibold text-foreground-800 font-heading">No payments yet</h3>
              <p className="mt-1.5 text-sm text-foreground-500">Record payments from the invoice detail page.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-background-200 bg-background-100">
                    <th className="text-left px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Method</th>
                    <th className="text-right px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Amount</th>
                    <th className="text-left px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Reference</th>
                    <th className="text-right px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Date</th>
                    <th className="text-center px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-background-100">
                  {recentPayments.map(p => (
                    <tr key={p.id} className="hover:bg-background-50/50">
                      <td className="px-4 py-3 font-medium text-foreground-800">{PAYMENT_METHOD_LABELS[p.method] || p.method}</td>
                      <td className="px-4 py-3 text-right font-semibold text-accent-600">{formatCurrency(p.amount)}</td>
                      <td className="px-4 py-3 text-xs text-foreground-500 max-w-[150px] truncate">{p.reference || '—'}</td>
                      <td className="px-4 py-3 text-right text-xs text-foreground-500 whitespace-nowrap">{p.receivedAt ? new Date(p.receivedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '—'}</td>
                      <td className="px-4 py-3 text-center"><StatusBadge label={p.status === 'confirmed' ? 'Confirmed' : p.status} variant="positive" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'outstanding' && summary && (
        <div className="bg-background-50 border border-background-200 rounded-lg">
          {summary.issuedCount === 0 ? (
            <div className="p-12 text-center">
              <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-accent-50 text-accent-600 mx-auto mb-4">
                <i className="ri-check-line text-2xl" aria-hidden="true"></i>
              </div>
              <h3 className="text-lg font-semibold text-foreground-800 font-heading">All caught up</h3>
              <p className="mt-1.5 text-sm text-foreground-500">No outstanding invoices.</p>
            </div>
          ) : (
            <div className="p-6 text-center">
              <p className="text-sm text-foreground-500 mb-3">{summary.issuedCount} invoices outstanding — {summary.overdueCount} overdue</p>
              <Link to="/dashboard/invoices" className="inline-flex items-center px-4 py-2 text-sm font-semibold bg-primary-500 text-background-50 hover:bg-primary-600 rounded-lg transition-colors">
                View Invoices
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}