import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PRICING_PLANS } from '@/data/pricing';
import { createSubscriptionCheckout } from '@/lib/dataClient';

export default function ChangePlanPage() {
  const [subscribing, setSubscribing] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState<string | null>(null);

  async function handleChangePlan(planKey: string) {
    if (planKey === 'network') return;
    setSubscribing(planKey);
    setCheckoutError(null);
    try {
      const { url } = await createSubscriptionCheckout(planKey);
      window.location.href = url;
    } catch (e: any) {
      setCheckoutError(e.message || 'Failed to start checkout');
      setSubscribing(null);
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link to="/dashboard/settings/billing" className="text-sm text-foreground-500 hover:text-foreground-700 inline-flex items-center gap-1 mb-2 cursor-pointer">
          <i className="ri-arrow-left-line"></i> Back to Billing
        </Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Change Plan</h1>
        <p className="text-sm text-foreground-600 mt-1">Compare available plans and upgrade or downgrade your subscription</p>
      </div>

      {checkoutError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-700">{checkoutError}</p>
          <button onClick={() => setCheckoutError(null)} className="mt-2 text-xs text-red-600 underline">Dismiss</button>
        </div>
      )}

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-background-50 rounded-lg p-6 max-w-md mx-4">
            <h3 className="text-lg font-semibold text-foreground-900 mb-2">Confirm Plan Change</h3>
            <p className="text-sm text-foreground-600 mb-4">
              You are about to switch to {PRICING_PLANS.find((p) => p.name.replace('GarageFlow ', '').toLowerCase() === showConfirm)?.name}. 
              Your subscription will be updated immediately and you will be charged the new rate on your next billing date.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button onClick={() => setShowConfirm(null)} className="px-4 py-2 text-sm font-medium border border-background-300 rounded-lg hover:bg-background-100 transition-colors whitespace-nowrap cursor-pointer">Cancel</button>
              <button onClick={() => { handleChangePlan(showConfirm); setShowConfirm(null); }} className="px-4 py-2 text-sm font-medium bg-primary-500 text-background-50 rounded-lg hover:bg-primary-600 whitespace-nowrap cursor-pointer">Confirm</button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
        {PRICING_PLANS.map((plan) => {
          const planKey = plan.name.replace('GarageFlow ', '').toLowerCase();
          const isNetwork = planKey === 'network';

          return (
            <div key={plan.name} className={`bg-background-50 border rounded-lg p-5 flex flex-col ${plan.highlighted ? 'ring-2 ring-primary-500 border-primary-500' : 'border-background-200'}`}>
              {plan.badge && (
                <span className={`inline-flex items-center px-2 py-0.5 text-[11px] font-bold rounded-full self-start mb-3 ${plan.highlighted ? 'bg-primary-500 text-background-50' : 'bg-accent-100 text-accent-800'}`}>
                  {plan.badge}
                </span>
              )}
              <h3 className="font-heading text-lg font-semibold text-foreground-900">{plan.name}</h3>
              <p className="text-sm text-foreground-600 mt-1 mb-3">{plan.description}</p>
              <div className="mb-4">
                <span className="text-3xl font-bold text-foreground-950">£{plan.monthlyPrice}</span>
                <span className="text-sm text-foreground-500">/month</span>
                <p className="text-xs text-foreground-400 mt-0.5">Excludes VAT</p>
              </div>
              <ul className="space-y-1.5 mb-4 flex-1">
                {plan.features.slice(0, 6).map((f) => (
                  <li key={f} className="flex items-start gap-2 text-xs text-foreground-700">
                    <i className="ri-check-line text-accent-500 text-sm mt-0.5 flex-shrink-0"></i>
                    <span>{f}</span>
                  </li>
                ))}
                {plan.features.length > 6 && (
                  <li className="text-xs text-foreground-400 pl-5">+{plan.features.length - 6} more features</li>
                )}
              </ul>
              {isNetwork ? (
                <Link to="/demo" className="block text-center px-4 py-2.5 text-sm font-medium border border-background-300 bg-background-50 rounded-lg hover:bg-background-100 transition-colors whitespace-nowrap cursor-pointer">Contact Sales</Link>
              ) : (
                <button
                  onClick={() => setShowConfirm(planKey)}
                  disabled={subscribing === planKey}
                  className={`w-full px-4 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap disabled:opacity-50 cursor-pointer ${plan.highlighted ? 'bg-primary-500 text-background-50 hover:bg-primary-600' : 'bg-background-100 text-foreground-800 hover:bg-background-200 border border-background-300'}`}
                >
                  {subscribing === planKey ? 'Processing...' : 'Switch to ' + plan.name.replace('GarageFlow ', '')}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}