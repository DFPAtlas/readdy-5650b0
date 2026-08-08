import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import { getGarageBilling, createSubscriptionCheckout, createPlatformCustomerPortal } from '@/lib/dataClient';
import { ACCESS_STATUS_LABELS, ACCESS_STATUS_COLORS } from '@/types';
import type { GarageBillingData } from '@/types';
import { PRICING_PLANS, AI_RECEPTIONIST_ADDONS } from '@/data/pricing';

export default function BillingSettingsPage() {
  const [billing, setBilling] = useState<GarageBillingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    loadBilling();
  }, []);

  async function loadBilling() {
    setLoading(true);
    setError(null);
    try {
      const data = await getGarageBilling();
      setBilling(data);
    } catch (e: any) {
      setError(e.message || 'Failed to load billing');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubscribe(planKey: string) {
    if (planKey === 'network') return;
    setActionLoading(planKey);
    setActionError(null);
    try {
      const { url } = await createSubscriptionCheckout(planKey);
      window.location.href = url;
    } catch (e: any) {
      setActionError(e.message || 'Failed to start checkout');
      setActionLoading(null);
    }
  }

  async function handlePortal() {
    setActionLoading('portal');
    setActionError(null);
    try {
      const { url } = await createPlatformCustomerPortal();
      window.location.href = url;
    } catch (e: any) {
      setActionError(e.message || 'Failed to open customer portal');
      setActionLoading(null);
    }
  }

  if (loading) return <PageLoading />;

  const sub = billing?.subscription;
  const accessStatus = sub?.accessStatus || 'trial_access';
  const planKey = sub?.planKey;
  const plan = PRICING_PLANS.find((p) => p.name.replace('GarageFlow ', '').toLowerCase() === planKey);
  const aiAddon = billing?.aiReceptionist;

  const trialEnd = sub?.trialEnd ? new Date(sub.trialEnd) : null;
  const daysLeft = trialEnd ? Math.max(0, Math.ceil((trialEnd.getTime() - Date.now()) / (1000 * 60 * 60 * 24))) : null;
  const periodEnd = sub?.currentPeriodEnd ? new Date(sub.currentPeriodEnd) : null;
  const nextBilling = sub?.stripeStatus === 'active' || sub?.stripeStatus === 'trialing' ? periodEnd : null;

  const stripeInvoices = billing?.stripeBilling?.invoices || [];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Billing & Subscription</h1>
          <p className="text-sm text-foreground-600 mt-1">Manage your GarageFlow subscription and payment method</p>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-700">{error}</p>
          <button onClick={loadBilling} className="mt-2 text-xs text-red-600 underline">Retry</button>
        </div>
      )}

      {actionError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-700">{actionError}</p>
          <button onClick={() => setActionError(null)} className="mt-2 text-xs text-red-600 underline">Dismiss</button>
        </div>
      )}

      {/* Current Plan Card */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-5 md:p-6 mb-6">
        <h2 className="text-lg font-semibold text-foreground-900 font-heading mb-4">Current Plan</h2>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-xl font-bold text-foreground-950">{plan?.name || (sub?.planKey ? `GarageFlow ${sub.planKey.charAt(0).toUpperCase() + sub.planKey.slice(1)}` : 'No Plan')}</span>
              <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${ACCESS_STATUS_COLORS[accessStatus] || 'bg-background-200 text-foreground-600'}`}>
                {ACCESS_STATUS_LABELS[accessStatus] || accessStatus}
              </span>
            </div>
            {plan && (
              <p className="text-sm text-foreground-600 mt-1">
                {sub?.billingInterval === 'year' ? `£${plan.annualPrice}/year` : `£${plan.monthlyPrice}/month`} &middot; excludes VAT
              </p>
            )}
            {sub?.cancelAtPeriodEnd && (
              <div className="mt-2 flex items-center gap-1.5 text-sm text-amber-700 bg-amber-50 px-3 py-1 rounded-md">
                <i className="ri-timer-line"></i>
                <span>Cancels on {periodEnd?.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} — <Link to="/billing/reactivate" className="underline font-medium">Reactivate</Link></span>
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={handlePortal} disabled={actionLoading === 'portal'} className="px-4 py-2 text-sm font-medium rounded-lg border border-background-300 bg-background-50 hover:bg-background-100 transition-colors whitespace-nowrap disabled:opacity-50 cursor-pointer">
              {actionLoading === 'portal' ? 'Opening...' : 'Manage Payment Method'}
            </button>
            <Link to="/dashboard/settings/billing/change-plan" className="px-4 py-2 text-sm font-medium rounded-lg bg-primary-500 text-background-50 hover:bg-primary-600 transition-colors whitespace-nowrap cursor-pointer">
              Change Plan
            </Link>
          </div>
        </div>

        {/* Trial info */}
        {accessStatus === 'trial_access' && trialEnd && (
          <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-start gap-3">
              <i className="ri-time-line text-amber-600 text-lg mt-0.5"></i>
              <div>
                <p className="text-sm font-semibold text-amber-800">Free Trial</p>
                <p className="text-sm text-amber-700 mt-0.5">
                  {daysLeft && daysLeft > 0
                    ? `Your trial ends in ${daysLeft} day${daysLeft === 1 ? '' : 's'} on ${trialEnd.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}.`
                    : 'Your trial has ended.'}
                </p>
                <p className="text-sm text-amber-700">Subscribe to a plan to keep full access to your garage data.</p>
              </div>
            </div>
          </div>
        )}

        {accessStatus === 'payment_attention' && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm font-semibold text-red-700">Payment Required</p>
            <p className="text-sm text-red-600 mt-0.5">Your payment could not be processed. Please update your payment method.</p>
            <button onClick={handlePortal} className="mt-2 px-4 py-1.5 text-sm font-medium bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors whitespace-nowrap cursor-pointer">Update Payment</button>
          </div>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-500 uppercase tracking-wide">Plan Price</p>
          <p className="text-xl font-bold text-foreground-950 mt-1">{plan ? `£${plan.monthlyPrice}` : '—'}</p>
          <p className="text-xs text-foreground-400">per month, excl. VAT</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-500 uppercase tracking-wide">Next Billing</p>
          <p className="text-xl font-bold text-foreground-950 mt-1">{nextBilling ? nextBilling.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : sub?.cancelAtPeriodEnd ? 'N/A (ending)' : 'N/A'}</p>
          <p className="text-xs text-foreground-400">{sub?.billingInterval === 'year' ? 'Annual' : 'Monthly'} billing</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-500 uppercase tracking-wide">AI Receptionist</p>
          <p className="text-xl font-bold text-foreground-950 mt-1">
            {aiAddon && (aiAddon.status === 'active' || aiAddon.status === 'trial') ? (
              <span className="text-green-700">Active</span>
            ) : (
              <span className="text-foreground-500">{AI_RECEPTIONIST_ADDONS[0] ? `£${AI_RECEPTIONIST_ADDONS[0].monthlyPrice}/mo` : 'Add-on'}</span>
            )}
          </p>
          <p className="text-xs text-foreground-400">{aiAddon?.status === 'trial' && aiAddon.trialEndsAt ? `Trial until ${new Date(aiAddon.trialEndsAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}` : aiAddon?.status === 'active' ? 'Paid add-on' : 'Optional add-on'}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-500 uppercase tracking-wide">Payment Method</p>
          <p className="text-xl font-bold text-foreground-950 mt-1">{billing?.stripeCustomer ? 'Stripe (Managed)' : 'Not set up'}</p>
          <p className="text-xs text-foreground-400">Managed via Stripe</p>
        </div>
      </div>

      {/* Plans Grid */}
      {!sub && (
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-foreground-900 font-heading mb-4">Select Your Plan</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {PRICING_PLANS.map((p) => {
              const pk = p.name.replace('GarageFlow ', '').toLowerCase();
              const isNetwork = pk === 'network';
              return (
                <div key={p.name} className={`bg-background-50 border rounded-lg p-4 flex flex-col ${p.highlighted ? 'ring-2 ring-primary-500 border-primary-500' : 'border-background-200'}`}>
                  <h3 className="font-heading font-semibold text-foreground-900">{p.name}</h3>
                  <div className="my-2">
                    <span className="text-2xl font-bold text-foreground-950">£{p.monthlyPrice}</span>
                    <span className="text-sm text-foreground-500">/month</span>
                  </div>
                  {isNetwork ? (
                    <Link to="/demo" className="mt-auto pt-3 px-4 py-2 text-sm font-medium text-center border border-background-300 bg-background-50 rounded-lg hover:bg-background-100 whitespace-nowrap cursor-pointer">Contact Sales</Link>
                  ) : (
                    <button onClick={() => handleSubscribe(pk)} disabled={actionLoading === pk} className="mt-auto pt-3 px-4 py-2 text-sm font-medium text-center bg-primary-500 text-background-50 rounded-lg hover:bg-primary-600 disabled:opacity-50 whitespace-nowrap cursor-pointer">
                      {actionLoading === pk ? 'Starting...' : 'Subscribe'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Billing Invoices */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-5 md:p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground-900 font-heading">Billing Invoices</h2>
          <Link to="/dashboard/settings/billing/invoices" className="text-sm text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap">View all</Link>
        </div>
        {stripeInvoices.length === 0 ? (
          <p className="text-sm text-foreground-500 py-4">No billing invoices yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-background-200">
                  <th className="text-left py-2 px-3 text-foreground-500 font-medium">Number</th>
                  <th className="text-left py-2 px-3 text-foreground-500 font-medium">Date</th>
                  <th className="text-left py-2 px-3 text-foreground-500 font-medium">Amount</th>
                  <th className="text-left py-2 px-3 text-foreground-500 font-medium">Status</th>
                  <th className="text-right py-2 px-3 text-foreground-500 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {stripeInvoices.slice(0, 5).map((inv: any) => (
                  <tr key={inv.id} className="border-b border-background-100">
                    <td className="py-2 px-3 text-foreground-800">{inv.number || inv.id.slice(-8)}</td>
                    <td className="py-2 px-3 text-foreground-600">{new Date(inv.created * 1000).toLocaleDateString('en-GB')}</td>
                    <td className="py-2 px-3 text-foreground-800">£{(inv.total / 100).toFixed(2)}</td>
                    <td className="py-2 px-3">
                      <span className={`px-2 py-0.5 text-xs rounded-full ${inv.status === 'paid' ? 'bg-green-100 text-green-700' : inv.status === 'open' ? 'bg-amber-100 text-amber-700' : 'bg-background-200 text-foreground-600'}`}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-right">
                      {inv.hosted_invoice_url && (
                        <a href={inv.hosted_invoice_url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap">View</a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Plan Limits */}
      {billing?.features && billing.features.length > 0 && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-5 md:p-6 mb-6">
          <h2 className="text-lg font-semibold text-foreground-900 font-heading mb-4">Plan Limits & Features</h2>
          <div className="space-y-2">
            {billing.features.map((f: any) => (
              <div key={f.key} className="flex items-center justify-between py-2 border-b border-background-100 last:border-0">
                <div className="flex items-center gap-2">
                  {f.enabled ? (
                    <i className="ri-check-line text-accent-500 text-sm"></i>
                  ) : (
                    <i className="ri-close-line text-foreground-400 text-sm"></i>
                  )}
                  <span className="text-sm text-foreground-700">{f.key.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}</span>
                </div>
                <span className="text-sm text-foreground-500">
                  {f.limit && f.limit > 0 ? `Up to ${f.limit}` : f.enabled ? 'Unlimited' : '—'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-5 md:p-6">
        <h2 className="text-lg font-semibold text-foreground-900 font-heading mb-4">Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link to="/dashboard/settings/billing/change-plan" className="px-4 py-2 text-sm font-medium rounded-lg bg-primary-500 text-background-50 hover:bg-primary-600 transition-colors whitespace-nowrap cursor-pointer">
            Change Plan
          </Link>
          {sub && !sub.cancelAtPeriodEnd && (
            <button onClick={handlePortal} disabled={actionLoading === 'portal'} className="px-4 py-2 text-sm font-medium rounded-lg border border-background-300 bg-background-50 hover:bg-background-100 transition-colors whitespace-nowrap disabled:opacity-50 cursor-pointer">
              Manage in Stripe Customer Portal
            </button>
          )}
          <Link to="/support" className="px-4 py-2 text-sm font-medium rounded-lg border border-background-300 bg-background-50 hover:bg-background-100 transition-colors whitespace-nowrap cursor-pointer">
            Billing Support
          </Link>
        </div>
      </div>
    </div>
  );
}