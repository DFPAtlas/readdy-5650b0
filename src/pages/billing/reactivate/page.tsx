import { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPlatformCustomerPortal } from '@/lib/dataClient';

export default function BillingReactivate() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleReactivate() {
    setLoading(true);
    setError(null);
    try {
      const { url } = await createPlatformCustomerPortal();
      window.location.href = url;
    } catch (e: any) {
      setError(e.message || 'Failed to open customer portal');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background-50 px-4">
      <div className="max-w-md w-full bg-background-50 border border-background-200 rounded-lg p-8 text-center">
        <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-accent-100 flex items-center justify-center">
          <i className="ri-refresh-line text-2xl text-accent-600"></i>
        </div>
        <h1 className="text-xl font-bold text-foreground-950 font-heading mb-2">Reactivate Your Subscription</h1>
        <p className="text-sm text-foreground-600 mb-6">
          Your subscription is scheduled to end. You can reactivate it to keep full access 
          to your GarageFlow account and all your data.
        </p>

        {error && (
          <div className="mb-4 p-3 bg-accent-50 border border-accent-200 rounded-lg">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <div className="flex flex-col gap-3">
          <button
            onClick={handleReactivate}
            disabled={loading}
            className="w-full px-6 py-2.5 text-sm font-medium bg-primary-500 text-background-50 rounded-lg hover:bg-primary-600 transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
          >
            {loading ? 'Opening Stripe...' : 'Reactivate Subscription'}
          </button>
          <Link to="/dashboard/settings/billing" className="w-full px-6 py-2.5 text-sm font-medium border border-background-300 rounded-lg hover:bg-background-100 transition-colors whitespace-nowrap cursor-pointer">
            Back to Billing
          </Link>
        </div>
      </div>
    </div>
  );
}