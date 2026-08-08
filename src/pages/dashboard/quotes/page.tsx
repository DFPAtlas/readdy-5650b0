import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listQuotes, cancelQuote } from '@/lib/dataClient';
import type { Quote } from '@/types';
import { QUOTE_STATUS_LABELS } from '@/types';

function formatPounds(minor: number): string {
  return `£${(minor / 100).toFixed(2)}`;
}

function formatDate(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

const STATUS_BADGE_COLORS: Record<string, string> = {
  draft: 'bg-foreground-100 text-foreground-700',
  ready_to_send: 'bg-secondary-100 text-secondary-700',
  sent: 'bg-accent-100 text-accent-700',
  viewed: 'bg-primary-100 text-primary-700',
  partially_approved: 'bg-accent-100 text-accent-700',
  approved: 'bg-green-100 text-green-700',
  declined: 'bg-red-100 text-red-700',
  expired: 'bg-foreground-100 text-foreground-500',
  superseded: 'bg-foreground-100 text-foreground-500',
  cancelled: 'bg-foreground-100 text-foreground-500',
  converted_to_invoice: 'bg-primary-100 text-primary-700',
};

export default function QuotesListPage() {
  const { user } = useAuth();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [cancelId, setCancelId] = useState<string | null>(null);

  const fetchQuotes = useCallback(async () => {
    if (!user?.garageId) return;
    setLoading(true);
    setError('');
    try {
      const data = await listQuotes(user.garageId, { status: statusFilter || undefined, search: search || undefined });
      setQuotes(data);
    } catch (e: any) {
      setError(e.message || 'Failed to load quotes');
    } finally {
      setLoading(false);
    }
  }, [user?.garageId, statusFilter, search]);

  useEffect(() => { fetchQuotes(); }, [fetchQuotes]);

  async function handleCancel(quoteId: string) {
    if (!user?.garageId) return;
    try {
      await cancelQuote(quoteId, user.garageId);
      setCancelId(null);
      fetchQuotes();
    } catch (e: any) {
      setError(e.message);
    }
  }

  const canCreate = user?.role === 'owner' || user?.role === 'manager';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Quotes</h1>
          <p className="text-sm text-foreground-600 mt-1">Create, send and track customer quotes</p>
        </div>
        {canCreate && (
          <Link to="/dashboard/quotes/new" className="whitespace-nowrap inline-flex items-center gap-2 px-4 py-2.5 bg-primary-500 text-white rounded-md text-sm font-medium hover:bg-primary-600 transition-colors">
            <i className="ri-add-line" aria-hidden="true"></i>
            New Quote
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-foreground-400 text-sm" aria-hidden="true"></i>
          <input
            type="text"
            placeholder="Search quotes, reg, customer..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-950 placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-300"
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-950 focus:outline-none focus:ring-2 focus:ring-primary-300"
        >
          <option value="">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="sent">Sent</option>
          <option value="viewed">Viewed</option>
          <option value="approved">Approved</option>
          <option value="partially_approved">Partially Approved</option>
          <option value="declined">Declined</option>
          <option value="expired">Expired</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {error && (
        <div className="p-4 rounded-md bg-red-50 text-red-700 text-sm flex items-center gap-2">
          <i className="ri-error-warning-line" aria-hidden="true"></i>
          {error}
          <button onClick={fetchQuotes} className="ml-auto text-xs underline whitespace-nowrap">Retry</button>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-sm text-foreground-500">Loading quotes...</div>
      ) : quotes.length === 0 ? (
        <div className="text-center py-12 bg-background-50 rounded-lg border border-background-200">
          <i className="ri-file-list-3-line text-4xl text-foreground-300" aria-hidden="true"></i>
          <p className="text-sm text-foreground-600 mt-3">No quotes found</p>
          {canCreate && (
            <Link to="/dashboard/quotes/new" className="inline-flex items-center gap-2 mt-3 px-4 py-2 bg-primary-500 text-white rounded-md text-sm font-medium hover:bg-primary-600 transition-colors whitespace-nowrap">
              <i className="ri-add-line" aria-hidden="true"></i>Create your first quote
            </Link>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          {/* Desktop table */}
          <table className="hidden md:table w-full text-sm">
            <thead>
              <tr className="border-b border-background-200">
                <th className="text-left py-3 px-3 text-foreground-500 font-medium">Quote</th>
                <th className="text-left py-3 px-3 text-foreground-500 font-medium">Customer</th>
                <th className="text-left py-3 px-3 text-foreground-500 font-medium">Vehicle</th>
                <th className="text-left py-3 px-3 text-foreground-500 font-medium">Job</th>
                <th className="text-right py-3 px-3 text-foreground-500 font-medium">Total</th>
                <th className="text-left py-3 px-3 text-foreground-500 font-medium">Status</th>
                <th className="text-left py-3 px-3 text-foreground-500 font-medium">Expires</th>
                <th className="text-right py-3 px-3 text-foreground-500 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {quotes.map(q => (
                <tr key={q.id} className="border-b border-background-100 hover:bg-background-50">
                  <td className="py-3 px-3">
                    <Link to={`/dashboard/quotes/${q.id}`} className="text-primary-600 font-medium hover:underline whitespace-nowrap">{q.quoteNumber}</Link>
                    <div className="text-xs text-foreground-500 mt-0.5 truncate max-w-[180px]">{q.title}</div>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">{q.customerName || '—'}</td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    {q.vehicleRegistration ? (
                      <span className="font-mono text-xs bg-background-100 px-1.5 py-0.5 rounded">{q.vehicleRegistration}</span>
                    ) : '—'}
                    {q.vehicleMake && <span className="text-foreground-500 ml-1.5 text-xs">{q.vehicleMake} {q.vehicleModel}</span>}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">{q.jobNumber || '—'}</td>
                  <td className="py-3 px-3 text-right font-medium whitespace-nowrap">{formatPounds(q.grossTotalMinor)}</td>
                  <td className="py-3 px-3">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE_COLORS[q.status] || 'bg-foreground-100 text-foreground-600'}`}>
                      {QUOTE_STATUS_LABELS[q.status] || q.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap text-foreground-600">{formatDate(q.expiresAt)}</td>
                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link to={`/dashboard/quotes/${q.id}`} className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-background-100 text-foreground-500 hover:text-foreground-900" title="View">
                        <i className="ri-eye-line" aria-hidden="true"></i>
                      </Link>
                      {(q.status === 'draft' || q.status === 'ready_to_send') && (
                        <button onClick={() => setCancelId(q.id)} className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-red-50 text-foreground-400 hover:text-red-600" title="Cancel">
                          <i className="ri-close-circle-line" aria-hidden="true"></i>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {quotes.map(q => (
              <div key={q.id} className="p-4 rounded-lg border border-background-200 bg-background-50 space-y-2">
                <div className="flex items-center justify-between">
                  <Link to={`/dashboard/quotes/${q.id}`} className="text-primary-600 font-medium text-sm">{q.quoteNumber}</Link>
                  <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE_COLORS[q.status] || 'bg-foreground-100 text-foreground-600'}`}>
                    {QUOTE_STATUS_LABELS[q.status] || q.status}
                  </span>
                </div>
                <p className="text-sm text-foreground-800 truncate">{q.title}</p>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-foreground-500">
                  <span>{q.customerName || '—'}</span>
                  {q.vehicleRegistration && <span className="font-mono">{q.vehicleRegistration}</span>}
                  <span className="font-medium">{formatPounds(q.grossTotalMinor)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-foreground-400">Expires {formatDate(q.expiresAt)}</span>
                  <Link to={`/dashboard/quotes/${q.id}`} className="text-xs text-primary-600 font-medium">View details</Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cancel confirmation modal */}
      {cancelId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setCancelId(null)}></div>
          <div className="relative bg-background-50 rounded-lg p-6 max-w-sm w-full mx-4 shadow-lg">
            <h3 className="text-lg font-bold text-foreground-950">Cancel Quote</h3>
            <p className="text-sm text-foreground-600 mt-2">Are you sure you want to cancel this quote? This cannot be undone.</p>
            <div className="flex items-center gap-3 mt-4 justify-end">
              <button onClick={() => setCancelId(null)} className="px-4 py-2 text-sm font-medium text-foreground-600 hover:text-foreground-900 rounded-md hover:bg-background-100 whitespace-nowrap">Keep Quote</button>
              <button onClick={() => handleCancel(cancelId)} className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 whitespace-nowrap">Cancel Quote</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}