import { PRICING_FAQS } from '@/data/pricing';

export default function PricingFAQ() {
  return (
    <section className="py-14 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-secondary-700 bg-secondary-50 px-3 py-1 rounded-full mb-5">
            Common questions
          </span>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground-950 font-heading tracking-tight">
            Frequently asked questions about pricing
          </h2>
        </div>
        <div className="max-w-3xl mx-auto divide-y divide-background-200 bg-background-50 border border-background-200 rounded-xl overflow-hidden">
          {PRICING_FAQS.map((faq, i) => (
            <details key={i} className="group" open={i === 0}>
              <summary className="flex items-center justify-between cursor-pointer list-none px-6 py-5 hover:bg-background-100/50 transition-colors">
                <h3 className="text-base font-semibold text-foreground-900 pr-6">
                  {faq.q}
                </h3>
                <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-background-100 text-foreground-500 group-open:hidden">
                  <i className="ri-add-line text-lg" aria-hidden="true"></i>
                </span>
                <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-primary-100 text-primary-600 hidden group-open:block">
                  <i
                    className="ri-subtract-line text-lg"
                    aria-hidden="true"
                  ></i>
                </span>
              </summary>
              <div className="px-6 pb-5 text-sm text-foreground-600 leading-relaxed">
                <p>{faq.a}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}