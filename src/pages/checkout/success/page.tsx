import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageLayout from '@/components/feature/PageLayout';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { PageLoading } from '@/components/feature/LoadingState';

export default function CheckoutSuccess() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const { session } = useAuth();

  const [status, setStatus] = useState<'loading' | 'confirmed' | 'failed'>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setStatus('failed');
      setErrorMessage('No session reference was provided.');
      return;
    }

    async function verify() {
      try {
        // Call a protected verification action
        const { data, error } = await supabase.functions.invoke('manage-platform-billing', {
          body: { action: 'verify_checkout_session', sessionId },
        });

        if (error || !data || data.code !== 'OK') {
          setStatus('failed');
          setErrorMessage(data?.message || 'Could not confirm your subscription. Our team has been notified.');
          return;
        }

        setStatus('confirmed');
      } catch {
        setStatus('failed');
        setErrorMessage('Could not reach the verification service. Please check your email for confirmation.');
      }
    }

    verify();
  }, [sessionId]);

  if (status === 'loading') {
    return (
      <PageLayout>
        <section className="py-20 md:py-28 lg:py-32 bg-background-50">
          <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 text-center">
            <div className="w-16 h-16 mx-auto flex items-center justify-center mb-6">
              <i className="ri-loader-4-line text-3xl animate-spin text-foreground-400" aria-hidden="true"></i>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Confirming your subscription...
            </h1>
            <p className="mt-4 text-base text-foreground-600 max-w-lg mx-auto">
              We&apos;re verifying your checkout session. This should only take a moment.
            </p>
          </div>
        </section>
      </PageLayout>
    );
  }

  if (status === 'failed') {
    return (
      <PageLayout>
        <section className="py-20 md:py-28 lg:py-32 bg-background-50">
          <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 text-center">
            <div className="w-16 h-16 md:w-20 md:h-20 flex items-center justify-center rounded-full bg-secondary-100 text-secondary-600 mx-auto mb-6">
              <i className="ri-error-warning-line text-3xl md:text-4xl" aria-hidden="true"></i>
            </div>

            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground-950 font-heading tracking-tight max-w-xl mx-auto">
              We&apos;re checking your subscription
            </h1>

            <p className="mt-4 text-base md:text-lg text-foreground-600 max-w-lg mx-auto">
              {errorMessage || 'Something went wrong while confirming your subscription. Please check your email for a confirmation message.'}
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
              {session ? (
                <Link
                  to="/dashboard"
                  className="inline-flex items-center px-6 py-3 text-sm font-semibold bg-primary-500 text-background-50 hover:bg-primary-600 rounded-lg transition-colors whitespace-nowrap"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center px-6 py-3 text-sm font-semibold bg-primary-500 text-background-50 hover:bg-primary-600 rounded-lg transition-colors whitespace-nowrap"
                >
                  Sign in
                </Link>
              )}
              <Link
                to="/support"
                className="inline-flex items-center px-6 py-3 text-sm font-semibold text-foreground-700 border border-background-300 hover:bg-background-100 rounded-lg transition-colors whitespace-nowrap"
              >
                Contact Support
              </Link>
            </div>

            <p className="mt-6 text-xs text-foreground-400">
              If you received a confirmation email, your subscription is active regardless of what this page shows.
            </p>
          </div>
        </section>
      </PageLayout>
    );
  }

  // Confirmed
  return (
    <PageLayout>
      <section className="py-20 md:py-28 lg:py-32 bg-background-50">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 text-center">
          <div className="w-16 h-16 md:w-20 md:h-20 flex items-center justify-center rounded-full bg-accent-100 text-accent-600 mx-auto mb-6">
            <i className="ri-check-line text-3xl md:text-4xl" aria-hidden="true"></i>
          </div>

          <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground-950 font-heading tracking-tight max-w-xl mx-auto">
            Welcome to GarageFlow!
          </h1>

          <p className="mt-4 text-base md:text-lg text-foreground-600 max-w-lg mx-auto">
            Your subscription has been confirmed. You&apos;ll receive a confirmation email shortly with next steps to get your garage up and running.
          </p>

          <div className="mt-8 p-6 bg-background-100 border border-background-200 rounded-lg max-w-md mx-auto text-left">
            <h2 className="text-sm font-semibold text-foreground-900 mb-3">What happens next</h2>
            <ol className="space-y-2.5">
              {[
                'Check your email for a confirmation and setup instructions.',
                'Our team will reach out within 1 business day to help with onboarding.',
                'Start adding your customers, vehicles, and workshop bays.',
                'Invite your staff and get the workshop diary running.',
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-foreground-700">
                  <span className="w-5 h-5 flex items-center justify-center rounded-full bg-primary-100 text-primary-700 text-xs font-bold flex-shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
            {session ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center px-6 py-3 text-sm font-semibold bg-primary-500 text-background-50 hover:bg-primary-600 rounded-lg transition-colors whitespace-nowrap"
              >
                Go to Dashboard
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center px-6 py-3 text-sm font-semibold bg-primary-500 text-background-50 hover:bg-primary-600 rounded-lg transition-colors whitespace-nowrap"
              >
                Sign in to your account
              </Link>
            )}
            <Link
              to="/garage-management"
              className="inline-flex items-center px-6 py-3 text-sm font-semibold text-foreground-700 border border-background-300 hover:bg-background-100 rounded-lg transition-colors whitespace-nowrap"
            >
              Explore Features
            </Link>
          </div>
        </div>
      </section>
    </PageLayout>
  );
}