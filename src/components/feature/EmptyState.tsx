import { ReactNode } from 'react';
import Button from '@/components/base/Button';

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  primaryAction?: { label: string; onClick: () => void };
  secondaryAction?: { label: string; onClick: () => void };
  className?: string;
  children?: ReactNode;
}

export default function EmptyState({
  icon = 'ri-inbox-line',
  title,
  description,
  primaryAction,
  secondaryAction,
  className = '',
  children,
}: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center py-16 px-4 text-center ${className}`}>
      <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-background-100 mb-4">
        <i className={`${icon} text-3xl text-foreground-400`} aria-hidden="true"></i>
      </div>
      <h3 className="text-base font-semibold text-foreground-800 font-heading">{title}</h3>
      {description && (
        <p className="text-sm text-foreground-500 mt-1.5 max-w-sm">{description}</p>
      )}
      <div className="flex items-center gap-3 mt-5">
        {primaryAction && (
          <Button variant="primary" size="sm" onClick={primaryAction.onClick}>
            {primaryAction.label}
          </Button>
        )}
        {secondaryAction && (
          <Button variant="outline" size="sm" onClick={secondaryAction.onClick}>
            {secondaryAction.label}
          </Button>
        )}
      </div>
      {children}
    </div>
  );
}