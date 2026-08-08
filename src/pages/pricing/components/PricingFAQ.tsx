import { PRICING_FAQS } from '@/data/pricing';

export default function PricingFAQ() {
  return (
    <section className="py-14 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight text-center mb-12">
          Frequently asked questions about pricing
        </h2>
        <div className="max-w-3xl mx-auto divide-y divide-background-200">
          {PRICING_FAQS.map((faq, i) => (
            <details key={i} className="group py-5" open={i === 0}>
              <summary className="flex items-center justify-between cursor-pointer list-none">
                <h3 className="text-base font-semibold text-foreground-900 pr-6">
                  {faq.q}
                </h3>
                <span className="flex-shrink-0 text-foreground-400 group-open:hidden">
                  <i className="ri-add-line text-lg" aria-hidden="true"></i>
                </span>
                <span className="flex-shrink-0 text-foreground-400 hidden group-open:block">
                  <i className="ri-subtract-line text-lg" aria-hidden="true"></i>
                </span>
              </summary>
              <div className="mt-3 text-sm text-foreground-600 leading-relaxed">
                <p>{faq.a}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}