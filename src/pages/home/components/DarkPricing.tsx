import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PRICING_PLANS } from '@/data/pricing';

export default function DarkPricing() {
  const [annual, setAnnual] = useState(false);

  return (
    <section className="py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-10">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary-400">Pricing</p>
          <h2 className="mt-3 text-3xl md:text-4xl font-bold text-foreground-950 font-heading tracking-tight">
            Plans that scale with your garage
          </h2>
          <p className="mt-4 text-base text-foreground-500">
            Flexible monthly billing. No long-term lock-in.
          </p>
        </div>

        {/* Billing toggle */}
        <div className="flex items-center justify-center mb-12">
          <div className="inline-flex items-center rounded-full border border-background-200 bg-background-100 p-1">
            <button
              type="button"
              onClick={() => setAnnual(false)}
              className={`px-4 py-2 text-sm font-medium rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                !annual ? 'bg-primary-500 text-white' : 'text-foreground-500 hover:text-foreground-200'
              }`}
            >
              Billed Monthly
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              className={`px-4 py-2 text-sm font-medium rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                annual ? 'bg-primary-500 text-white' : 'text-foreground-500 hover:text-foreground-200'
              }`}
            >
              Billed Annually
              <span className="ml-1.5 text-xs text-accent-400">Save up to 20%</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {PRICING_PLANS.map((plan) => {
            const name = plan.name.replace('GarageFlow ', '');
            const isNetwork = plan.annualPrice === null;
            const price = annual && !isNetwork ? plan.annualEquivalent.replace('£', '') : plan.monthlyPrice;

            return (
              <div
                key={plan.name}
                className={`relative flex flex-col rounded-lg border p-6 ${
                  plan.highlighted
                    ? 'border-primary-500/50 bg-primary-500/5 shadow-[0_0_50px_-15px_rgba(56,189,248,0.45)]'
                    : 'border-background-200 bg-background-100'
                }`}
              >
                {plan.highlighted && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary-500 px-3 py-1 text-xs font-semibold text-white whitespace-nowrap">
                    Most Popular
                  </span>
                )}

                <h3 className="text-base font-semibold text-foreground-200 font-heading">{name}</h3>
                <p className="mt-1 text-xs text-foreground-500 min-h-[32px]">{plan.description}</p>

                <div className="mt-4 flex items-baseline gap-1">
                  {plan.priceSuffix && (
                    <span className="text-sm text-foreground-500 mr-1">{plan.priceSuffix}</span>
                  )}
                  <span className="text-4xl font-bold text-foreground-950 font-heading tracking-tight">
                    {isNetwork ? 'Custom' : `£${price}`}
                  </span>
                  {!isNetwork && <span className="text-sm text-foreground-500">/mo</span>}
                </div>
                {annual && !isNetwork && (
                  <p className="mt-1 text-xs text-foreground-600">billed annually</p>
                )}

                <ul className="mt-6 space-y-2.5 flex-1">
                  {plan.features.slice(0, 6).map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-foreground-400">
                      <i className="ri-check-line text-accent-400 mt-0.5" aria-hidden="true"></i>
                      <span>{feature}</span>
                    </li>
                  ))}
                  {plan.features.length > 6 && (
                    <li className="text-xs text-foreground-600">
                      + {plan.features.length - 6} more features
                    </li>
                  )}
                </ul>

                <Link
                  to={plan.ctaRoute}
                  className={`mt-6 inline-flex items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-semibold transition-colors whitespace-nowrap ${
                    plan.highlighted
                      ? 'bg-primary-500 text-white hover:bg-primary-600'
                      : 'border border-background-300 text-foreground-200 hover:bg-background-200/50'
                  }`}
                >
                  {plan.ctaLabel}
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}