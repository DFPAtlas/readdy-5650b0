// =============================================================================
// GarageFlow — Cookie & Storage Technology Registry
// =============================================================================
// Single source of truth for every technology that stores information on or
// accesses information from a user's device in the GarageFlow public website
// and application entry pages.
//
// This registry drives both the public Cookie Policy page AND the consent
// manager — they cannot drift apart.
//
// Audit date: 9 August 2026
// =============================================================================

export type TechnologyCategory = 'necessary' | 'preferences' | 'analytics' | 'marketing';
export type TechnologyType = 'cookie' | 'localStorage' | 'sessionStorage' | 'script' | 'font' | 'css';
export type PartyType = 'first' | 'third';

export interface CookieEntry {
  /** Unique identifier for this technology entry */
  id: string;
  /** Name or key used in the browser (e.g. cookie name, localStorage key, script URL host) */
  name: string;
  /** Provider or organisation responsible for the technology */
  provider: string;
  /** Plain-language explanation of what the technology does */
  purpose: string;
  /** Technology mechanism */
  technologyType: TechnologyType;
  /** First-party (GarageFlow domain) or third-party */
  partyType: PartyType;
  /** Category used for consent management */
  category: TechnologyCategory;
  /** Plain-language duration, e.g. "Session", "6 months", "Until sign-out" */
  duration: string;
  /** What data is accessed or stored (do not expose secret values) */
  dataAccessed: string;
  /** Whether the technology is essential for a user-requested service */
  essential: boolean;
  /** Whether explicit consent is required before use */
  consentRequired: boolean;
  /** Applicable legal exception relied upon, if any */
  exceptionApplied: string | null;
  /** Component, file or system that loads or uses this technology */
  source: string;
  /** Description suitable for the public Cookie Policy */
  policyDescription: string;
}

// =============================================================================
// Verified technology registry
// =============================================================================
// Categories key:
//   necessary    — required for a service the user explicitly requests
//   preferences  — remembers user choices affecting appearance/behaviour
//   analytics    — understands service usage and improves the site
//   marketing    — advertising, retargeting, cross-site tracking
//
// A technology is NOT "necessary" merely because it is useful to GarageFlow.
// "Necessary" means the service the user asked for cannot work without it.
// =============================================================================

const cookieRegistry: CookieEntry[] = [
  // ===========================================================================
  // STRICTLY NECESSARY
  // ===========================================================================
  {
    id: 'supabase-auth-storage',
    name: 'supabase.auth.token / sb-*',
    provider: 'Supabase',
    purpose: 'Maintains authenticated sessions so users can sign in, stay signed in, and access their account securely. Without this, sign-in, account access and protected features would not function.',
    technologyType: 'localStorage',
    partyType: 'first',
    category: 'necessary',
    duration: 'Until sign-out or token expiry',
    dataAccessed: 'Encrypted session tokens and authentication state. Raw credentials are never stored.',
    essential: true,
    consentRequired: false,
    exceptionApplied: 'Strictly necessary — authentication and session continuity for an explicitly user-requested service.',
    source: 'src/lib/supabase.ts → @supabase/supabase-js client; src/contexts/AuthContext.tsx',
    policyDescription: 'Supabase is GarageFlow\'s authentication and data platform. It stores encrypted session tokens in your browser\'s local storage so you can sign in and use your account without re-entering credentials on every page. These tokens are set when you sign in and removed when you sign out.',
  },
  {
    id: 'supabase-auth-cookies',
    name: 'sb-access-token / sb-refresh-token',
    provider: 'Supabase',
    purpose: 'Works alongside local storage to maintain secure authentication sessions. These cookies help verify session validity and support secure token refresh.',
    technologyType: 'cookie',
    partyType: 'first',
    category: 'necessary',
    duration: 'Session',
    dataAccessed: 'Authentication session identifiers (not raw credentials).',
    essential: true,
    consentRequired: false,
    exceptionApplied: 'Strictly necessary — session continuity and security for an explicitly user-requested service.',
    source: 'src/lib/supabase.ts → @supabase/supabase-js client',
    policyDescription: 'Short-lived session cookies set by Supabase as part of the authentication system. They support secure sign-in, token refresh, and account-security checks. These cookies are HTTP-only and cannot be accessed by browser JavaScript.',
  },
  {
    id: 'fontawesome-cdn',
    name: 'Font Awesome CDN (cdnjs.cloudflare.com)',
    provider: 'Cloudflare (cdnjs)',
    purpose: 'Delivers icon stylesheets used throughout the GarageFlow interface. Without icons, navigation, buttons and status indicators would be unlabelled or broken.',
    technologyType: 'css',
    partyType: 'third',
    category: 'necessary',
    duration: 'Browser cache (typically days to weeks)',
    dataAccessed: 'IP address and browser user-agent transmitted to Cloudflare\'s CDN when fetching the stylesheet.',
    essential: true,
    consentRequired: false,
    exceptionApplied: 'Strictly necessary — essential visual components of the user interface that cannot be replaced without breaking the service.',
    source: 'index.html → <link> to cdnjs.cloudflare.com',
    policyDescription: 'Font Awesome provides the icon library used across the GarageFlow interface for navigation, buttons, status indicators and feature labels. The stylesheet is loaded from Cloudflare\'s CDN. Your browser may cache this file for faster loading on return visits.',
  },
  {
    id: 'remixicon-cdn',
    name: 'Remix Icon CDN (cdnjs.cloudflare.com)',
    provider: 'Cloudflare (cdnjs)',
    purpose: 'Delivers an additional icon stylesheet used across the GarageFlow interface for specific UI elements.',
    technologyType: 'css',
    partyType: 'third',
    category: 'necessary',
    duration: 'Browser cache (typically days to weeks)',
    dataAccessed: 'IP address and browser user-agent transmitted to Cloudflare\'s CDN when fetching the stylesheet.',
    essential: true,
    consentRequired: false,
    exceptionApplied: 'Strictly necessary — essential visual components of the user interface.',
    source: 'index.html → <link> to cdnjs.cloudflare.com',
    policyDescription: 'Remix Icon provides additional icons used in the GarageFlow interface. Like Font Awesome, the stylesheet is loaded from Cloudflare\'s CDN and may be cached by your browser.',
  },
  {
    id: 'consent-preference',
    name: 'garageflow_consent_v1',
    provider: 'GarageFlow',
    purpose: 'Stores your cookie and storage-technology preferences so we remember your choices across pages and visits. Without this, the consent banner would appear on every page.',
    technologyType: 'localStorage',
    partyType: 'first',
    category: 'necessary',
    duration: '6 months',
    dataAccessed: 'Consent policy version, category choices (on/off), choice timestamp, and review date. No personal identifiers are stored.',
    essential: true,
    consentRequired: false,
    exceptionApplied: 'Strictly necessary — consent-preference storage is required to respect user choices about optional technologies.',
    source: 'src/hooks/useConsent.ts',
    policyDescription: 'This local-storage entry records your cookie and technology preferences so we can apply them on every page you visit. It stores only your category choices and when they were made — no names, emails, account IDs, IP addresses or device fingerprints.',
  },

  // ===========================================================================
  // PREFERENCES
  // ===========================================================================
  {
    id: 'google-fonts-css',
    name: 'Google Fonts stylesheets (fonts.googleapis.com)',
    provider: 'Google',
    purpose: 'Loads custom font styles (Inter and Outfit) used for the GarageFlow visual design. The site will render with system fallback fonts if blocked, but the intended design depends on these fonts.',
    technologyType: 'css',
    partyType: 'third',
    category: 'preferences',
    duration: 'Browser cache (typically days to weeks)',
    dataAccessed: 'IP address and browser user-agent transmitted to Google when fetching the font stylesheet. Google may log these requests.',
    essential: false,
    consentRequired: false,
    exceptionApplied: 'Appearance/preference exception — the sole purpose is adapting the service to the intended visual presentation. This stylesheet loads with the initial HTML (before JavaScript executes) and cannot be dynamically blocked by our consent manager. You may block fonts.googleapis.com through your browser settings or a content blocker.',
    source: 'index.html → <link> to fonts.googleapis.com; src/index.css → @import url(...)',
    policyDescription: 'GarageFlow uses the Inter and Outfit typefaces from Google Fonts for its visual design. When you visit our site, your browser requests these font files from Google\'s servers. Google may record the request, including your IP address and browser type. The fonts are part of GarageFlow\'s appearance — you can block them through your browser settings if you prefer, and the site will use your system\'s default fonts instead.',
  },
  {
    id: 'google-fonts-files',
    name: 'Google Fonts files (fonts.gstatic.com)',
    provider: 'Google',
    purpose: 'Delivers the actual font files (Inter and Outfit) once the browser has received the stylesheet from fonts.googleapis.com.',
    technologyType: 'font',
    partyType: 'third',
    category: 'preferences',
    duration: 'Browser cache (typically days to weeks)',
    dataAccessed: 'IP address and browser user-agent transmitted to Google\'s font-delivery CDN. Google may log these requests.',
    essential: false,
    consentRequired: false,
    exceptionApplied: 'Appearance/preference exception — font file delivery is a consequence of the font stylesheet request. See google-fonts-css above for control options.',
    source: 'Referenced by fonts.googleapis.com stylesheet → loaded from fonts.gstatic.com',
    policyDescription: 'The actual font files (Inter and Outfit) are served from Google\'s font-delivery network (fonts.gstatic.com). These requests occur after your browser processes the Google Fonts stylesheet. The same privacy considerations apply as for the stylesheet request.',
  },

  // ===========================================================================
  // ANALYTICS
  // ===========================================================================
  {
    id: 'presence-session',
    name: 'garageflow_presence_session_v1',
    provider: 'GarageFlow',
    purpose: 'Stores a randomly generated, anonymous session identifier used only to count distinct online visitors on the GarageFlow wallboard. It contains no personal data and cannot identify you.',
    technologyType: 'localStorage',
    partyType: 'first',
    category: 'analytics',
    duration: '30 minutes of inactivity',
    dataAccessed: 'A random anonymous session identifier. No names, emails, IP addresses, device details or fingerprints are collected.',
    essential: false,
    consentRequired: true,
    exceptionApplied: null,
    source: 'src/lib/presence.ts → garageflow-presence-relay edge function',
    policyDescription: 'When you give analytics consent, GarageFlow creates a random anonymous identifier in your browser to count how many distinct visitors are currently using the site (shown on a wallboard). We send only this identifier and the type of signal (a page view, or a heartbeat about once a minute while you are on the site) — never your name, email, IP address or any other personal data. The identifier is deleted when you withdraw consent and expires automatically after 30 minutes of inactivity.',
  },
];

// =============================================================================
// Category summary helpers
// =============================================================================
export function getEntriesByCategory(category: TechnologyCategory): CookieEntry[] {
  return cookieRegistry.filter((e) => e.category === category);
}

export function getCategoryCount(category: TechnologyCategory): number {
  return getEntriesByCategory(category).length;
}

export function getTotalEntryCount(): number {
  return cookieRegistry.length;
}

export function getCategoriesWithEntries(): TechnologyCategory[] {
  const categories = new Set(cookieRegistry.map((e) => e.category));
  return Array.from(categories);
}

// =============================================================================
// Active categories (categories that have at least one non-essential entry
// that requires consent, i.e. something the user can meaningfully choose)
// =============================================================================
export function getConsentableCategories(): TechnologyCategory[] {
  const categories = new Set(
    cookieRegistry
      .filter((e) => e.consentRequired || (!e.essential && e.category !== 'necessary'))
      .map((e) => e.category),
  );
  return Array.from(categories);
}

/** Returns true if there are ANY technologies that could require user consent */
export function hasOptionalTechnologies(): boolean {
  return cookieRegistry.some((e) => !e.essential || e.consentRequired);
}

// =============================================================================
// Category display metadata
// =============================================================================
export interface CategoryMeta {
  key: TechnologyCategory;
  label: string;
  description: string;
  alwaysActive: boolean;
  filterLabel: string;
}

export const CATEGORY_META: Record<TechnologyCategory, CategoryMeta> = {
  necessary: {
    key: 'necessary',
    label: 'Strictly necessary',
    description: 'Required for the website and application to function. These technologies enable core features such as authentication, security and your consent preferences. They cannot be disabled.',
    alwaysActive: true,
    filterLabel: 'Necessary',
  },
  preferences: {
    key: 'preferences',
    label: 'Preferences',
    description: 'Used to remember choices that affect the appearance or behaviour of GarageFlow, such as your preferred fonts and display settings.',
    alwaysActive: false,
    filterLabel: 'Preferences',
  },
  analytics: {
    key: 'analytics',
    label: 'Analytics',
    description: 'With your consent, GarageFlow counts how many distinct visitors are currently using the website (shown on a wallboard). A random anonymous session identifier is stored locally and used only for this purpose. No personal data is collected.',
    alwaysActive: false,
    filterLabel: 'Analytics',
  },
  marketing: {
    key: 'marketing',
    label: 'Marketing',
    description: 'Used for advertising, retargeting, cross-site tracking and advertising measurement. GarageFlow does not currently use marketing technologies.',
    alwaysActive: false,
    filterLabel: 'Marketing',
  },
};

export default cookieRegistry;