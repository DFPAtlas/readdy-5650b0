import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getBillingStatus } from '@/lib/dataClient';

export default function BillingCheckoutSuccess() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'timeout' | 'payment_pending'>('loading');
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (!sessionId) {
      setStatus('success');
      return;
    }

    let attempts = 0;
    const maxAttempts = 30;

    const poll = setInterval(async () => {
      attempts++;
      try {
        const billingStatus = await getBillingStatus();
        if (billingStatus.accessStatus === 'full_access' || billingStatus.accessStatus === 'trial_access') {
          setStatus('success');
          clearInterval(poll);
        } else if (billingStatus.stripeStatus === 'incomplete') {
          setStatus('payment_pending');
          clearInterval(poll);
        }
      } catch { /* ignore polling errors */ }

      if (attempts >= maxAttempts) {
        setStatus('timeout');
        clearInterval(poll);
      }
    }, 2000);

    return () => clearInterval(poll);
  }, [sessionId]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background-50 px-4">
      <div className="max-w-md w-full bg-background-50 border border-background-200 rounded-lg p-8 text-center">
        {status === 'loading' && (
          <>
            <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-secondary-100 flex items-center justify-center">
              <svg className="animate-spin h-6 w-6 text-secondary-600" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-foreground-950 font-heading mb-2">Confirming Your Subscription</h1>
            <p className="text-sm text-foreground-600">Please wait while we verify your payment. This may take a moment.</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-primary-100 flex items-center justify-center">
              <i className="ri-check-line text-2xl text-primary-600"></i>
            </div>
            <h1 className="text-xl font-bold text-foreground-950 font-heading mb-2">Subscription Active!</h1>
            <p className="text-sm text-foreground-600 mb-6">Your GarageFlow subscription has been activated. You now have full access to your plan.</p>
            <Link to="/dashboard/settings/billing" className="inline-block px-6 py-2.5 text-sm font-medium bg-primary-500 text-background-50 rounded-lg hover:bg-primary-600 transition-colors whitespace-nowrap cursor-pointer">
              Go to Billing
            </Link>
          </>
        )}

        {status === 'payment_pending' && (
          <>
            <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-secondary-100 flex items-center justify-center">
              <i className="ri-time-line text-2xl text-secondary-600"></i>
            </div>
            <h1 className="text-xl font-bold text-foreground-950 font-heading mb-2">Payment Still Processing</h1>
            <p className="text-sm text-foreground-600 mb-6">Your payment is being processed. You will have full access once it is confirmed.</p>
            <Link to="/dashboard/settings/billing" className="inline-block px-6 py-2.5 text-sm font-medium bg-primary-500 text-background-50 rounded-lg hover:bg-primary-600 transition-colors whitespace-nowrap cursor-pointer">
              Go to Billing
            </Link>
          </>
        )}

        {status === 'timeout' && (
          <>
            <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-secondary-100 flex items-center justify-center">
              <i className="ri-time-line text-2xl text-secondary-600"></i>
            </div>
            <h1 className="text-xl font-bold text-foreground-950 font-heading mb-2">Still Processing</h1>
            <p className="text-sm text-foreground-600 mb-6">Your subscription is being processed. It may take a few minutes. You can check your billing page for the latest status.</p>
            <Link to="/dashboard/settings/billing" className="inline-block px-6 py-2.5 text-sm font-medium bg-primary-500 text-background-50 rounded-lg hover:bg-primary-600 transition-colors whitespace-nowrap cursor-pointer">
              Go to Billing
            </Link>
          </>
        )}
      </div>
    </div>
  );
}