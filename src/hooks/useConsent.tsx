// =============================================================================
// GarageFlow — Consent Service & Hook
// =============================================================================
// Central runtime enforcement for cookie and storage-technology consent.
//
// Key behaviours:
// - Checks consent before any non-essential technology loads
// - Optional categories default to off until chosen
// - Consent stored in localStorage with policy version and timestamp
// - 6-month review period
// - Unknown/malformed records fail closed
// - Consent is separate from Terms and marketing signup
// =============================================================================

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import type { TechnologyCategory } from '@/data/cookieRegistry';

// =============================================================================
// Types
// =============================================================================
export interface ConsentRecord {
  /** Consent-policy version at the time the choice was made */
  version: string;
  /** Per-category consent choices */
  categories: Record<TechnologyCategory, boolean>;
  /** ISO timestamp of when the choice was made */
  timestamp: string;
  /** ISO timestamp for when the choice should be reviewed */
  reviewBy: string;
  /** Where the choice was made */
  source: 'banner' | 'preferences' | 'footer';
}

interface ConsentContextType {
  /** Full consent record, or null if no choice has been made yet */
  consent: ConsentRecord | null;
  /** Has the user made an explicit choice? */
  hasConsented: boolean;
  /** Check whether a specific category is allowed */
  isAllowed: (category: TechnologyCategory) => boolean;
  /** Grant consent for specific categories */
  grantConsent: (categories: Record<TechnologyCategory, boolean>, source: ConsentRecord['source']) => void;
  /** Grant consent for all categories */
  grantAll: (source: ConsentRecord['source']) => void;
  /** Reject all non-essential categories */
  rejectAll: (source: ConsentRecord['source']) => void;
  /** Open the preference centre */
  openPreferences: () => void;
  /** Close the preference centre */
  closePreferences: () => void;
  /** Whether the preference centre modal is open */
  preferencesOpen: boolean;
  /** Whether consent has been loaded from storage */
  ready: boolean;
}

// =============================================================================
// Constants
// =============================================================================
const CONSENT_STORAGE_KEY = 'garageflow_consent_v1';
const CONSENT_VERSION = '1.0';
const REVIEW_MONTHS = 6;

// =============================================================================
// Helpers
// =============================================================================
function buildReviewDate(): string {
  const d = new Date();
  d.setMonth(d.getMonth() + REVIEW_MONTHS);
  return d.toISOString();
}

function isExpired(record: ConsentRecord): boolean {
  return new Date(record.reviewBy) <= new Date();
}

function isVersionCurrent(record: ConsentRecord): boolean {
  return record.version === CONSENT_VERSION;
}

function isValidRecord(raw: unknown): raw is ConsentRecord {
  if (!raw || typeof raw !== 'object') return false;
  const r = raw as Record<string, unknown>;
  if (typeof r.version !== 'string') return false;
  if (!r.categories || typeof r.categories !== 'object') return false;
  if (typeof r.timestamp !== 'string') return false;
  if (typeof r.reviewBy !== 'string') return false;
  if (typeof r.source !== 'string') return false;
  if (!['banner', 'preferences', 'footer'].includes(r.source as string)) return false;

  const cats = r.categories as Record<string, unknown>;
  for (const v of Object.values(cats)) {
    if (typeof v !== 'boolean') return false;
  }

  return true;
}

function loadConsent(): ConsentRecord | null {
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (!isValidRecord(parsed)) {
      localStorage.removeItem(CONSENT_STORAGE_KEY);
      return null;
    }

    if (isExpired(parsed) || !isVersionCurrent(parsed)) {
      localStorage.removeItem(CONSENT_STORAGE_KEY);
      return null;
    }

    return parsed;
  } catch {
    try { localStorage.removeItem(CONSENT_STORAGE_KEY); } catch { /* ignore */ }
    return null;
  }
}

function saveConsent(record: ConsentRecord): void {
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Storage full or unavailable
  }
}

function buildRecord(
  categories: Record<TechnologyCategory, boolean>,
  source: ConsentRecord['source'],
): ConsentRecord {
  return {
    version: CONSENT_VERSION,
    categories,
    timestamp: new Date().toISOString(),
    reviewBy: buildReviewDate(),
    source,
  };
}

// =============================================================================
// Context
// =============================================================================
const ConsentContext = createContext<ConsentContextType | null>(null);

export function useConsent(): ConsentContextType {
  const ctx = useContext(ConsentContext);
  if (!ctx) {
    throw new Error('useConsent must be used within a ConsentProvider');
  }
  return ctx;
}

// =============================================================================
// Provider
// =============================================================================
export function ConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<ConsentRecord | null>(null);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = loadConsent();
    setConsent(stored);
    setReady(true);
  }, []);

  // Propagate consent changes across tabs. When another tab updates or clears
  // the consent record, this tab re-reads it so optional technologies (such as
  // anonymous visitor presence) stop or start in lock-step.
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== CONSENT_STORAGE_KEY) return;
      setConsent(loadConsent());
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const hasConsented = consent !== null;

  const isAllowed = useCallback(
    (category: TechnologyCategory): boolean => {
      if (category === 'necessary') return true;
      if (!consent) return false;
      return consent.categories[category] === true;
    },
    [consent],
  );

  const grantConsent = useCallback(
    (categories: Record<TechnologyCategory, boolean>, source: ConsentRecord['source']) => {
      const safe = { ...categories, necessary: true };
      const record = buildRecord(safe, source);
      saveConsent(record);
      setConsent(record);
    },
    [],
  );

  const grantAll = useCallback(
    (source: ConsentRecord['source']) => {
      const categories: Record<TechnologyCategory, boolean> = {
        necessary: true,
        preferences: true,
        analytics: true,
        marketing: true,
      };
      grantConsent(categories, source);
    },
    [grantConsent],
  );

  const rejectAll = useCallback(
    (source: ConsentRecord['source']) => {
      const categories: Record<TechnologyCategory, boolean> = {
        necessary: true,
        preferences: false,
        analytics: false,
        marketing: false,
      };
      grantConsent(categories, source);
    },
    [grantConsent],
  );

  const openPreferences = useCallback(() => setPreferencesOpen(true), []);
  const closePreferences = useCallback(() => setPreferencesOpen(false), []);

  return (
    <ConsentContext.Provider
      value={{
        consent,
        hasConsented,
        isAllowed,
        grantConsent,
        grantAll,
        rejectAll,
        openPreferences,
        closePreferences,
        preferencesOpen,
        ready,
      }}
    >
      {children}
    </ConsentContext.Provider>
  );
}

export { CONSENT_VERSION, REVIEW_MONTHS, CONSENT_STORAGE_KEY };