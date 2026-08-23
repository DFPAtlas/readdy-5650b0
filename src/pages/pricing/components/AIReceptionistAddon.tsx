import { Link } from 'react-router-dom';
import { AI_RECEPTIONIST_ADDONS, AI_CALLING_NOTE } from '@/data/pricing';

export default function AIReceptionistAddon() {
  return (
    <section className="py-14 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-secondary-700 bg-secondary-50 px-3 py-1 rounded-full mb-5">
            Optional AI telephone receptionist
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Answer more calls without taking your team away from the workshop
          </h2>
          <p className="mt-3 text-base text-foreground-600 max-w-xl mx-auto leading-relaxed">
            Add an AI telephone receptionist to any eligible GarageFlow plan.
            It can answer configured calls, collect customer and vehicle
            details, create booking requests and produce organised call
            summaries.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 max-w-4xl mx-auto">
          {AI_RECEPTIONIST_ADDONS.map((addon) => (
            <div
              key={addon.name}
              className={`relative flex flex-col bg-background-50 border rounded-xl overflow-hidden transition-colors ${
                addon.highlighted
                  ? 'ring-2 ring-primary-500 border-primary-500'
                  : 'border-background-200 hover:border-background-300'
              }`}
            >
              {addon.badge && (
                <div className="bg-secondary-100 px-5 py-2.5 text-center">
                  <span className="text-xs font-bold text-secondary-800 uppercase tracking-wider whitespace-nowrap">
                    {addon.badge}
                  </span>
                </div>
              )}

              <div className="p-5 md:p-6 flex flex-col flex-1">
                <h3 className="font-heading text-lg font-semibold text-foreground-900">
                  {addon.name}
                </h3>

                <div className="mt-4 mb-4">
                  <span className="text-3xl md:text-4xl font-bold text-foreground-950 font-heading tracking-tight">
                    £{addon.monthlyPrice}
                  </span>
                  <span className="text-sm text-foreground-500 ml-1 font-medium">
                    /month
                  </span>
                  <p className="text-xs text-foreground-400 mt-1">
                    Excludes VAT
                  </p>
                </div>

                <div className="flex flex-col gap-2 mb-5 p-4 bg-background-100 rounded-xl">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-foreground-700 font-medium">
                      {addon.minutesIncluded.toLocaleString()} AI call minutes
                      included
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-foreground-700">
                      Additional minutes
                    </span>
                    <span className="font-semibold text-foreground-900">
                      {addon.additionalMinuteRate} per minute
                    </span>
                  </div>
                </div>

                <Link
                  to={addon.ctaRoute}
                  className={`block w-full text-center px-5 py-3 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap mb-5 ${
                    addon.badge
                      ? 'bg-primary-500 text-background-50 hover:bg-primary-600'
                      : 'bg-background-100 text-foreground-800 hover:bg-background-200 border border-background-300'
                  }`}
                >
                  {addon.ctaLabel}
                </Link>

                <ul className="space-y-2.5 flex-1">
                  {addon.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2.5 text-sm text-foreground-700"
                    >
                      <div className="w-5 h-5 flex items-center justify-center rounded-full bg-accent-50 text-accent-500 flex-shrink-0 mt-0.5">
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
          ))}
        </div>

        <div className="max-w-3xl mx-auto mt-8">
          <div className="bg-secondary-50 border border-secondary-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 flex items-center justify-center rounded-full bg-secondary-100 text-secondary-700 flex-shrink-0 mt-0.5">
                <i className="ri-information-line text-base"></i>
              </div>
              <p className="text-sm text-secondary-800 leading-relaxed">
                {AI_CALLING_NOTE}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}