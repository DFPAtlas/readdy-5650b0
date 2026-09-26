import { ReactNode } from 'react';

type StatusVariant = 'info' | 'positive' | 'warning' | 'urgent' | 'neutral' | 'negative';

interface StatusBadgeProps {
  label: string;
  variant?: StatusVariant;
  size?: 'sm' | 'md';
  icon?: string;
  className?: string;
  children?: ReactNode;
}

const variantClasses: Record<StatusVariant, string> = {
  info: 'bg-primary-50 text-primary-700',
  positive: 'bg-primary-50 text-primary-700',
  warning: 'bg-secondary-50 text-secondary-800',
  urgent: 'bg-accent-50 text-accent-700',
  neutral: 'bg-background-100 text-foreground-600',
  negative: 'bg-accent-50 text-accent-700',
};

const iconMap: Record<string, string> = {
  Booked: 'ri-calendar-check-line',
  Arrived: 'ri-user-location-line',
  Diagnosing: 'ri-search-eye-line',
  'Waiting for approval': 'ri-hourglass-line',
  'Waiting for parts': 'ri-tools-line',
  Repairing: 'ri-settings-3-line',
  'Quality check': 'ri-check-double-line',
  'Ready for collection': 'ri-car-line',
  Completed: 'ri-check-line',
  Cancelled: 'ri-close-circle-line',
  Paid: 'ri-bank-card-line',
  'Part-paid': 'ri-bank-card-line',
  Unpaid: 'ri-money-pound-circle-line',
  Overdue: 'ri-alert-line',
  Active: 'ri-checkbox-circle-line',
  Offline: 'ri-wifi-off-line',
  Urgent: 'ri-alert-fill',
  Warning: 'ri-error-warning-line',
  Success: 'ri-check-line',
};

function getVariantForLabel(label: string): StatusVariant {
  const positiveLabels = ['Completed', 'Paid', 'Ready for collection', 'Active', 'Success', 'Quality check'];
  const warningLabels = ['Booked', 'Diagnosing', 'Waiting for approval', 'Waiting for parts', 'Repairing', 'Part-paid', 'Arrived'];
  const urgentLabels = ['Cancelled', 'Urgent', 'Overdue', 'Unpaid', 'Offline'];
  if (positiveLabels.includes(label)) return 'positive';
  if (warningLabels.includes(label)) return 'warning';
  if (urgentLabels.includes(label)) return 'urgent';
  return 'neutral';
}

export default function StatusBadge({
  label,
  variant: explicitVariant,
  size = 'md',
  icon: explicitIcon,
  className = '',
  children,
}: StatusBadgeProps) {
  const variant = explicitVariant || getVariantForLabel(label);
  const icon = explicitIcon || iconMap[label];
  const sizeClass = size === 'sm' ? 'text-[10px] px-2 py-0.5 gap-1' : 'text-xs px-2.5 py-1 gap-1';

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full whitespace-nowrap ${variantClasses[variant]} ${sizeClass} ${className}`}
      role="status"
    >
      {icon && <i className={`${icon} text-[1.1em]`} aria-hidden="true"></i>}
      {label}
      {children}
    </span>
  );
}