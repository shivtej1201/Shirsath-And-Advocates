# SEO, GEO & AI-SEARCH EXPANSION QA REPORT — SHIRSATH & ASSOCIATES

**Date:** December 2, 2026  
**Repository:** `f:\Chandansite`  
**Build Scope Audited:** Production Next.js 16.4.6 SSG build (`749/749` static paths) & **`742` indexable bilingual canonical URLs** (`371` English + `371` Marathi).

---

## 1. Automated Engineering, Build & E2E Test Matrix

All checks executed against the final codebase (`lib/seo/*`, `content/legal-resources/*`, `components/seo/*`, `public/llms*.txt`, `data/geo-query-benchmark.json`, `scripts/*`):

| Validation Suite | Result | Observed Output & Metrics |
| --- | --- | --- |
| `npm run typecheck` (`tsc --noEmit`) | **PASS** | `0` TypeScript errors |
| `npm run lint` (`eslint .`) | **PASS** | `0` errors, `0` warnings |
| `npx vitest run tests/unit tests/integration --maxWorkers=2` | **PASS** | **`31/31` test files passed**, **`157/157` tests passed** (`seo-content-linter`: `742` pages checked, `0` errors/warnings; `geo-ai-discoverability`: `212/212` queries + `344`-row eligibility matrix verified; `legal-topics`: `26` topics + `32` pairs + `10` withheld checked; `entity-consistency`: `0` issues) |
| `npm run build` (`next build`) | **PASS** | **`749/749` static pages** generated in `36.9s` (`52` Topic pages, `64` Topic × Location pages, `468` Service × Location pages, `32` Practice × District pages, `16` Practice Detail pages, `78` City/Taluka pages, `8` District Hubs, `6` Advocate Profiles) |
| `npx tsx scripts/export-eligibility-matrix.ts` | **PASS** | Exported [PRACTICE_LOCATION_ELIGIBILITY_MATRIX.csv](file:///f:/Chandansite/PRACTICE_LOCATION_ELIGIBILITY_MATRIX.csv) (`344` rows: `250` `INDEX`, `51` `MERGE`, `43` `NOINDEX`) |
| `node scripts/audit-geo-and-inventory.mjs` | **PASS** | `742` indexable pages crawled, `748` total inventory rows ([docs/SEO_URL_INVENTORY.csv](file:///f:/Chandansite/docs/SEO_URL_INVENTORY.csv)), `742` full 19-column governance rows ([SEO_PAGE_INVENTORY.csv](file:///f:/Chandansite/SEO_PAGE_INVENTORY.csv)), `0` dup titles/descriptions, `0` orphans, max depth `2`, min inbound links `6`, **`212/212` GEO queries passed** |
| `npm run audit:court-hierarchy` | **PASS** | `115` source files & `742` built HTML pages checked; `violationCount: 0` |
| `npm run audit:seo-production` | **PASS** | `742` pages audited (`371` EN, `371` MR); `0` trailing-slash canonicals, `0` missing canonicals, `0` hreflang errors, `0` OG/JSON-LD URL mismatches, `0` broken links, `0` unexpected noindex |
| `npm run audit:mapping` | **PASS** | `742` sitemap URLs, `11` `308` redirects verified, `6` advocate profiles, `86` mapped location URLs, `32` practice-district URLs, `7` Direct Connect checks passed |
| `npm run audit:seo-content` | **PASS** | `742` indexable pages, `20` withheld `404` routes verified (`10` withheld candidates × `2` locales), `0` dup titles/H1s/descriptions/fingerprints, `0` thin/orphan/prohibited claims pages |
| `node scripts/audit-page-coverage.mjs` | **PASS** | `742/742` required routes implemented; `18` practice hub/detail pages, `32` practice-district pages, `468` service-location pages, `0` broken internal links, `0` obsolete brand/chamber hits |
| `node scripts/audit-service-location-pages.mjs` | **PASS** | `468/468` combinations (`234` EN + `234` MR across `6` regional matrix domains × `39` locations); min words `546` EN / `484` MR; max prose similarity `0.6012` EN / `0.6046` MR; `726` internal links verified; `0` advocate leaks; `0` responsive overflow |
| `node scripts/audit-final-content-ui.mjs` | **PASS** | `742` sitemap URLs audited, `8` removed dummy routes verified `404`, `0` dummy/obsolete copy violations, `0` Marathi parity failures, `0` responsive overflow |
| `node scripts/audit-us06-compliance.mjs` | **PASS** | `742` indexable pages audited; **`0` CRITICAL / HIGH / MEDIUM / LOW / INFO violations** (`3` intentional WITHHELD privacy notices preserved) |
| `node scripts/audit-us08-accessibility.mjs` | **PASS** | **`743` audited pages** (`axe-core` WCAG 2.2 AA); **`0` critical/serious/moderate/minor violations**; keyboard, focus, forms, mobile, zoom, motion, language, contrast & ARIA all PASS |
| `npx playwright test --workers=2` | **PASS** | **`67 passed`**, `43` intentional cross-viewport skips, **`0` failed** |

---

## 2. Duplicate, Thin & Anti-Cannibalization Verification (§27)

- **Legal Topics (`26` EN + `26` MR):** Maximum cross-topic prose similarity `0.0188` (EN) and `0.0063` (MR), well below the `0.55` ceiling. All new High Court (`writ-petitions`, `high-court-appeals-and-bail`) and Consultation (`legal-opinion-and-case-assessment`, `limitation-and-jurisdiction-assessment`) guides pass without overlapping the `10` intentionally withheld candidates (`404`).
- **Selective `Topic × Location` (`32` EN + `32` MR):** Maximum local prose similarity `0.0348` (EN) and `0.0440` (MR) (well below `0.45`); maximum full-text similarity `0.5353` (EN) and `0.5352` (MR) (below `0.55`), with `0` cross-advocate leakage.
- **High Court & Consultation Regional Guard:** `lib/legal-topics.ts` and `lib/entities/entity-jsonld.ts` guard `isDistrictMatrixPracticeSlug`, ensuring `high-court-matters` and `legal-consultation` topics emit `0` invalid taluka matrix links (`0` broken links across `742` pages) and bind High Court schema strictly to `#place-aurangabad-high-court`.

---

## 3. Structural Search-Market & Competitor Gap Positioning (§23 — No Fabricated Claims)

Across the **Dhule, Nandurbar, Nashik, and Pune** legal search markets:
- **Geographic Depth in Talukas:** Typical generic aggregator listings concentrate on district headquarters (`Pune`, `Nashik`) and leave rural/industrial talukas (`Sakri`, `Shirpur`, `Shindkheda`, `Shahada`, `Taloda`, `Navapur`, `Akkalkuwa`, `Akrani`, `Niphad`, `Sinnar`, `Baramati`, `Haveli`) poorly documented. Shirsath & Associates now covers all **39 mapped cities/talukas** with distinct local court-forum context and single verified advocate attribution.
- **Authentic Marathi Legal Terminology (`mr-IN`):** Most competing sites are English-only or rely on literal translated strings. Our architecture pairs `371` English routes 1-to-1 with natural Marathi legal search guides (`अटकपूर्व जामीन`, `सातबारा फेरफार`, `कलम १३८ धनादेश अनादर`, `साठेखत करार पूर्तता`, `रिट याचिका औरंगाबाद खंडपीठ`).
- **Rule 36 Ethical Compliance & Primary Authority Grounding:** Where unverified promotional sites rely on unsubstantiated claims, Shirsath & Associates grounds informational content strictly in verified statutory portals (`Bombay High Court NIC`, `eCourts`, `India Code`, `MahaBhulekh`, `MSLSA`) with zero promotional violations across all `742` pages.
