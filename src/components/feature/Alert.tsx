import { ReactNode, useState } from 'react';

type AlertVariant = 'info' | 'success' | 'warning' | 'error' | 'urgent';

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  dismissible?: boolean;
  className?: string;
  inline?: boolean;
  role?: React.AriaRole;
}

const variantStyles: Record<AlertVariant, { bg: string; border: string; icon: string; iconColor: string }> = {
  info: {
    bg: 'bg-primary-50/70',
    border: 'border-primary-200',
    icon: 'ri-information-line',
    iconColor: 'text-primary-600',
  },
  success: {
    bg: 'bg-primary-50/70',
    border: 'border-primary-200',
    icon: 'ri-check-line',
    iconColor: 'text-primary-600',
  },
  warning: {
    bg: 'bg-secondary-50/70',
    border: 'border-secondary-200',
    icon: 'ri-error-warning-line',
    iconColor: 'text-secondary-600',
  },
  error: {
    bg: 'bg-accent-50/70',
    border: 'border-accent-200',
    icon: 'ri-close-circle-line',
    iconColor: 'text-accent-600',
  },
  urgent: {
    bg: 'bg-accent-50/80',
    border: 'border-accent-300',
    icon: 'ri-alert-fill',
    iconColor: 'text-accent-600',
  },
};

export default function Alert({
  variant = 'info',
  title,
  children,
  dismissible = false,
  className = '',
  inline = false,
  role = 'alert',
}: AlertProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const styles = variantStyles[variant];

  return (
    <div
      className={`flex items-start gap-3 rounded-lg border p-3.5 md:p-4 ${
        styles.bg
      } ${styles.border} ${inline ? '' : 'w-full'} ${className}`}
      role={role}
    >
      <span className={`${styles.iconColor} mt-0.5 flex-shrink-0`}>
        <i className={`${styles.icon} text-lg`} aria-hidden="true"></i>
      </span>
      <div className="flex-1 min-w-0">
        {title && (
          <p className="text-sm font-semibold text-foreground-900 mb-0.5">{title}</p>
        )}
        <div className="text-sm text-foreground-700">{children}</div>
      </div>
      {dismissible && (
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="flex-shrink-0 text-foreground-400 hover:text-foreground-600 transition-colors"
          aria-label="Dismiss"
        >
          <i className="ri-close-line text-lg"></i>
        </button>
      )}
    </div>
  );
}