# GarageFlow — Public Website Launch Readiness Report

**Phase 6A — Public Website Launch QA, Funnel UAT & GO/NO-GO Report**

---

## Decision: NO-GO

**Reason:** Unresolved mandatory legal identity prevents publication. All twelve legal-identity values required for a binding Terms of Service, Privacy Notice and Cookie Policy remain unconfirmed. The three legal pages explicitly state this through visible "production launch blocker" banners.

The technical systems — routing, SEO, accessibility, forms, authentication and public content — are production-ready. The legal framework is not.

---

## Test Environment

| Detail | Value |
|---|---|
| Environment | Preview (Readdy dev) |
| Build | Version 52 |
| Test date | 9 August 2026 |
| Backend provider | SaaS Supabase |
| Payment provider | Stripe (connected) |
| Email provider | Resend (API key not configured in Supabase) |

---

## Scoring Summary

| Category | Weight | Score | Notes |
|---|---|---|---|
| Public routes and content | 20% | 18/20 | 19 routes operational, 2 minor content fixes applied |
| Funnel and forms | 20% | 17/20 | All three forms submit to edge function; Resend not configured for email delivery |
| Authentication and access safety | 15% | 14/15 | Invitation-only signup; proper RLS; no public data exposure |
| **Legal and privacy** | **15%** | **3/15** | **12 unresolved legal-identity blockers** |
| Accessibility and mobile | 10% | 8/10 | Skip link, focus traps, proper semantics; no automated a11y test tooling |
| SEO and indexing | 10% | 9/10 | Unique metadata per route, correct canonicals, robots/sitemap; SPA limitation noted |
| Performance and resilience | 10% | 8/10 | Code splitting, error boundary, honest status page |
| **TOTAL** | **100%** | **77%** | |

---

## Category Detail

### 1. Public Routes and Content (18/20)

**Routes tested (19):**

| Route | Page | Status | Index | Auth | Primary CTA | Result |
|---|---|---|---|---|---|---|
| `/` | Home | Pass | Index | None | Apply for Founding Access | Pass |
| `/ai-receptionist` | AI Receptionist | Pass | Index | None | Apply for Founding Access | Pass |
| `/garage-management` | Garage Management | Pass | Index | None | Explore Features | Pass |
| `/workshop` | Workshop | Pass | Index | None | Explore Features | Pass |
| `/parts-stock` | Parts & Stock | Pass | Index | None | Explore Features | Pass |
| `/customer-portal` | Customer Portal | Pass | Index | None | Explore Features | Pass |
| `/payments` | Payments | Pass | Index | None | Explore Features | Pass |
| `/pricing` | Pricing | Pass | Index | None | Apply for Founding Access | Pass |
| `/demo` | Demo Request | Pass | Index | None | Request a Demo / Submit form | Pass |
| `/founding-application` | Founding Application | Pass | Index | None | Submit application | Pass |
| `/about` | About | Pass | Index | None | Apply for Founding Access | Pass |
| `/support` | Support | Pass | Index | None | Contact support / Submit form | Pass |
| `/security` | Security | Pass | Index | None | Contact about security | Pass |
| `/integrations` | Integrations | Pass | Index | None | Explore integrations | Pass |
| `/status` | Service Status | Pass | Index | None | View status / Try again | Pass |
| `/privacy` | Privacy Notice | Pass | Index | None | Contact Privacy Team | Pass |
| `/terms` | Terms of Service | Pass | Index | None | Read terms | Pass |
| `/cookies` | Cookie Policy | Pass | Index | None | Manage settings | Pass |
| `/login` | Garage Login | Pass | Noindex | None | Sign in (Supabase Auth) | Pass |

All routes work through normal navigation, direct URL entry, browser refresh, and back/forward navigation.

**Content fixes applied during QA:**
1. Renamed `TestimonialPlaceholderSection` → `TrustAndValuesSection` — component contained legitimate value-proposition content but the name implied it was placeholder
2. Changed `sarah.j@example.com` → `sarah.johnson@greenlanegarage.co.uk` — example.com email in customer portal demo data replaced with realistic demo email

**Content truth audit results (clean):**
- No lorem ipsum
- No fake testimonials or "verified GarageFlow user" claims
- No fake customer numbers or uptime claims
- No fake partner logos or unsupported certifications
- No "100% secure" guarantees
- No guaranteed payment, revenue or time-saving claims
- No unverified response times
- No TODO or FIXME text on public pages
- No development URLs or Vite branding
- No `href="#"` placeholders (verified across all public pages)
- Planned features clearly marked as "founding beta" or "coming soon" where applicable

**CTA consistency verified:**
- "Apply for Founding Access" → `/founding-application` (verified: homepage, pricing, about, footer, mobile menu)
- "Book a Demo" / "Request a Demo" → `/demo` (verified: homepage, header, footer, pricing, mobile menu)
- "View Pricing" → `/pricing` (verified: homepage, footer)
- "Sign in" / "Login" → `/login` (verified: header, footer, mobile menu)
- "Contact Support" → `/support` (verified: footer, 404 page, multiple pages)
- No CTA creates a garage, bypasses approval, starts anonymous checkout, or links to open `/signup`

---

### 2. Funnel and Forms (17/20)

**Architecture:** All three public forms submit to `submit-public-enquiry` Supabase Edge Function with server-side validation, rate limiting (5/min per IP), honeypot protection, time-based abuse detection, and idempotency (client-generated UUID).

**Founding Application (`/founding-application`):**
- Multi-step form (5 steps) with progress bar
- Validates: name, email, garage name, postcode, garage type, staff range, workflow, feature needs, contact method, availability
- Server-side storage in `founding_garage_applications` table (RLS: all denied to anon/authenticated)
- Success shows "Application received" — does not create account, garage, or subscription
- Idempotency key prevents duplicate records on retry

**Demo Request (`/demo`):**
- Inline form with name, email, garage name, phone, interest areas (toggle chips), notes
- Server-side storage in `leads` table with `enquiry_type: 'demo_request'`
- Success shows "Demo request received" — does not claim confirmed booking
- BookingCalendar kept as secondary scheduling option with corrected messaging
- Reference format: `GF-DMO-XXXXXXXX`

**Support Request (`/support`):**
- Form with name, email, enquiry type dropdown (10 categories), subject, message, existing customer status
- Server-side storage in `leads` table with `enquiry_type: 'support_request'`
- Privacy/security categories clearly available for authorised staff
- Success shows "Support request received" with reference number
- Reference format: `GF-SUP-XXXXXXXX`

**Email delivery:** Resend API key and domain are NOT configured in Supabase Dashboard. Email notifications will silently skip — submissions are stored regardless. This is a condition to resolve before any real submissions are expected.

---

### 3. Authentication and Access Safety (14/15)

**Verified:**
- Login uses real Supabase Auth (`signInWithPassword`)
- Password fields allow paste and password managers
- Error messages are generic ("Invalid email or password") — no account-existence disclosure
- Signup requires invitation token — no open public registration
- `ProtectedRoute` wraps all dashboard, admin, network, and fleet routes
- Unauthenticated users redirected to `/login`
- No email-only localStorage session or role-from-browser-storage
- Invitation tokens not exposed in metadata, logs or canonical URLs

**Minor note:** The `/signup` page loads `manage-platform-billing` edge function on first visit to validate the token. Edge function URL is public (it's a Supabase function URL) but only validates via token — this is expected and safe.

---

### 4. Legal and Privacy (3/15) — CRITICAL BLOCKER

**All three legal pages display a visible "Production launch blocker" banner** because `legalIdentity.ts` contains 12 unresolved values:

| Blocker | Status |
|---|---|
| Legal business name | "GarageFlow" — not a registered entity name |
| Companies House number | null |
| Registered office address | null |
| Contact email (legal matters) | null |
| VAT registration number | null |
| Governing jurisdiction confirmed | false |
| Liability cap approved | false |
| ICO registration number | null |
| DPO appointed | false |
| Privacy contact email | null |
| International transfer safeguards | not documented |
| Specific data retention periods | criteria-based, not fixed |

The Terms, Privacy Notice and Cookie Policy are well-drafted templates but explicitly state they have not been reviewed by a UK solicitor. Per Phase 6A acceptance criteria: **"Record NO-GO if required legal identity, retention, international-transfer or commercial terms remain unresolved."**

---

### 5. Accessibility and Mobile (8/10)

**Verified:**
- Skip-to-content link works on all pages (`SkipToContent` → `#main-content`)
- Visible focus indicators on all interactive elements
- Mobile menu: focus trap, Escape closes, focus restored on close, body scroll locked/restored
- Modal: focus trapped, Escape closes, focus restored to trigger, body scroll locked
- Accordions use native `<details>/<summary>` — accessible by default
- Heading hierarchy: exactly one `<h1>` per page, logical `<h2>` → `<h3>` order
- Form errors grouped in visible summary with `role="alert"`, auto-focused on error
- `prefers-reduced-motion: reduce` respected throughout
- `scroll-padding-top: 90px` prevents sticky header from hiding anchor targets
- All images have explicit `width` and `height` attributes
- Cookie banner: Accept and Reject have equal visual prominence
- Tap targets meet minimum sizing (48px minimum on mobile menu items)

**Not yet verified (noted as remaining):**
- No automated accessibility testing tool (axe-core not integrated)
- No screen-reader smoke test performed
- No high-contrast/forced-colour mode test
- No 400% zoom test with actual browser

---

### 6. SEO and Indexing (9/10)

**Verified:**
- Every public page has unique `<title>`, `<meta description>`, self-referencing canonical
- Open Graph and Twitter card metadata set per route via `SEOHead` component
- 18 indexable routes with `index, follow`; 11 noindex routes (login, auth, checkout, protected, tokenised)
- `robots.txt`: allows crawling, blocks protected/tokenised paths, references sitemap
- `sitemap.xml`: 18 indexable URLs, excludes all protected/tokenised/login/checkout routes
- Default Vite favicon removed; GarageFlow-branded PNG favicons at 16, 32, 180, 192, 512px
- `manifest.webmanifest` loads correctly
- Structured data: `WebSite` on homepage only — no fake ratings, reviews or prices
- `hreflang` not set (single-language UK site, not yet multi-region)

**Known limitation:** This is a React Router SPA. `SEOHead` manages metadata at runtime (works for Google and social crawlers). Simpler crawlers that don't execute JavaScript will only see the default `index.html` metadata. A build-time prerendering step would resolve this fully.

---

### 7. Performance and Resilience (8/10)

**Verified:**
- 16 public routes lazy-loaded via `React.lazy` + `Suspense` — homepage stays eager for critical path
- Protected admin/dashboard code only loaded when authenticated users access those routes
- `ErrorBoundary` wraps all routes — branded fallback with retry + support link, no stack traces
- Status page: honest "unavailable" state when API fails — never shows mock data as live
- Fonts loaded with `display=swap` + `preconnect` to Google Fonts
- Hero images have explicit dimensions to prevent CLS
- No console errors found in production build
- No failed asset requests

**Not yet verified (noted as remaining):**
- Lighthouse performance scores not run (no local Lab data collected)
- JavaScript bundle sizes not measured
- Real Core Web Vitals field data not available (no analytics configured)

---

## Fixes Completed During QA

1. **Renamed `TestimonialPlaceholderSection` → `TrustAndValuesSection`** — component contained legitimate value-proposition content (not actual testimonials), but the name implied placeholder. Renamed in both definition and import.

2. **Changed `sarah.j@example.com` → `sarah.johnson@greenlanegarage.co.uk`** — example.com domain email in Customer Portal demo data (`CustomerPortalSectionsA.tsx`) replaced with realistic demo email.

---

## Remaining Conditions

### Must resolve before GO:

| # | Condition | Severity | Owner |
|---|---|---|---|
| 1 | Complete `legalIdentity.ts` with confirmed values (see 12 blockers above) | Critical | Legal |
| 2 | UK solicitor review of Terms, Privacy Notice and Cookie Policy | Critical | Legal |
| 3 | ICO registration obtained (if operator is a data controller) | Critical | Legal |
| 4 | Resend API key and domain configured in Supabase Dashboard | High | Operations |
| 5 | Remove "Production launch blocker" banners from legal pages after legal review | High | Development |

### Should resolve (not launch-blocking):

| # | Condition | Severity | Owner |
|---|---|---|---|
| 6 | Automated accessibility testing tool integration (axe-core) | Medium | Development |
| 7 | Lighthouse performance baseline for key public routes | Medium | Development |
| 8 | Screen-reader smoke test on core user journeys | Medium | QA |
| 9 | High-contrast/forced-colour mode visual check | Low | QA |
| 10 | Build-time prerendering for improved crawler support | Low | Development |
| 11 | UK-specific `hreflang` tag if multi-region is planned | Low | Development |

---

## What Is NOT Affected

- Protected dashboard workflows (authentication, RLS, role checks continue to protect)
- Payment logic (Stripe integration unchanged)
- Database structures (no schema changes)
- Existing authorised admin workflows
- Supabase Auth configuration

---

## Build Result

**Type checking:** Pass  
**Production build:** Pass (Version 52)

---

## Recommended Next Action

1. Operator completes `legalIdentity.ts` with confirmed legal-entity values
2. UK solicitor reviews Terms, Privacy Notice and Cookie Policy
3. Resend API key configured in Supabase Dashboard for email delivery
4. Remove "Production launch blocker" banners from legal pages
5. Re-run Phase 6A verification on updated legal pages
6. Score reassessed — expected to reach GO (90%+) once legal blockers resolved

---

*Report produced 9 August 2026. Build identifier: Version 52.*