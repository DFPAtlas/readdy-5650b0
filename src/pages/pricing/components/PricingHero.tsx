import { Link } from 'react-router-dom';

export default function PricingHero() {
  return (
    <section className="py-14 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary-700 bg-primary-50 px-3 py-1 rounded-full mb-5">
            Simple, transparent pricing
          </span>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground-950 font-heading tracking-tight leading-tight text-balance">
            Choose the right GarageFlow plan for your workshop
          </h1>
          <p className="mt-4 text-base md:text-lg text-foreground-600 max-w-2xl leading-relaxed">
            Start with the tools your garage needs today and upgrade as your team, workshop or locations grow. No hidden software fees and no long-term lock-in.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 md:gap-5">
            {[
              { icon: 'ri-calendar-check-line', label: '60-day founding pilot' },
              { icon: 'ri-bank-card-line', label: 'No card required' },
              { icon: 'ri-close-circle-line', label: 'Cancel anytime after the pilot' },
              { icon: 'ri-phone-line', label: 'UK-based support' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-1.5 text-sm text-foreground-600">
                <i className={`${item.icon} text-accent-500 text-base`} aria-hidden="true"></i>
                <span>{item.label}</span>
              </div>
            ))}
          </div>

          <p className="mt-6 text-xs text-foreground-500 bg-background-100 px-4 py-2 rounded-full">
            All prices exclude VAT. Usage-based services and payment-processing fees are charged separately.
          </p>
        </div>
      </div>
    </section>
  );
}