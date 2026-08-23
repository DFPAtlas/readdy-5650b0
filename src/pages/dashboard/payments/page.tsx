import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/components/feature/Toast';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import type { Payment, PaymentAllocation, Invoice, Refund, InvoiceDispute, PaymentTimelineEntry } from '@/types/payments';

export default function CustomerPaymentsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const garageId = user?.garageId || '';

  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    if (!garageId) return;
    loadPayments();
  }, [garageId, statusFilter]);

  async function loadPayments() {
    setLoading(true);
    try {
      let q = supabase.from('payments').select('*').eq('garage_id', garageId);
      if (statusFilter !== 'all') q = q.eq('status', statusFilter);
      if (search) {
        q = q.or(`reference.ilike.%${search}%,external_payment_id.ilike.%${search}%`);
      }
      if (dateFrom) q = q.gte('created_at', dateFrom);
      if (dateTo) q = q.lte('created_at', dateTo);
      q = q.order('created_at', { ascending: false }).limit(100);

      const { data, error } = await q;
      if (error) throw error;
      setPayments((data ?? []).map(toPayment));
    } catch (err) {
      addToast('error', 'Failed to load payments');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading mb-6">Customer Payments</h1>
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto" />
        </div>
      </div>
    );
  }

  const filtered = payments.filter(p => {
    if (search && !p.reference?.toLowerCase().includes(search.toLowerCase()) && !p.externalPaymentId?.includes(search)) return false;
    return true;
  });

  const totalGross = payments.filter(p => p.status === 'confirmed').reduce((s, p) => s + p.amount, 0);
  const totalRefunded = payments.reduce((s, p) => s + (p.refundedAmountMinor ?? 0), 0);
  const totalNet = totalGross - totalRefunded;

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground-950 font-heading mb-2">Customer Payments</h1>
      <p className="text-sm text-foreground-500 mb-6">View and manage all customer payments received through your garage.</p>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-400">Total Gross</p>
          <p className="text-2xl font-bold text-foreground-950 font-heading">£{(totalGross / 100).toFixed(2)}</p>
          <p className="text-xs text-foreground-500 mt-1">{payments.filter(p => p.status === 'confirmed').length} confirmed payments</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-400">Total Refunded</p>
          <p className="text-2xl font-bold text-red-600 font-heading">£{(totalRefunded / 100).toFixed(2)}</p>
          <p className="text-xs text-foreground-500 mt-1">{payments.filter(p => (p.refundedAmountMinor ?? 0) > 0).length} with refunds</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-400">Total Net</p>
          <p className="text-2xl font-bold text-accent-600 font-heading">£{(totalNet / 100).toFixed(2)}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by reference or payment ID..."
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['all','confirmed','pending','failed','refunded','partially_refunded'].map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                statusFilter === s
                  ? 'bg-primary-500 text-background-50'
                  : 'bg-background-100 text-foreground-600 hover:bg-background-200'
              }`}
            >
              {s === 'all' ? 'All' : s === 'partially_refunded' ? 'Partially Refunded' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Payments Table */}
      {filtered.length === 0 ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-background-100 text-foreground-400 mx-auto mb-4">
            <i className="ri-bank-card-line text-3xl" aria-hidden="true"></i>
          </div>
          <p className="text-sm font-medium text-foreground-700">No payments found</p>
          <p className="text-xs text-foreground-400 mt-1">Customer payments will appear here once received.</p>
        </div>
      ) : (
        <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-background-100 text-left">
                <tr>
                  <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase">Reference</th>
                  <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase">Provider</th>
                  <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase">Amount</th>
                  <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase">Refunded</th>
                  <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-background-200">
                {filtered.map(p => (
                  <tr key={p.id} className="hover:bg-background-100/50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground-900 text-xs">{p.reference || '—'}</p>
                      {p.externalPaymentId && (
                        <p className="text-xs text-foreground-400">{p.externalPaymentId.slice(0, 16)}...</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-foreground-600 capitalize">{p.provider}</span>
                      <span className="text-xs text-foreground-400 ml-1">{p.method}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-sm">£{(p.amount / 100).toFixed(2)}</span>
                      <span className="text-xs text-foreground-400 ml-1">{p.currency}</span>
                    </td>
                    <td className="px-4 py-3">
                      {(p.refundedAmountMinor ?? 0) > 0 ? (
                        <span className="text-xs text-red-600 font-medium">£{((p.refundedAmountMinor ?? 0) / 100).toFixed(2)}</span>
                      ) : (
                        <span className="text-xs text-foreground-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        p.status === 'confirmed' ? 'bg-accent-100 text-accent-700' :
                        p.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                        p.status === 'failed' ? 'bg-red-100 text-red-700' :
                        p.status === 'refunded' ? 'bg-secondary-100 text-secondary-700' :
                        p.status === 'partially_refunded' ? 'bg-blue-100 text-blue-700' :
                        'bg-background-200 text-foreground-600'
                      }`}>
                        {p.status === 'partially_refunded' ? 'Partial Refund' : p.status.charAt(0).toUpperCase() + p.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-foreground-500">
                      {p.createdAt ? new Date(p.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function toPayment(row: any): Payment {
  return {
    id: row.id,
    garageId: row.garage_id,
    customerId: row.customer_id,
    provider: row.provider,
    method: row.method,
    status: row.status,
    amount: row.amount,
    currency: row.currency,
    externalPaymentId: row.external_payment_id,
    externalEventId: row.external_event_id,
    reference: row.reference,
    notes: row.notes,
    receivedAt: row.received_at,
    recordedBy: row.recorded_by,
    refundedAmountMinor: row.refunded_amount_minor ?? 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// Re-export from types for convenience
export type { Payment };