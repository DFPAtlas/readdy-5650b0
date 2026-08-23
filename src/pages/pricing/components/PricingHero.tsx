import { Link } from 'react-router-dom';

export default function PricingHero() {
  const badges = [
    { icon: 'ri-calendar-check-line', label: '60-day founding pilot' },
    { icon: 'ri-bank-card-line', label: 'No card required' },
    { icon: 'ri-close-circle-line', label: 'Cancel anytime after pilot' },
    { icon: 'ri-customer-service-2-line', label: 'UK-based support' },
  ];

  return (
    <section className="relative overflow-hidden bg-background-50">
      {/* Decorative soft blobs */}
      <div className="absolute top-0 right-0 -translate-y-1/3 translate-x-1/4 w-[700px] h-[700px] rounded-full bg-primary-100/50 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/4 w-[600px] h-[600px] rounded-full bg-accent-100/40 blur-[100px] pointer-events-none" />

      <div className="relative py-20 md:py-28 lg:py-32">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary-700 bg-primary-50 px-4 py-1.5 rounded-full mb-8 border border-primary-100/70">
              Simple, transparent pricing
            </span>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground-950 font-heading tracking-tight leading-[1.1] text-balance">
              Choose the right GarageFlow plan for your workshop
            </h1>

            <Link
              to="/founding-application"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-background-50 bg-accent-600 hover:bg-accent-700 px-5 py-2.5 rounded-full transition-colors whitespace-nowrap"
            >
              <i className="ri-star-fill text-sm" aria-hidden="true"></i>
              Founding Programme — Apply now
            </Link>

            <p className="mt-6 text-lg md:text-xl text-foreground-600 max-w-2xl leading-relaxed">
              Start with the tools your garage needs today and upgrade as your team, workshop or locations grow. No hidden software fees and no long-term lock-in.
            </p>

            <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
              {badges.map((item) => (
                <div key={item.label} className="flex items-center gap-2.5 text-sm md:text-base text-foreground-700 font-medium">
                  <div className="w-9 h-9 flex items-center justify-center rounded-full bg-primary-100 text-primary-600">
                    <i className={`${item.icon} text-sm`} aria-hidden="true"></i>
                  </div>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>

            <p className="mt-10 text-xs text-foreground-400">
              All prices exclude VAT. Usage-based services and payment-processing fees are charged separately.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}