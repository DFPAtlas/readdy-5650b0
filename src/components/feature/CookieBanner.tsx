// =============================================================================
// GarageFlow — Cookie Consent Banner
// =============================================================================
// First-visit banner shown when no consent choice exists.
//
// Requirements:
// - Accept and Reject have equal visual prominence
// - No pre-enabled optional categories
// - No "by continuing you agree" language
// - Scrolling, inactivity or closing ≠ consent
// - Doesn't block public content when optional consent refused
// - Links to /cookies
// - Usable at 320px width
// - Keyboard accessible
// =============================================================================

import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useConsent } from '@/hooks/useConsent';
import { hasOptionalTechnologies } from '@/data/cookieRegistry';

export default function CookieBanner() {
  const { hasConsented, ready, grantAll, rejectAll, openPreferences, closePreferences, preferencesOpen } = useConsent();
  const bannerRef = useRef<HTMLDivElement>(null);
  const firstButtonRef = useRef<HTMLButtonElement>(null);

  // Focus the first button when the banner appears
  useEffect(() => {
    if (ready && !hasConsented && !preferencesOpen) {
      // Small delay so the banner is rendered
      const timer = setTimeout(() => {
        firstButtonRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [ready, hasConsented, preferencesOpen]);

  // Don't show if consent not loaded yet, already consented, or if there are no optional technologies
  if (!ready || hasConsented || !hasOptionalTechnologies()) {
    return null;
  }

  // Don't show if preferences modal is open
  if (preferencesOpen) return null;

  const handleAcceptAll = () => {
    grantAll('banner');
  };

  const handleRejectAll = () => {
    rejectAll('banner');
  };

  const handleManage = () => {
    openPreferences();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      // Escape does nothing — closing must not activate optional technologies
      e.preventDefault();
    }
  };

  return (
    <div
      ref={bannerRef}
      role="dialog"
      aria-labelledby="cookie-banner-heading"
      aria-describedby="cookie-banner-description"
      aria-modal="false"
      onKeyDown={handleKeyDown}
      className="fixed bottom-0 left-0 right-0 z-50 bg-background-50 border-t border-background-200 shadow-lg"
      style={{ boxShadow: '0 -4px 24px rgba(0,0,0,0.08)' }}
    >
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 py-4 md:py-5">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-8">
          {/* Text content */}
          <div className="flex-1 min-w-0">
            <h2 id="cookie-banner-heading" className="text-sm font-semibold text-foreground-950 font-heading mb-1.5">
              Choose how GarageFlow uses cookies
            </h2>
            <p id="cookie-banner-description" className="text-sm text-foreground-600 leading-relaxed">
              We use essential technologies to keep GarageFlow working. With your permission, we may also use optional
              technologies for preferences. You can accept, reject or manage these choices.{' '}
              <Link
                to="/cookies"
                className="text-primary-600 hover:text-primary-700 underline font-medium whitespace-nowrap"
              >
                Learn more
              </Link>
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-shrink-0">
            <button
              ref={firstButtonRef}
              type="button"
              onClick={handleAcceptAll}
              className="px-5 py-2.5 text-sm font-semibold bg-primary-500 text-background-50 rounded-md hover:bg-primary-600 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400 cursor-pointer"
            >
              Accept all
            </button>
            <button
              type="button"
              onClick={handleRejectAll}
              className="px-5 py-2.5 text-sm font-semibold border-2 border-foreground-300 text-foreground-800 rounded-md hover:bg-background-100 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400 cursor-pointer"
            >
              Reject non-essential
            </button>
            <button
              type="button"
              onClick={handleManage}
              className="px-5 py-2.5 text-sm font-medium text-foreground-700 hover:text-foreground-950 hover:bg-background-100 rounded-md transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400 cursor-pointer"
            >
              Manage preferences
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}