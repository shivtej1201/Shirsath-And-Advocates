# SEO, GEO & AI-SEARCH EXPANSION BASELINE — SHIRSATH & ASSOCIATES

**Date:** December 2, 2026  
**Repository:** `f:\Chandansite`  
**Audit Method:** Direct repository inspection, Next.js `next build` static route inventory (`705` pages), `lib/page-inventory.ts` (`698` indexable URLs / `704` CSV rows), `npm run audit:seo-production`, `npm run audit:seo-content`, `npm run audit:mapping`, `npm run audit:court-hierarchy`, `node scripts/audit-geo-and-inventory.mjs`, and `npx vitest run`.

---

## 1. Current Route & Indexation Inventory (`698` Indexable URLs)

| Category | EN Routes | MR Routes | Total Indexable | Route Pattern | Canonical & Indexation State |
| --- | ---: | ---: | ---: | --- | --- |
| Core Informational Pages | 5 | 5 | 10 | `/`, `/about`, `/office`, `/contact`, `/declaration` | EN root-unprefixed; MR `/mr/...`; self-canonical (`6` utility/action forms also tracked cleanly across sitemap policy) |
| Team Hub (`Advocates`) | 1 | 1 | 2 | `/advocates`, `/mr/advocates` | Indexable |
| Advocate Profiles | 3 | 3 | 6 | `/advocates/[slug]`, `/mr/advocates/[slug]` | Strictly 3 verified advocates (`chandan-d-shirsath`, `himanshu-sonawane`, `yugandhara-gadage`); `0` placeholders |
| Practice Hub | 1 | 1 | 2 | `/practice`, `/mr/practice` | Indexable (lists all 8 authoritative practice areas) |
| Practice Detail Pages | 8 | 8 | 16 | `/practice/[slug]`, `/mr/practice/[slug]` | All 8 canonical practice domains (`criminal-law`, `civil-law`, `property-law`, `family-law`, `high-court-matters`, `banking-finance`, `legal-drafting`, `legal-consultation`) |
| Geographic Coverage Hub | 1 | 1 | 2 | `/areas`, `/mr/areas` | Indexable |
| District Hubs | 4 | 4 | 8 | `/areas-served/[district]` | All 4 districts (`dhule`, `nandurbar`, `nashik`, `pune`) |
| City / Taluka Pages | 39 | 39 | 78 | `/areas-served/[district]/[location]` | All 39 mapped cities/talukas (`Dhule`: 4, `Nandurbar`: 6, `Nashik`: 15 incl. `baglan`/`Satana`, `Pune`: 14 incl. `pune`/`Pune City`) |
| Practice × District Pages | 16 | 16 | 32 | `/[seoSlug]` (`[practice]-lawyers-in-[district]`) | `4` core litigation domains × `4` districts (`criminal`, `civil`, `family`, `property`) |
| Service × Location Matrix | 234 | 234 | 468 | `/practice/[slug]/[location]` | `6` regional matrix domains (`DISTRICT_MATRIX_PRACTICE_SLUGS`) × `39` locations; strictly excludes `high-court-matters` & `legal-consultation` |
| Legal Resources Hub | 1 | 1 | 2 | `/legal-resources`, `/mr/legal-resources` | Indexable |
| Legal Informational Topics | 18 | 18 | 36 | `/legal-resources/[topic]` | Covers only 6 practice areas (`3` per domain); **0 topics exist for `high-court-matters` or `legal-consultation`** |
| Selective Topic × Location Guides | 18 | 18 | 36 | `/legal-resources/[topic]/[location]` | `18` curated local-intent guides (`Pune`: 6, `Nashik`: 6, `Dhule`: 4, `Nandurbar`: 2) |
| **Total Indexable Canonical URLs** | **349** | **349** | **698** | **`sitemap.xml`** | **Self-canonical, reciprocal `en-IN`/`mr-IN`/`x-default` `hreflang`** |

### Non-Indexable / Withheld / System Routes
- **Withheld Topic Candidates (`10` topics × 2 locales = `20` `404` routes):** `contract-disputes`, `declaration-suits`, `criminal-proceedings`, `mutual-consent-divorce`, `family-disputes`, `title-related-matters`, `inheritance-property`, `contracts`, `legal-document-review`, `financial-document-review` — intentionally blocked (`404`) and excluded from sitemap to prevent topic overlap.
- **System / Verification / Redirect Endpoints:** `/api/health`, `/api/ready`, `/api/contact`, `/robots.txt`, `/sitemap.xml`, legacy `/en/*` & `/advocate` 1-hop `308` redirects, and custom noindex `404` handler (`705` total `next build` static paths).

---

## 2. Technical SEO, Quality & Compliance Baseline Metrics

| Baseline Audit Check | Current Observed Status | Notes |
| --- | --- | --- |
| Duplicate Titles / Descriptions / H1s | `0` / `0` / `0` | Audited across all `698` indexable pages (`audit:seo-production`, `audit:seo-content`) |
| Thin Pages / Content Fingerprints | `0` / `0` | Service × Location min words: `546` EN / `484` MR; max prose similarity: `0.6012` EN / `0.6046` MR |
| Orphan Indexable Pages | `0` | Max crawl depth from roots: `2`; min inbound internal links: `9` (`docs/GEO_AUDIT_METRICS.json`) |
| Canonical & Reciprocal `hreflang` Errors | `0` | Strict self-canonical without trailing slash and without `/en/` prefix |
| Schema (`JSON-LD`) & Entity Graph | PASS | Unified `@id` graph across Firm, `3` Advocates, `4` Districts, `39` Locations, `Service`, `LegalService`, `FAQPage`, `WebPage`, `BreadcrumbList` |
| Advocate-to-District Isolation | Verified (`0` leaks) | **Dhule & Nandurbar:** Adv. Chandan D. Shirsath · **Nashik:** Adv. Himanshu Sonawane · **Pune:** Adv. Yugandhara Gadage |
| Court Hierarchy & BCI Compliance | `0` violations | Verified across `112` source files & `698` HTML pages (`audit-us06-compliance.mjs`, `audit:court-hierarchy`) |
| Accessibility (`axe-core` WCAG 2.2 AA) | `0` violations | Audited across `699` rendered pages (`audit-us08-accessibility.mjs`) |
| AI Manifests (`public/llms.txt`, `llms-full.txt`) | Present | Updated for 8 practice areas; GEO benchmark at `204/204` passing queries |

---

## 3. High-Value Expansion Gaps Identified (Zero-Cannibalization Strategy)

Inspection reveals concrete, legitimate search & AI-visibility opportunities where new structured infrastructure or content fills real user needs without duplicating existing pages:

1. **Practice × Informational Topic Symmetry Gap (`high-court-matters` & `legal-consultation` = `0` Legal Topics):**
   - `18` existing `/legal-resources/[topic]` guides only serve `6` practice domains (`civil`, `criminal`, `family`, `property`, `legal-drafting`, `banking-finance`). Neither **High Court Matters (Bombay High Court, Bench at Aurangabad)** nor **Legal Consultation & Opinions** has supporting educational pages (`writ-petitions`, `high-court-appeals-and-bail`, `legal-opinion-and-case-assessment`, `limitation-and-jurisdiction-assessment`).
2. **Explicit Procedural Search-Intent Gaps Across Active Districts:**
   - Missing standalone procedural guides requested in legal-search taxonomy without overlapping existing topics:
     - **Property Mutation, 7/12 Extract & Land Record Appeals (`Ferfar` / MLRC RTS)** (`property-mutation-and-land-records`)
     - **Specific Performance of Contracts & Sale Agreements** (`specific-performance`)
     - **Criminal Discharge Applications & Trial Procedure** (`discharge-and-trial-process`)
     - **Domestic Violence Act Protection & Shared-Household Relief** (`domestic-violence-protection`)
3. **Selective High-Intent Regional Informational Guides (`Topic × Location`):**
   - Currently `18` curated pairs exist. Key district search intents—including *Property Mutation in Dhule/Nashik/Pune*, *Section 138 Cheque Dishonour (`banking-disputes`) in Dhule/Nashik/Pune*, *Anticipatory Bail in Nashik/Pune*, *Specific Performance in Pune/Nashik*, *Domestic Violence Relief in Pune/Nashik*, *Divorce in Dhule*, and *Regular Bail in Nandurbar*—lack dedicated localized procedural guides (`+14` verified single-advocate guides without spawning fake taluka combinations for High Court or Consultation).
4. **Centralized Governance & Scoring Engines Missing Explicit Formal Registries:**
   - Need formal TypeScript modules under `lib/seo/`:
     - **Source Registry (`SOURCE_REGISTRY`)** adding `topic`, `dateChecked`, and `relevantClaim` on top of `AUTHORITATIVE_SOURCES` (`lib/content-sources.ts`), plus displaying citations consistently on `TopicLocationPage.tsx` and direct GEO Q&A summary cards on `LegalTopicPage.tsx`.
     - **Page Priority Scoring & `PRACTICE_LOCATION_ELIGIBILITY_MATRIX` Engine** scoring every live URL and all `344` `(practice × district/location)` combinations with deterministic `INDEX` / `NOINDEX` / `CREATE` / `MERGE` / `REMOVE` actions.
     - **Bilingual EN ↔ MR Intent Taxonomy** formalizing natural Marathi search phrasing alongside English intent classes.
   - Missing required operational deliverables: `SEO_PAGE_INVENTORY.csv` (with full 19-column governance schema), `PRACTICE_LOCATION_ELIGIBILITY_MATRIX.csv`, `SEO_CONTENT_GOVERNANCE.md`, `SEO_EXPANSION_ARCHITECTURE.md`, `SEO_EXPANSION_QA_REPORT.md`, and `SEO_EXPANSION_FINAL_REPORT.md` (including competitor gap analysis for Dhule, Nandurbar, Nashik, and Pune).
