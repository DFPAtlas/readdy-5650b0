import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';

export function CTABanner({
  title,
  description,
  primaryCta,
  secondaryCta,
  variant = 'default',
  className = '',
}: {
  title: string;
  description?: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  variant?: 'default' | 'subtle';
  className?: string;
}) {
  if (variant === 'subtle') {
    return (
      <section className={`py-14 md:py-18 lg:py-22 ${className}`}>
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="bg-primary-50/60 border border-primary-100 rounded-xl px-6 py-10 md:px-10 md:py-14 text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              {title}
            </h2>
            {description && (
              <p className="mt-3 text-base text-foreground-600 max-w-xl mx-auto">{description}</p>
            )}
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to={primaryCta.href}>
                <Button variant="primary" size="lg">
                  {primaryCta.label}
                </Button>
              </Link>
              {secondaryCta && (
                <Link to={secondaryCta.href}>
                  <Button variant="outline" size="lg">
                    {secondaryCta.label}
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={`py-16 md:py-20 lg:py-24 bg-primary-600 ${className}`}>
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 text-center">
        <h2 className="text-2xl md:text-3xl font-bold text-background-50 font-heading tracking-tight">
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-base text-primary-100 max-w-xl mx-auto">{description}</p>
        )}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to={primaryCta.href}>
            <Button variant="secondary" size="lg">
              {primaryCta.label}
            </Button>
          </Link>
          {secondaryCta && (
            <a
              href={secondaryCta.href}
              className="px-5 py-3 text-sm font-semibold text-background-50 border-2 border-background-50/30 rounded-lg hover:bg-background-50/10 transition-colors whitespace-nowrap"
            >
              {secondaryCta.label}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

export function LogoStrip({
  title,
  logos,
  className = '',
}: {
  title?: string;
  logos: { name: string; href?: string }[];
  className?: string;
}) {
  return (
    <section className={`py-12 md:py-16 ${className}`}>
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        {title && (
          <p className="text-center text-xs font-semibold uppercase tracking-wider text-foreground-400 mb-8">
            {title}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12 opacity-60">
          {logos.map((logo, i) => (
            <span
              key={i}
              className="text-sm font-semibold text-foreground-400 whitespace-nowrap"
            >
              {logo.name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WorkflowSteps({
  title,
  description,
  steps,
  className = '',
}: {
  title?: string;
  description?: string;
  steps: { number: number; title: string; description: string; icon?: string }[];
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {steps.map((step, i) => (
            <div key={i} className="relative text-center">
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-primary-500 text-background-50 font-bold text-lg mx-auto mb-4 font-heading">
                {step.number}
              </div>
              <h3 className="font-heading text-base font-semibold text-foreground-900 mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-foreground-600 leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}