# Shirsath & Associates — Pre-Launch Crawl, HTTP, API & Responsive QA Report

- **Generated:** 2026-12-02
- **Target Build Audited:** Next.js production build (`npm run build`, `701/701` static pages) in `f:\Chandansite`
- **Audit Evidence Sources:** `docs/GEO_AUDIT_METRICS.json`, `docs/PRELAUNCH_PROBE_METRICS.json`, `scripts/audit-seo-production.mjs`, `scripts/audit-seo-content.mjs`, `scripts/audit-mapping.mjs`, `scripts/audit-us05-performance.mjs`, `scripts/audit-us06-compliance.mjs`, `scripts/audit-us08-accessibility.mjs`, `scripts/audit-us09-reliability.mjs`

---

## 1. Local Production Server HTTP & Route Integrity (`16/16` Passed)

All representative `GET` and `HEAD` checks against the local built `.next` production server returned exact expected status codes:

| Method | Path | Expected | Actual | Notes |
|---|---|---|---|---|
| `GET` | `/` | `200` | `200` | Bilingual EN root (`hrefLang="en-IN"`) |
| `HEAD` | `/` | `200` | `200` | Clean headers |
| `GET` | `/mr` | `200` | `200` | Bilingual MR root (`hrefLang="mr-IN"`) |
| `HEAD` | `/mr` | `200` | `200` | Clean headers |
| `GET` | `/about` | `200` | `200` | Entity facts + authoritative sources rendered in RSC |
| `GET` | `/office` | `200` | `200` | Authoritative Pimpalner address, hours, non-branch note |
| `GET` | `/contact` | `200` | `200` | Written enquiry form + consent checkbox |
| `GET` | `/robots.txt` | `200` | `200` | Crawler rules + sitemap pointer |
| `GET` | `/sitemap.xml` | `200` | `200` | 694 bilingual canonical URLs |
| `GET` | `/llms.txt` | `200` | `200` | `7,349` bytes optional AI discovery index |
| `HEAD` | `/llms.txt` | `200` | `200` | Served statically without locale middleware rewrite |
| `GET` | `/llms-full.txt` | `200` | `200` | `11,959` bytes extended AI reference |
| `GET` | `/areas-served/` | `308` | `308` | Canonical redirect `Location: /areas` |
| `HEAD` | `/areas-served/` | `308` | `308` | Canonical redirect `Location: /areas` |
| `GET` | `/en` | `308` | `308` | Canonical redirect `Location: /` |
| `GET` | `/nonexistent-probe` | `404` | `404` | Bilingual custom Not Found page with `noindex, nofollow` |

---

## 2. Full Site Crawl Graph, Sitemap & Mapping Integrity

| Metric | Value | Requirement Status |
|---|---|---|
| Indexable Bilingual Pages (`sitemap.xml`) | `694` | PASS (`0` critical failures) |
| Total Inventory Rows (`docs/SEO_URL_INVENTORY.csv`) | `700` | PASS (includes withheld routes audit) |
| Intentionally Withheld Routes (`NOINDEX_WITHHELD`) Verified `404` | `20` | PASS (`npm run audit:seo-content`) |
| Verified Canonical `308` Redirects | `11` | PASS (`npm run audit:mapping`) |
| Duplicate `<title>` Tags Across All 694 Pages | `0` | PASS |
| Duplicate Meta Descriptions Across All 694 Pages | `0` | PASS |
| Orphan Indexable Pages | `0` | PASS (`orphanPagesCount: 0`) |
| Maximum Crawl Depth from Roots (`/`, `/mr`) | `2` | PASS (`maxCrawlDepthFromRoots: 2`) |
| Minimum Inbound Internal Links per Indexable Page | `9` | PASS (`minInboundLinks: 9`) |
| Court Hierarchy Audit Violations (`npm run audit:court-hierarchy`) | `0` | PASS (`112` source files, `694` HTML pages) |

---

## 3. Contact API Boundary & Negative-Path Verification (`8/8` Passed Locally)

Verified directly against running Next.js production server `POST/GET /api/contact`:

| Check Case | Expected | Actual | Leaks Internals? | `Cache-Control` Header |
|---|---|---|---|---|
| `GET /api/contact` (disallowed HTTP method) | `405` | `405` | `false` | `no-store, max-age=0` |
| `POST /api/contact` with `Content-Type: text/plain` | `415` | `415` | `false` | `no-store, max-age=0` |
| Cross-origin `POST /api/contact` (`Origin` mismatch) | `403` | `403` | `false` | `no-store, max-age=0` |
| Payload exceeding `16 KB` body limit | `413` | `413` | `false` | `no-store, max-age=0` |
| Malformed JSON body | `400` | `400` | `false` | `no-store, max-age=0` |
| Valid JSON payload with `consent: false` | `400` | `400` | `false` | `no-store, max-age=0` |
| Missing `SUPABASE_SERVICE_ROLE_KEY` server guard | `503` | `503` | `false` | `no-store, max-age=0` |
| Burst `>5` requests from same client IP (`429` limiter) | `429` | `429` | `false` | `no-store` |

> **Gap:** Live happy-path persistence (`POST /api/contact` -> `HTTP 201`/`200` + `ENQ-YYYY-XXXXXX` in `enquiries` & `consent_events` + verified Resend email delivery) could **not** execute against `.env.local` or Vercel Production because `SUPABASE_SERVICE_ROLE_KEY` is missing in both environments. Covered via mocked unit/integration tests (`153/153` tests pass).

---

## 4. Multi-Viewport Responsive Overflow QA (`50/50` Checks Clean)

Playwright Chromium headless measurements confirmed `document.documentElement.scrollWidth === document.documentElement.clientWidth` (`overflow: false`) across **all 50 checks** (`10` viewports × `5` representative templates):

- **Viewports Tested:** `320px`, `360px`, `390px`, `430px`, `768px`, `1024px`, `1280px`, `1440px`, `1536px`, `1920px`
- **Routes Tested:** `/`, `/mr`, `/office`, `/contact`, `/advocates/chandan-d-shirsath`
- **Overflow Failures:** **`0 / 50`**

---

## 5. Security, Accessibility, Compliance & Performance Telemetry

| Domain | Observed Metrics | Outcome |
|---|---|---|
| Secret Scan Across Tracked Repo (`252` files) | `0` leaked credentials; `2` expected hits strictly inside unit/integration redaction test fixtures (`tests/integration/contact-api.test.ts`, `tests/unit/observability.test.ts`) | PASS |
| Hero Image Optimization (`public/images/hero-emblem-bg.webp`) | `69,962` bytes (`68.32 KB <= 100 KB` budget) | PASS |
| GTM & Analytics (`tests/e2e/gtm.spec.ts` + runtime probe) | `gtmScriptCount: 1`, `gtagStandaloneCount: 0`, `singleContainerEnforced: true`, `initialDataLayerEventsCount: 1`, `containsPii: false` | PASS |
| Bar Council Non-Solicitation (`audit-us06-compliance.mjs`) | `694` indexable pages, `0` critical/high/medium/low violations (`3` intentional WITHHELD items: enrolment/public-email/photos) | PASS |
| Accessibility (`audit-us08-accessibility.mjs`) | `695` pages audited, `0` critical/high/medium/low/info findings | PASS |
| Bundle & Static Asset Budget (`audit-us05-performance.mjs`) | `totalJsBytes: 1,166,998`, `totalCssBytes: 74,750`, `totalFontBytes: 626,996` (`18` font files), CSS/HTML/SVG/XML compressed, `/logo/shirsath-associates-logo.webp` `max-age=604800`, CLS `0` observed, `failures: []` | PASS (with 2 throttled mobile-390 LCP warnings: `3268ms` on `/`, `3772ms` on `/mr`) |
| Reliability & Error Leakage (`audit-us09-reliability.mjs`) | `status: "PASS"`, `criticalFailures: []`, `stackTraceLeakage: 0`, `secretLeakage: 0` (local HTTP server logs expected `WARN_LOCAL_HTTP_ONLY` advisory) | PASS |
