# Phase 14 — Sitemap Release Validation Report

**Baseline Confirmed:** `742` eligible canonical bilingual public HTML URLs (`371` EN + `371` MR)  
**Target Production Origin Tested:** `https://shirsathassociates.in`  
**Audit Date:** `2026-12-08` (IST)

---

## 1. Dynamically Derived Inventory Counts

Derived dynamically from `getAuthoritativePublishedSitemapRecords()`, `discoverAppRouterStructure()`, `reconcileAppRoutesWithSitemap()`, and approved registries (no hardcoded application logic):

| Category / Metric | Observed Count | Verified Source |
|---|---:|---|
| Eligible English Canonical URLs | **371** | `app/sitemap.ts` + `PHASE_13_ROUTE_INVENTORY.csv` |
| Eligible Marathi (`/mr*`) Canonical URLs | **371** | `app/sitemap.ts` + `PHASE_13_ROUTE_INVENTORY.csv` |
| Total Eligible Canonical Sitemap URLs | **742** | Compiled `.next/server/app/sitemap.xml.body` + live `GET /sitemap.xml` |
| Reciprocal EN/MR Bilingual Pairs (`en-IN`, `mr-IN`, `x-default`) | **371 / 371** | `PHASE_13_BILINGUAL_COVERAGE.csv` + `phase14-production-origin.test.ts` |
| Service × Location Matrix Pages | **468** (`234` pairs) | `audit:service-location` (`6` services × `39` approved locations) |
| Approved District Hubs | **4** (`8` EN/MR pages) | `getPublishedDistricts()` (`Dhule`, `Nandurbar`, `Nashik`, `Pune`) |
| Approved Cities / Talukas | **39** (`78` EN/MR pages) | `getPublishedServiceLocations()` |
| Practice Area Hubs | **8** (`16` EN/MR pages) | `PRACTICE_SLUGS` |
| Legal Resource Topic Guides | **26** (`52` EN/MR pages) | `getIndexableLegalTopics()` |
| Selective Topic × Location Guides | **32** (`64` EN/MR pages) | `getIndexableTopicLocationEntries()` |
| Practice × District Guides | **16** (`32` EN/MR pages) | `getIndexablePracticeLocationEntries()` |
| Published Advocate Profiles | **3** (`6` EN/MR pages) | `getPublishedTeamMembers()` |
| Intentionally Excluded Route Records | **153** | `51` drafts/withheld, `37` API, `27` 404/system/utility, `26` redirects, `11` admin, `1` legacy/duplicate |
| Missing Eligible Pages / Orphan Pages / Duplicate Canonicals | **0 / 0 / 0** | `sitemap-completeness.test.ts` + `audit:seo-production` |

---

## 2. Integrity Verification Across Local Build vs Live Production

### A. Verified Locally (Actual Commands Run Post-Final Code Edit)

1. **Production-Origin Build Simulation (`NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in`, `VERCEL_ENV=production`):**
   - All `742` `<loc>` URLs in `.next/server/app/sitemap.xml.body` start cleanly with `https://shirsathassociates.in`.
   - Zero occurrences of `localhost`, `127.0.0.1`, `.vercel.app`, `/en/`, or trailing slashes on non-root URLs.
   - Live HTTP `GET /sitemap.xml` against local production build returned `200`, `application/xml`, `742` `<loc>` URLs matching `https://shirsathassociates.in`.
2. **Vitest Sitemap & Production-Origin Guards:**
   - `tests/unit/sitemap-completeness.test.ts` (`4/4` PASS): dynamically imports all `8` `[locale]` `generateStaticParams()`, reconciles via `reconcileAppRoutesWithSitemap()`, and verifies zero missing eligible routes and strict exclusion of all drafts, unapproved sub-locations (`Dondaicha`, `Manmad`, `Pimpri-Chinchwad`), withheld topics, `/admin/*`, `/api/*`, and `404` catch-all routes.
   - `tests/unit/phase14-production-origin.test.ts` (`3/3` PASS): asserts every sitemap entry & alternate (`en-IN`, `mr-IN`, `x-default`) uses `https://shirsathassociates.in` cleanly with `371 == 371` symmetry and zero draft leakage.
3. **Full SEO Crawl (`npm run audit:seo-production`) & Content Audit (`npm run audit:seo-content`):**
   - `742/742` pages audited live over local HTTP: `sitemapMismatches: 0`, `missingCanonicals: 0`, `mismatchedCanonicals: 0`, `hreflangErrors: 0`, `brokenInternalLinks: 0`, `trailingSlashInternalLinks: 0`, `redirectChains: 0`, `unexpectedNoindex: 0`, `draftPages: 0`, `withheldRoutes404Verified: 20`.
4. **Playwright E2E Sitemap Check (`tests/e2e/indexation-activation.spec.ts`):**
   - `Phase 13: live /sitemap.xml returns HTTP 200 XML covering all eligible EN/MR categories cleanly` **PASSED** on `desktop-chromium` (`mobile-chromium` skipped by spec).

### B. Live Production Verification (`NOT_TESTED`)

- `https://shirsathassociates.in/sitemap.xml` and `https://shirsathassociates.in/*` remain **`NOT_TESTED`** because `shirsathassociates.in` DNS is unresolved (`Non-existent domain`) and no production deployment was performed.
- **Note on Existing Phase 9.2 Items:** All `16` items in [PHASE_12_APPROVAL_REGISTER.csv](file:///f:/Chandansite/docs/release/PHASE_12_APPROVAL_REGISTER.csv) (`2` bilingual drafts, `6` in-place enrichments, `5` unconfirmed scope clusters, `3` sub-locations) remain withheld (`AWAITING_ADVOCATE` -> `AWAITING_OWNER`), keeping the launch sitemap strictly scoped to the verified **`742`**-URL baseline.
