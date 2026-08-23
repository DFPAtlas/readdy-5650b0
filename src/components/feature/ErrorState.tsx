import Button from '@/components/base/Button';

interface ErrorStateProps {
  title?: string;
  message?: string;
  variant?: 'page' | 'inline' | 'card';
  onRetry?: () => void;
  className?: string;
}

export default function ErrorState({
  title = 'Something went wrong',
  message = 'We encountered an unexpected issue. Please try again.',
  variant = 'page',
  onRetry,
  className = '',
}: ErrorStateProps) {
  const content = (
    <div className="flex flex-col items-center text-center gap-2">
      <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-accent-50 mb-2">
        <i className="ri-error-warning-line text-2xl text-accent-500" aria-hidden="true"></i>
      </div>
      <h3 className="text-base font-semibold text-foreground-800 font-heading">{title}</h3>
      <p className="text-sm text-foreground-500 max-w-md">{message}</p>
      {onRetry && (
        <div className="mt-3">
          <Button variant="outline" size="sm" onClick={onRetry}>
            <i className="ri-refresh-line mr-1.5" aria-hidden="true"></i>
            Try again
          </Button>
        </div>
      )}
    </div>
  );

  if (variant === 'inline') {
    return (
      <div className={`flex items-center gap-3 rounded-lg border border-accent-200 bg-accent-50/70 p-3.5 ${className}`}>
        <i className="ri-error-warning-line text-lg text-accent-500 flex-shrink-0" aria-hidden="true"></i>
        <div>
          <p className="text-sm font-medium text-foreground-800">{title}</p>
          <p className="text-xs text-foreground-600">{message}</p>
        </div>
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry} className="ml-auto flex-shrink-0">
            Retry
          </Button>
        )}
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div className={`bg-background-50 border border-background-200 rounded-lg p-6 ${className}`}>
        {content}
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center py-20 px-4 ${className}`}>
      {content}
    </div>
  );
}