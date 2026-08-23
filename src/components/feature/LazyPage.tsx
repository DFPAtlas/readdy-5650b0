// =============================================================================
// GarageFlow — LazyPage (Route-level Code Splitting)
// =============================================================================
// Wraps React.lazy() + Suspense for public route components.
// Heavy pages are loaded on demand, reducing initial JavaScript.
// Shows a lightweight skeleton, not a full-page spinner.
// =============================================================================

import {
  lazy,
  Suspense,
  type ComponentType,
  type LazyExoticComponent,
  type ReactNode,
} from 'react';

type PageLoader = () => Promise<{
  default: ComponentType<unknown>;
}>;

interface LazyPageProps {
  loader: PageLoader;
  fallback?: ReactNode;
}

const lazyComponentCache = new WeakMap<
  PageLoader,
  LazyExoticComponent<ComponentType<unknown>>
>();

function getLazyComponent(loader: PageLoader) {
  const cachedComponent = lazyComponentCache.get(loader);

  if (cachedComponent) {
    return cachedComponent;
  }

  const lazyComponent = lazy(loader);
  lazyComponentCache.set(loader, lazyComponent);

  return lazyComponent;
}

function PageSkeleton() {
  return (
    <div className="min-h-screen bg-background-50 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 border-2 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
        <span className="text-sm text-foreground-400">Loading&hellip;</span>
      </div>
    </div>
  );
}

export default function LazyPage({ loader, fallback }: LazyPageProps) {
  const LazyComponent = getLazyComponent(loader);

  return (
    <Suspense fallback={fallback ?? <PageSkeleton />}>
      <LazyComponent />
    </Suspense>
  );
}