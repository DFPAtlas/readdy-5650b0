import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PRICING_PLANS } from '@/data/pricing';
import { supabase } from '@/lib/supabase';

type BillingMode = 'monthly' | 'annual';

export default function PricingCards() {
  const [billing, setBilling] = useState<BillingMode>('monthly');
  const [subscribingPlan, setSubscribingPlan] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const navigate = useNavigate();

  async function handleSubscribe(planKey: string) {
    setSubscribingPlan(planKey);
    setCheckoutError(null);

    try {
      const basePath = __BASE_PATH__ || '';
      const successUrl = `${window.location.origin}${basePath}/checkout/success?session_id={CHECKOUT_SESSION_ID}`;
      const cancelUrl = `${window.location.origin}${basePath}/checkout/cancel`;

      const { data, error } = await supabase.functions.invoke('create-subscription-checkout', {
        body: {
          plan: planKey,
          billing,
          successUrl,
          cancelUrl,
        },
      });

      if (error) throw new Error(error.message || 'Failed to create checkout session');
      if (!data?.url) throw new Error('No checkout URL returned');

      window.location.href = data.url;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setCheckoutError(message);
      setSubscribingPlan(null);
    }
  }

  return (
    <section className="py-14 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        {/* Toggle */}
        <div className="flex items-center justify-center mb-12">
          <div
            className="inline-flex items-center bg-background-200 rounded-full p-1"
            role="radiogroup"
            aria-label="Billing period"
          >
            <button
              type="button"
              role="radio"
              aria-checked={billing === 'monthly'}
              onClick={() => setBilling('monthly')}
              className={`px-5 py-2.5 text-sm font-semibold rounded-full transition-all whitespace-nowrap ${
                billing === 'monthly'
                  ? 'bg-background-50 text-foreground-950 shadow-sm'
                  : 'text-foreground-600 hover:text-foreground-800'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={billing === 'annual'}
              onClick={() => setBilling('annual')}
              className={`px-5 py-2.5 text-sm font-semibold rounded-full transition-all whitespace-nowrap ${
                billing === 'annual'
                  ? 'bg-background-50 text-foreground-950 shadow-sm'
                  : 'text-foreground-600 hover:text-foreground-800'
              }`}
            >
              Annual
              <span className="ml-1.5 text-[11px] text-accent-600 bg-accent-50 px-1.5 py-0.5 rounded-full">
                Save 2 months
              </span>
            </button>
          </div>
        </div>

        {/* Error message */}
        {checkoutError && (
          <div className="max-w-lg mx-auto mb-8 p-4 bg-red-50 border border-red-200 rounded-lg text-center">
            <p className="text-sm text-red-700">{checkoutError}</p>
            <button
              onClick={() => setCheckoutError(null)}
              className="mt-2 text-xs text-red-600 hover:text-red-800 underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 md:gap-8">
          {PRICING_PLANS.map((plan) => {
            const isAnnual = billing === 'annual' && plan.annualPrice !== null;
            const price = isAnnual ? plan.annualPrice! : plan.monthlyPrice;
            const period = isAnnual ? '/year' : '/month';
            const showFrom = plan.priceSuffix && billing === 'monthly';
            const planKey = plan.name.replace('GarageFlow ', '').toLowerCase();

            const isSubscribing = subscribingPlan === planKey;

            return (
              <div
                key={plan.name}
                className={`relative flex flex-col bg-background-50 border rounded-lg p-5 md:p-6 transition-colors ${
                  plan.highlighted
                    ? 'ring-2 ring-primary-500 border-primary-500'
                    : 'border-background-200 hover:border-background-300'
                }`}
              >
                {plan.badge && (
                  <span
                    className={`absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center px-3 py-1 text-[11px] font-bold rounded-full whitespace-nowrap ${
                      plan.highlighted
                        ? 'bg-primary-500 text-background-50'
                        : 'bg-accent-100 text-accent-800'
                    }`}
                  >
                    {plan.badge}
                  </span>
                )}

                <div className="mb-5">
                  <h3 className="font-heading text-lg font-semibold text-foreground-900">{plan.name}</h3>
                  <p className="text-sm text-foreground-600 mt-1">{plan.description}</p>
                </div>

                <div className="mb-5">
                  <div className="flex items-baseline gap-1">
                    {showFrom && (
                      <span className="text-sm text-foreground-500 font-medium">From</span>
                    )}
                    <span className="text-4xl font-bold text-foreground-950 font-heading">
                      £{price}
                    </span>
                    {plan.annualPrice !== null && (
                      <span className="text-sm text-foreground-500">{period}</span>
                    )}
                  </div>
                  {isAnnual && plan.annualEquivalent !== 'Custom' && (
                    <p className="text-xs text-foreground-500 mt-1">
                      Approx. £{plan.annualEquivalent}/month
                    </p>
                  )}
                  {billing === 'annual' && plan.annualPrice === null && (
                    <p className="text-sm text-foreground-600 mt-1">Contact us for annual pricing</p>
                  )}
                  <p className="text-[11px] text-foreground-400 mt-2">Excludes VAT</p>
                </div>

                {/* Stripe Checkout button */}
                {plan.name !== 'GarageFlow Network' ? (
                  <button
                    type="button"
                    onClick={() => handleSubscribe(planKey)}
                    disabled={isSubscribing}
                    className={`block w-full text-center px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap mb-3 cursor-pointer ${
                      plan.highlighted
                        ? 'bg-primary-500 text-background-50 hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed'
                        : 'bg-background-100 text-foreground-800 hover:bg-background-200 border border-background-300 disabled:opacity-50 disabled:cursor-not-allowed'
                    }`}
                  >
                    {isSubscribing ? (
                      <span className="inline-flex items-center gap-2">
                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Redirecting...
                      </span>
                    ) : (
                      `Subscribe ${billing === 'annual' ? 'Annually' : 'Monthly'}`
                    )}
                  </button>
                ) : (
                  <Link
                    to={plan.ctaRoute}
                    className="block w-full text-center px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap mb-3 bg-background-100 text-foreground-800 hover:bg-background-200 border border-background-300"
                  >
                    {plan.ctaLabel}
                  </Link>
                )}

                {/* Founding programme secondary CTA */}
                <Link
                  to="/founding-application"
                  className="block w-full text-center px-5 py-2 text-xs font-medium text-foreground-500 hover:text-foreground-700 transition-colors whitespace-nowrap mb-5"
                >
                  or apply for Founding Programme
                </Link>

                <ul className="space-y-2 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-foreground-700">
                      <i className="ri-check-line text-accent-500 mt-0.5 flex-shrink-0 text-sm" aria-hidden="true"></i>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-8">
          <p className="text-sm text-foreground-600 mb-3">
            Not sure which plan fits? Book a walkthrough and we will recommend the most suitable option for your garage.
          </p>
          <Link
            to="/demo"
            className="inline-flex items-center px-5 py-2.5 text-sm font-semibold text-foreground-800 border border-background-300 bg-background-50 hover:bg-background-100 rounded-lg transition-colors whitespace-nowrap"
          >
            Book a Pricing Walkthrough
          </Link>
        </div>
      </div>
    </section>
  );
}