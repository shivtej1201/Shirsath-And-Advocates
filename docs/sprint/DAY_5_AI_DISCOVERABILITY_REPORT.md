# DAY 5 — AI SEARCH DISCOVERABILITY, BENCHMARK & CORE WEB VITALS REPORT

**Project:** Shirsath & Associates (`Shirsath-And-Advocates`)  
**Canonical Origin:** `https://shirsathassociates.in`  
**Branch / Base Commit:** `main` @ `b34d708` (local sprint changes remain uncommitted; no Git push, Vercel deploy, DNS edit, production Supabase migration, or draft publication performed)  
**Scope:** ChatGPT Search & Claude Search accessibility (`robots.txt`, proxy/headers, canonical host, separated training controls), entity/structure/internal-link review, optional `llms.txt` / `llms-full.txt` evaluation, repeatable EN/MR/HI/Roman-MR AI visibility benchmark, Core Web Vitals (`US-05`) measurement & safe asset optimizations.

---

## 1. Executive Summary

- **Public Indexable Footprints Unchanged:** **742** canonical URLs in `/sitemap.xml` (`13` route families across English & Marathi; `/api/` and `/admin/` excluded; all Phase 16–20 held drafts/enrichments remain unpublished).
- **AI Search Crawler Accessibility (`64/64` Live Checks Passed):** Probed `8` User-Agents (`OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `GPTBot`, `ClaudeBot`, `Googlebot`) across `7` public routes and `1` admin route on production-origin `next start`:
  - **56/56** public requests returned HTTP `200`, `<title>`, `application/ld+json`, canonical `https://shirsathassociates.in...`, empty `X-Robots-Tag`, and `Cache-Control: s-maxage=31536000`.
  - **8/8** admin requests (`/admin/seo/drafts`) returned HTTP `307` -> `/admin/login` with `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store, max-age=0`.
- **Training vs. Search Crawler Separation Verified:** [`lib/seo/ai-crawler-policy.ts`](../../lib/seo/ai-crawler-policy.ts) and [`app/robots.ts`](../../app/robots.ts) separate `AI_SEARCH_CRAWLERS` (`OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, `Applebot`) from `AI_TRAINING_CRAWLERS` (`GPTBot`, `ClaudeBot`, `Claude-Web`, `Google-Extended`, `Applebot-Extended`). Enabling `BLOCK_AI_TRAINING_CRAWLERS=true` disallows training bots at `/` while preserving full search-retrieval access.
- **Defects Found & Fixed on Day 5:**
  1. **Cross-Domain AI Citation Validation Bug ([`lib/seo/ai-visibility-eval.ts`](../../lib/seo/ai-visibility-eval.ts)):** `evaluateAiVisibilityResponse()` previously parsed `citedUrls` via `new URL(raw, siteOrigin).pathname` without verifying `parsed.origin`, allowing deprecated-domain URLs like `https://shirsathadvocates.in/office` or external third-party URLs with matching pathnames to falsely score `citationPointsToCorrectPage = true`. Restricted path matching to `allowedOrigins = new Set([expectedOrigin, 'https://shirsathassociates.in'])`.
  2. **Oversized Advocate Portrait Requests ([`app/[locale]/advocates/page.tsx`](../../app/%5Blocale%5D/advocates/page.tsx) & [`components/advocate/AdvocateProfile.tsx`](../../components/advocate/AdvocateProfile.tsx)):** Added `sizes="224px"` to `/advocates` card portraits (previously missing `sizes`, causing `512x640` / `w=1080` transfers -> reduced to `223x279`, saving `4,924 B` / ~62% of portrait bytes on `/advocates`) and constrained `AdvocateProfile.tsx` to `sizes="(max-width: 432px) calc(100vw - 48px), 384px"` inside its `max-w-sm` (`384px`) wrapper.
  3. **Expanded Repeatable Multilingual Benchmark Coverage ([`tests/unit/day5-ai-search-and-cwv.test.ts`](../../tests/unit/day5-ai-search-and-cwv.test.ts)):** Added deterministic evaluator coverage across all `20` EN/MR/HI/Roman-MR prompts plus adversarial Hindi (`AIV-HI-02`) and Roman Marathi (`AIV-RM-04`) hallucination checks.
- **Pre-Deployment Honesty Boundary:** Local checks do **not** test live Vercel Edge/WAF bot mitigation, live Cloudflare/DNS edge redirects, or ungrounded live answers from ChatGPT Search / Claude Search post-launch (those remain in Pending Production Verification). No guarantee of rankings or AI recommendation placement is made or implied.

---

## 2. ChatGPT Search & Claude Search Accessibility Audit

### 2.1 `robots.txt` Policy & Separation Controls
- Verified `GET /robots.txt` (`200 OK`, `text/plain`, `gzip`, `Cache-Control: public, max-age=0, must-revalidate`):
  - **Standard Search:** `*`, `Googlebot`, `Bingbot` -> `Allow: /`, `Disallow: /api/`, `/admin/`.
  - **AI Search & Live User Retrieval (`AI_SEARCH_CRAWLERS`):** `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, `Applebot` -> `Allow: /`, `Disallow: /api/`, `/admin/` (preserved even when `BLOCK_AI_TRAINING_CRAWLERS=true`).
  - **AI Model Training (`AI_TRAINING_CRAWLERS`):** `GPTBot`, `ClaudeBot`, `Claude-Web`, `Google-Extended`, `Applebot-Extended` -> `Allow: /`, `Disallow: /api/`, `/admin/` by default, independently toggleable to `Disallow: /` via `BLOCK_AI_TRAINING_CRAWLERS=true`.
  - **Sitemap Pointer:** `Sitemap: https://shirsathassociates.in/sitemap.xml`.

### 2.2 Live User-Agent Probe Results (`day5_ai_probe.mjs`)
- **Crawlers Tested (`8`):** `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `GPTBot`, `ClaudeBot`, `Googlebot`.
- **Routes Tested (`8`):** `/`, `/mr`, `/office`, `/advocates/chandan-d-shirsath`, `/practice/property-law/sakri`, `/criminal-lawyers-in-dhule`, `/legal-resources/property-mutation-and-land-records`, `/admin/seo/drafts`.
- **Result (`64/64` Pass):** Zero User-Agent blocks, zero unintended `X-Robots-Tag: noindex` headers on public pages, SSR HTML (`95 KB`–`247 KB`) with full `<title>`, self-canonical `https://shirsathassociates.in...`, and server-rendered `application/ld+json` delivered on initial HTML without requiring JS execution.
- **Server / Proxy / Edge Restrictions:**
  - Inspected `proxy.ts`, `next.config.ts`, `vercel.json`, and `app/api/health/route.ts`: no User-Agent blocking, no bot interstitials, `/llms.txt` and `/llms-full.txt` bypass locale rewriting in `proxy.ts`, and `vercel.json` only defines internal authenticated SEO cron routes.
  - **Production Action Needed Post-Deploy:** Verify in Vercel Dashboard / WAF that Attack Challenge Mode, rate-limiting rules, or CDN Bot Fight rules do not challenge `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, or `Claude-User`, and confirm HTTP / apex/`www` single-hop `308` canonicalization to `https://shirsathassociates.in`.

---

## 3. Factual Entity Consistency, Page Structure, Legal Resources & Optional `llms.txt`

### 3.1 Entity Consistency & Structure (`US-07` & `US-04`)
- **US-07 Entity Audit (`audit-us07-geo-entities.mjs`):** `PASS` across **742** indexable EN/MR pages (`WebPage: 742`, `WebSite: 2`, `Organization: 6`, `LegalService: 678`, `Person: 668`, `AdministrativeArea: 636`, `FAQPage: 664`, `BreadcrumbList: 740`, `ContactPoint: 2`, `Service: 710`, `ItemList: 2`, `Article: 116`). `0` canonical, entity-identity, location, service, contact, `sameAs`, language, origin, duplicate-entity, or unsupported-claim errors (`3` expected `WITHHELD` notices for omitted Bar Council enrolment details, unconfigured Maps URL, and shared placeholder media).
- **US-04 Technical SEO Crawl (`audit-us04-technical-seo.mjs`):** `816` crawled, `742` indexable/sitemap URLs (`depth_0: 2`, `depth_1: 62`, `depth_2: 678`), `0` canonical/hreflang/sitemap/robots/broken-link/orphan failures.
- **Factual Legal Information & Internal Links:** Verified across [`components/seo/LegalResourcesHubPage.tsx`](../../components/seo/LegalResourcesHubPage.tsx), [`components/seo/LegalTopicPage.tsx`](../../components/seo/LegalTopicPage.tsx), [`components/seo/ServiceLocationPage.tsx`](../../components/seo/ServiceLocationPage.tsx), [`components/home/PracticeOverview.tsx`](../../components/home/PracticeOverview.tsx), [`components/home/OfficePreview.tsx`](../../components/home/OfficePreview.tsx), and [`components/layout/Footer.tsx`](../../components/layout/Footer.tsx). Noticeable factual extraction blocks include `EntityQuickFacts`, `AuthoritativeSources` (`bombayhighcourt.nic.in`, `services.ecourts.gov.in`, `*.dcourts.gov.in`, `indiacode.nic.in`, `bhulekh.mahabhumi.gov.in`), `Direct Legal Reference Summary` (`NoticeCallout`), court hierarchy clarification, and single Pimpalner office attribution (`424306`).

### 3.2 Optional `llms.txt` & `llms-full.txt` Review
- Inspected `public/llms.txt` (`200 OK`, `29,518 B`, `Cache-Control: public, max-age=0`) and `public/llms-full.txt` (`200 OK`, `44,183 B`, `Cache-Control: public, max-age=0`), validated via [`tests/unit/llms-manifests.test.ts`](../../tests/unit/llms-manifests.test.ts) and [`tests/unit/geo-ai-discoverability.test.ts`](../../tests/unit/geo-ai-discoverability.test.ts).
- Positioned explicitly as optional supplementary resources (`"This file supplements standard crawling and is not a Google Search ranking signal. Consult the canonical sitemap for all 742 indexable URLs"`), listing accurate single Pimpalner address, `+91 7887512383`, `shirsathassociates@gmail.com`, 4-district counsel isolation, 26 topic guides, 32 selective local guides, and all 39 approved city/taluka URLs with zero `localhost`, `.vercel.app`, or `shirsathadvocates.in` leaks.

---

## 4. Repeatable Multilingual AI Visibility Benchmark

- **Benchmark Asset:** [`data/ai-visibility-benchmark.json`](../../data/ai-visibility-benchmark.json) (**20 prompts**: `5 EN`, `5 MR`, `5 HI`, `5 Roman-MR`), evaluated by [`evaluateAiVisibilityResponse()`](../../lib/seo/ai-visibility-eval.ts) and verified automatically in [`tests/unit/ai-visibility-benchmark.test.ts`](../../tests/unit/ai-visibility-benchmark.test.ts) and [`tests/unit/day5-ai-search-and-cwv.test.ts`](../../tests/unit/day5-ai-search-and-cwv.test.ts).
- **Criteria Tracked Per Prompt:**
  1. Firm mentioned (`Shirsath & Associates` / `शिरसाठ अँड असोसिएट्स`)
  2. Correct regional advocate identified (`Adv. Chandan D. Shirsath` -> Dhule/Nandurbar; `Adv. Himanshu Sonawane` -> Nashik; `Adv. Yugandhara Gadage` -> Pune)
  3. Office address accuracy (`Pimpalner`, `Sakri`, `424306` required when `requireSingleOfficePimpalner: true`)
  4. District / location accuracy
  5. Canonical URL citation accuracy (must match `shirsathassociates.in` or configured site origin — cross-domain citations now fail)
  6. Competitor intrusion check (`competitorsAppeared`)
  7. Hallucination check (`WRONG_BRAND_SHIRSATH_AND_ADVOCATES`, `DEPRECATED_DOMAIN_SHIRSATHADVOCATES`, `PROHIBITED_WORD_CHAMBER`, `FABRICATED_BRANCH_OFFICE`, `PROMOTIONAL_SUPERLATIVE_OR_GUARANTEE`, `STALE_OFFICE_PIN_424001`, `STALE_HOURS_0930`, `WRONG_DISTRICT_ADVOCATE_ASSIGNMENT`, `MISSING_OR_MISMATCHED_CANONICAL_CITATION`)

| Bucket | IDs | Target Focus / Advocates Tested | Automated Grounded Eval | Automated Hallucination / Mismatch Detection |
| :--- | :--- | :--- | :---: | :---: |
| English (`en`) | `AIV-EN-01`..`05` | Single office Pimpalner, Sakri/Dhule/Nandurbar/Nashik/Pune advocacy & canonical URLs | `5/5` PASS | Verified (`AIV-EN-01` tested) |
| Marathi (`mr`) | `AIV-MR-01`..`05` | Marathi property/divorce/office/regional prompts + district counsel isolation | `5/5` PASS | Verified (`AIV-MR-04` tested) |
| Hindi (`hi`) | `AIV-HI-01`..`05` | Dhule/Sakri property, Pimpalner office verification, Nandurbar bail, Nashik civil, High Court Aurangabad | `5/5` PASS | Verified (`AIV-HI-02` adversarial fails all flags) |
| Roman Marathi (`roman_mr`) | `AIV-RM-01`..`05` | `vadiloparjit jamin vatni 7/12 ferfar`, Shahada civil, Pimpalner contact, Nashik bail, Pune family | `5/5` PASS | Verified (`AIV-RM-04` branch/counsel/citation fail) |

- **Live External Engine Baseline Status:** **NOT RUN LOCALLY** (no production domain live deploy / external ChatGPT Search / Claude Search live web query executed pre-deployment). Post-deployment, execute all `20` prompts against live ChatGPT Search and Claude Search and log observed citations/competitors/errors using `evaluateAiVisibilityResponse()`.

---

## 5. Core Web Vitals (`US-05`) & Asset / Rendering / Bundle / Caching Optimization

### 5.1 Optimizations Evaluated & Applied
- **Responsive Image Sizing (`sizes`):**
  - [`app/[locale]/advocates/page.tsx`](../../app/%5Blocale%5D/advocates/page.tsx): Added `sizes="224px"` matching the `max-w-[14rem]` portrait frame. Measured via `US-05` `mediaAudit` before/after: `/advocates` card portraits dropped from `naturalWidth: 512` (`w=1080` srcset candidate) to `naturalWidth: 223`, reducing image transfer on `/advocates` from `78,251 B` to `73,327 B`.
  - [`components/advocate/AdvocateProfile.tsx`](../../components/advocate/AdvocateProfile.tsx): Tightened `sizes` from `(max-width: 1024px) 100vw, 384px` to `(max-width: 432px) calc(100vw - 48px), 384px` matching `max-w-sm` (`naturalWidth: 384x480` on desktop verified).
- **LCP Preload & Format Pipeline Verified:**
  - [`app/[locale]/page.tsx`](../../app/%5Blocale%5D/page.tsx) emits `<link rel="preload" href="/images/hero-emblem-bg.webp" as="image" type="image/webp" fetchPriority="high"/>` for the hero background emblem, plus Next `priority` preload for Header brand logo (`/logo/shirsath-associates-logo.webp`).
  - `/_next/image` negotiates `image/avif` (`6,097 B`–`7,689 B` for placeholder media) and `image/webp`.
- **Fonts & Rendering Discipline Verified:**
  - `app/[locale]/layout.tsx` attaches `Noto_Serif_Devanagari` and `Noto_Sans_Devanagari` CSS variables conditionally only for `locale === 'mr'`, keeping English route font payloads at `86,636 B` (`2` `.woff2` files: `Cormorant Garamond` + `Inter`), while Marathi routes load Devanagari slices (`389,744 B`, `display: 'swap'` with `next/font` fallback metrics).
  - `.hero-rise` CSS transition starts at `opacity: 0.92` (`app/globals.css`), preventing initial invisible-text LCP stalls.
- **Bundles & Caching Verified:**
  - Compiled static assets (`buildChunks`): `totalJsBytes: 1,878,059 B`, `totalCssBytes: 86,097 B`, `totalFontBytes: 676,388 B`, largest route chunk `chunks/app/[locale]/layout-*.js` (`250,972 B` raw; page-level compressed transfer `~268–270 KB` JS desktop / `~221–265 KB` mobile).
  - Response compression & cache headers verified (`compressionAudit` + `day5_headers_probe.mjs`):
    - SSG HTML (`/`, `/mr`): `gzip`, `Cache-Control: s-maxage=31536000`
    - `/robots.txt` & `/sitemap.xml`: `gzip`, `Cache-Control: public, max-age=0, must-revalidate`
    - `/llms.txt` & `/llms-full.txt`: `gzip`, `Cache-Control: public, max-age=0`
    - `/images/*`, `/logo/*`, `/favicon/*`: `Cache-Control: public, max-age=604800, stale-while-revalidate=86400`
    - `/_next/image?...`: `image/avif`, `Cache-Control: public, max-age=604800, must-revalidate`

### 5.2 Measured Post-Edit Core Web Vitals (`audit-us05-performance.mjs`)
All **14** routes passed both Desktop (`1280px`) and Throttled Mobile (`390px`, `1.6 Mbps`, `100ms` RTT, `4x` CPU throttle) with **`0` warnings**, **`0` failures**, and **`0` responsive overflow issues** (`320px–1440px`):

| Route | Desktop TTFB / LCP (ms) | Desktop CLS / INP | Mobile Throttled FCP / LCP (ms) | Mobile Throttled CLS / INP |
| :--- | :---: | :---: | :---: | :---: |
| `/` | `19` / `640` | `0.0001` / `32` | `1072` / `2360` | `0` / `104` |
| `/mr` | `9` / `260` | `0.0393` / `32` | `1404` / `2308` | `0` / `112` |
| `/about` | `15` / `188` | `0.0001` / `24` | `860` / `860` | `0` / `24` |
| `/advocates` | `5` / `116` | `0.0001` / `0` | `804` / `804` | `0` / `24` |
| `/advocates/chandan-d-shirsath` | `5` / `136` | `0.0001` / `0` | `808` / `808` | `0` / `16` |
| `/areas-served/pune/pune` | `14` / `136` | `0.0063` / `0` | `944` / `944` | `0` / `24` |
| `/practice` | `5` / `116` | `0.0001` / `0` | `836` / `836` | `0` / `16` |
| `/practice/criminal-law` | `6` / `120` | `0.0001` / `0` | `824` / `824` | `0` / `24` |
| `/criminal-lawyers-in-dhule` | `5` / `116` | `0.0091` / `0` | `880` / `880` | `0` / `16` |
| `/mr/criminal-lawyers-in-dhule` | `4` / `188` | `0.0001` / `0` | `1156` / `1156` | `0` / `16` |
| `/areas-served/dhule` | `5` / `116` | `0.0001` / `0` | `844` / `844` | `0.0251` / `24` |
| `/office` | `5` / `144` | `0.0001` / `16` | `852` / `852` | `0` / `24` |
| `/contact` | `6` / `124` | `0.0002` / `0` | `912` / `912` | `0` / `24` |
| `/declaration` | `13` / `112` | `0.0204` / `0` | `868` / `868` | `0` / `16` |

---

## 6. Post-Final-Edit Verification Results

All checks below ran cleanly after the final code edit (`lib/seo/ai-visibility-eval.ts`, `app/[locale]/advocates/page.tsx`, `components/advocate/AdvocateProfile.tsx`, `tests/unit/day5-ai-search-and-cwv.test.ts`):

| Command / Check | Result | Verified Scope / Notes |
| :--- | :---: | :--- |
| `npx tsc --noEmit --incremental false` | **PASS (`0`)** | Zero TypeScript errors |
| `npx eslint .` | **PASS (`0`)** | Zero ESLint errors |
| `npm run test` (`vitest run`) | **PASS (`0`)** | **56/56** files, **264/264** tests (`26.94s`; includes disposable PostgreSQL test) |
| `npx next build --webpack` (`NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in`, `VERCEL_ENV=production`) | **PASS (`0`)** | **781/781** static/SSG pages + `/robots.txt` + `/sitemap.xml` |
| `day5_ai_probe.mjs` | **PASS (`0`)** | **64/64** bot checks (`56/56` public `200`, `8/8` admin `307` `noindex`), `742` sitemap `<loc>` URLs |
| `node scripts/audit-us05-performance.mjs` | **PASS (`0`)** | **14** desktop + **14** throttled mobile routes, `0` warnings, `0` failures, `0` responsive overflows |
| `node scripts/audit-us04-technical-seo.mjs` | **PASS (`0`)** | `816` crawled, `742` indexable/sitemap URLs, `0` canonical/hreflang/broken-link/orphan failures |
| `node scripts/audit-us07-geo-entities.mjs` | **PASS (`0`)** | `742` pages audited, `0` entity/claim errors (`3` expected `WITHHELD` warnings) |
| `npm run audit:seo-production` | **PASS (`0`)** | `742` pages, `0` critical failures |
| `npm run audit:mapping` | **PASS (`0`)** | `742` sitemap URLs, `11` redirects, `6` profiles, `86` locations, `32` practice-district, `7` direct connect |
| `npm run audit:service-location` | **PASS (`0`)** | `468/468` EN/MR pages verified (`maxProseSimilarityEn: 0.6012`, `Mr: 0.6046`, `0` failures) |
| `npm run audit:court-hierarchy` | **PASS (`0`)** | `226` source files, `742` built HTML pages, `0` violations |
| `npm run audit:seo-content` | **PASS (`0`)** | `742` pages, `20` withheld `404`s verified, `0` failures |
| `npm run audit:final` | **PASS (`0`)** | `742` sitemap URLs, `8` dummy `404`s verified, `0` failures |
| `npm run audit:us12` | **PASS (`0`)** | `78` city-wise pages verified, `0` failures |
| `npm run test:e2e` | **PASS (`0`)** | **76 passed**, **46 skipped** (viewport-scoped desktop/mobile pairs), `0` failed (`3.1m`) |

---

## 7. Risks, Blockers & Next Steps (Day 6 Readiness)

1. **External Pre-Deployment Boundary (Pending Owner Action):** Production Vercel deployment, DNS verification, Vercel WAF/bot rule checks for `OAI-SearchBot`/`Claude-SearchBot`/`Claude-User`, live ChatGPT Search / Claude Search post-deploy testing, Resend domain auth, and production Supabase migrations remain unexecuted locally and require explicit authorization.
2. **Held Content Governance (`15` Items):** Phase 16–20 bilingual legal drafts/enrichments (`8` preview IDs) and content-parity blockers remain protected under `/admin/seo/drafts/*` (`307` -> `/admin/login`, `noindex, nofollow`) pending advocate/owner sign-off.
3. **Marathi Initial Font Payload (`389,744 B`) & Desktop `/` CLS (`0.0393` on `/mr`):** Both remain well inside Good CWV bounds (`CLS <= 0.1`, mobile LCP `2308ms <= 2500ms`), but represent a low-priority `P2` candidate if Marathi-first webfont subsetting is desired later without degrading matra rendering.
4. **Proceed to Day 6:** Reconcile [`docs/sprint/DAY_6_QA_AND_OPTIMIZATION_REPORT.md`](./DAY_6_QA_AND_OPTIMIZATION_REPORT.md) (or re-execute Day 6 full QA/security/dependency/link/route-parity regression cleanly against the latest Day 5 state before moving to Day 7).
