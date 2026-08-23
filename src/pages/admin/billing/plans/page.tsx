import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import { getBillingPlans } from '@/lib/dataClient';
import type { BillingPlan } from '@/types';

export default function AdminBillingPlans() {
  const [plans, setPlans] = useState<BillingPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPlans();
  }, []);

  async function loadPlans() {
    setLoading(true);
    setError(null);
    try {
      const data = await getBillingPlans();
      setPlans(data || []);
    } catch (e: any) {
      setError(e.message || 'Failed to load plans');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <PageLoading />;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <Link to="/admin/billing" className="text-sm text-foreground-500 hover:text-foreground-700 inline-flex items-center gap-1 mb-2 cursor-pointer">
          <i className="ri-arrow-left-line"></i> Back to Admin
        </Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Billing Plans</h1>
        <p className="text-sm text-foreground-600 mt-1">Server-side plan configuration and Stripe Price ID mappings</p>
      </div>

      {error && <div className="mb-4 p-4 bg-accent-50 border border-accent-200 rounded-lg text-sm text-accent-700">{error}</div>}

      <div className="space-y-4">
        {plans.map((plan) => (
          <div key={plan.id} className="bg-background-50 border border-background-200 rounded-lg p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-heading font-semibold text-foreground-900">{plan.name}</h3>
                <p className="text-sm text-foreground-500">{plan.planKey} &middot; {plan.isContactSales ? 'Contact Sales' : 'Self-Service Checkout'}</p>
              </div>
              <span className={`px-2 py-0.5 text-xs rounded-full ${plan.status === 'active' ? 'bg-primary-100 text-primary-700' : 'bg-background-200 text-foreground-600'}`}>{plan.status}</span>
            </div>
            {plan.description && <p className="text-sm text-foreground-600 mb-3">{plan.description}</p>}
            {/* Prices */}
            {(plan.prices || []).length > 0 && (
              <div className="mb-3">
                <p className="text-xs font-semibold text-foreground-500 uppercase mb-1">Stripe Prices</p>
                <div className="space-y-1">
                  {plan.prices?.map((price: any) => (
                    <div key={price.id} className="flex items-center gap-2 text-sm">
                      <span className="text-foreground-600">{price.currency?.toUpperCase()} £{(price.unitAmountMinor / 100).toFixed(2)}/{price.interval}</span>
                      <code className="text-xs bg-background-100 px-1.5 py-0.5 rounded text-foreground-500">{price.stripePriceId}</code>
                      <span className={`text-xs ${price.environment === 'live' ? 'text-accent-600' : 'text-foreground-400'}`}>{price.environment}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {/* Features */}
            {(plan.features || []).length > 0 && (
              <div>
                <p className="text-xs font-semibold text-foreground-500 uppercase mb-1">Features</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-1">
                  {plan.features?.map((f: any) => (
                    <div key={f.featureKey} className="flex items-center gap-1.5 text-xs">
                      {f.enabled ? <i className="ri-check-line text-accent-500 text-xs"></i> : <i className="ri-close-line text-foreground-400 text-xs"></i>}
                      <span className="text-foreground-600">{f.featureKey.replace(/_/g, ' ')}</span>
                      {f.limitValue && f.limitValue > 0 && <span className="text-foreground-400">({f.limitValue})</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}