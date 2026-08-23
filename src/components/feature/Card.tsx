import { ReactNode } from 'react';

type CardVariant = 'default' | 'feature' | 'stat' | 'pricing' | 'testimonial' | 'info' | 'alert';

interface CardProps {
  variant?: CardVariant;
  icon?: string;
  title?: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
  onClick?: () => void;
  highlighted?: boolean;
}

const variantBorder: Record<CardVariant, string> = {
  default: 'border-background-200',
  feature: 'border-background-200',
  stat: 'border-background-200',
  pricing: 'border-background-200',
  testimonial: 'border-background-200',
  info: 'border-background-200',
  alert: 'border-background-200',
};

export default function Card({
  variant = 'default',
  icon,
  title,
  description,
  children,
  footer,
  className = '',
  onClick,
  highlighted = false,
}: CardProps) {
  const Comp = onClick ? 'button' : 'div';

  return (
    <Comp
      className={`bg-background-50 border rounded-lg p-5 md:p-6 text-left transition-colors ${
        variantBorder[variant]
      } ${
        highlighted
          ? 'ring-2 ring-primary-400 border-primary-400'
          : ''
      } ${
        onClick ? 'cursor-pointer hover:border-background-300 hover:bg-background-50/80' : ''
      } ${className}`}
      onClick={onClick}
      type={onClick ? 'button' : undefined}
    >
      {icon && (
        <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary-50 text-primary-600 mb-4">
          <i className={`${icon} text-xl`} aria-hidden="true"></i>
        </div>
      )}
      {title && (
        <h4 className="font-heading text-base font-semibold text-foreground-900 mb-1.5">
          {title}
        </h4>
      )}
      {description && (
        <p className="text-sm text-foreground-600 leading-relaxed">{description}</p>
      )}
      {children && <div className="mt-3">{children}</div>}
      {footer && (
        <div className="mt-4 pt-4 border-t border-background-100">{footer}</div>
      )}
    </Comp>
  );
}

export function StatCard({
  value,
  label,
  trend,
  trendUp,
  icon,
  className = '',
}: {
  value: string;
  label: string;
  trend?: string;
  trendUp?: boolean;
  icon?: string;
  className?: string;
}) {
  return (
    <Card variant="stat" className={className}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            {value}
          </p>
          <p className="text-sm text-foreground-600 mt-1">{label}</p>
          {trend && (
            <p
              className={`text-xs font-medium mt-1.5 flex items-center gap-1 ${
                trendUp ? 'text-primary-600' : 'text-accent-600'
              }`}
            >
              <i
                className={`${
                  trendUp ? 'ri-arrow-up-line' : 'ri-arrow-down-line'
                } text-sm`}
                aria-hidden="true"
              ></i>
              {trend}
            </p>
          )}
        </div>
        {icon && (
          <div className="w-11 h-11 flex items-center justify-center rounded-lg bg-primary-50 text-primary-600 flex-shrink-0">
            <i className={`${icon} text-xl`} aria-hidden="true"></i>
          </div>
        )}
      </div>
    </Card>
  );
}

export function PricingCard({
  name,
  price,
  period,
  description,
  features,
  ctaLabel,
  ctaHref,
  highlighted = false,
  className = '',
}: {
  name: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  ctaLabel: string;
  ctaHref?: string;
  highlighted?: boolean;
  className?: string;
}) {
  return (
    <Card variant="pricing" highlighted={highlighted} className={`flex flex-col ${className}`}>
      <h3 className="font-heading text-lg font-semibold text-foreground-900">{name}</h3>
      <p className="text-sm text-foreground-600 mt-1">{description}</p>
      <div className="mt-5 mb-5">
        <span className="text-4xl font-bold text-foreground-950 font-heading">{price}</span>
        {period && (
          <span className="text-sm text-foreground-500 ml-1">{period}</span>
        )}
      </div>
      <ul className="space-y-2.5 flex-1">
        {features.map((f, i) => (
          <li key={i} className="flex items-start gap-2.5 text-sm text-foreground-700">
            <i className="ri-check-line text-accent-500 mt-0.5 flex-shrink-0" aria-hidden="true"></i>
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6">
        {ctaHref ? (
          <a
            href={ctaHref}
            className={`block w-full text-center px-5 py-2.5 text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
              highlighted
                ? 'bg-primary-500 text-background-50 hover:bg-primary-600'
                : 'bg-background-100 text-foreground-800 hover:bg-background-200 border border-background-300'
            }`}
          >
            {ctaLabel}
          </a>
        ) : (
          <span className="block w-full text-center px-5 py-2.5 text-sm font-semibold text-foreground-500 bg-background-100 rounded-md border border-background-200 cursor-default">
            {ctaLabel}
          </span>
        )}
      </div>
    </Card>
  );
}

export function TestimonialCard({
  quote,
  author,
  role,
  company,
  className = '',
}: {
  quote: string;
  author: string;
  role: string;
  company?: string;
  className?: string;
}) {
  return (
    <Card variant="testimonial" className={className}>
      <div className="text-accent-400 mb-3">
        <i className="ri-double-quotes-l text-2xl" aria-hidden="true"></i>
      </div>
      <blockquote className="text-sm text-foreground-700 leading-relaxed italic">
        &ldquo;{quote}&rdquo;
      </blockquote>
      <div className="mt-4 pt-4 border-t border-background-100">
        <p className="text-sm font-semibold text-foreground-900">{author}</p>
        <p className="text-xs text-foreground-500">
          {role}
          {company && `, ${company}`}
        </p>
      </div>
    </Card>
  );
}