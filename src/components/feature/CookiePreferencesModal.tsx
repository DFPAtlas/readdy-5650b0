// =============================================================================
// GarageFlow — Cookie Preferences Centre
// =============================================================================
// Accessible modal opened from:
// - "Manage preferences" in the consent banner
// - "Cookie Settings" button in the footer
// - "Cookie Settings" button on the /cookies page
//
// Requirements:
// - Categories with clear purpose and on/off toggles
// - Strictly necessary shows "Always active" (not toggleable)
// - Optional categories default to off
// - Accept all / Reject non-essential / Save choices
// - Saves with policy version and timestamp
// - Live-region confirmation on save
// - Restores focus to trigger on close
// =============================================================================

import { useState, useEffect, useRef, useCallback } from 'react';
import { useConsent } from '@/hooks/useConsent';
import cookieRegistry, {
  type TechnologyCategory,
  CATEGORY_META,
  getEntriesByCategory,
  getCategoryCount,
} from '@/data/cookieRegistry';

// =============================================================================
// Category order for display
// =============================================================================
const CATEGORY_ORDER: TechnologyCategory[] = ['necessary', 'preferences', 'analytics', 'marketing'];

// =============================================================================
// Main component
// =============================================================================
export default function CookiePreferencesModal() {
  const {
    consent,
    preferencesOpen,
    closePreferences,
    grantAll,
    rejectAll,
    grantConsent,
  } = useConsent();

  const [localCategories, setLocalCategories] = useState<Record<TechnologyCategory, boolean>>({
    necessary: true,
    preferences: false,
    analytics: false,
    marketing: false,
  });
  const [expandedCategory, setExpandedCategory] = useState<TechnologyCategory | null>(null);
  const [saved, setSaved] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const liveRegionRef = useRef<HTMLDivElement>(null);

  // Sync local state from actual consent when modal opens
  useEffect(() => {
    if (preferencesOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement;
      setSaved(false);

      if (consent) {
        setLocalCategories({ ...consent.categories });
      } else {
        setLocalCategories({
          necessary: true,
          preferences: false,
          analytics: false,
          marketing: false,
        });
      }

      // Focus close button after open
      setTimeout(() => closeButtonRef.current?.focus(), 50);
    }
  }, [preferencesOpen, consent]);

  // Trap focus
  useEffect(() => {
    if (!preferencesOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closePreferences();
        return;
      }

      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [preferencesOpen, closePreferences]);

  // Restore focus on close
  useEffect(() => {
    if (!preferencesOpen && previousFocusRef.current) {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, [preferencesOpen]);

  const toggleCategory = (category: TechnologyCategory) => {
    if (category === 'necessary') return;
    setLocalCategories((prev) => ({ ...prev, [category]: !prev[category] }));
  };

  const handleSave = useCallback(() => {
    grantConsent(localCategories, 'preferences');
    setSaved(true);

    // Announce via live region
    if (liveRegionRef.current) {
      liveRegionRef.current.textContent = 'Your cookie preferences have been saved.';
    }

    // Close after short delay so user sees the saved state
    setTimeout(() => {
      closePreferences();
      setSaved(false);
    }, 800);
  }, [localCategories, grantConsent, closePreferences]);

  const handleAcceptAll = () => {
    const all: Record<TechnologyCategory, boolean> = {
      necessary: true,
      preferences: true,
      analytics: true,
      marketing: true,
    };
    setLocalCategories(all);
    grantAll('preferences');
    setSaved(true);
    if (liveRegionRef.current) {
      liveRegionRef.current.textContent = 'All cookie categories have been accepted.';
    }
    setTimeout(() => {
      closePreferences();
      setSaved(false);
    }, 800);
  };

  const handleRejectAll = () => {
    const off: Record<TechnologyCategory, boolean> = {
      necessary: true,
      preferences: false,
      analytics: false,
      marketing: false,
    };
    setLocalCategories(off);
    rejectAll('preferences');
    setSaved(true);
    if (liveRegionRef.current) {
      liveRegionRef.current.textContent = 'Non-essential cookie categories have been rejected.';
    }
    setTimeout(() => {
      closePreferences();
      setSaved(false);
    }, 800);
  };

  if (!preferencesOpen) return null;

  return (
    <>
      {/* Live region for screen reader announcements */}
      <div
        ref={liveRegionRef}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      ></div>

      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget) closePreferences();
        }}
        aria-hidden="true"
      >
        {/* Modal */}
        <div
          ref={modalRef}
          role="dialog"
          aria-labelledby="preferences-heading"
          aria-modal="true"
          className="bg-background-50 rounded-xl border border-background-200 w-full max-w-[640px] max-h-[85vh] flex flex-col"
          style={{ boxShadow: '0 8px 40px rgba(0,0,0,0.12)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-background-200">
            <h2
              id="preferences-heading"
              className="text-base font-semibold text-foreground-950 font-heading"
            >
              Cookie Settings
            </h2>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={closePreferences}
              className="w-8 h-8 flex items-center justify-center rounded-md text-foreground-500 hover:text-foreground-900 hover:bg-background-100 transition-colors cursor-pointer"
              aria-label="Close cookie settings"
            >
              <i className="ri-close-line text-lg"></i>
            </button>
          </div>

          {/* Body — scrollable */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
            <p className="text-sm text-foreground-600 leading-relaxed">
              When you visit GarageFlow, we store or retrieve information in your browser — mostly
              as small text files called cookies. You can choose which optional categories to allow.
              Essential technologies cannot be disabled because the site would not function without
              them.
            </p>

            {CATEGORY_ORDER.map((cat) => {
              const meta = CATEGORY_META[cat];
              const entries = getEntriesByCategory(cat);
              const count = entries.length;
              const isActive = localCategories[cat] === true;
              const isAlwaysActive = meta.alwaysActive;
              const isExpanded = expandedCategory === cat;

              return (
                <div
                  key={cat}
                  className="border border-background-200 rounded-lg overflow-hidden"
                >
                  {/* Category header */}
                  <div className="flex items-center justify-between p-4 bg-background-50">
                    <div className="flex-1 min-w-0 mr-3">
                      <h3 className="text-sm font-semibold text-foreground-900">
                        {meta.label}
                      </h3>
                      <p className="text-xs text-foreground-500 mt-0.5">
                        {count} {count === 1 ? 'technology' : 'technologies'} registered
                      </p>
                    </div>

                    <div className="flex items-center gap-3 flex-shrink-0">
                      {isAlwaysActive ? (
                        <span className="text-xs font-medium text-foreground-400 whitespace-nowrap">
                          Always active
                        </span>
                      ) : (
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isActive}
                          aria-label={`${isActive ? 'Disable' : 'Enable'} ${meta.label}`}
                          onClick={() => toggleCategory(cat)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400 cursor-pointer ${
                            isActive ? 'bg-primary-500' : 'bg-foreground-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 rounded-full bg-background-50 transition-transform duration-200 ${
                              isActive ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          ></span>
                        </button>
                      )}

                      {count > 0 && (
                        <button
                          type="button"
                          onClick={() => setExpandedCategory(isExpanded ? null : cat)}
                          className="w-7 h-7 flex items-center justify-center rounded text-foreground-400 hover:text-foreground-700 hover:bg-background-100 transition-colors cursor-pointer"
                          aria-expanded={isExpanded}
                          aria-label={`${isExpanded ? 'Hide' : 'Show'} ${meta.label} details`}
                        >
                          <i
                            className={`ri-arrow-down-s-line text-base transition-transform duration-200 ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          ></i>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Category description */}
                  <div className="px-4 pb-3">
                    <p className="text-xs text-foreground-600 leading-relaxed">{meta.description}</p>
                  </div>

                  {/* Expanded technology details */}
                  {isExpanded && count > 0 && (
                    <div className="border-t border-background-200 bg-background-100/60 px-4 py-3 space-y-3">
                      {entries.map((entry) => (
                        <div key={entry.id} className="text-xs">
                          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mb-1">
                            <span className="font-semibold text-foreground-900">{entry.name}</span>
                            <span className="text-foreground-400">— {entry.provider}</span>
                            <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-medium ${
                              entry.partyType === 'first' ? 'bg-primary-100 text-primary-700' : 'bg-secondary-100 text-secondary-700'
                            }`}>
                              {entry.partyType === 'first' ? 'First-party' : 'Third-party'}
                            </span>
                          </div>
                          <p className="text-foreground-600 leading-relaxed mb-1">{entry.policyDescription}</p>
                          <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-foreground-400">
                            <span>Type: {entry.technologyType}</span>
                            <span>Duration: {entry.duration}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {count === 0 && (
                    <div className="px-4 pb-3">
                      <p className="text-xs text-foreground-400 italic">
                        GarageFlow does not currently use technologies in this category.
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Footer with actions */}
          <div className="border-t border-background-200 px-5 py-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={handleSave}
                disabled={saved}
                className={`px-5 py-2.5 text-sm font-semibold rounded-md transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400 cursor-pointer ${
                  saved
                    ? 'bg-primary-100 text-primary-700 cursor-default'
                    : 'bg-primary-500 text-background-50 hover:bg-primary-600'
                }`}
              >
                {saved ? 'Saved!' : 'Save choices'}
              </button>
              <button
                type="button"
                onClick={handleAcceptAll}
                className="px-5 py-2.5 text-sm font-semibold border-2 border-foreground-300 text-foreground-800 rounded-md hover:bg-background-100 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400 cursor-pointer"
              >
                Accept all
              </button>
              <button
                type="button"
                onClick={handleRejectAll}
                className="px-5 py-2.5 text-sm font-medium text-foreground-600 hover:text-foreground-900 hover:bg-background-100 rounded-md transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400 cursor-pointer"
              >
                Reject non-essential
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}