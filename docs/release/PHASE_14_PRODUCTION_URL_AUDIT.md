# Phase 14 — Production URL, Canonical, Metadata & Origin Leak Audit

**Target Production Origin:** `https://shirsathassociates.in`  
**Audit Scope:** `lib/constants.ts`, `lib/utils.ts`, `lib/seo.ts`, `lib/entities/*`, `app/sitemap.ts`, `app/robots.ts`, `app/[locale]/layout.tsx`, `proxy.ts`, `next.config.ts`, `public/llms*.txt`, plus an empirical Webpack production build with `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in` & `VERCEL_ENV=production`.

---

## 1. Origin Resolution & Leak-Prevention Behavior

1. **Canonical Origin Function (`getSiteUrl()` in `lib/constants.ts`):**
   - Priority order: `NEXT_PUBLIC_SITE_URL` -> (if `VERCEL_ENV === 'production'`) `VERCEL_PROJECT_PRODUCTION_URL` -> `VERCEL_URL` / `NEXT_PUBLIC_VERCEL_URL` -> `'http://localhost:3000'` fallback.
   - Strips trailing slashes cleanly via `normalizeBaseUrl()`.
   - **Risk Verified:** Because `.env.local` sets `NEXT_PUBLIC_SITE_URL=http://localhost:3000`, running `next build` in any environment where `.env.local` is present without overriding `NEXT_PUBLIC_SITE_URL` bakes `http://localhost:3000` into compiled static `/sitemap.xml`, `/robots.txt`, canonicals, `hreflang`, `og:url`, and JSON-LD `@id`/`url` properties (`PHASE13-ENV-01`).
   - **Vercel Safety:** `.gitignore` ignores `.env` and `.env.*` (`!.env.example`), so `.env.local` is not tracked in Git. Setting `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in` in Vercel **Production** environment scope prevents `localhost` leakage on remote Vercel builds.

2. **Verified `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in` Build Check (`task-14374` + `probe_prod_server.mjs`):**
   Executing `npx next build --webpack` with `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in` and `VERCEL_ENV=production` produced:
   - `sitemap.xml.body`: **`742` `<loc>` URLs (`742` unique)** — `0` non-`https://shirsathassociates.in` URLs, `localhostInSitemap: false`.
   - `robots.txt.body`: contains **`Sitemap: https://shirsathassociates.in/sitemap.xml`**, `localhostInRobots: false`.
   - Scanned **`744` compiled `.html` files** in `.next/server/app`:
     - `htmlOriginLeaks`: **`[]` (`0` occurrences of `localhost`, `127.0.0.1`, or `shirsath-and-advocates.vercel.app`)**.
     - `htmlMissingProdCanonical`: **`[]`** (every public page emitted `href="https://shirsathassociates.in..."`).
   - Live HTTP probe (`127.0.0.1:3114` against that build + production env):
     - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` (**verified**).
     - `Content-Security-Policy` includes **`upgrade-insecure-requests`** (**verified**).
     - `GET /sitemap.xml` -> `200`, `application/xml`, `742` URLs starting with `https://shirsathassociates.in`.
     - `GET /robots.txt` -> `200`, declares `Sitemap: https://shirsathassociates.in/sitemap.xml`.

---

## 2. Canonical, Hreflang, `x-default`, Redirects & Trailing Slashes

| Mechanism | Verified Behavior | Status |
|---|---|---|
| **English Canonical Strategy** | Unprefixed root paths (`/`, `/about`, `/practice/criminal-law`, `/practice/criminal-law/dhule`) | **PASS** (preserved, zero changes) |
| **Marathi Canonical Strategy** | `/mr` and `/mr/*` paths | **PASS** (preserved) |
| **Legacy `/en/*` Handling** | `normalizeRequestPathname()` strips `/en` case-insensitively; `proxy.ts` issues single-hop `308` redirect to unprefixed root/subpath; internal rewrite maps clean request to `/en/*` App Router segment | **PASS** (verified in `seo.test.ts`, `technical-seo.test.ts`, `audit:mapping`, `site.spec.ts`) |
| **Trailing Slash Normalization** | `trailingSlash: false`, `skipTrailingSlashRedirect: true`; `proxy.ts` normalizes non-root `/about/` -> `/about` in a single `308` hop (`canonical()` strips trailing slash on non-root, query params, and hash fragments) | **PASS** (`0` trailing-slash canonicals/links in `audit:seo-production`) |
| **Reciprocal `hreflang` & `x-default`** | `buildPageMetadata()` and `buildAuthoritativeSitemapEntries()` emit symmetric `'en-IN'`, `'mr-IN'`, and `'x-default'` (pointing to canonical English URL) across all `371` pairs (`742` pages) | **PASS** (`0` hreflang errors across `742` pages) |
| **JSON-LD, Open Graph & Twitter** | `buildWebsiteJsonLd`, `buildOrganizationAndLegalServiceJsonLd`, `buildWebPageJsonLd`, `buildBreadcrumbJsonLd`, `buildLegalGuideArticleJsonLd`, `openGraph.url`, `openGraph.images`, `twitter.images` all derive via `canonical()` / `getSiteUrl()` | **PASS** (`0` OG/JSON-LD URL mismatches; verified in `phase14-production-origin.test.ts`) |
| **Noindex & Draft Controls** | `VERCEL_ENV === 'preview'` or `NEXT_PUBLIC_ALLOW_INDEXING === 'false'` flips `robots.txt` to `Disallow: /`, adds `X-Robots-Tag: noindex, nofollow`, and marks metadata `noindex, nofollow`; `/admin/*` returns `X-Robots-Tag: noindex, nofollow` + `no-store`; withheld topics/404s return `404` & `noindex` | **PASS** |

---

## 3. Identified URL Discrepancy (`P14-URL-001` — Static AI Discovery Manifests)

- **Finding:** `public/llms.txt`, `public/llms-full.txt`, `scripts/generate-llms-manifests.ts` (`line 13: const PRODUCTION_ORIGIN = 'https://shirsath-and-advocates.vercel.app';`), `scripts/audit-all-pages-seo.ts`, and `tests/unit/geo-ai-discoverability.test.ts` (`line 156, 181`) still reference **`https://shirsath-and-advocates.vercel.app`** (the earlier Vercel preview origin) instead of **`https://shirsathassociates.in`**.
- **Risk Assessment:** Does not corrupt `<link rel="canonical">`, `sitemap.xml`, `robots.txt`, JSON-LD, or HTML pages (`0` `.vercel.app` references in HTML/sitemap). However, serving `llms.txt` / `llms-full.txt` pointing AI crawlers to `.vercel.app` after custom-domain cutover creates an origin split in optional AI discovery files.
- **Required Action:** Upon domain DNS provisioning and Owner production cutover authorization, update `PRODUCTION_ORIGIN` in `scripts/generate-llms-manifests.ts` to `'https://shirsathassociates.in'`, regenerate `public/llms.txt` & `public/llms-full.txt`, and update `tests/unit/geo-ai-discoverability.test.ts` & `scripts/audit-all-pages-seo.ts` together cleanly. *(Untouched in Phase 14 to preserve existing Phase 7/12 test contracts until `shirsathassociates.in` DNS is active.)*
