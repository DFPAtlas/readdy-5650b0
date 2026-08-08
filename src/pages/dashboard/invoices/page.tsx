import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listInvoices, getInvoiceSummary } from '@/lib/dataClient';
import StatusBadge from '@/components/feature/StatusBadge';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import type { Invoice, InvoiceSummary, InvoiceStatus } from '@/types';
import { INVOICE_STATUS_LABELS } from '@/types';

type StatusFilter = 'all' | InvoiceStatus;

const statusBadgeVariant: Record<string, 'positive' | 'neutral' | 'warning' | 'negative'> = {
  draft: 'neutral', issued: 'neutral', sent: 'neutral', partially_paid: 'warning',
  paid: 'positive', overdue: 'negative', voided: 'negative', credited: 'neutral',
};

function formatCurrency(pence: number): string {
  return `£${(pence / 100).toFixed(2)}`;
}

export default function DashboardInvoices() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [summary, setSummary] = useState<InvoiceSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [search, setSearch] = useState('');

  const garageId = user?.garageId || '';

  const load = useCallback(async () => {
    if (!garageId) return;
    setLoading(true);
    setError(null);
    try {
      const [invResult, sumResult] = await Promise.all([
        listInvoices(garageId, { status: statusFilter === 'all' ? undefined : statusFilter, search: search || undefined }),
        getInvoiceSummary(garageId),
      ]);
      setInvoices(invResult);
      setSummary(sumResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load invoices');
    } finally {
      setLoading(false);
    }
  }, [garageId, statusFilter, search]);

  useEffect(() => { load(); }, [load]);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Invoices</h1>
          <p className="mt-1 text-sm text-foreground-500">Create, send and manage customer invoices.</p>
        </div>
        <Link to="/dashboard/invoices/new" className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-primary-500 text-background-50 hover:bg-primary-600 rounded-lg transition-colors whitespace-nowrap">
          <i className="ri-add-line" aria-hidden="true"></i>
          Create Invoice
        </Link>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-background-50 border border-background-200 rounded-lg p-4">
            <p className="text-xs text-foreground-500 uppercase tracking-wide">Invoiced</p>
            <p className="text-xl font-bold text-foreground-950 font-heading mt-1">{formatCurrency(summary.totalInvoiced)}</p>
            <p className="text-xs text-foreground-400 mt-1">{summary.issuedCount + summary.paidCount} active</p>
          </div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-4">
            <p className="text-xs text-foreground-500 uppercase tracking-wide">Collected</p>
            <p className="text-xl font-bold text-accent-600 font-heading mt-1">{formatCurrency(summary.totalCollected)}</p>
            <p className="text-xs text-foreground-400 mt-1">{summary.paidCount} paid</p>
          </div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-4">
            <p className="text-xs text-foreground-500 uppercase tracking-wide">Outstanding</p>
            <p className="text-xl font-bold text-foreground-950 font-heading mt-1">{formatCurrency(summary.outstanding)}</p>
            <p className="text-xs text-foreground-400 mt-1">{summary.issuedCount} unpaid</p>
          </div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-4">
            <p className="text-xs text-foreground-500 uppercase tracking-wide">Overdue</p>
            <p className="text-xl font-bold text-red-600 font-heading mt-1">{formatCurrency(summary.overdue)}</p>
            <p className="text-xs text-foreground-400 mt-1">{summary.overdueCount} overdue</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-foreground-400 text-sm" aria-hidden="true"></i>
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search invoice number, customer, reg..."
            className="pl-9"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
          className="w-44"
        >
          <option value="all">All Statuses</option>
          {(['draft','issued','sent','partially_paid','paid','overdue','voided','credited'] as InvoiceStatus[]).map((s) => (
            <option key={s} value={s}>{INVOICE_STATUS_LABELS[s]}</option>
          ))}
        </Select>
      </div>

      {/* Content */}
      {loading ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-sm text-foreground-500">Loading invoices...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
          <p className="text-sm text-red-700 mb-3">{error}</p>
          <Button variant="outline" size="sm" onClick={load}>Retry</Button>
        </div>
      ) : invoices.length === 0 ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-primary-50 text-primary-600 mx-auto mb-4">
            <i className="ri-bill-line text-2xl" aria-hidden="true"></i>
          </div>
          <h2 className="text-lg font-semibold text-foreground-800 font-heading">No invoices found</h2>
          <p className="mt-1.5 text-sm text-foreground-500 max-w-sm mx-auto">
            {statusFilter !== 'all' ? 'Try changing the filter status.' : 'Create your first invoice to start billing customers.'}
          </p>
          {statusFilter === 'all' && (
            <Link to="/dashboard/invoices/new" className="inline-flex items-center mt-5 px-5 py-2.5 text-sm font-semibold bg-primary-500 text-background-50 hover:bg-primary-600 rounded-lg transition-colors">
              Create your first invoice
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block bg-background-50 border border-background-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-background-200 bg-background-100">
                    <th className="text-left px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Invoice</th>
                    <th className="text-left px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Customer</th>
                    <th className="text-left px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Vehicle</th>
                    <th className="text-right px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Total</th>
                    <th className="text-right px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Balance</th>
                    <th className="text-center px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Status</th>
                    <th className="text-right px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Due</th>
                    <th className="text-right px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-background-100">
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-background-50/50 transition-colors">
                      <td className="px-4 py-3">
                        <Link to={`/dashboard/invoices/${inv.id}`} className="font-medium text-foreground-900 hover:text-primary-600 transition-colors font-mono text-xs">
                          {inv.invoiceNumber || 'Draft'}
                        </Link>
                        {inv.jobNumber && <p className="text-xs text-foreground-400 mt-0.5">Job {inv.jobNumber}</p>}
                      </td>
                      <td className="px-4 py-3 text-foreground-700">{inv.customerName || '—'}</td>
                      <td className="px-4 py-3 text-foreground-700 font-mono text-xs">{inv.vehicleRegistration || '—'}</td>
                      <td className="px-4 py-3 text-right font-medium text-foreground-900">{formatCurrency(inv.grossTotalMinor)}</td>
                      <td className="px-4 py-3 text-right font-medium text-foreground-900">{inv.balanceDueMinor > 0 ? formatCurrency(inv.balanceDueMinor) : '—'}</td>
                      <td className="px-4 py-3 text-center">
                        <StatusBadge label={INVOICE_STATUS_LABELS[inv.status] || inv.status} variant={statusBadgeVariant[inv.status] || 'neutral'} />
                      </td>
                      <td className="px-4 py-3 text-right text-xs text-foreground-500 whitespace-nowrap">
                        {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '—'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link to={`/dashboard/invoices/${inv.id}`} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-primary-600 hover:bg-primary-50 rounded-md transition-colors whitespace-nowrap">
                          <i className="ri-arrow-right-line" aria-hidden="true"></i>
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {invoices.map((inv) => (
              <Link key={inv.id} to={`/dashboard/invoices/${inv.id}`} className="block bg-background-50 border border-background-200 rounded-lg p-4 hover:border-background-300 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs font-semibold text-foreground-900">{inv.invoiceNumber || 'Draft'}</span>
                  <StatusBadge label={INVOICE_STATUS_LABELS[inv.status] || inv.status} variant={statusBadgeVariant[inv.status] || 'neutral'} />
                </div>
                <p className="text-sm font-medium text-foreground-800">{inv.customerName || 'Unknown Customer'}</p>
                <div className="flex items-center justify-between mt-2 text-xs">
                  <span className="text-foreground-500">{inv.vehicleRegistration || 'No reg'}</span>
                  <div className="text-right">
                    <span className="font-semibold text-foreground-900">{formatCurrency(inv.grossTotalMinor)}</span>
                    {inv.balanceDueMinor > 0 && <span className="text-red-600 ml-2">Due {formatCurrency(inv.balanceDueMinor)}</span>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}