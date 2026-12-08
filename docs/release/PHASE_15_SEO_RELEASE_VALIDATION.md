# Phase 15 — SEO Release Validation & LLM Manifest Verification

**Target Canonical Origin:** `https://shirsathassociates.in`  
**Verified Indexable Baseline:** `742` canonical EN/MR HTML URLs (`371` EN + `371` MR; `371` bilingual pairs; `468` practice-location matrix pages; `39` locations; `8` practice areas)  
**Live Indexation Claim:** **`NONE` (`NOT_TESTED` — domain offline / not deployed; do not claim search-engine indexing pre-launch)**

---

## 1. Resolution of `P14-URL-001` — Centralized Production-Origin LLM Manifests

1. **Centralized Source of Truth (`lib/constants.ts` -> `lib/seo/llms-manifests.ts`):**
   - Extracted manifest builder, origin validator, and content verifier into [llms-manifests.ts](file:///f:/Chandansite/lib/seo/llms-manifests.ts), consuming `getSiteUrl()` and `isIndexingAllowed()` from `lib/constants.ts` plus `canonical()` and `localizedPath()` from `lib/utils.ts` without introducing a competing origin constant.
   - Updated [generate-llms-manifests.ts](file:///f:/Chandansite/scripts/generate-llms-manifests.ts) to call `generateLlmsManifests()`.
2. **How Production Generation Receives Its Origin & Fails Closed Locally:**
   - Operator/CI supplies `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in` and `VERCEL_ENV=production` (or Vercel `VERCEL_PROJECT_PRODUCTION_URL=shirsathassociates.in` in Production scope).
   - `resolveProductionLlmsOrigin()` calls `validateProductionManifestOrigin(getSiteUrl())` and **throws `LlmsManifestOriginError` (exit non-zero)** if:
     - `NEXT_PUBLIC_SITE_URL` falls back to `http://localhost:3000` (`.env.local` default verified empirically with `FAIL_CLOSED_EXIT=1`),
     - Protocol is not `https:`,
     - Host matches `localhost`, `127.0.0.1`, `0.0.0.0`, `*.vercel.app`, or typo domain `shirsathadvocates.in`, or
     - `isIndexingAllowed()` is `false` (`VERCEL_ENV=preview` or `NEXT_PUBLIC_ALLOW_INDEXING=false`).
3. **Regenerated Outputs & Host Hygiene:**
   - [llms.txt](file:///f:/Chandansite/public/llms.txt): `29,464` bytes, `214` unique on-site URLs, **zero** `.vercel.app` or `localhost` strings.
   - [llms-full.txt](file:///f:/Chandansite/public/llms-full.txt): `44,048` bytes, `278` unique on-site URLs, **zero** `.vercel.app` or `localhost` strings.
   - All external judicial/statutory URLs (`bombayhighcourt.nic.in`, `dhule.dcourts.gov.in`, `www.indiacode.nic.in`, `bhulekh.mahabhumi.gov.in`, etc.) preserved unmodified.
   - Dynamic origin check wired cleanly into `lib/seo/sitemap-inventory.ts` (`inspectPublicLlmsOriginConflicts()` -> `[]`), and active audit/GEO scripts (`audit-all-pages-seo.ts`, `audit-geo-and-inventory.mjs`, `audit-seo-authority-phase2.ts`, `geo-ai-discoverability.test.ts`) aligned to `https://shirsathassociates.in`.

---

## 2. Classification of Repository `shirsath-and-advocates.vercel.app` / `localhost:3000` References

- **Active Public Assets & Code (`app/`, `components/`, `content/`, `lib/`, `public/`, `scripts/`, `proxy.ts`, `next.config.ts`, `vercel.json`):** **`0` remaining hits** to `shirsath-and-advocates.vercel.app` (`git grep` clean).
- **`lib/constants.ts` & `next.config.ts` `http://localhost:3000`:** Development-only fallback when neither `NEXT_PUBLIC_SITE_URL` nor Vercel env vars are configured. Overridden safely by Vercel Production env vars (`verified clean` under `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in`).
- **Historical Archive Snapshots & Isolated Unit Test Mocks (`docs/`, root historical `SCHEMA_ENTITY_GRAPH_REPORT.json` / CSVs, isolated unit `new Request(...)` fixtures):** Left intact cleanly as historical records or isolated mock request URLs that do not emit into built production HTML, `sitemap.xml`, `robots.txt`, or `llms*.txt`.

---

## 3. Complete Technical SEO & Origin Parity Gates Verified Locally

| Gate / Signal | Phase 15 Empirical Evidence | Result |
|---|---|---|
| **Production-Origin Sitemap XML** | `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in` Webpack build -> `.next/server/app/sitemap.xml.body` contains exact `742` unique `<loc>` URLs (`371` EN + `371` MR), `nonProdLocs: []`, `localhostInSitemap: false` | **PASS (Local Build)** |
| **Robots.txt & Preview Isolation** | `.next/server/app/robots.txt.body` declares `Sitemap: https://shirsathassociates.in/sitemap.xml` (`localhostInRobots: false`); `phase14-production-origin.test.ts` confirms `VERCEL_ENV=preview` -> `Disallow: /` | **PASS** |
| **Built HTML Canonicals, Hreflang & `x-default`** | All `744/744` scanned compiled HTML files emit `0` `localhost`/`127.0.0.1`/`.vercel.app` leaks and valid `https://shirsathassociates.in` canonicals (`audit:seo-production`: `0` mismatches, `0` trailing-slash canonicals, `0` hreflang errors across `742` pages) | **PASS** |
| **JSON-LD & Open Graph** | `phase14-production-origin.test.ts` confirms `WebSite`, `Organization`, `LegalService`, `WebPage`, `BreadcrumbList`, `Article`, Open Graph URL/images use `https://shirsathassociates.in`; `audit:seo-production` `ogUrlMismatches: 0`, `jsonLdUrlMismatches: 0` | **PASS** |
| **Internal Links & 308 Redirects** | `audit:seo-production`: `brokenInternalLinks: 0`, `redirectChains: 0`; `audit:mapping`: `11` single-hop redirects verified | **PASS** |
| **Draft & Withheld Exclusions** | `sitemap-completeness.test.ts` & `audit:seo-content`: `draftPages: 0`, `withheldPages: 20` (`404` verified), all `16` Phase 9.2 items excluded | **PASS** |
| **LLM Manifest Tests & Live E2E** | `tests/unit/llms-manifests.test.ts` (`3/3`), `tests/unit/geo-ai-discoverability.test.ts` (`7/7`), Playwright `Phase 15: live /llms.txt and /llms-full.txt serve canonical production origin cleanly` | **PASS** |
