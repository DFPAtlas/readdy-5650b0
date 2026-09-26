import { useState, useMemo, useCallback, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { getSuggestedArticlesForRoute } from '@/data/helpArticles';
import { HELP_CATEGORIES } from '@/types/help';
import GuidedTour from '@/components/feature/GuidedTour';
import type { TourStep, HelpArticle } from '@/types/help';

interface ContextualHelpPanelProps {
  open: boolean;
  onClose: () => void;
  pageTitle?: string;
  tourSteps?: TourStep[];
  tourTitle?: string;
  onTourComplete?: () => void;
}

export default function ContextualHelpPanel({
  open,
  onClose,
  pageTitle = 'This page',
  tourSteps,
  tourTitle,
  onTourComplete,
}: ContextualHelpPanelProps) {
  const location = useLocation();
  const [showTour, setShowTour] = useState(false);

  const relevantArticles: HelpArticle[] = useMemo(() => {
    return getSuggestedArticlesForRoute(location.pathname, 4);
  }, [location.pathname]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const handleStartTour = useCallback(() => {
    setShowTour(true);
  }, []);

  const handleTourComplete = useCallback(() => {
    setShowTour(false);
    onTourComplete?.();
  }, [onTourComplete]);

  const handleTourClose = useCallback(() => {
    setShowTour(false);
  }, []);

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-30" onClick={onClose} />

      {/* Panel */}
      <div className="fixed right-0 top-0 h-full w-full max-w-sm bg-background-50 border-l border-background-200 z-40 flex flex-col shadow-lg" style={{ animation: 'helpPanelSlideIn 0.25s ease-out' }}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-background-200">
          <div>
            <p className="font-heading text-sm font-semibold text-foreground-950">Help for</p>
            <p className="text-xs text-foreground-500 mt-0.5 truncate">{pageTitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-background-100 text-foreground-400 hover:text-foreground-600 cursor-pointer transition-colors"
          >
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          {/* Relevant Articles */}
          {relevantArticles.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-foreground-400 uppercase tracking-wider mb-2">Relevant Articles</h4>
              <div className="space-y-1">
                {relevantArticles.map(article => (
                  <Link
                    key={article.id}
                    to={`/dashboard/help/${article.slug}`}
                    onClick={onClose}
                    className="flex items-start gap-2.5 px-3 py-2.5 rounded-lg hover:bg-background-50 transition-colors cursor-pointer group"
                  >
                    <div className="w-7 h-7 rounded bg-background-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <i className={`${HELP_CATEGORIES.find(c => c.key === article.category)?.icon || 'ri-file-text-line'} text-foreground-400 text-xs`} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-foreground-700 group-hover:text-accent-600 transition-colors">{article.title}</p>
                      <p className="text-xs text-foreground-400 mt-0.5">{article.readingTimeMinutes} min read</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Guided Tour */}
          {tourSteps && tourSteps.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-foreground-400 uppercase tracking-wider mb-2">Guided Tour</h4>
              <button
                type="button"
                onClick={handleStartTour}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg border border-background-200 bg-background-50 hover:border-background-300 transition-colors cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-lg bg-accent-100 flex items-center justify-center flex-shrink-0">
                  <i className="ri-compass-3-line text-accent-600 text-lg" />
                </div>
                <div className="text-left min-w-0">
                  <p className="text-sm font-medium text-foreground-900 group-hover:text-accent-600 transition-colors">{tourTitle || 'Guided Tour'}</p>
                  <p className="text-xs text-foreground-500 mt-0.5">{tourSteps.length} steps · Interactive walkthrough</p>
                </div>
                <i className="ri-arrow-right-line text-foreground-400 group-hover:text-accent-600 transition-colors ml-auto" />
              </button>
            </div>
          )}

          {/* Quick links */}
          <div>
            <h4 className="text-xs font-semibold text-foreground-400 uppercase tracking-wider mb-2">Quick Links</h4>
            <div className="space-y-1">
              <Link
                to="/dashboard/help"
                onClick={onClose}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-background-50 text-sm text-foreground-600 hover:text-accent-600 transition-colors cursor-pointer"
              >
                <i className="ri-book-open-line text-foreground-400" /> Help Centre
              </Link>
              <Link
                to="/support"
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-background-50 text-sm text-foreground-600 hover:text-accent-600 transition-colors cursor-pointer"
              >
                <i className="ri-customer-service-2-line text-foreground-400" /> Contact Support
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Guided Tour (overlay) */}
      {showTour && tourSteps && (
        <GuidedTour
          open={showTour}
          onClose={handleTourClose}
          onComplete={handleTourComplete}
          steps={tourSteps}
          tourTitle={tourTitle || 'Guided Tour'}
        />
      )}

      <style>{`
        @keyframes helpPanelSlideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .fixed { animation: none !important; }
        }
      `}</style>
    </>
  );
}