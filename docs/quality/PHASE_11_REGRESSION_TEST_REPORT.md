# Phase 11 — Regression Test Verification Report

**Project:** Shirsath & Associates (`Shirsath-And-Associates`)  
**Execution Date:** `2026-12-08` (IST) / `2026-12-07` (UTC)  
**Target Environment:** Local Windows production build (`Node.js v22.17.1`, Next.js `16.4.6` Webpack, Chromium `1255` via `@playwright/test 1.65.1`, Google Lighthouse `12.8.2`) — **strictly separated from remote production**

---

## 1. Regression Tests Added in Phase 11
Every code & dependency remediation executed across Phase 10 and Phase 11 is now guarded permanently by automated regression checks:

1. **`tests/unit/security-hardening.test.ts` (`10/10` tests passing):**
   - Verified `app/admin/login/page.tsx` and `components/admin/AdminLoginClient.tsx` omit `missingEnvKeys`, omit `SUPABASE_SERVICE_ROLE_KEY`, and contain zero literal markdown backtick strings (`P10-SEC-002`).
   - Verified `proxy(request)` anchors `x-middleware-rewrite` origin to `request.url` in both default mode and `skipProxyUrlNormalize` (`__NEXT_NO_MIDDLEWARE_URL_NORMALIZE=1`) split-origin conditions (`127.0.0.1:3000` vs `localhost:3000`) so `next start -H 127.0.0.1` never emits `308` redirect loops (`P10-OPS-002`).
   - Verified `extractClientIp` rejects malformed `<script>` / whitespace tokens, enforces `<= 64` char bounded tokens, and falls back deterministically (`P10-SEC-003`).
2. **`tests/unit/performance-budget.test.ts` (`6/6` tests passing):**
   - Guarded `components/common/NotFoundView.tsx` against importing `@/content` and required compact `NOT_FOUND_COPY` (`P10-PERF-001`).
   - Verified `app/admin/seo/loading.tsx` stays a Server Component (no `'use client'`) with `role="status"` and `aria-busy="true"` (`P10-ARCH-001`).
   - Verified `framer-motion` stays absent from both `dependencies` and `devDependencies` in `package.json` (`P10-ARCH-002`).
   - Verified `components/layout/Footer.tsx` specifies `loading="eager"` on the shared cached footer logo (`P10-UX-001`).
3. **`tests/e2e/accessibility.spec.ts` (`5/5` desktop/mobile runnable tests passing; `5` project-conditional skips):**
   - Verified on real mobile Pixel 7 Chromium that all `/mr/areas-served/*` district hub links measure `>= 44×44 px` bounding box (`P10-A11Y-001`).
   - Verified Hero primary/secondary CTA row (`section a[href="/mr/practice"]`) does not intersect fixed bottom-right `a[data-floating-call="true"]` bounds (`P10-A11Y-001`).
   - Verified rendered `/admin/login` omits `SUPABASE_SERVICE_ROLE_KEY` and literal markdown backticks (`P10-SEC-002`).

---

## 2. Full Post-Final-Edit Validation Ledger (Local Environment)

All commands executed cleanly with exit code **`0`** against the final committed repository state:

| Check | Exact Command Executed | Exit | Observed Scope & Result | Date (IST) |
|---|---|---:|---|---|
| **TypeScript Typecheck** | `npm run typecheck` (`tsc --noEmit`) | `0` | **`PASS`** — `0` compiler errors across all source & test files | 2026-12-08 |
| **ESLint Static Analysis** | `npm run lint` (`eslint .`) | `0` | **`PASS`** — `0` errors / warnings | 2026-12-08 |
| **Complete Vitest Suite** | `npx vitest run --maxWorkers=4 --testTimeout=30000` | `0` | **`PASS`** — **`48`** test files passed (`236` unit/integration tests passed, `0` failed) | 2026-12-08 |
| **Production Build** | `npx next build --webpack` | `0` | **`PASS`** — **`780/780`** routes compiled; built client JS disk = `1,720.1 KB`, CSS = `81.9 KB` | 2026-12-08 |
| **Dependency Security Audit** | `npm audit` | `0` | **`PASS`** — **`found 0 vulnerabilities`** across `440` packages (`framer-motion` uninstalled; `minimatch 11.0.11`) | 2026-12-08 |
| **Playwright E2E Suite** | `npx playwright test --workers=2` (auto-managed `webServer` via `playwright.config.ts`) | `0` | **`PASS`** — **`74 passed`**, **`44 skipped`** (strict `isMobile` project scoping out of `118`), **`0 failed`** (`3.1m`) | 2026-12-08 |
| **Loopback `-H 127.0.0.1` Probe** | `next start -H 127.0.0.1 -p 3126` (`GET /`, `GET /mr`) | `0` | **`PASS`** — `rootStatus: 200`, `mrStatus: 200` (`0` redirect loops) | 2026-12-08 |
| **Court Hierarchy Audit** | `npm run audit:court-hierarchy` | `0` | **`PASS`** — `215` source files & `742` HTML pages (`0` violations) | 2026-12-08 |
| **Advocate & Location Mapping** | `npm run audit:mapping` | `0` | **`PASS`** — `742` sitemap URLs, `11` redirects, `6` advocate profiles, `86` location & `32` practice-district routes (`0` failures) | 2026-12-08 |
| **Service × Location Matrix** | `npm run audit:service-location` | `0` | **`PASS`** — `468/468` pages (`minWordCountEn: 546`, `minWordCountMr: 484`, `advocateLeakCount: 0`, `orphanCount: 0`) | 2026-12-08 |
| **SEO Content & EN/MR Quality** | `npm run audit:seo-content` | `0` | **`PASS`** — `742` indexable (`0` duplicate titles/descriptions/H1s/fingerprints, `0` schema errors) + `20` withheld `404` routes | 2026-12-08 |
| **Production SEO Crawl** | `npm run audit:seo-production` | `0` | **`PASS`** — `742/742` pages (`0` canonical/hreflang/OG/JSON-LD/broken-link/sitemap mismatches) | 2026-12-08 |
| **Legal Compliance Audit** | `node scripts/audit-us06-compliance.mjs` | `0` | **`PASS`** — `742` indexable pages (`CRITICAL: 0`, `HIGH: 0`, `MEDIUM: 0`, `3` intentional `WITHHELD` advocate ID warnings) | 2026-12-08 |
| **WCAG 2.2 AA Axe Scan** | `node scripts/audit-us08-accessibility.mjs` | `0` | **`PASS`** — **`743`** routes audited (`critical: 0`, `high: 0`, `medium: 0`, `low: 0`, `info: 0`, all `9` checks `true`) | 2026-12-08 |
| **Google Lighthouse `12.8.2`** | `lighthouse --chrome-flags="--headless=new --no-sandbox"` (`desktop` + `mobile`) | `0` | **`PASS`** — Desktop: `99–100` Perf / `100` A11y / `96` BP / `100` SEO; Mobile: `65–77` Perf / `100` A11y / `100` BP / `100` SEO | 2026-12-08 |

---

## 3. Google Lighthouse `12.8.2` Measured Output Breakdown

| Route | Preset | Performance | Accessibility | Best Practices | SEO | FCP | LCP | TBT | CLS | Speed Index |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | Desktop | **99** | **100** | 96 | **100** | 391 ms | 735 ms | 76 ms | 0.0091 | 678 ms |
| `/practice/criminal-law/dhule` | Desktop | **100** | **100** | 96 | **100** | 381 ms | 682 ms | 33 ms | 0.0066 | 478 ms |
| `/contact` | Desktop | **100** | **100** | 96 | **100** | 378 ms | 674 ms | 25 ms | 0.0074 | 546 ms |
| `/` | Mobile (4G/4x CPU) | **77** | **100** | **100** | **100** | 1,665 ms | 3,375 ms | 573 ms | 0.0114 | 2,221 ms |
| `/mr` | Mobile (4G/4x CPU) | **65** | **100** | **100** | **100** | 2,572 ms | 4,172 ms | 699 ms | 0 | 2,717 ms |

- **Desktop `96` Best Practices Note:** Solely flagged `inspector-issues` for `script-src 'unsafe-inline'` CSP required by static SSG hydration, JSON-LD, and GTM (`P10-SEC-003`); `errors-in-console` scored `1` (`0` console errors).
- **Mobile Throttled Performance Note:** Mobile Perf reflects Slow 4G / 4x CPU emulation downloading Google Tag Manager (`400–490 ms` third-party main-thread work) and Devanagari fonts on `/mr`; Accessibility (`100`), Best Practices (`100`), SEO (`100`), and `CLS` (`0–0.0114`) are spotless.

---

## 4. Production Verification Boundary
All checks above ran cleanly against a local production `next start` server and repository mocks (`TEST` / `LOCAL` environment). **Live remote Supabase CRUD, live Admin sign-in in browser, Google Search Console / Bing Webmaster sync, and production HTTPS CrUX metrics remain `NOT_TESTED` / `BLOCKED_EXTERNAL_DEPENDENCY` until `P10-SEC-001` and `P10-OPS-001` are provisioned.**
