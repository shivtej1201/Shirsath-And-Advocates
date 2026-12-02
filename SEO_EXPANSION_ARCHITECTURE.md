# SEO, GEO & AI-SEARCH EXPANSION ARCHITECTURE — SHIRSATH & ASSOCIATES

**Date:** December 2, 2026  
**Repository:** `f:\Chandansite`  
**Canonical Origin:** `https://shirsath-and-advocates.vercel.app`

---

## 1. Hub-and-Spoke Information Architecture (`Practice × Geography × Topic × Language`)

The expansion deepens topical authority across all **8 Approved Practice Areas**, **4 Maharashtra Districts (39 Cities/Talukas)**, and **Enriched Procedural Knowledge** while preserving single-source registries, clean Next.js App Router SSG, and strict anti-cannibalization rules:

1. **Practice Pillar (`8` Authoritative Domains):**
   - `/practice` (`EN` / `/mr/practice`) → links directly to all `8` `/practice/[slug]` pages and the `8 × 2 = 16` bilingual detail routes.
   - `6` district-matrix litigation & drafting domains (`criminal-law`, `civil-law`, `property-law`, `family-law`, `banking-finance`, `legal-drafting`) expand cleanly across all `39` mapped locations (`/practice/[slug]/[location]` = `234 × 2 = 468` routes).
   - `high-court-matters` stays scoped exclusively to **Bombay High Court, Bench at Aurangabad** and Principal Advocate **Adv. Chandan D. Shirsath** (never fanned into 39 taluka doorway pages).
   - `legal-consultation` stays centered on written/office case assessment at Pimpalner and across covered Maharashtra matters without synthetic taluka pages.
2. **Geographic Hierarchy (`Maharashtra → 4 Districts → 39 Cities/Talukas`):**
   - `/areas` (`EN` / `/mr/areas`) → `4` District Hubs (`/areas-served/[district]`) → `39` localized City/Taluka pages (`/areas-served/[district]/[location]`), each assigned strictly to its single verified district advocate:
     - **Dhule (4)** & **Nandurbar (6)** + **Aurangabad Bench High Court:** Adv. Chandan D. Shirsath
     - **Nashik (15, incl. `baglan` / `Satana`):** Adv. Himanshu Sonawane
     - **Pune (14, incl. `pune` / `Pune City`):** Adv. Yugandhara Gadage
   - Supported by `16` high-value `Practice × District` routes (`/criminal-lawyers-in-dhule`, etc. = `32` bilingual URLs).
3. **Informational Legal Resources & High-Intent Expansion (`118` Indexable Bilingual Routes):**
   - `/legal-resources` (`EN` / `/mr/legal-resources`) now organizes **`26` indexable bilingual Legal Topics (`52` pages)** across **ALL 8 practice areas** (up from `18` across `6` practices):
     - Added **`high-court-matters`** guides: `writ-petitions` (Art. 226/227 Aurangabad Bench), `high-court-appeals-and-bail`
     - Added **`legal-consultation`** guides: `legal-opinion-and-case-assessment`, `limitation-and-jurisdiction-assessment`
     - Added high-intent statutory guides: `property-mutation-and-land-records` (Ferfar & 7/12 MLRC), `specific-performance`, `discharge-and-trial-process`, `domestic-violence-protection`
   - Selective Curated **`Topic × Location`** expansion grows from `18` to **`32` deeply localized regional guides (`64` EN/MR pages)**:
     - Added regional procedural guides for **Property Mutation / Ferfar** (`dhule`, `nashik`, `pune`), **Section 138 Cheque Dishonour (`banking-disputes`)** (`dhule`, `nashik`, `pune`), **Anticipatory Bail** (`nashik`, `pune`), **Specific Performance** (`nashik`, `pune`), **Domestic Violence Protection (PWDVA)** (`nashik`, `pune`), **Divorce** (`dhule`), and **Regular Bail** (`nandurbar`).

---

## 2. Centralized SEO / GEO Data Layer (`lib/seo/` + Core Registries)

| Module | Single-Source Responsibility |
| --- | --- |
| [lib/constants.ts](file:///f:/Chandansite/lib/constants.ts) | Canonical `PRACTICE_SLUGS` (`8`), `DISTRICT_MATRIX_PRACTICE_SLUGS` (`6`), `LOCALES`, `STATIC_PAGE_PATHS`. |
| [lib/advocate-mapping.ts](file:///f:/Chandansite/lib/advocate-mapping.ts) | Strict 1-to-1 district/location/topic advocate ownership without leakage. |
| [lib/location-directory.ts](file:///f:/Chandansite/lib/location-directory.ts) | `4` districts & `39` sub-district city/taluka metadata, court portals, localized FAQs. |
| [lib/legal-topics.ts](file:///f:/Chandansite/lib/legal-topics.ts) | Computes similarity matrices (`maxProseSimilarity`), 6-stage lifecycle indexation, bilingual topic/pair cross-links (`isDistrictMatrixPracticeSlug` guarded). |
| [lib/seo/source-registry.ts](file:///f:/Chandansite/lib/seo/source-registry.ts) | Section 12 `SOURCE_REGISTRY` wrapping official court/statutory portals with `topic`, `dateChecked`, and `relevantClaim`. |
| [lib/seo/intent-taxonomy.ts](file:///f:/Chandansite/lib/seo/intent-taxonomy.ts) | Bilingual EN ↔ MR natural legal search-intent taxonomy (`informational`, `service`, `geographic_service`, `high_court`, `navigational`). |
| [lib/seo/page-priority.ts](file:///f:/Chandansite/lib/seo/page-priority.ts) | 100-point Page Priority Scoring engine & 344-row `PRACTICE_LOCATION_ELIGIBILITY_MATRIX` generator. |
| [lib/entities/entity-jsonld.ts](file:///f:/Chandansite/lib/entities/entity-jsonld.ts) | Unified `@id` JSON-LD emitter (`Organization`, `Person`, `LegalService`, `Service`, `FAQPage`, `WebPage`, `BreadcrumbList`, `#place-aurangabad-high-court` High Court topic guard). |

---

## 3. GEO Answer Engineering, AI Discovery & Sitemap Policy

- **Direct Extractable Q&A Blocks:** Practice Detail pages (`app/[locale]/practice/[slug]/page.tsx`) and Legal Topic guides (`components/seo/LegalTopicPage.tsx`) render concise server-side `<aside>` Q&A summaries directly above main procedural copy, paired with verified `AuthoritativeSources` cards on both `LegalTopicPage.tsx` and `TopicLocationPage.tsx`.
- **XML Sitemap Strategy (`742` Canonical URLs):** Per Google Sitemaps guidance (50,000-URL limit per file), keeping `/sitemap.xml` ([app/sitemap.ts](file:///f:/Chandansite/app/sitemap.ts)) unified at `742` URLs (`< 1.5%` of cap) maximizes crawl efficiency and preserves clean bidirectional inspection; automated threshold triggers split sitemaps (`/sitemap-practice.xml`, `/sitemap-locations.xml`, `/sitemap-information.xml`, `/sitemap-mr.xml` + index) if the architecture expands past `5,000` URLs.
- **LLM Manifests:** [public/llms.txt](file:///f:/Chandansite/public/llms.txt) and [public/llms-full.txt](file:///f:/Chandansite/public/llms-full.txt) reflect all `8` practice areas, `39` mapped locations, `26` legal topics, `32` local topic guides, and official judicial sources without ranking or guarantee claims.
