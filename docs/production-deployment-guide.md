# GarageFlow — Production Deployment Guide

**Canonical origin:** `https://garageflow.uk`
**Date:** 9 August 2026
**Build:** TypeScript + Vite (React 19 SPA)

---

## 1. Canonical Domain & Redirects

### Required DNS Records

| Type | Name | Value | TTL |
|---|---|---|---|
| A | `garageflow.uk` (apex) | [Hosting provider IP] | 300 |
| A | `www.garageflow.uk` | [Hosting provider IP] | 300 |
| AAAA | `garageflow.uk` | [IPv6 if available] | 300 |
| AAAA | `www.garageflow.uk` | [IPv6 if available] | 300 |

### Required Redirects (configure at hosting/CDN level)

| From | To | Type | Preserve |
|---|---|---|---|
| `http://garageflow.uk/*` | `https://garageflow.uk/*` | 301 | Path + query |
| `http://www.garageflow.uk/*` | `https://garageflow.uk/*` | 301 | Path + query |
| `https://www.garageflow.uk/*` | `https://garageflow.uk/*` | 301 | Path + query |

No open redirect — only redirect FROM known GarageFlow hostnames TO the canonical origin.

### TLS Certificate

- Must cover `garageflow.uk` and `www.garageflow.uk` (SAN)
- Auto-renew (Let's Encrypt or hosting-managed)
- Minimum TLS 1.2, prefer 1.3
- HSTS: `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`
  - ⚠️ Only enable `includeSubDomains` and `preload` after confirming ALL subdomains are HTTPS-only

---

## 2. Security Headers (Hosting-Level — Must Be HTTP Response Headers)

> The HTML `<meta http-equiv>` tags in `index.html` provide defence-in-depth.
> **Real HTTP response headers must also be configured at hosting/CDN level.**

### Required HTTP Response Headers

```
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
X-Frame-Options: DENY
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

### Permissions-Policy

Disable unused browser capabilities. Only enable what GarageFlow genuinely needs:

```
Permissions-Policy: camera=(), geolocation=(), microphone=(), payment=(self)
```

`payment=(self)` is required for Stripe checkout.

### Content Security Policy

#### Stage 1 — Report-Only (current deployment)

```
Content-Security-Policy-Report-Only: default-src 'self'; script-src 'self' https://js.stripe.com; style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://fonts.googleapis.com; img-src 'self' https://readdy.ai https://public.readdy.ai https://storage.readdy-site.link https://*.supabase.co data: blob:; font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com; connect-src 'self' https://*.supabase.co https://api.stripe.com https://api.resend.com; frame-src 'self' https://*.stripe.com; base-uri 'self'; object-src 'none'; form-action 'self' https://*.supabase.co; frame-ancestors 'none'; upgrade-insecure-requests;
```

#### Stage 2 — Enforce (after validating zero legitimate violations)

Remove `-Report-Only` suffix after 1-2 weeks of monitoring CSP violation reports.

### CSP Origin Inventory

| Directive | Allowed Origins | Reason |
|---|---|---|
| `default-src` | `'self'` | Baseline — all unspecified directives inherit this |
| `script-src` | `'self'`, `https://js.stripe.com` | App code + Stripe.js for checkout & Connect |
| `style-src` | `'self'`, `'unsafe-inline'`, `https://cdnjs.cloudflare.com`, `https://fonts.googleapis.com` | Tailwind inline styles, Font Awesome, Remix Icon, Google Fonts CSS |
| `img-src` | `'self'`, `https://readdy.ai`, `https://public.readdy.ai`, `https://storage.readdy-site.link`, `https://*.supabase.co`, `data:`, `blob:` | Readdy image CDN, Supabase Storage, data URIs |
| `font-src` | `'self'`, `https://fonts.gstatic.com`, `https://cdnjs.cloudflare.com` | Google Fonts files, icon font files |
| `connect-src` | `'self'`, `https://*.supabase.co`, `https://api.stripe.com`, `https://api.resend.com` | Supabase API, Stripe API, Resend email API |
| `frame-src` | `'self'`, `https://*.stripe.com` | Stripe checkout iframe |
| `base-uri` | `'self'` | Prevent base tag injection |
| `object-src` | `'none'` | No plugins |
| `form-action` | `'self'`, `https://*.supabase.co` | App forms + edge function submissions |
| `frame-ancestors` | `'none'` | No embedding |
| `upgrade-insecure-requests` | (flag) | Auto-upgrade HTTP to HTTPS |

---

## 3. Cache Rules

### Fingerprinted Build Assets (JS, CSS, images with content hash)

```
Cache-Control: public, max-age=31536000, immutable
```

Files: `/assets/*.js`, `/assets/*.css`, `/assets/*.woff2`

Vite appends content hashes to build output filenames — any change produces a new URL.

### HTML Documents

```
Cache-Control: public, max-age=0, must-revalidate
```

Files: `index.html`, all SPA-rendered HTML routes

### Static Files

```
Cache-Control: public, max-age=3600
```

Files: `robots.txt`, `sitemap.xml`, `manifest.webmanifest`

### Private / Authenticated / Token Routes

```
Cache-Control: no-store
```

Routes: `/login`, `/signup`, `/checkout/*`, `/billing/checkout/*`, `/dashboard/*`, `/admin/*`, `/network/*`, `/fleet/*`, `/portal/*`, `/invoice/*`, `/quote/*`, `/team-invite/*`, `/auth/*`

Never store authenticated responses in shared CDN caches.

---

## 4. Preview & Staging Protection

All non-production deployments (preview, branch, staging) must:

1. Serve `X-Robots-Tag: noindex, nofollow` as an HTTP response header
2. The app already includes defence-in-depth via `__IS_PREVIEW__` — adds `<meta name="x-robots-tag" content="noindex, nofollow">` when detected
3. Never include preview URLs in `sitemap.xml`
4. Never canonicalise to preview domains

---

## 5. SPA Routing Fallback

Configure the hosting server/CDN to serve `index.html` for all routes that match React Router paths, but NOT for missing static assets.

### Required behaviour

| Request | Response |
|---|---|
| `GET /` | `index.html` (200) |
| `GET /pricing` | `index.html` (200) |
| `GET /demo` | `index.html` (200) |
| `GET /about` | `index.html` (200) |
| `GET /terms` | `index.html` (200) |
| `GET /missing-page` | `index.html` (200) — React renders `<NotFound />` |
| `GET /assets/index-abc123.js` | Static file (200) or 404 |
| `GET /api/nonexistent` | 404 — do NOT serve `index.html` |

The application's `<NotFound />` component handles unknown client-side routes.

---

## 6. Environment & Secrets

### Browser-Exposed (Safe for VITE_ prefix)

| Variable | Purpose |
|---|---|
| `VITE_PUBLIC_SUPABASE_URL` | Supabase project URL (public anon endpoint) |
| `VITE_PUBLIC_SUPABASE_ANON_KEY` | Supabase publishable anon key |

### Server-Side Only (Never in VITE_ or frontend bundle)

| Secret | Location | Purpose |
|---|---|---|
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Edge Function secrets | Admin DB access |
| `SUPABASE_URL` | Supabase Edge Function secrets | Admin DB URL |
| `RESEND_API_KEY` | Supabase Dashboard → Edge Function Secrets | Email sending |
| `RESEND_FROM_DOMAIN` | Supabase Dashboard → Edge Function Secrets | Verified sending domain |
| `STRIPE_SECRET_KEY` | Supabase Dashboard → Edge Function Secrets | Stripe payment processing |

**No secret keys exist in `VITE_` variables, committed files, or the production bundle.**

### Production Build Validation

The build should fail if `VITE_PUBLIC_SUPABASE_URL` or `VITE_PUBLIC_SUPABASE_ANON_KEY` are missing. The `supabase.ts` singleton already throws early:

```typescript
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase environment variables are not configured.');
}
```

---

## 7. Source Maps

- **Production:** Source maps DISABLED (`sourcemap: false` in `vite.config.ts` build config)
- **Development:** Source maps ENABLED for local debugging
- No public source-map files in production deployment

If private source-map upload to a monitoring service is needed later, enable conditionally and upload to the service — never publish as public static assets.

---

## 8. CORS Configuration (Edge Functions)

All Supabase Edge Functions use explicit origin allowlists:

### submit-public-enquiry

```
Allowed origins:
- https://garageflow.uk
- https://www.garageflow.uk
- localhost (development only)

Allowed methods: POST, OPTIONS
Allowed headers: Content-Type, X-Idempotency-Key
```

No `Access-Control-Allow-Origin: *` for credentialed requests. Origins are validated — unknown origins receive the canonical origin as fallback, not a reflected arbitrary value.

---

## 9. Build & Release Process

```bash
# 1. Install dependencies (use lockfile)
npm ci

# 2. Type checking
npx tsc --noEmit

# 3. Lint
npx eslint src/

# 4. Production build
npm run build

# Output: out/ directory with hashed assets
```

### Rollback Procedure

1. Re-deploy the previous known-good build version via Readdy version history
2. Verify TLS, headers, forms, and authentication on the rolled-back version
3. The edge functions are deployed separately — they remain unaffected by frontend deployment rollbacks

---

## 10. Post-Deployment Verification Checklist

Run these checks after every production deployment:

### TLS & Redirects

- [ ] `https://garageflow.uk` loads with valid certificate
- [ ] `http://garageflow.uk` → `https://garageflow.uk` (301)
- [ ] `http://www.garageflow.uk` → `https://garageflow.uk` (301)
- [ ] `https://www.garageflow.uk` → `https://garageflow.uk` (301)
- [ ] No mixed-content warnings in browser console

### Security Headers

- [ ] `X-Content-Type-Options: nosniff` present
- [ ] `Referrer-Policy: strict-origin-when-cross-origin` present
- [ ] `X-Frame-Options: DENY` present
- [ ] `Content-Security-Policy-Report-Only` present (Stage 1)
- [ ] `Strict-Transport-Security` present
- [ ] `Permissions-Policy` present

### Routes (Direct + Refresh)

- [ ] `/` — Homepage
- [ ] `/pricing` — Pricing
- [ ] `/demo` — Demo request
- [ ] `/founding-application` — Founding application
- [ ] `/about` — About
- [ ] `/support` — Support
- [ ] `/security` — Security
- [ ] `/integrations` — Integrations
- [ ] `/status` — Status
- [ ] `/privacy` — Privacy
- [ ] `/terms` — Terms
- [ ] `/cookies` — Cookies
- [ ] `/login` — Login
- [ ] `/customer-login` — Customer login
- [ ] Non-existent route → branded 404 page

### Forms

- [ ] Founding application — submits and returns reference
- [ ] Demo request — submits and returns reference
- [ ] Support request — submits and returns reference
- [ ] No raw server errors exposed to user

### Authentication

- [ ] Login flow works
- [ ] Protected routes redirect unauthenticated users
- [ ] No open signup

### Cache Headers

- [ ] `assets/*.js` — `max-age=31536000, immutable`
- [ ] `index.html` — `max-age=0, must-revalidate`
- [ ] `/login`, `/dashboard/*` — `no-store`

### Preview Protection

- [ ] Preview URL returns `X-Robots-Tag: noindex, nofollow`
- [ ] Preview page has `<meta>` noindex fallback
- [ ] Preview URLs not in sitemap

### Secrets

- [ ] No secret keys in browser bundle (check DevTools → Sources)
- [ ] No service-role key in frontend code
- [ ] Source maps not publicly accessible

---

## 11. Remaining Manual Configuration

These items require hosting-level access that Readdy may not provide directly. They must be configured by the team with hosting access.

| Item | Priority | Where to Configure |
|---|---|---|
| DNS A/AAAA records for `garageflow.uk` + `www` | CRITICAL | Domain registrar / DNS provider |
| TLS certificate (auto-renewing) | CRITICAL | Hosting provider / CDN |
| HTTP → HTTPS redirect (301) | CRITICAL | Hosting / CDN rules |
| `www` → apex redirect (301) | CRITICAL | Hosting / CDN rules |
| HTTP security headers (not just meta) | HIGH | Hosting / CDN response headers |
| CSP enforce (after report-only validation) | HIGH | Hosting / CDN response headers |
| HSTS with `includeSubDomains` | MEDIUM | Hosting response headers |
| SPA fallback rules | CRITICAL | Hosting / CDN rewrite rules |
| Cache rules by resource type | HIGH | Hosting / CDN cache policies |
| Preview `X-Robots-Tag` header | HIGH | Hosting preview config |
| RESEND_API_KEY in Supabase secrets | HIGH | Supabase Dashboard |
| RESEND_FROM_DOMAIN in Supabase secrets | HIGH | Supabase Dashboard |
| Stripe live keys (switch from test) | CRITICAL | Supabase Dashboard + Stripe Dashboard |

---

## 12. Version Info

- **Readdy version:** 53
- **Canonical domain:** `https://garageflow.uk`
- **Supabase project:** `zjqftnkrmqhmbrtkvafy`
- **Build tool:** Vite 6.x (React 19)
- **Package manager:** npm (lockfile: `package-lock.json`)

---

*This guide should be updated whenever DNS, TLS, hosting provider or security header configuration changes.*