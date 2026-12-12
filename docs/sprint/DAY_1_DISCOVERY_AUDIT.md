# DAY 1 — Discovery & Audit Baseline Report

**Project:** Shirsath & Associates (`Shirsath-And-Advocates`)  
**Branch / Commit Baseline:** `main` @ `b34d708` (`0` ahead / `0` behind `origin/main` at session start; working tree clean prior to sprint deliverables)  
**Target Production Origin:** `https://shirsathassociates.in`  
**Audit Date:** 2026-12-09 (IST)  
**Verified Status Summary:** Architecture, `742`-URL route inventory, `468` service-location pages, test suites, dependency hygiene, external dependencies, and production blockers audited directly against repository sources and live local builds.

---

## 1. Architecture Map

| Layer | Technology & Implementation | Key Source Files |
| --- | --- | --- |
| **Framework & Routing** | Next.js 16 (App Router, Turbopack, React 19, TypeScript) with `proxy.ts` locale/redirect/admin handling (`trailingSlash: false`) | `next.config.ts`, `proxy.ts`, `app/[locale]/*` |
| **Design System & UI** | Tailwind CSS v4 tokens (charcoal `#171717`, ivory `#F7F3EA`, antique gold `#C89B54` / accessible gold `#7D5F32`, Cormorant Garamond headings, Inter body) + shared primitives (`Button`, `SurfaceCard`, `Section`, `SectionHeading`) | `app/globals.css`, `tailwind.config.ts`, `components/common/*`, `components/layout/*`, `components/seo/*` |
| **Domain Data & Content** | Centralized firm entity (`lib/site-entity.ts`), office/hours (`lib/office.ts`), EN/MR dictionaries (`content/en.ts`, `content/mr.ts`), `content/approval-matrix.json`, location/advocate/practice/topic registries | `lib/constants.ts`, `lib/advocate-mapping.ts`, `lib/location-directory.ts`, `lib/practice-directory.ts`, `lib/legal-topics.ts`, `lib/service-location-matrix.ts` |
| **SEO & AI Discovery** | Dynamic Metadata API, canonical/hreflang builders, `EntitySummaryAndSources` + JSON-LD (`LegalService`, `Person`, `WebPage`, `BreadcrumbList`, `FAQPage`), `app/robots.ts`, `app/sitemap.ts`, `public/llms.txt`, `public/llms-full.txt` | `lib/seo.ts`, `lib/entities/entity-jsonld.ts`, `lib/seo/sitemap-inventory.ts`, `lib/seo/llms-manifests.ts` |
| **Contact & Observability** | React Hook Form + Zod v4 (`POST /api/contact`), IP sliding-window rate limiter, honeypot check, single-attempt bounded-timeout (`10s`) Resend transport, redacted structured logger, `/api/health`, `/api/ready` | `components/contact/ContactForm.tsx`, `app/api/contact/route.ts`, `lib/email.ts`, `lib/rate-limit.ts`, `lib/observability/*` |
| **Admin SEO Command Center & Governance** | Supabase SSR/service-role clients, `seo_admin_users` RBAC allowlist, 11-state bilingual draft workflow, finding-level adjudication ledger (`13` open Phase 16–20 legal/parity findings), 7 versioned SQL migrations (`supabase/migrations/202612010001..202612080002`) | `app/admin/*`, `app/api/seo/*`, `lib/seo-intelligence/*`, `lib/seo/expansion-governance.ts`, `lib/seo/phase9-2-bilingual-expansion.ts` |

---

## 2. Verified Brand, Office & Geographic Facts (Invariant Anchor)

- **Firm Name:** `Shirsath & Associates` / `शिरसाठ अँड असोसिएट्स` (never `"Shirsath & Advocates"`, never `"chamber"` / `"चेंबर"`).
- **Principal Advocate:** `Adv. Chandan D. Shirsath` (`B.A. LL.B. | D.T.L. | LL.M.`).
- **Single Physical Office:** `Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra 424306, India` (`+91 7887512383`, `shirsathassociates@gmail.com`, `08:00 AM – 7:00 PM, All days`).
- **Court Hierarchy:** `Taluka Courts → District Courts → High Court` / `तालुका न्यायालये → जिल्हा न्यायालये → उच्च न्यायालय`.
- **District & Advocate Assignment Model (4 Districts, 39 Locations, 3 Advocates):**
  - `Dhule` (`4`: `dhule`, `sakri`, `shirpur`, `shindkheda`) & `Nandurbar` (`6`: `nandurbar`, `shahada`, `taloda`, `navapur`, `akkalkuwa`, `akrani`) -> **Adv. Chandan D. Shirsath** (and Khandesh region).
  - `Nashik` (`15`: `nashik`, `malegaon`, `sinnar`, `niphad`, `yeola`, `nandgaon`, `chandwad`, `deola`, `baglan`, `kalwan`, `dindori`, `peth`, `surgana`, `igatpuri`, `trimbakeshwar`) -> **Adv. Himanshu Sonawane**.
  - `Pune` (`14`: `pune`, `haveli`, `maval`, `mulshi`, `shirur`, `baramati`, `daund`, `indapur`, `bhor`, `velhe`, `purandar`, `khed`, `junnar`, `ambegaon`) -> **Adv. Yugandhara Gadage**.

---

## 3. Route & Sitemap Inventory (`742` Sitemap-Eligible Public URLs)

Verified directly from `audit:seo-production`, `audit:mapping`, `audit:service-location`, `audit:us04-technical-seo`, and `app/`:

| Route Family | EN Count | MR Count | Total Indexable | Notes / Indexability Boundary |
| --- | ---: | ---: | ---: | --- |
| Static Core Pages (`/`, `/about`, `/advocates`, `/areas`, `/practice`, `/office`, `/contact`, `/declaration` — `7` static EN/MR pairs excluding `/areas` counted separately below = `14` static pages total) | 7 | 7 | 14 | Indexable (`200`) |
| Areas Hub (`/areas`, `/mr/areas`) | 1 | 1 | 2 | Indexable (`200`) |
| Advocate Profiles (`/advocates/[slug]`: 3 verified advocates) | 3 | 3 | 6 | Indexable (`200`); `8` dummy profile routes return `404 noindex` |
| Practice Pillar Pages (`/practice/[slug]`: 8 practice areas) | 8 | 8 | 16 | Indexable (`200`); `high-court-matters` restricted to Bombay HC Bench at Aurangabad |
| District Hub Pages (`/areas-served/[district]`: 4 districts) | 4 | 4 | 8 | Indexable (`200`) |
| Practice × District Combo Pages (`/[seoSlug]`: 16 pairs) | 16 | 16 | 32 | Indexable (`200`) |
| City / Taluka Location Pages (`/areas-served/[district]/[location]`: 39 locations) | 39 | 39 | 78 | Indexable (`200`); `20` withheld location candidates return `404` |
| Service × Location Matrix (`/practice/[slug]/[location]`: 6 services × 39 locations) | 234 | 234 | 468 | Indexable (`200`); `high-court-matters` & `legal-consultation` excluded |
| Legal Resources Hub (`/legal-resources`, `/mr/legal-resources`) | 1 | 1 | 2 | Indexable (`200`) |
| Legal Topic Pages (`/legal-resources/[topic]`: 26 topics) | 26 | 26 | 52 | Indexable (`200`) |
| Selective Topic × Location Pages (`/legal-resources/[topic]/[location]`: 32 pairs) | 32 | 32 | 64 | Indexable (`200`) |
| **TOTAL SITEMAP-ELIGIBLE PUBLIC URLS** | **371** | **371** | **742** | Verified exact `sitemap.xml` count (`0` orphans, max depth `2`, `0` broken links) |

**Non-Indexable / System / Protected Routes (Excluded from `sitemap.xml`):**
- Redirects (`308`): `11` canonical slug/prefix redirects verified by `audit:mapping` (plus `/en/*` normalization in `proxy.ts`).
- Withheld / Dummy / Invalid Routes (`404 noindex`): `20` withheld candidates, `8` dummy advocate slugs, `404` catch-all routes.
- Phase 9.2 Held Bilingual Previews (`8` IDs): `P9_2-DRAFT-WILLS-SUCCESSION`, `P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS`, `P9_2-EXP-ANCESTRAL-PARTITION`, `P9_2-EXP-7-12-FERFAR`, `P9_2-EXP-AGRI-BOUNDARY`, `P9_2-EXP-CRIMINAL-FIR-BAIL`, `P9_2-EXP-CIVIL-JURISDICTION`, `P9_2-EXP-MARATHI-GLOSSARY` — protected under `/admin/seo/drafts/[draftId]` (`noindex`, `307` -> `/admin/login` unauthenticated).
- Admin Routes (`11` page files): `/admin/login`, `/admin/seo` (+ `authority`, `drafts`, `drafts/[draftId]`, `geo`, `impact`, `local`, `operations`, `opportunities`, `pages`, `queries`, `technical`) + `34` API route files under `/api/*` (`robots.ts` disallows `/api/` and `/admin/`).

---

## 4. Inspection of the `468` Service × Location Pages

Evaluated against `audit:service-location` (`scripts/audit-service-location-pages.mjs`) and `lib/service-location-matrix.ts`:
- **Coverage & Non-Doorway Gate:** `6` applicable practice areas × `39` approved locations = `234` pairs × `2` locales (`468` pages). `high-court-matters` and `legal-consultation` are intentionally excluded to avoid creating unsubstantiated local-court or thin consultation pages across every taluka.
- **Content Differentiation Metrics:** `audit:service-location` passed `0` failures (`maxProseSimilarityEn: 0.6012`, `maxProseSimilarityMr: 0.6046`, `maxFullSimilarityEn: 0.6497`, `maxFullSimilarityMr: 0.6475`; `GEO_AUDIT_METRICS.json` confirms `0` duplicate titles and `0` duplicate descriptions).
- **Performance Defect Found (`evaluateMatrixContentSimilarity`):** While the visible copy passes threshold checks, `lib/indexation-validator.ts:788-836` performs unindexed O(N²) string `Set` Jaccard comparisons (`234 × 233 × 2`) whenever `service-location-matrix.ts` or `app/sitemap.ts` initializes inside a worker process (~`8–12s` per cold worker), causing Vitest timeouts across `28` test files.

---

## 5. Content & Language Scope Audit Baseline

- **Language Scope Ambiguity (Blocker Logged):**
  - Spoken / enquiry languages accurately list `English, Hindi and Marathi` (`lib/office.ts`, JSON-LD `availableLanguage`).
  - Public website routes are strictly `LOCALES = ['en', 'mr']` (`lib/constants.ts:3`), and `lib/seo/coverage-expansion.ts:472-497` (`EXP-REJECT-HINDI-LOCAL-CLONES`) explicitly prohibits creating `/hi` pages without firm confirmation and qualified legal review.
  - **Action Boundary:** Documented as **Decision Needed #1** for Owner; Day 3 will audit EN/MR parity plus Hindi terminology queries (for AI visibility) without fabricating unapproved `/hi` public routes.
- **Open Legal Findings (`13`):** `P16-LEG-001` through `P16-LEG-012` and `P16-PAR-001` remain pending human advocate/owner adjudication; two previews (`P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS`, `P9_2-EXP-MARATHI-GLOSSARY`) remain blocked by semantic parity checks.

---

## 6. SEO, AI Search & UI/UX Inventory Highlights

- **AI Crawler Policy Gap (`app/robots.ts`):** `Claude-SearchBot` and `Claude-User` are missing from `app/robots.ts`, and search/retrieval crawlers (`OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`) are mixed alongside training crawlers (`GPTBot`, `ClaudeBot`, `Claude-Web`, `Google-Extended`, `Applebot-Extended`). Scheduled for Day 5 remediation.
- **Legacy Domain References:** `scripts/audit-page-coverage.mjs`, `scripts/audit-seo-content-quality.mjs`, `scripts/audit-seo-production.mjs`, `scripts/audit-service-location-pages.mjs`, `tests/unit/seo.test.ts`, and `tests/unit/technical-seo.test.ts` retain fallback/mock `'https://shirsathadvocates.in'` host strings (distinct from the intentional security denylist in `lib/seo/llms-manifests.ts`).
- **Stale Auxiliary Audit Scripts:** `scripts/audit-us04-technical-seo.mjs` flags legitimate High Court Aurangabad Bench `areaServed` JSON-LD (`10` false failures) and naive `localhost` substring matches (`4` false-positive `SOURCE_HOST_LEAKAGE` entries on SSRF regexes/warnings). `scripts/audit-us07-geo-entities.mjs` expects `694` URLs instead of `742`, trailing slashes on paths (`trailingSlash: false`), and `knowsAbout.length === 6` (`1794` stale failures).
- **UI/UX Inventory Candidates for Day 2:**
  - `app/global-error.tsx` uses raw inline hex values (`#F7F3EA`, `#171717`, `#7D5F32`, `#6F6A62`) and unstyled `<button>`.
  - Multiple public views (`AdvocateProfile.tsx`, `LegalTopicPage.tsx`, `TopicLocationPage.tsx`, `OfficePreview.tsx`, `app/[locale]/areas/page.tsx`, `app/[locale]/about/page.tsx`, `app/[locale]/practice/[slug]/page.tsx`) still inline ad-hoc `border border-charcoal/14 bg-ivory/40` / `bg-ivory/75` panels instead of shared `SurfaceCard` / `NoticeCallout` primitives.
  - Admin UI minor polish: literal backticks in JSX copy (`app/admin/seo/pages/page.tsx:25`, `app/admin/seo/authority/page.tsx:39-41`) and duplicate `getPageIntelligenceDirectory({ page: 1, pageSize: 200 })` call (`app/admin/seo/pages/page.tsx:8-9`).

---

## 7. Baseline Test, Audit & Security Results (Executed Day 1)

| Check / Command | Baseline Result | Observed Details |
| --- | --- | --- |
| `npm run typecheck` | **PASS (`0`)** | Zero TypeScript errors |
| `npm run lint` | **PASS (`0`)** | Zero ESLint errors |
| `npm audit --json` | **PASS (`0`)** | `0` vulnerabilities across `528` total packages (`65` prod, `427` dev, `105` optional, `22` peer) |
| `npm run audit:seo-production` | **PASS (`0`)** | `742` pages audited against `https://shirsathassociates.in`, `0` failures |
| `npm run audit:mapping` | **PASS (`0`)** | `742` sitemap URLs, `11` redirects, `6` profiles, `86` locations, `32` practice-district, `0` failures |
| `npm run audit:service-location` | **PASS (`0`)** | `468` EN/MR pages (`maxProseSimilarity` `0.6012` EN / `0.6046` MR), `0` failures |
| `npm run audit:court-hierarchy` | **PASS (`0`)** | `223` source files & `742` HTML pages checked, `0` violations |
| `npm run audit:seo-content` | **PASS (`0`)** | `742` pages checked, `20` withheld `404`s verified, `0` failures |
| `npm run audit:final` | **PASS (`0`)** | `742` pages checked, `8` dummy `404`s verified, `0` failures |
| `npm run audit:us12` | **PASS (`0`)** | `742` URLs, `78` citywise pages active, `0` failures |
| `node scripts/audit-us06-compliance.mjs` | **PASS (`0`)** | `742` pages, `0` violations across all severities; `3` intentional `WITHHELD` warnings |
| `node scripts/audit-us08-accessibility.mjs` | **PASS (`0`)** | `743` pages (`742` indexable + `404`), `@axe-core/playwright` `critical: 0`, `high: 0`, `medium: 0`, `low: 0` |
| `node scripts/audit-us09-reliability.mjs` | **PASS (`0`)** | `/api/health` (`200`), Contact `400/403/413/415/429/500/503`, redacted logs, security headers all pass; `/api/ready` `503` warning (local env incomplete) |
| `node scripts/audit-us05-performance.mjs` *(isolated)* | **FAIL (`1`)** | `0` warnings, `0` responsive issues; `1` failure: `INP > 500ms (520ms) on /areas-served/pune/pune [mobile-390-throttled]` |
| `node scripts/audit-us04-technical-seo.mjs` | **FAIL (`1`)** | `0` canonical/hreflang/broken-link/orphan failures across `817` URLs crawled; `10` stale High Court `areaServed` checks + `4` false-positive `SOURCE_HOST_LEAKAGE` flags |
| `node scripts/audit-us07-geo-entities.mjs` | **FAIL (`1`)** | `contactEntityErrors: 0`, `unsupportedEntityClaims: 0`; `1794` stale script checks (`694` count, trailing slash, `knowsAbout === 6`) |
| `npm run test` (Vitest, *isolated*) | **FAIL (`1`)** | `26 passed | 28 failed` files (`228 passed | 29 failed` of `257` tests) — all `29` failed on `5000ms` timeout triggered by O(N²) `evaluateMatrixContentSimilarity` per isolated worker |
| `npm run test:e2e` (Playwright, `6` workers) | **FAIL (`1`)** | `70 passed | 46 skipped | 6 failed` — multi-route `90s`/`150s`/`30s` timeouts under `6`-worker CPU/GTM contention (verified failing `site.spec.ts:421` passes in `27.9s` when run isolated with `1` worker) |
| Runtime Console / Route Probe (`26` routes) | **PASS (`0` JS errors)** | `25` valid routes returned `200`, `0` `pageerror`s, `0` console errors on valid routes, `/admin/seo` redirected `307 -> /admin/login`, `/nonexistent-day1-probe` returned `404` |

*(Note: During the uncalibrated topic×location probe `/legal-resources/ancestral-property-partition/dhule`, Playwright recorded an expected `404` because that pair is not part of the `32` selective topic×location seeds; `0` broken internal links exist across the live `742`-page graph.)*

---

## 8. External Service Dependency Report & Production Blockers

| Dependency | Local Config Status (Presence Only) | Production / Sprint Blocker Status |
| --- | --- | --- |
| **Supabase Auth & PostgreSQL** | `NEXT_PUBLIC_SUPABASE_URL` & `PUBLISHABLE_KEY` configured; `SUPABASE_SERVICE_ROLE_KEY=EMPTY` | **Production Blocker:** `7` SQL migrations validated locally only; production DB migration execution, `seo_admin_users` real reviewer seeding, and PITR backup require owner authorization |
| **Resend Email Transport** | `RESEND_API_KEY`, `CONTACT_EMAIL`, `CONTACT_FROM_EMAIL` set locally, yet `/api/ready` returned `503` (local transport validation incomplete/placeholder) | **Production Blocker:** Verified sender domain DNS (SPF/DKIM) and production `CONTACT_EMAIL=shirsathassociates@gmail.com` delivery smoke test pending authorization |
| **Vercel / Custom Domain / DNS** | `NEXT_PUBLIC_SITE_URL=CONFIGURED`, `NEXT_PUBLIC_ALLOW_INDEXING=CONFIGURED` | **Production Blocker:** Production deployment, apex/`www` DNS & HTTPS redirect verification awaiting owner authorization |
| **Google Search Console & Bing Webmaster** | OAuth/API keys not configured locally | **External Integration Pending:** Search performance telemetry stays honestly `"Unavailable"` until owner authorizes OAuth/API setup |
| **GTM / GA4 (`NEXT_PUBLIC_GTM_ID`)** | `CONFIGURED` locally (`afterInteractive`) | Contributes to headless `waitUntil: 'load'` latency in multi-worker local Playwright runs |
| **Legal Content & Language Scope** | `13` pending findings (`P16-LEG-001..012`, `P16-PAR-001`), `2` parity blockers | **Legal Blocker:** Human advocate + owner adjudication required; Hindi `/hi` route creation held (`EXP-REJECT-HINDI-LOCAL-CLONES`) |

---

## 9. Prioritized 7-Day Implementation Backlog

1. **Day 2 (UI/UX Remediation — P1):** Standardize remaining ad-hoc public card/notice containers onto shared `SurfaceCard` / `NoticeCallout` tokens, upgrade `app/global-error.tsx` styling away from hardcoded raw hex tokens/unstyled button where safe, polish minor Admin JSX backticks/double-fetch, and validate visual layout across `360`, `390`, `768`, `1024`, `1280`, and `1440`px in EN & MR.
2. **Day 3 (Content Audit — P1):** Perform full EN, MR & Hindi-terminology audit across all dictionaries, district/taluka/topic pages, and held drafts; verify firm facts, office `424306`, `+91 7887512383`, `shirsathassociates@gmail.com`, court hierarchy, and natural Marathi legal phrasing; emit `DAY_3_CONTENT_APPROVAL_REPORT.md` without modifying unapproved legal copy.
3. **Day 4 (Technical SEO Hardening — P1):** Normalize legacy `shirsathadvocates.in` fallback/test mock URLs to `https://shirsathassociates.in` (excluding intentional security blocklists), update `audit-us04-technical-seo.mjs` and `audit-us07-geo-entities.mjs` for High Court Aurangabad Bench `areaServed`, non-trailing-slash paths, `742`-URL parity, and accurate `SOURCE_HOST_LEAKAGE` filtering without weakening genuine security checks.
4. **Day 5 (AI Search Discoverability — P1):** Update `app/robots.ts` to add `Claude-SearchBot` and `Claude-User` and separate search/retrieval bots from training crawlers; review `llms.txt` / `llms-full.txt` and entity structure; build a repeatable multilingual (EN, Marathi, Hindi, Roman Marathi) AI Visibility Test Suite under `tests/unit/`.
5. **Day 6 (Full QA & Optimization — P0/P1):** Fix P0 Vitest failure by optimizing `evaluateMatrixContentSimilarity` (`lib/indexation-validator.ts`) from O(N²) `Set` intersection to an inverted shingle index with integer IDs (guaranteeing identical numerical similarity outputs), hoist repeated renders in `ServiceLocationPage.tsx` / `AdvocateProfile.tsx`, reduce mobile throttled INP on `/areas-served/pune/pune` below `500ms` (target `<= 200ms`), eliminate Playwright E2E multi-worker contention timeouts cleanly, and re-run **every** check, audit, unit test, build, and Playwright suite.
6. **Day 7 (Acceptance & Release Readiness — Governance Gate):** Reconcile final verified outputs after last edit, produce complete route/sitemap (`742`)/indexability/content-approval/security/AI-crawler/UI-screenshot/P2-P3/rollback/production-checklist deliverables without executing unauthorized push, deploy, or DB migrations.
