import type { ReactNode } from 'react';
import { PRIVACY_STATUS_COLORS } from '@/types/privacy';

export function PrivacyBanner() {
  return (
    <div className="mb-6 bg-secondary-50 border border-secondary-200/60 rounded-lg px-4 py-3 flex gap-3">
      <i className="ri-information-line text-secondary-600 text-lg mt-0.5" aria-hidden="true"></i>
      <div>
        <p className="text-sm font-medium text-secondary-800">Operational compliance tools, not legal advice</p>
        <p className="text-xs text-secondary-700 mt-0.5">
          These tools help you run privacy workflows, but using GarageFlow does not automatically make your garage GDPR compliant.
          Important legal decisions must be reviewed and approved by an authorised person.
        </p>
      </div>
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
      <div>
        <h1 className="text-xl font-semibold text-foreground-950 font-heading">{title}</h1>
        {description && <p className="text-sm text-foreground-500 mt-1">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, tone = 'default', icon }: { label: string; value: ReactNode; tone?: 'default' | 'warning' | 'danger' | 'good' | 'accent'; icon?: string }) {
  const tones: Record<string, string> = {
    default: 'bg-background-50 border-background-200/70',
    warning: 'bg-secondary-50 border-secondary-200/60',
    danger: 'bg-accent-50 border-accent-200/60',
    good: 'bg-primary-50 border-primary-200/60',
    accent: 'bg-accent-50 border-accent-200/60',
  };
  const valueTones: Record<string, string> = {
    default: 'text-foreground-950', warning: 'text-secondary-800', danger: 'text-accent-800', good: 'text-primary-800', accent: 'text-accent-800',
  };
  return (
    <div className={`rounded-xl border p-4 ${tones[tone]}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="text-xs text-foreground-500 whitespace-nowrap">{label}</div>
        {icon && <i className={`${icon} text-base text-foreground-400`} aria-hidden="true"></i>}
      </div>
      <div className={`text-2xl font-semibold mt-1 ${valueTones[tone]}`}>{value}</div>
    </div>
  );
}

export function StatusBadge({ value, label }: { value: string; label?: string }) {
  const color = PRIVACY_STATUS_COLORS[value] ?? 'bg-background-100 text-foreground-700';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${color}`}>
      {label ?? value.replace(/_/g, ' ')}
    </span>
  );
}

export function EmptyRow({ message }: { message: string }) {
  return (
    <div className="px-4 py-10 text-center text-sm text-foreground-400">{message}</div>
  );
}