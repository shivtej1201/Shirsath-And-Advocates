# Phase 9 — Search Authority, Content Consolidation & Topical Coverage Report

**Firm:** Shirsath & Associates (`शिरसाठ अँड असोसिएट्स`)  
**Repository:** `F:\Chandansite` (`main`, baseline HEAD `b9b927be9f9b569987ecd766624b6690afa007a1`, local pre-authorization changes preserved; zero staged/committed/pushed files)  
**Active Deployment Host:** `https://shirsath-and-advocates.vercel.app` *(Custom domain migration deferred; `0` DNS or infrastructure edits)*  
**Execution Date:** `2026-12-14`

---

## 1. Preflight, Baseline & Publication Gate Integrity

- **Canonical Indexable Sitemap Baseline:** Locked cleanly at **`742`** URLs (`371` EN + `371` MR; `783` webpack build tasks across static routes + `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/llms-full.txt`, error templates, and API handlers).
- **Published (`200 OK` Indexable):** `742` EN/MR pages covering all `8` Practice Pillars, `26` Legal Resource Topics, `32` Selective Topic × District guides, `4` Districts, `39` Approved Locations, `468` Practice × Location matrix leaves, `16` Practice × District pages, `3` Advocates, Office, Contact, Declaration, Home, and Hubs.
- **Draft-Ready / Held (`404 noindex` Off-Sitemap):** `2` Phase 9.2 creation drafts (`P9_2-DRAFT-WILLS-SUCCESSION`, `P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS` [P0 Witness Blocker]) + `6` Phase 9.2 enrichment blueprints (`P9_2-EXP-*`), held cleanly behind `13` pending findings (`P16-LEG-001..012`, `P16-PAR-001`) in [`PHASE_17_FINDING_ADJUDICATION_REGISTER.csv`](file:///f:/Chandansite/docs/legal/PHASE_17_FINDING_ADJUDICATION_REGISTER.csv).
- **Held Unconfirmed Scope & Excluded Routes (`404`):** `5` held practice clusters (`57` keywords / `134` combos: Tribal/FRA, APMC/Crop Insurance, Consumer/Cyber/MACT/Labour, Malegaon Personal Law/Wakf, unapproved sub-localities), `10` withheld consolidated topic slugs (`20` EN+MR `404` routes verified), and removed `/admin/**` routes (`404` + `X-Robots-Tag: noindex, nofollow` + `Cache-Control: no-store, max-age=0`).

---

## 2. Phase 9 Code & Architecture Enhancements Implemented

Zero legal assertions requiring Advocate adjudication were modified and zero new public URLs were added (`742 -> 742`). Instead, Phase 9 addressed verified editorial provenance and contextual internal-link gaps across reusable templates:

1. **Contextual Connections to Single Physical Office HQ (`122` Bilingual Pages Newly Connected in `<main>`):**
   - [`TopicLocationPage.tsx`](file:///f:/Chandansite/components/seo/TopicLocationPage.tsx) (`64` Topic × District guides): Converted the previously unlinked text reference (`"Central office particulars on the Office page"` / `"अधिकृत कार्यालय तपशील कार्यालय पृष्ठावर पहा"`) into an explicit contextual link to `localizedPath(locale, 'office')`, increasing `<main>` office links on Topic × District pages from **`0/64` -> `64/64`**.
   - [`LegalTopicPage.tsx`](file:///f:/Chandansite/components/seo/LegalTopicPage.tsx) (`52` Legal Resource Topic guides): Added contextual `localizedPath(locale, 'office')` (`siteContent.home.officeLinkLabel`) alongside hub and declaration links, increasing `<main>` office links from **`0/52` -> `52/52`**.
   - [`AdvocateProfile.tsx`](file:///f:/Chandansite/components/advocate/AdvocateProfile.tsx) (`6` Advocate profile pages): Added contextual `localizedPath(locale, 'office')` link alongside Practice Areas and Contact, increasing `<main>` office links on individual profiles from **`0/6` -> `6/6`**.
   - **Measured Post-Rebuild `<main>` Office Mesh Across `742` Pages:** `officeMainInbound: 367` EN + `mrOfficeMainInbound: 367` MR (**`734/742`** pages contextually linked inside `<main>`, with descriptive natural anchors and zero repetitive keyword stuffing).
2. **Visible Editorial & Factual Review Provenance Parity (`468 -> 700 / 742` Canonical Pages):**
   - Previously, only [`ServiceLocationMatrixPage.tsx`](file:///f:/Chandansite/components/seo/ServiceLocationMatrixPage.tsx) (`468` pages) plus core About/Advocates/Areas (`6`) displayed `SITE_ENTITY.editorialGovernance.reviewLabelEn / reviewLabelMr` (`Editorial & Factual Review: December 2026` / `संपादकीय व वस्तुनिष्ठ पडताळणी: डिसेंबर २०२६`).
   - Extended the exact same verified provenance label cleanly across [`LegalTopicPage.tsx`](file:///f:/Chandansite/components/seo/LegalTopicPage.tsx) (`+52`), [`TopicLocationPage.tsx`](file:///f:/Chandansite/components/seo/TopicLocationPage.tsx) (`+64`), [`PracticeLocationPage.tsx`](file:///f:/Chandansite/components/seo/PracticeLocationPage.tsx) (`+32`), and [`ServiceLocationPage.tsx`](file:///f:/Chandansite/components/seo/ServiceLocationPage.tsx) (`+78`), lifting verified `<main>` editorial review stamp coverage to **`700 / 742` (`94.3%`)** without fabricating a single date or modifying unreviewed legal claims.
3. **Dedicated Phase 9 Regression Suite:**
   - Created [`phase9-authority-and-linking.test.ts`](file:///f:/Chandansite/tests/unit/phase9-authority-and-linking.test.ts) (`4` assertions verifying `SITE_ENTITY.editorialGovernance` provenance across all `5` templates, `/office` links, non-circular consolidation targets on all `10` `WITHHELD_TOPIC_CANDIDATES`, `AUTHORITATIVE_SOURCES`/`SOURCE_REGISTRY` HTTPS integrity, and the `742` sitemap lock).

---

## 3. Topical Coverage, Consolidation, Authority & BCI Safeguards

- **All `9` Search-Intent Clusters Audited ([`PHASE_9_TOPICAL_COVERAGE_REGISTER.csv`](file:///f:/Chandansite/docs/seo/PHASE_9_TOPICAL_COVERAGE_REGISTER.csv)):** Civil Litigation, Criminal Litigation, Ancestral Property & Boundaries, Land Records / 7/12 / Ferfar, Family & Matrimonial, Financial & Banking Disputes, Legal Drafting & Documentation, High Court Matters (Aurangabad Bench only), and Approved 4-District / 39-Location Intents.
- **Content Consolidation & Redirect Hygiene ([`PHASE_9_CONTENT_CONSOLIDATION_REGISTER.csv`](file:///f:/Chandansite/docs/seo/PHASE_9_CONTENT_CONSOLIDATION_REGISTER.csv) & [`PHASE_9_CANONICAL_AND_REDIRECT_PLAN.csv`](file:///f:/Chandansite/docs/seo/PHASE_9_CANONICAL_AND_REDIRECT_PLAN.csv)):**
  - All `742` published canonical URLs are preserved regardless of zero GSC telemetry (never pruning URLs without real telemetry).
  - `10` never-launched overlapping topic candidates (`contract-disputes`, `declaration-suits`, `criminal-proceedings`, `mutual-consent-divorce`, `family-disputes`, `title-related-matters`, `inheritance-property`, `contracts`, `legal-document-review`, `financial-document-review`) remain cleanly withheld at HTTP `404` and consolidated structurally onto authoritative parent topics without artificial redirects.
  - Real legacy patterns (`/en/*`, `/advocate`, `/advocates/chandan-shirsath`, `/areas-served`, `pune-city`, uppercase, trailing slashes) preserve single-hop `308` canonical redirects via `proxy.ts`.
  - Distinct held topics (Wills/Succession vs. Marriage Registration) and unconfirmed practice clusters remain separated and held cleanly at `404`.
- **Official Institutional Source Verification ([`PHASE_9_LEGAL_SOURCE_VERIFICATION.csv`](file:///f:/Chandansite/docs/seo/PHASE_9_LEGAL_SOURCE_VERIFICATION.csv)):**
  - `14` verified `AUTHORITATIVE_SOURCES` portals (`SOURCE_REGISTRY` checked `2026-12-01`; `161`-row `buildLegalSourceCoverageMatrix()` checked `2026-12-03`) render across `736/742` canonical HTML pages with `0` fabricated case law, `0` fabricated statutes, `0` testimonials/ratings, and `0` promotional/solicitation claims.

---

## 4. Measured Search Performance vs. Content Quality Separation

- **Measured Search Performance (`GSC`, `Bing`, `Map Pack`, `CrUX`):** **`NOT VERIFIED`** (external API/OAuth providers unconfigured; Phase 8 `search_web` grounding showed `site:shirsath-and-advocates.vercel.app` returned `0` indexed results and `justdial.com` PIN `424305` drift on third-party listings). Zero search metrics or rankings are fabricated or inferred from local quality scores.
- **Post-Final-Edit Technical & Quality Validation (All Passed Locally on `2026-12-14`):**

| Check Command | Scope | Outcome |
| --- | --- | --- |
| `npm run typecheck` | Repository-wide TypeScript | **PASS** (`0` errors) |
| `npm run lint` | ESLint across source & tests | **PASS** (`0` errors) |
| `npm run test` (Vitest) | Full unit + integration + disposable PG suite | **PASS** (`60/60` files, `282/282` tests passed, `0` failed, `0` skipped) |
| `.\node_modules\.bin\next.cmd build --webpack` | Production static & server build | **PASS** (`783/783` static tasks, `0` errors) |
| `npm run audit:seo-production` | Canonicals, hreflang, sitemap on `742` pages | **PASS** (`0` errors) |
| `npm run audit:mapping` | Advocate & location mapping (`11` redirects) | **PASS** (`0` failures) |
| `npm run audit:service-location` | `468` Practice × Location matrix (`0` leaks/orphans) | **PASS** (`minWordCountEn: 546`, `minWordCountMr: 484`, `maxProseSimilarityEn: 0.6012`, `maxProseSimilarityMr: 0.6046`) |
| `npm run audit:seo-content` | Content uniqueness, `20` withheld `404`s | **PASS** (`withheldRoutes404Verified: 20`, `0` failures) |
| `npm run audit:court-hierarchy` | `201` source files + `742` built HTML pages | **PASS** (`0` violations) |
| `npm run audit:us12` & `npm run audit:final` | `78` citywise pages, legacy brand/dummy `404` checks | **PASS** (`0` failures) |
| `node scripts/audit-geo-and-inventory.mjs` | Inventory CSV + `260`-query benchmark | **PASS** (`742` indexable, `maxDepth: 2`, `minInboundLinks: 9`, `260/260` passed) |
| `node scripts/audit-us06-compliance.mjs` | Legal & BCI Rule 36 compliance audit (`742` pages) | **PASS** (`CRITICAL/HIGH/MEDIUM/LOW/INFO: 0`, `3` intentional `WITHHELD`) |
| `node scripts/audit-us07-geo-entities.mjs` | JSON-LD entity graph validation (`742` pages) | **PASS** (`FAQPage: 688`, `Article: 116`, `0` errors) |
| `node scripts/audit-us04-technical-seo.mjs` | Live Playwright HTTP crawl (`816` total URLs) | **PASS** (`200: 1554`, `308: 28`, `404: 7`, `0` orphan/canonical/hreflang/broken-internal errors) |
| `.\node_modules\.bin\playwright.cmd test --workers=2 --reporter=list` | Multi-viewport E2E browser suite | **PASS** (`74 passed, 46 skipped` [viewport-scoped project pairs], `0` failed) |

---

## 5. Phase 9 Deliverables Inventory

1. [`PHASE_9_SEARCH_AUTHORITY_REPORT.md`](file:///f:/Chandansite/docs/sprint/PHASE_9_SEARCH_AUTHORITY_REPORT.md) *(this report)*
2. [`PHASE_9_TOPICAL_COVERAGE_REGISTER.csv`](file:///f:/Chandansite/docs/seo/PHASE_9_TOPICAL_COVERAGE_REGISTER.csv) (`9` topical clusters)
3. [`PHASE_9_CONTENT_CONSOLIDATION_REGISTER.csv`](file:///f:/Chandansite/docs/seo/PHASE_9_CONTENT_CONSOLIDATION_REGISTER.csv) (`21` consolidation & governance rows)
4. [`PHASE_9_INTERNAL_LINK_OPPORTUNITY_REGISTER.csv`](file:///f:/Chandansite/docs/seo/PHASE_9_INTERNAL_LINK_OPPORTUNITY_REGISTER.csv) (`7` internal-link workstreams)
5. [`PHASE_9_LEGAL_SOURCE_VERIFICATION.csv`](file:///f:/Chandansite/docs/seo/PHASE_9_LEGAL_SOURCE_VERIFICATION.csv) (`20` source & provenance audit rows)
6. [`PHASE_9_CANONICAL_AND_REDIRECT_PLAN.csv`](file:///f:/Chandansite/docs/seo/PHASE_9_CANONICAL_AND_REDIRECT_PLAN.csv) (`9` canonical, redirect & exclusion policies)
