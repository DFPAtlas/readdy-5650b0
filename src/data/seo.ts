// =============================================================================
// GarageFlow — Central SEO Configuration
// =============================================================================
// Single source of truth for route-specific metadata, canonical URLs,
// robots directives, Open Graph, Twitter cards and structured data.
//
// The SeoSchema component reads structuredData from this config and injects
// only Schema.org JSON-LD. Title, meta, canonical and social tags stay static.
//
// Canonical origin: https://garageflow.uk
// Trailing-slash convention: none (paths end without trailing slash)
// =============================================================================

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface SEORouteConfig {
  /** Page title (appears in <title> and og:title) */
  title: string;
  /** Meta description (appears in <meta name="description"> and og:description) */
  description: string;
  /** Canonical path, relative to origin, e.g. "/pricing" */
  canonicalPath: string;
  /** Whether this page should be indexed by search engines */
  index: boolean;
  /** Whether crawlers should follow links on this page */
  follow: boolean;
  /** Open Graph type — usually "website" */
  ogType?: string;
  /** Open Graph image path or full URL (relative to public/ or absolute) */
  ogImage?: string;
  /** Twitter card type (summary_large_image or summary) */
  twitterCard?: string;
  /** Optional JSON-LD structured data object */
  structuredData?: Record<string, unknown>;
}

export interface SEOConfig {
  /** Canonical origin without trailing slash */
  origin: string;
  /** Site name used in og:site_name */
  siteName: string;
  /** Default social-sharing image (absolute URL) */
  defaultOgImage: string;
  /** Width of the default OG image */
  defaultOgImageWidth: number;
  /** Height of the default OG image */
  defaultOgImageHeight: number;
  /** Default Twitter handle (without @) */
  twitterSite?: string;
  /** Facebook app ID (if applicable) */
  facebookAppId?: string;
  /** Route-specific metadata keyed by path */
  routes: Record<string, SEORouteConfig>;
}

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

const ORIGIN = (import.meta.env.VITE_SITE_URL || 'https://garageflow.uk').replace(/\/+$/, '');

const seoConfig: SEOConfig = {
  origin: ORIGIN,
  siteName: 'GarageFlow',
  defaultOgImage: 'https://readdy.ai/api/search-image?query=Minimalist%20clean%20brand%20identity%20for%20a%20garage%20software%20platform%20called%20GarageFlow%2C%20subtle%20warm%20grey%20background%20with%20a%20single%20refined%20tool%20icon%20in%20the%20centre%2C%20professional%20software%20brand%20social%20card%20design%2C%20calm%20and%20confident%20tone%2C%20no%20text%20just%20clean%20geometric%20brand%20symbol&width=1200&height=630&seq=garageflow-og-default&orientation=landscape',
  defaultOgImageWidth: 1200,
  defaultOgImageHeight: 630,
  routes: {
    // =========================================================================
    // PUBLIC INDEXABLE ROUTES
    // =========================================================================

    '/': {
      title: 'Garage Management Software for UK Workshops | GarageFlow',
      description:
        'Manage bookings, customers, vehicles, workshop jobs, parts, invoices and payments in one connected GarageFlow workspace.',
      canonicalPath: '/',
      index: true,
      follow: true,
      ogType: 'website',
      twitterCard: 'summary_large_image',
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'GarageFlow',
        url: ORIGIN,
        publisher: {
          '@type': 'Organization',
          name: 'GarageFlow',
          url: ORIGIN,
        },
      },
    },

    '/ai-receptionist': {
      title: 'AI Receptionist for Independent Garages | GarageFlow',
      description:
        'Discover how the GarageFlow AI receptionist can help handle garage enquiries, capture booking details and support customer communication.',
      canonicalPath: '/ai-receptionist',
      index: true,
      follow: true,
      ogType: 'website',
      twitterCard: 'summary_large_image',
    },

    '/garage-management': {
      title: 'Garage Management Software for UK Garages | GarageFlow',
      description:
        'Connect customers, vehicles, bookings, workshop activity and business records with GarageFlow garage-management software.',
      canonicalPath: '/garage-management',
      index: true,
      follow: true,
      ogType: 'website',
      twitterCard: 'summary_large_image',
    },

    '/workshop': {
      title: 'Digital Job Cards & Workshop Software | GarageFlow',
      description:
        'Plan garage work, assign technicians and follow job progress with connected digital job cards and workshop workflows.',
      canonicalPath: '/workshop',
      index: true,
      follow: true,
      ogType: 'website',
      twitterCard: 'summary_large_image',
    },

    '/parts-stock': {
      title: 'Garage Parts & Stock Management Software | GarageFlow',
      description:
        'Track parts, stock movement, suppliers and workshop usage with the GarageFlow connected parts-management workflow.',
      canonicalPath: '/parts-stock',
      index: true,
      follow: true,
      ogType: 'website',
      twitterCard: 'summary_large_image',
    },

    '/customer-portal': {
      title: 'Garage Customer Portal Software | GarageFlow',
      description:
        'Give customers a clear route to review garage updates, quotes, approvals, invoices and payment information.',
      canonicalPath: '/customer-portal',
      index: true,
      follow: true,
      ogType: 'website',
      twitterCard: 'summary_large_image',
    },

    '/payments': {
      title: 'Garage Invoicing & Payment Software | GarageFlow',
      description:
        'Create garage quotes, issue VAT-ready invoices, send secure payment links and track deposits, part-payments and balances.',
      canonicalPath: '/payments',
      index: true,
      follow: true,
      ogType: 'website',
      twitterCard: 'summary_large_image',
    },

    '/pricing': {
      title: 'GarageFlow Pricing | Garage Management Software Plans',
      description:
        'Compare GarageFlow plans for independent UK garages and view the founding-programme offer.',
      canonicalPath: '/pricing',
      index: true,
      follow: true,
      ogType: 'website',
      twitterCard: 'summary_large_image',
    },

    '/demo': {
      title: 'Book a GarageFlow Demo',
      description:
        'Book a GarageFlow demonstration and explore connected garage, workshop, customer, invoicing and payment workflows.',
      canonicalPath: '/demo',
      index: true,
      follow: true,
      ogType: 'website',
      twitterCard: 'summary_large_image',
    },

    '/founding-application': {
      title: 'Apply for GarageFlow Founding Access',
      description:
        'Apply to join the GarageFlow founding programme for selected independent UK garages and workshops.',
      canonicalPath: '/founding-application',
      index: true,
      follow: true,
      ogType: 'website',
      twitterCard: 'summary_large_image',
    },

    '/about': {
      title: 'About GarageFlow | Software for Independent UK Garages',
      description:
        'Learn why GarageFlow is being built to connect bookings, customers, vehicles, workshop jobs, parts, invoices and payments.',
      canonicalPath: '/about',
      index: true,
      follow: true,
      ogType: 'website',
      twitterCard: 'summary_large_image',
    },

    '/support': {
      title: 'GarageFlow Support & Contact Centre',
      description:
        'Find GarageFlow help, check service status and contact the team about accounts, billing, privacy or technical support.',
      canonicalPath: '/support',
      index: true,
      follow: true,
      ogType: 'website',
      twitterCard: 'summary_large_image',
    },

    '/security': {
      title: 'Security & Data Protection | GarageFlow',
      description:
        'Learn how GarageFlow approaches account access, garage data separation, payment information and responsible security reporting.',
      canonicalPath: '/security',
      index: true,
      follow: true,
      ogType: 'website',
      twitterCard: 'summary_large_image',
    },

    '/integrations': {
      title: 'Garage Software Integrations | GarageFlow',
      description:
        'Explore GarageFlow connections for payments, accounting, communications, vehicle services and workflow automation.',
      canonicalPath: '/integrations',
      index: true,
      follow: true,
      ogType: 'website',
      twitterCard: 'summary_large_image',
    },

    '/status': {
      title: 'GarageFlow Service Status',
      description:
        'View current GarageFlow service availability, active incidents and planned maintenance information.',
      canonicalPath: '/status',
      index: true,
      follow: true,
      ogType: 'website',
      twitterCard: 'summary_large_image',
    },

    '/privacy': {
      title: 'Privacy Notice | GarageFlow',
      description:
        'Learn how GarageFlow collects, uses, shares, retains and protects personal information and how to exercise your UK data-protection rights.',
      canonicalPath: '/privacy',
      index: true,
      follow: true,
      ogType: 'website',
      twitterCard: 'summary_large_image',
    },

    '/terms': {
      title: 'Terms of Service | GarageFlow',
      description:
        'Read the terms governing business access to and use of GarageFlow garage-management software and related services.',
      canonicalPath: '/terms',
      index: true,
      follow: true,
      ogType: 'website',
      twitterCard: 'summary_large_image',
    },

    '/cookies': {
      title: 'Cookie Policy | GarageFlow',
      description:
        'Learn how GarageFlow uses cookies, browser storage and similar technologies, and manage your optional preferences.',
      canonicalPath: '/cookies',
      index: true,
      follow: true,
      ogType: 'website',
      twitterCard: 'summary_large_image',
    },

    // =========================================================================
    // NOINDEX ROUTES — login, auth, checkout results, protected, tokens, etc.
    // =========================================================================

    '/login': {
      title: 'GarageFlow Garage Login',
      description: 'Sign in to your GarageFlow garage workspace.',
      canonicalPath: '/login',
      index: false,
      follow: false,
    },

    '/signup': {
      title: 'GarageFlow Sign Up',
      description: 'Sign up for GarageFlow.',
      canonicalPath: '/signup',
      index: false,
      follow: false,
    },

    '/forgot-password': {
      title: 'Forgot Password | GarageFlow',
      description: 'Reset your GarageFlow account password.',
      canonicalPath: '/forgot-password',
      index: false,
      follow: false,
    },

    '/reset-password': {
      title: 'Reset Password | GarageFlow',
      description: 'Set a new GarageFlow account password.',
      canonicalPath: '/reset-password',
      index: false,
      follow: false,
    },

    '/customer-login': {
      title: 'GarageFlow Customer Portal Login',
      description: 'Sign in to your GarageFlow customer portal.',
      canonicalPath: '/customer-login',
      index: false,
      follow: false,
    },

    '/staff-login': {
      title: 'GarageFlow Staff Login',
      description: 'Sign in to your GarageFlow staff account.',
      canonicalPath: '/staff-login',
      index: false,
      follow: false,
    },

    '/checkout/success': {
      title: 'Checkout Complete | GarageFlow',
      description: 'Your GarageFlow checkout has been completed.',
      canonicalPath: '/checkout/success',
      index: false,
      follow: false,
    },

    '/checkout/cancel': {
      title: 'Checkout Cancelled | GarageFlow',
      description: 'Your GarageFlow checkout was cancelled.',
      canonicalPath: '/checkout/cancel',
      index: false,
      follow: false,
    },

    '/billing/checkout/success': {
      title: 'Billing Complete | GarageFlow',
      description: 'Your GarageFlow subscription change is complete.',
      canonicalPath: '/billing/checkout/success',
      index: false,
      follow: false,
    },

    '/billing/checkout/cancel': {
      title: 'Billing Cancelled | GarageFlow',
      description: 'Your GarageFlow subscription change was cancelled.',
      canonicalPath: '/billing/checkout/cancel',
      index: false,
      follow: false,
    },

    '/billing/reactivate': {
      title: 'Reactivate Subscription | GarageFlow',
      description: 'Reactivate your GarageFlow subscription.',
      canonicalPath: '/billing/reactivate',
      index: false,
      follow: false,
    },

    '/auth/callback': {
      title: 'Authentication | GarageFlow',
      description: 'Completing GarageFlow authentication.',
      canonicalPath: '/auth/callback',
      index: false,
      follow: false,
    },
  },
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Resolve SEO config for a given pathname.
 * Handles exact matches first, then falls back to wildcard patterns
 * for tokenised and parameterised routes.
 */
export function getSEORouteConfig(pathname: string): SEORouteConfig {
  // Normalise: strip trailing slash, remove query strings/fragments
  const normalised = pathname.replace(/\/+$/, '').replace(/[?#].*$/, '') || '/';

  // Exact match
  if (seoConfig.routes[normalised]) {
    return seoConfig.routes[normalised];
  }

  // Protected dashboard routes — noindex
  if (
    normalised.startsWith('/dashboard') ||
    normalised.startsWith('/admin') ||
    normalised.startsWith('/network') ||
    normalised.startsWith('/fleet') ||
    normalised.startsWith('/portal')
  ) {
    return getNoindexDefault(normalised);
  }

  // Tokenised public routes — noindex
  if (
    normalised.startsWith('/invoice/') ||
    normalised.startsWith('/quote/') ||
    normalised.startsWith('/team-invite/') ||
    normalised.startsWith('/founding-application/success')
  ) {
    return getNoindexDefault(normalised);
  }

  // 404 — noindex
  return getNoindex404(normalised);
}

function getNoindexDefault(pathname: string): SEORouteConfig {
  return {
    title: 'GarageFlow',
    description: 'GarageFlow — garage management software for UK workshops.',
    canonicalPath: '/',
    index: false,
    follow: false,
  };
}

function getNoindex404(pathname: string): SEORouteConfig {
  return {
    title: 'Page Not Found | GarageFlow',
    description: 'The page you are looking for does not exist.',
    canonicalPath: '/',
    index: false,
    follow: false,
  };
}

/**
 * Build an absolute canonical URL from a canonical path.
 */
export function buildCanonicalUrl(config: SEORouteConfig): string {
  if (config.canonicalPath.startsWith('http')) {
    return config.canonicalPath;
  }
  return `${ORIGIN}${config.canonicalPath}`;
}

/**
 * Get the list of all indexable public paths (for sitemap generation).
 */
export function getSitemapPaths(): string[] {
  return Object.entries(seoConfig.routes)
    .filter(([, cfg]) => cfg.index)
    .map(([path]) => path);
}

export default seoConfig;