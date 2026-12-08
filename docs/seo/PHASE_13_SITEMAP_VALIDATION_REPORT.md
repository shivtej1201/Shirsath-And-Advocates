# Phase 13 — Sitemap Coverage Audit & Validation Report

**Project:** Shirsath & Associates  
**Phase:** Phase 13 — Complete Sitemap Coverage Audit & Remediation  
**Audit Method:** Independent Next.js App Router filesystem discovery, `generateStaticParams()` enumeration, compiled `.next` output inspection, local `next start` `/sitemap.xml` validation, and dynamic reconciliation against approved content registries.

---

## Executive Summary

An exhaustive independent reconciliation across:
- **Dataset A (Application Routes):** `76` files in `app/`, `18` `app/[locale]/**/page.tsx` page modules, `generateStaticParams()` across all 8 `[locale]` dynamic route templates, and `.next/server/app` (`744` HTML files),
- **Dataset B (Approved Registries & Gates):** approved location directory (`39` locations across `4` districts), `8` practice areas, `3` advocates, `16` practice-location hubs, `26` approved bilingual legal resource topics, `32` approved topic-location combinations, `234` service-location combinations, and `content/approval-matrix.json`, and
- **Dataset C (Live Sitemap Output):** compiled `.next/server/app/sitemap.xml.body` and live HTTP `GET /sitemap.xml` served via `npx next start` (`200 OK`, `application/xml`)

confirmed that **`742` canonical public HTML URLs (`371` EN + `371` MR)** represent the exact count of currently eligible, approved, indexable public routes, with **`0` built eligible public HTML pages omitted locally** and **`0` orphan or duplicate canonicals** in the sitemap.

At the same time, Phase 13 uncovered and remediated **5 concrete implementation, reconciliation, and test defects** (`PHASE13-ARCH-01` through `PHASE13-ARCH-05`) and documented **1 build/deployment environment caveat** (`PHASE13-ENV-01`) that previously masked omissions or caused reconciliation drift.

> [!NOTE]
> Live production domain checks against `shirsathassociates.in` remain **`NOT_TESTED`** in this local Windows environment because `shirsathassociates.in` DNS is unresolved/offline. No remote production deployment was performed.

---

## Validation Metrics Summary

| Metric | Value | Notes |
|---|---:|---|
| Previous reported sitemap URLs | 742 | Phase 12 baseline (`371` EN + `371` MR) |
| Actual discovered public routes (EN) | 371 | Enumerated independently from App Router `app/[locale]/**/page.tsx` & `generateStaticParams()` |
| Actual discovered public routes (MR) | 371 | Exact symmetric bilingual pair for all 371 EN routes |
| Approved indexable public URLs (EN) | 371 | Verified against approval gates, metadata, and canonical rules |
| Approved indexable public URLs (MR) | 371 | Exact 1:1 EN/MR bilingual pairing (`371/371` paired) |
| Total eligible public sitemap URLs | 742 | Confirmed in compiled `.next` output and live local `GET /sitemap.xml` |
| Previously missing eligible URLs found | 0 | Zero built eligible public HTML pages were omitted locally |
| Excluded non-indexable / draft / admin / API / 404 / redirect routes | 153 | `51` drafts/withheld, `37` API routes, `27` not-found/system/utility, `26` redirects, `11` admin, `1` legacy/duplicate |
| Orphan or duplicate canonicals in sitemap | 0 | `unhandledDynamicTemplates: []`, `zeroInboundSitemapPaths: []`, `0` duplicates |
| Live `/sitemap.xml` validation | PASS (Local) / NOT_TESTED (Live Production Domain) | Verified `200 OK`, `742` URLs locally via `next start`; live `shirsathassociates.in` offline (`NOT_TESTED`) |

---

## Live Local `/sitemap.xml` Validation Results

Against a fresh production build (`npx next build --webpack`) served locally with `npx next start`:

- **Status:** `200 OK`
- **Content-Type:** `application/xml`
- **XML `<url>` count:** `742` (`371` `/en/...` + `371` `/mr/...`)
- **All discovered route rows reconciled:** `895`
  - Public English pages: `371`
  - Public Marathi pages: `371`
  - Intentional exclusions: `153`
    - Draft or withheld pages: `51`
    - API routes: `37`
    - Not-found or system utility routes: `27`
    - Redirect routes: `26`
    - Admin routes: `11`
    - Legacy or duplicate routes: `1`
- **Missing from sitemap:** `0`
- **Unhandled dynamic templates:** `0`
- **Zero-inbound sitemap paths:** `0`
- **Bilingual parity:** `371 / 371` pairs (`paired_true: 371`)

---

## Remediations Implemented (Phase 13)

1. **`PHASE13-ARCH-01` — Dynamic App Router Route Discovery & Sitemap Reconciliation (`lib/seo/app-route-discovery.ts`, `lib/seo/sitemap-inventory.ts`)**
   - Added filesystem + Next.js App Router discovery (`discoverAppRouterStructure`, `collectDynamicLocaleRouteCandidates`, `reconcileAppRoutesWithSitemap`) so reconciliation enumerates actual `app/[locale]/**/page.tsx` routes, admin routes (`11`), API routes (`37`), redirects, and dynamic parameter candidates directly rather than relying solely on manual static arrays.
   - Updated `getAuthoritativePublishedSitemapRecords()` in `lib/seo/sitemap-inventory.ts` to auto-discover static `app/[locale]/**/page.tsx` subpaths (`/areas`, `/legal-resources`, etc.).
   - Updated `buildCompleteUrlReconciliationInventory()` in `lib/seo/sitemap-inventory.ts` to reconcile against actual App Router routes (`11` admin, `37` API, protocol/system error routes) and all `18` unapproved workbook sub-locations via `reconcileWorkbookLocations()`, computing `/en/*` counts dynamically.

2. **`PHASE13-ARCH-02` — Consistent `dynamicParams = false` Enforcement (`app/[locale]/practice/[slug]/page.tsx`)**
   - Added `export const dynamicParams = false;` to `app/[locale]/practice/[slug]/page.tsx` so all 8 dynamic `[locale]` route templates consistently fail closed with HTTP 404 on unknown parameters instead of rendering on-demand params.

3. **`PHASE13-ARCH-03` — Dynamic Sitemap Consistency Monitoring (`lib/seo/phase9-production-readiness.ts`)**
   - Updated `buildPhase9ProductionMonitoringSnapshot` (`sitemap_consistency` monitor) to compare dynamically against `getAuthoritativePublishedSitemapRecords().length * 2` and validate exclusions across all `STAGE11_DRAFT_TOPICS` and `PHASE9_2_BILINGUAL_DRAFTS` slugs rather than asserting a hardcoded `742` count.

4. **`PHASE13-ARCH-04` — Dynamic Build-Output Parity & Non-Circular Tests (`scripts/audit-seo-production.mjs`, `tests/unit/sitemap-completeness.test.ts`, `tests/e2e/indexation-activation.spec.ts`)**
   - Updated `scripts/audit-seo-production.mjs` (`lines 295–345`) to validate `/sitemap.xml` dynamically against `.next/prerender-manifest.json` built locale routes and EN/MR symmetry instead of hardcoded `742` / `371`.
   - Replaced circular assertions in `tests/unit/sitemap-completeness.test.ts` with dynamic parity validation importing all 8 `[locale]` `generateStaticParams()`, `reconcileAppRoutesWithSitemap()`, and `content/approval-matrix.json` plus explicit exclusion assertions.
   - Added E2E coverage in `tests/e2e/indexation-activation.spec.ts` (`Phase 13: live /sitemap.xml returns HTTP 200 XML covering all eligible EN/MR categories cleanly`).

5. **`PHASE13-ENV-01` — Build-Time `NEXT_PUBLIC_SITE_URL` Origin Caution (Documented)**
   - `.env.local` defines `NEXT_PUBLIC_SITE_URL=http://localhost:3000`. Because `app/sitemap.ts` statically bakes `getSiteUrl()` into `.next/server/app/sitemap.xml.body` at build time, production deployments MUST build with `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in` and must never promote a `.next` artifact built locally against `.env.local`.

---

## Intentional Exclusions Preserved (`153` Total)

All publication, legal-review, and non-indexable route boundaries remain intact:
- **Draft or withheld pages (`51`):** bilingual Phase 9.2 draft articles (`2` topics EN/MR), Stage 11 draft topics (`2` topics EN/MR), unapproved workbook sub-locations (e.g., `Dondaicha`, `Manmad`, `Pimpri-Chinchwad`), and held/unapproved topic/matrix combinations.
- **API routes (`37`):** backend/cron/OAuth/admin/telemetry endpoints under `app/api/`.
- **Not-found or system utility routes (`27`):** `[...rest]` catch-all 404, Next.js metadata/error boundaries, and system utility routes.
- **Redirect routes (`26`):** `next.config.ts` / `proxy.ts` locale/legacy redirects.
- **Admin routes (`11`):** internal governance/SEO management routes under `app/admin/`.
- **Legacy or duplicate routes (`1`):** consolidated/non-canonical legacy route.

---

## Final Verification Status

All checks below ran after all code edits were completed (`git diff` confined afterward only to this markdown report update):

| Check | Command | Scope & Exact Result |
|---|---|---|
| TypeScript | `npm run typecheck` | **PASS** (`tsc --noEmit`, Exit `0`) |
| ESLint | `npm run lint` | **PASS** (`eslint .`, Exit `0`) |
| Unit / Integration Suite | `npx vitest run --maxWorkers=4 --testTimeout=30000` | **PASS** — `48` test files passed (`48`), `237` tests passed (`237`), `0` failed, `0` skipped (`52.51s`) |
| Production Build | `npx next build --webpack` | **PASS** — Next.js `16.4.6 (webpack)`, `780/780` static pages generated, `/sitemap.xml` & `/robots.txt` built, Exit `0` |
| SEO Production Audit | `npm run audit:seo-production` | **PASS** — `742` pages audited, `sitemapMismatches: 0`, `brokenInternalLinks: 0`, `hreflangErrors: 0`, `criticalFailures: []` (`baseUrl: http://127.0.0.1:3119`, `configuredOrigin: http://localhost:3000`) |
| Advocate & Location Mapping Audit | `npm run audit:mapping` | **PASS** — `sitemapUrls: 742`, `redirectsVerified: 11`, `advocateProfilesChecked: 6`, `mappedLocationUrlsChecked: 86`, `mappedPracticeDistrictUrlsChecked: 32`, `directConnectChecksPassed: 7`, `failures: []` |
| Service × Location Audit | `npm run audit:service-location` | **PASS** — `468` pages (`234` EN + `234` MR across `6` services × `39` locations), `totalSitemapUrls: 742`, `orphanCount: 0`, `brokenLinksCount: 0`, `criticalFailures: []` |
| SEO Content Quality Audit | `npm run audit:seo-content` | **PASS** — `742` indexable pages, `draftPages: 0`, `withheldPages: 20` (`withheldRoutes404Verified: 20`), `duplicateTitles/Descriptions/H1s/Fingerprints: 0`, `criticalFailures: []` |
| Playwright Sitemap & Indexation E2E | `npx playwright test tests/e2e/indexation-activation.spec.ts --reporter=list` | **PASS (desktop-chromium; mobile skipped by spec)** — `3 passed`, `3 skipped` (`mobile-chromium` skipped by spec), `0` failed (`32.2s`), including live `/sitemap.xml` HTTP `200` XML parity check |
| Playwright Dynamic Route E2E | `npx playwright test tests/e2e/citywise-locations.spec.ts tests/e2e/district-coverage.spec.ts tests/e2e/legal-resources.spec.ts tests/e2e/service-location-matrix.spec.ts --project=desktop-chromium --reporter=list` | **PASS (desktop-chromium)** — `12 passed`, `0` failed (`32.4s`) |
| Live Production Domain Check | `https://shirsathassociates.in/sitemap.xml` | **NOT_TESTED** — Production domain DNS is unresolved/offline locally and no production deployment was performed |

---

## Deliverables Index

- [PHASE_13_SITEMAP_BASELINE.md](file:///f:/Chandansite/docs/seo/PHASE_13_SITEMAP_BASELINE.md) — Pre-fix Dataset A/B/C baseline & root-cause analysis
- [PHASE_13_ROUTE_INVENTORY.csv](file:///f:/Chandansite/docs/seo/PHASE_13_ROUTE_INVENTORY.csv) — All `895` classified application routes & exclusion statuses
- [PHASE_13_SITEMAP_GAP_REGISTER.csv](file:///f:/Chandansite/docs/seo/PHASE_13_SITEMAP_GAP_REGISTER.csv) — `159` entries (`153` intentional exclusions + `PHASE13-ARCH-01..05` + `PHASE13-ENV-01`)
- [PHASE_13_BILINGUAL_COVERAGE.csv](file:///f:/Chandansite/docs/seo/PHASE_13_BILINGUAL_COVERAGE.csv) — All `371` EN/MR bilingual pairs (`paired_true: 371`)
- [PHASE_13_SITEMAP_VALIDATION_REPORT.md](file:///f:/Chandansite/docs/seo/PHASE_13_SITEMAP_VALIDATION_REPORT.md) — Final Phase 13 validation report
