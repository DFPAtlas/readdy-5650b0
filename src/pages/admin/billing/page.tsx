import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import { getAdminBillingDashboard } from '@/lib/dataClient';
import type { AdminBillingDashboard } from '@/types';

export default function AdminBillingPage() {
  const [data, setData] = useState<AdminBillingDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    setLoading(true);
    setError(null);
    try {
      const res = await getAdminBillingDashboard();
      setData(res);
    } catch (e: any) {
      setError(e.message || 'Failed to load billing dashboard');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <PageLoading />;

  const s = data?.summary || {
    activeSubscriptions: 0, trials: 0, trialsEndingSoon: 0, pastDue: 0, cancelled: 0,
    aiReceptionistAddons: 0, failedWebhooks: 0, webhookLastSuccess: null,
  };

  const webhookHealthy = s.webhookLastSuccess && (Date.now() - new Date(s.webhookLastSuccess).getTime()) < 3600000;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Platform Billing</h1>
        <p className="text-sm text-foreground-600 mt-1">Manage GarageFlow subscriptions and billing across all garages</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-accent-50 border border-accent-200 rounded-lg">
          <p className="text-sm text-accent-700">{error}</p>
          <button onClick={loadDashboard} className="mt-2 text-xs text-accent-600 underline">Retry</button>
        </div>
      )}

      {/* Webhook Health Banner */}
      <div className={`mb-6 p-4 rounded-lg border ${webhookHealthy ? 'bg-primary-50 border-primary-200' : s.failedWebhooks > 0 ? 'bg-accent-50 border-accent-200' : 'bg-secondary-50 border-secondary-200'}`}>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-2.5 h-2.5 rounded-full ${webhookHealthy ? 'bg-primary-500' : s.failedWebhooks > 0 ? 'bg-accent-500' : 'bg-secondary-400'}`}></div>
            <div>
              <p className="text-sm font-semibold text-foreground-800">
                {webhookHealthy ? 'Webhook Healthy' : s.failedWebhooks > 0 ? `${s.failedWebhooks} Failed Webhook${s.failedWebhooks === 1 ? '' : 's'}` : 'Webhook Status Unknown'}
              </p>
              <p className="text-xs text-foreground-500">
                Last successful: {s.webhookLastSuccess ? new Date(s.webhookLastSuccess).toLocaleString('en-GB') : 'Never'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2 py-1 rounded bg-background-100 text-foreground-600">Test Mode</span>
            <Link to="/admin/billing/events" className="text-sm text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap">View Events</Link>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-6">
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-500 uppercase">Active</p>
          <p className="text-2xl font-bold text-primary-700 mt-1">{s.activeSubscriptions}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-500 uppercase">Trials</p>
          <p className="text-2xl font-bold text-secondary-600 mt-1">{s.trials}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-500 uppercase">Ending Soon</p>
          <p className="text-2xl font-bold text-secondary-700 mt-1">{s.trialsEndingSoon}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-500 uppercase">Past Due</p>
          <p className="text-2xl font-bold text-accent-700 mt-1">{s.pastDue}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-500 uppercase">Cancelled</p>
          <p className="text-2xl font-bold text-foreground-500 mt-1">{s.cancelled}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-500 uppercase">Failed Webhooks</p>
          <p className={`text-2xl font-bold mt-1 ${s.failedWebhooks > 0 ? 'text-accent-700' : 'text-foreground-500'}`}>{s.failedWebhooks}</p>
        </div>
      </div>

      {/* Subscriptions Table */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-5 mb-6">
        <h2 className="text-lg font-semibold text-foreground-900 font-heading mb-4">Subscriptions</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-background-100 border-b border-background-200">
                <th className="text-left py-2 px-3 text-foreground-500 font-medium">Garage</th>
                <th className="text-left py-2 px-3 text-foreground-500 font-medium">Plan</th>
                <th className="text-left py-2 px-3 text-foreground-500 font-medium">Access</th>
                <th className="text-left py-2 px-3 text-foreground-500 font-medium">Stripe</th>
                <th className="text-left py-2 px-3 text-foreground-500 font-medium">Renews</th>
                <th className="text-right py-2 px-3 text-foreground-500 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(data?.subscriptions || []).slice(0, 30).map((sub: any) => (
                <tr key={sub.id} className="border-b border-background-100">
                  <td className="py-2 px-3 text-foreground-800 font-medium">{sub.garage?.name || sub.garageId}</td>
                  <td className="py-2 px-3 text-foreground-600">{sub.planKey || sub.planName || '—'}</td>
                  <td className="py-2 px-3">
                    <span className={`px-2 py-0.5 text-xs rounded-full ${
                      sub.accessStatus === 'full_access' ? 'bg-primary-100 text-primary-700' :
                      sub.accessStatus === 'trial_access' ? 'bg-secondary-100 text-secondary-700' :
                      sub.accessStatus === 'payment_attention' ? 'bg-accent-100 text-accent-700' :
                      sub.accessStatus === 'restricted_read_only' ? 'bg-secondary-100 text-secondary-800' :
                      'bg-background-200 text-foreground-600'
                    }`}>
                      {sub.accessStatus}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-foreground-600">{sub.stripeStatus || '—'}</td>
                  <td className="py-2 px-3 text-foreground-600">{sub.currentPeriodEnd ? new Date(sub.currentPeriodEnd).toLocaleDateString('en-GB') : '—'}</td>
                  <td className="py-2 px-3 text-right">
                    <Link to={`/admin/billing/garages/${sub.garageId}`} className="text-sm text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap">View</Link>
                  </td>
                </tr>
              ))}
              {(data?.subscriptions || []).length === 0 && (
                <tr><td colSpan={6} className="py-8 text-center text-foreground-500">No subscriptions found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Links */}
      <div className="flex flex-wrap gap-3">
        <Link to="/admin/billing/plans" className="px-4 py-2 text-sm font-medium rounded-lg border border-background-300 bg-background-50 hover:bg-background-100 transition-colors whitespace-nowrap cursor-pointer">Manage Plans</Link>
        <Link to="/admin/billing/events" className="px-4 py-2 text-sm font-medium rounded-lg border border-background-300 bg-background-50 hover:bg-background-100 transition-colors whitespace-nowrap cursor-pointer">Webhook Events</Link>
        <Link to="/admin/garage-entitlements" className="px-4 py-2 text-sm font-medium rounded-lg border border-background-300 bg-background-50 hover:bg-background-100 transition-colors whitespace-nowrap cursor-pointer">Entitlements</Link>
      </div>
    </div>
  );
}