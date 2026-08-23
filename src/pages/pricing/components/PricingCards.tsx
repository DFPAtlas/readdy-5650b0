import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PRICING_PLANS } from '@/data/pricing';

type BillingMode = 'monthly' | 'annual';

export default function PricingCards() {
  const [billing, setBilling] = useState<BillingMode>('monthly');

  return (
    <section className="py-14 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        {/* Toggle */}
        <div className="flex items-center justify-center mb-12">
          <div
            className="inline-flex items-center bg-background-200 rounded-full p-1.5"
            role="radiogroup"
            aria-label="Billing period"
          >
            <button
              type="button"
              role="radio"
              aria-checked={billing === 'monthly'}
              onClick={() => setBilling('monthly')}
              className={`px-6 py-2.5 text-sm font-semibold rounded-full transition-all whitespace-nowrap ${
                billing === 'monthly'
                  ? 'bg-background-50 text-foreground-950'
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
              className={`px-6 py-2.5 text-sm font-semibold rounded-full transition-all whitespace-nowrap ${
                billing === 'annual'
                  ? 'bg-background-50 text-foreground-950'
                  : 'text-foreground-600 hover:text-foreground-800'
              }`}
            >
              Annual
              <span className="ml-1.5 text-[11px] text-accent-700 bg-accent-100 px-2 py-0.5 rounded-full font-semibold">
                Save 2 months
              </span>
            </button>
          </div>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 md:gap-6">
          {PRICING_PLANS.map((plan) => {
            const isAnnual = billing === 'annual' && plan.annualPrice !== null;
            const price = isAnnual ? plan.annualPrice! : plan.monthlyPrice;
            const period = isAnnual ? '/year' : '/month';
            const showFrom = plan.priceSuffix && billing === 'monthly';

            return (
              <div
                key={plan.name}
                className={`relative flex flex-col bg-background-50 border rounded-xl overflow-hidden transition-colors ${
                  plan.highlighted
                    ? 'ring-2 ring-primary-500 border-primary-500'
                    : 'border-background-200 hover:border-background-300'
                }`}
              >
                {/* Top band */}
                {plan.highlighted && (
                  <div className="bg-primary-500 px-5 py-2.5 text-center">
                    <span className="text-xs font-bold text-background-50 uppercase tracking-wider">
                      {plan.badge || 'Recommended'}
                    </span>
                  </div>
                )}
                {!plan.highlighted && plan.badge && (
                  <div
                    className={`px-5 py-2.5 text-center ${
                      plan.name === 'GarageFlow Network'
                        ? 'bg-secondary-100'
                        : 'bg-accent-50'
                    }`}
                  >
                    <span
                      className={`text-xs font-bold uppercase tracking-wider ${
                        plan.name === 'GarageFlow Network'
                          ? 'text-secondary-800'
                          : 'text-accent-800'
                      }`}
                    >
                      {plan.badge}
                    </span>
                  </div>
                )}

                <div className="p-5 md:p-6 flex flex-col flex-1">
                  <div className="mb-4">
                    <h3 className="font-heading text-lg font-semibold text-foreground-900">
                      {plan.name}
                    </h3>
                    <p className="text-sm text-foreground-600 mt-1 leading-relaxed">
                      {plan.description}
                    </p>
                  </div>

                  <div className="mb-5 pb-5 border-b border-background-200">
                    <div className="flex items-baseline gap-1.5">
                      {showFrom && (
                        <span className="text-sm text-foreground-500 font-medium">
                          From
                        </span>
                      )}
                      <span className="text-4xl md:text-5xl font-bold text-foreground-950 font-heading tracking-tight">
                        £{price}
                      </span>
                      {plan.annualPrice !== null && (
                        <span className="text-sm text-foreground-500 font-medium">
                          {period}
                        </span>
                      )}
                    </div>
                    {isAnnual && plan.annualEquivalent !== 'Custom' && (
                      <p className="text-xs text-foreground-500 mt-1.5">
                        Approx. £{plan.annualEquivalent}/month
                      </p>
                    )}
                    {billing === 'annual' && plan.annualPrice === null && (
                      <p className="text-sm text-foreground-600 mt-1">
                        Contact us for annual pricing
                      </p>
                    )}
                    <p className="text-[11px] text-foreground-400 mt-1">
                      Excludes VAT
                    </p>
                  </div>

                  {/* Primary CTA */}
                  {plan.name !== 'GarageFlow Network' ? (
                    <Link
                      to="/founding-application"
                      className={`block w-full text-center px-5 py-3 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap mb-2 ${
                        plan.highlighted
                          ? 'bg-primary-500 text-background-50 hover:bg-primary-600'
                          : 'bg-background-100 text-foreground-800 hover:bg-background-200 border border-background-300'
                      }`}
                    >
                      Apply for Founding Access
                    </Link>
                  ) : (
                    <Link
                      to="/demo"
                      className="block w-full text-center px-5 py-3 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap mb-2 bg-background-100 text-foreground-800 hover:bg-background-200 border border-background-300"
                    >
                      Book a Demo
                    </Link>
                  )}

                  {/* Existing customer link */}
                  <Link
                    to="/login"
                    className="block w-full text-center px-5 py-2 text-xs font-medium text-foreground-500 hover:text-foreground-700 transition-colors whitespace-nowrap mb-5"
                  >
                    Already have an account? Sign in to manage your plan.
                  </Link>

                  <ul className="space-y-2.5 flex-1">
                    {plan.features.map((f) => (
                      <li
                        key={f}
                        className="flex items-start gap-2.5 text-sm text-foreground-700"
                      >
                        <div
                          className={`w-5 h-5 flex items-center justify-center rounded-full flex-shrink-0 mt-0.5 ${
                            plan.highlighted
                              ? 'bg-primary-100 text-primary-600'
                              : 'bg-accent-50 text-accent-500'
                          }`}
                        >
                          <i
                            className="ri-check-line text-xs"
                            aria-hidden="true"
                          ></i>
                        </div>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-10">
          <p className="text-sm text-foreground-600 mb-4 max-w-lg mx-auto">
            Not sure which plan fits? Book a walkthrough and we will recommend
            the most suitable option for your garage.
          </p>
          <Link
            to="/demo"
            className="inline-flex items-center px-6 py-3 text-sm font-semibold text-foreground-800 border border-background-300 bg-background-50 hover:bg-background-100 rounded-lg transition-colors whitespace-nowrap"
          >
            Book a Pricing Walkthrough
          </Link>
        </div>
      </div>
    </section>
  );
}