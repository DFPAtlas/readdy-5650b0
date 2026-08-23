import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/components/feature/Toast';
import Input from '@/components/base/Input';

export default function AdminCustomerPaymentsPage() {
  const { addToast } = useToast();
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    loadPayments();
  }, [statusFilter]);

  async function loadPayments() {
    setLoading(true);
    try {
      let q = supabase.from('payments').select('*, garage:garages(name)').order('created_at', { ascending: false }).limit(100);
      if (statusFilter !== 'all') q = q.eq('status', statusFilter);
      if (search) q = q.or(`reference.ilike.%${search}%,external_payment_id.ilike.%${search}%`);
      const { data, error } = await q;
      if (error) throw error;
      setPayments(data ?? []);
    } catch (err) {
      addToast('error', 'Failed to load payments');
    } finally {
      setLoading(false);
    }
  }

  async function loadConnectedAccounts() {
    try {
      const { data, error } = await supabase.from('garage_payment_accounts')
        .select('garage_id, stripe_connected_account_id, card_payment_capability_status, stripe_environment, stripe_onboarding_complete');
      return data ?? [];
    } catch {
      return [];
    }
  }

  const [accounts, setAccounts] = useState<any[]>([]);
  useEffect(() => { loadConnectedAccounts().then(setAccounts); }, []);

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading mb-6">Customer Payments Admin</h1>
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto" />
        </div>
      </div>
    );
  }

  const totalGross = payments.filter(p => p.status === 'confirmed').reduce((s: number, p: any) => s + (p.amount ?? 0), 0);
  const totalRefunded = payments.reduce((s: number, p: any) => s + (p.refunded_amount_minor ?? 0), 0);
  const connectedCount = accounts.filter(a => a.stripe_connected_account_id).length;
  const readyCount = accounts.filter(a => a.card_payment_capability_status === 'active').length;
  const pendingCount = payments.filter((p: any) => p.status === 'pending').length;
  const failedCount = payments.filter((p: any) => p.status === 'failed').length;

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground-950 font-heading mb-2">Customer Payments Admin</h1>
      <p className="text-sm text-foreground-500 mb-6">Cross-garage overview of customer payment activity and Stripe Connect health.</p>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-400">Connected Accounts</p>
          <p className="text-2xl font-bold text-foreground-950 font-heading">{connectedCount}</p>
          <p className="text-xs text-foreground-500 mt-1">{readyCount} card-ready</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-400">Gross Payments</p>
          <p className="text-2xl font-bold text-foreground-950 font-heading">£{(totalGross / 100).toFixed(2)}</p>
          <p className="text-xs text-foreground-500 mt-1">{payments.filter((p: any) => p.status === 'confirmed').length} confirmed</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-400">Pending / Failed</p>
          <p className="text-2xl font-bold text-secondary-600 font-heading">{pendingCount} / {failedCount}</p>
          <p className="text-xs text-foreground-500 mt-1">Awaiting action</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-400">Total Refunded</p>
          <p className="text-2xl font-bold text-accent-600 font-heading">£{(totalRefunded / 100).toFixed(2)}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by reference, payment ID or garage..."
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
              {s === 'all' ? 'All' : s === 'partially_refunded' ? 'Part. Refund' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Connected Accounts Health */}
      <h2 className="text-base font-semibold text-foreground-900 font-heading mb-3">Connected Account Health</h2>
      <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden mb-6">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-background-100 text-left">
              <tr>
                <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase">Garage</th>
                <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase">Account ID</th>
                <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase">Cards</th>
                <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase">Env</th>
                <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase">Onboarding</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-background-200">
              {accounts.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-foreground-400">No connected accounts yet</td></tr>
              ) : (
                accounts.map(a => (
                  <tr key={a.garage_id} className="hover:bg-background-100/50">
                    <td className="px-4 py-3 text-xs text-foreground-900">{a.garages?.name || a.garage_id?.slice(0, 8)}</td>
                    <td className="px-4 py-3 text-xs text-foreground-500 font-mono">{a.stripe_connected_account_id?.slice(0, 12) || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        a.card_payment_capability_status === 'active' ? 'bg-accent-100 text-accent-700' : 'bg-secondary-100 text-secondary-700'
                      }`}>
                        {a.card_payment_capability_status || 'unknown'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-foreground-600">{a.stripe_environment || 'test'}</td>
                    <td className="px-4 py-3">
                      {a.stripe_onboarding_complete ? (
                        <i className="ri-check-line text-accent-600" aria-hidden="true"></i>
                      ) : (
                        <i className="ri-time-line text-secondary-500" aria-hidden="true"></i>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payments Table */}
      <h2 className="text-base font-semibold text-foreground-900 font-heading mb-3">Recent Payments</h2>
      <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-background-100 text-left">
              <tr>
                <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase">Garage</th>
                <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase">Reference</th>
                <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase">Provider</th>
                <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase">Amount</th>
                <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase">Refunded</th>
                <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase">Status</th>
                <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-background-200">
              {payments.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-foreground-400">No payments found</td></tr>
              ) : (
                payments.map((p: any) => (
                  <tr key={p.id} className="hover:bg-background-100/50">
                    <td className="px-4 py-3 text-xs text-foreground-900">{p.garage?.name || '—'}</td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-medium text-foreground-900">{p.reference || '—'}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-foreground-600 capitalize">{p.provider}</td>
                    <td className="px-4 py-3 text-sm font-medium">£{((p.amount ?? 0) / 100).toFixed(2)}</td>
                    <td className="px-4 py-3">
                      {(p.refunded_amount_minor ?? 0) > 0 ? (
                        <span className="text-xs text-accent-600">£{((p.refunded_amount_minor ?? 0) / 100).toFixed(2)}</span>
                      ) : (
                        <span className="text-xs text-foreground-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        p.status === 'confirmed' ? 'bg-accent-100 text-accent-700' :
                        p.status === 'pending' ? 'bg-secondary-100 text-secondary-700' :
                        p.status === 'failed' ? 'bg-accent-100 text-accent-700' :
                        'bg-background-200 text-foreground-600'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-foreground-500">
                      {p.created_at ? new Date(p.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}