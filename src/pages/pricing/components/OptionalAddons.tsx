import { OPTIONAL_ADDONS } from '@/data/pricing';

export default function OptionalAddons() {
  return (
    <section className="py-14 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-secondary-700 bg-secondary-50 px-3 py-1 rounded-full mb-5">
            Additional services
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Optional services and usage
          </h2>
        </div>

        {/* Desktop table */}
        <div className="hidden md:block max-w-3xl mx-auto">
          <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
            <div className="divide-y divide-background-200">
              {OPTIONAL_ADDONS.map((item, i) => (
                <div
                  key={item.name}
                  className={`flex items-center justify-between px-6 py-4 ${
                    i % 2 === 0 ? 'bg-background-50' : 'bg-background-100/40'
                  }`}
                >
                  <span className="text-sm text-foreground-800">
                    {item.name}
                  </span>
                  <span className="text-sm font-semibold text-foreground-900 whitespace-nowrap">
                    {item.price}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden space-y-3 max-w-lg mx-auto">
          {OPTIONAL_ADDONS.map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between bg-background-50 border border-background-200 rounded-xl px-5 py-4"
            >
              <span className="text-sm text-foreground-800">{item.name}</span>
              <span className="text-sm font-semibold text-foreground-900 whitespace-nowrap">
                {item.price}
              </span>
            </div>
          ))}
        </div>

        <p className="text-xs text-foreground-500 text-center mt-6 max-w-2xl mx-auto leading-relaxed">
          Stripe transaction charges, telephone usage above included allowances,
          SMS usage and third-party integration charges are separate from the
          GarageFlow subscription.
        </p>
      </div>
    </section>
  );
}