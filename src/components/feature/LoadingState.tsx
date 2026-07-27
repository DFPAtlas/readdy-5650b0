interface SkeletonProps {
  type?: 'text' | 'card' | 'table' | 'page';
  rows?: number;
  className?: string;
}

export function Skeleton({ type = 'text', rows = 3, className = '' }: SkeletonProps) {
  if (type === 'text') {
    return (
      <div className={`space-y-3 ${className}`} aria-hidden="true">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="h-4 bg-background-200 rounded animate-pulse"
            style={{ width: `${70 + Math.random() * 30}%` }}
          />
        ))}
      </div>
    );
  }

  if (type === 'card') {
    return (
      <div className={`space-y-3 ${className}`} aria-hidden="true">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="bg-background-100 border border-background-200 rounded-lg p-5 animate-pulse">
            <div className="h-4 bg-background-300 rounded w-2/3 mb-3" />
            <div className="h-3 bg-background-200 rounded w-full mb-2" />
            <div className="h-3 bg-background-200 rounded w-4/5" />
          </div>
        ))}
      </div>
    );
  }

  if (type === 'table') {
    return (
      <div className={`space-y-2 ${className}`} aria-hidden="true">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-12 bg-background-100 rounded animate-pulse" />
        ))}
      </div>
    );
  }

  if (type === 'page') {
    return (
      <div className={`space-y-6 ${className}`} aria-hidden="true">
        <div className="h-8 bg-background-200 rounded w-1/3 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-40 bg-background-100 border border-background-200 rounded-lg animate-pulse" />
          ))}
        </div>
        <div className="h-64 bg-background-100 border border-background-200 rounded-lg animate-pulse" />
      </div>
    );
  }

  return null;
}

export function Spinner({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <svg className="animate-spin h-5 w-5 text-primary-500" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
    </div>
  );
}

export function PageLoading() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <Spinner />
      <p className="text-sm text-foreground-500">Loading...</p>
    </div>
  );
}