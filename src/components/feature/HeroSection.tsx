import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';

export function HeroSection({
  eyebrow,
  heading,
  description,
  primaryCta,
  secondaryCta,
  trustNote,
  imageUrl,
  imageAlt,
  previewContent,
  variant = 'split',
  imageOnly = false,
  className = '',
}: {
  eyebrow?: string;
  heading: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  trustNote?: string;
  imageUrl?: string;
  imageAlt?: string;
  previewContent?: ReactNode;
  variant?: 'split' | 'centered';
  imageOnly?: boolean;
  className?: string;
}) {
  if (variant === 'centered') {
    return (
      <section className={`relative w-full overflow-hidden bg-background-50 ${className}`}>
        <div className="absolute inset-0 bg-gradient-to-b from-primary-50/40 via-background-50 to-background-50" />
        <div className="relative mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 py-16 md:py-24 lg:py-32">
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
            {eyebrow && (
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary-600 bg-primary-50 px-3 py-1 rounded-full mb-5">
                {eyebrow}
              </span>
            )}
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-foreground-950 font-heading tracking-tight leading-tight text-balance">
              {heading}
            </h1>
            <p className="mt-5 text-base md:text-lg text-foreground-600 max-w-2xl leading-relaxed">
              {description}
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center gap-3">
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
            {trustNote && (
              <p className="mt-5 text-xs text-foreground-500">{trustNote}</p>
            )}
          </div>
          {previewContent && (
            <div className="mt-12 md:mt-16 max-w-5xl mx-auto">{previewContent}</div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className={`relative w-full overflow-hidden bg-background-50 ${className}`}>
      <div className="absolute inset-0 bg-gradient-to-br from-primary-50/30 via-background-50 to-accent-50/20" />
      <div className="relative mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 py-16 md:py-24 lg:py-32">
        <div className={`flex flex-col items-center ${imageOnly ? '' : 'lg:flex-row'} gap-10 lg:gap-16`}>
          {!imageOnly && (
            <div className="flex-1 max-w-xl lg:max-w-none">
              {eyebrow && (
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary-600 bg-primary-50 px-3 py-1 rounded-full mb-5">
                  {eyebrow}
                </span>
              )}
              <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-foreground-950 font-heading tracking-tight leading-tight text-balance">
                {heading}
              </h1>
              <p className="mt-5 text-base md:text-lg text-foreground-600 max-w-xl leading-relaxed">
                {description}
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-3">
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
              {trustNote && (
                <p className="mt-5 text-xs text-foreground-500">{trustNote}</p>
              )}
            </div>
          )}
          <div className={`${imageOnly ? 'w-full max-w-2xl mx-auto' : 'flex-1 w-full'}`}>
            {imageUrl && (
              <div className="relative w-full aspect-[4/3] lg:aspect-[5/4] rounded-xl overflow-hidden">
                <img
                  src={imageUrl}
                  alt={imageAlt || 'Hero illustration'}
                  className="w-full h-full object-cover"
                  loading="eager"
                  width={1200}
                  height={900}
                />
              </div>
            )}
            {previewContent && !imageUrl && previewContent}
          </div>
        </div>
      </div>
    </section>
  );
}

export function FeatureSection({
  title,
  description,
  features,
  columns = 3,
  className = '',
}: {
  title?: string;
  description?: string;
  features: { icon: string; title: string; description: string }[];
  columns?: 2 | 3;
  className?: string;
}) {
  return (
    <section className={`py-16 md:py-20 lg:py-24 ${className}`}>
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
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 ${
            columns === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
          } gap-6 md:gap-8`}
        >
          {features.map((f, i) => (
            <div
              key={i}
              className="flex gap-4 p-5 md:p-6 bg-background-50 border border-background-200 rounded-lg hover:border-background-300 transition-colors"
            >
              <div className="w-11 h-11 flex items-center justify-center rounded-lg bg-primary-50 text-primary-600 flex-shrink-0">
                <i className={`${f.icon} text-xl`} aria-hidden="true"></i>
              </div>
              <div>
                <h3 className="font-heading text-base font-semibold text-foreground-900 mb-1">
                  {f.title}
                </h3>
                <p className="text-sm text-foreground-600 leading-relaxed">{f.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}