import { TestimonialCard } from '@/components/feature/Card';

export function TestimonialSection({
  title,
  description,
  testimonials,
  className = '',
}: {
  title?: string;
  description?: string;
  testimonials: { quote: string; author: string; role: string; company?: string }[];
  className?: string;
}) {
  return (
    <section className={`py-16 md:py-20 lg:py-24 bg-background-100 ${className}`}>
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        {(title || description) && (
          <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
            {title && (
              <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-3 text-base text-foreground-600">{description}</p>
            )}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {testimonials.map((t, i) => (
            <TestimonialCard key={i} {...t} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function StatsSection({
  title,
  stats,
  className = '',
}: {
  title?: string;
  stats: { value: string; label: string }[];
  className?: string;
}) {
  return (
    <section className={`py-14 md:py-18 ${className}`}>
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        {title && (
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight text-center mb-10">
            {title}
          </h2>
        )}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {stats.map((s, i) => (
            <div key={i} className="text-center">
              <p className="text-3xl md:text-4xl font-bold text-foreground-950 font-heading tracking-tight">
                {s.value}
              </p>
              <p className="mt-1 text-sm text-foreground-600">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FAQSection({
  title,
  faqs,
  className = '',
}: {
  title?: string;
  faqs: { question: string; answer: string }[];
  className?: string;
}) {
  return (
    <section className={`py-16 md:py-20 lg:py-24 ${className}`}>
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        {title && (
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight text-center mb-12">
            {title}
          </h2>
        )}
        <div className="max-w-3xl mx-auto divide-y divide-background-200">
          {faqs.map((faq, i) => (
            <details key={i} className="group py-5" open={i === 0}>
              <summary className="flex items-center justify-between cursor-pointer list-none">
                <h3 className="text-base font-semibold text-foreground-900 pr-6">
                  {faq.question}
                </h3>
                <span className="flex-shrink-0 text-foreground-400 group-open:hidden">
                  <i className="ri-add-line text-lg" aria-hidden="true"></i>
                </span>
                <span className="flex-shrink-0 text-foreground-400 hidden group-open:block">
                  <i className="ri-subtract-line text-lg" aria-hidden="true"></i>
                </span>
              </summary>
              <div className="mt-3 text-sm text-foreground-600 leading-relaxed">
                <p>{faq.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}