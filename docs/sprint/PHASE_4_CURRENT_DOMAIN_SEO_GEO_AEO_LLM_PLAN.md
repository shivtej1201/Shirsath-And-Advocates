# Phase 4 — Current-Domain SEO, GEO, AEO & LLM Discoverability Optimisation Plan

**Firm:** Shirsath & Associates (`शिरसाठ अँड असोसिएट्स`)  
**Repository:** `F:\Chandansite` (branch `main`, HEAD `b9b927be9f9b569987ecd766624b6690afa007a1`)  
**Active Canonical Production Domain:** `https://shirsath-and-advocates.vercel.app`  
**Deferred Custom Domain (Out of Scope for Phase 4):** `https://shirsathassociates.in`  
**Date:** 2026-12-13  

---

## 1. Executive Strategy & Current-Domain Anchor

Custom domain `shirsathassociates.in` does not yet resolve in public DNS (`Resolve-DnsName shirsathassociates.in` -> non-existent domain). Rather than blocking discoverability work on custom-domain procurement or DNS setup, Phase 4 establishes verified SEO, GEO, AEO, and LLM discoverability on the **actual live production domain** (`https://shirsath-and-advocates.vercel.app`, resolving to `A 64.29.17.67` and `A 216.198.79.67`), while preserving configuration-driven portability (`NEXT_PUBLIC_SITE_URL` -> `VERCEL_PROJECT_PRODUCTION_URL` -> `getSiteUrl()`) for a future zero-rebuild domain cutover.

**Strict Governance Preserved:**
- Zero git commits, pushes, deployments, DNS edits, production SQL migrations, secret exposures, or external emails executed.
- All prior uncommitted workspace changes preserved (`Admin Panel` remains removed at `404 noindex` locally; Phase 2 security hardening preserved).
- All `8` held Phase 9.2 bilingual previews remain unpublished/`noindex` and excluded from the `742`-URL sitemap; all `13` legal review findings (`P16-LEG-001..012`, `P16-PAR-001`) remain `PENDING` Advocate/Owner adjudication.

---

## 2. Verified Current-Domain SEO & AI Baseline

Before edits, live HTTPS probes against `https://shirsath-and-advocates.vercel.app` (`b9b927b`) and local repository checks verified:

- **Health & Readiness (Live):** `GET /api/health` returned `200 {"ok":true,"status":"healthy","environment":"production","commit":"b9b927b"}`. `GET /api/ready` returned `503 {"ok":false,"status":"degraded","checks":{"emailTransport":"configured","databasePersistence":"unconfigured"}}`.
- **Sitemap & Robots (Live):** `GET /robots.txt` (`200`) declared `Sitemap: https://shirsath-and-advocates.vercel.app/sitemap.xml` and allowed Googlebot, Bingbot, and AI search/citation crawlers (`OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, `Applebot`) while disallowing `/api/` and `/admin/`. `GET /sitemap.xml` (`200`) emitted `742` URLs (`100%` on `https://shirsath-and-advocates.vercel.app`, `0` `/admin`, `0` drafts).
- **Live Route & Redirect Verification:** `20/20` sampled EN/MR routes returned `200`, single `H1`, self-canonical + reciprocal `hreflang`, and valid JSON-LD; `6/6` legacy redirects returned single-hop `308`; `2/2` non-existent/withheld routes returned `404 noindex`; `8/8` search and AI bot User-Agents returned `200`.
- **P0 Live Split-Brain Defect Identified & Fixed Locally:** Live `GET /llms.txt` (`24,226 B`) and `GET /llms-full.txt` (`35,075 B`) on `b9b927b` served stale `public/llms*.txt` files whose URLs pointed `100%` to unlaunched `shirsathassociates.in` with **0** `shirsath-and-advocates.vercel.app` URLs. Furthermore, live `/admin/login` still returned `200 noindex` because local Admin Panel removal has not yet been pushed/deployed.

---

## 3. Architecture & Route Taxonomy Inventory

Across the `742` canonical indexable routes (`371` EN + `371` MR; `783` total Next.js static targets compiled including non-sitemap/error/manifest routes):

- **Core & Informational (`14`):** Home (`2`), About (`2`), Advocates Directory (`2`), Practice Areas Hub (`2`), Pimpalner Office (`2`), Contact (`2`), BCI Rule 36 Declaration (`2`).
- **Advocate Profiles (`6`):** `chandan-d-shirsath`, `himanshu-sonawane`, `yugandhara-gadage` (EN + MR).
- **Practice Details (`16`):** `8` approved practice areas (EN + MR), preserving strictly Bombay High Court at Aurangabad on `/practice/high-court-matters`.
- **Geography & Court Hubs (`86`):** Areas Hub (`2`), District Hubs (`8`: Dhule, Nandurbar, Nashik, Pune), Location/Taluka Pages (`78` covering all `39` approved locations).
- **Regional Service Authority Matrices (`500`):** Practice x District (`32`), Service x Location (`468` = `6` matrix services x `39` locations x `2` locales; `high-court-matters` and `legal-consultation` intentionally excluded).
- **Legal Resources (`118`):** Hub (`2`), Approved Legal Topic Guides (`52` = `26` EN + `26` MR), Selective Topic x Location Guides (`64` = `32` EN + `32` MR).
- **Strict Exclusions:** `10` withheld topics (`20` URLs returning `404`), `8` Phase 9.2 previews (unpublished/`noindex`), `/admin/**` (`404 noindex` locally), `/api/**`, legacy redirects (`308`), and `920` raw research rows blocked from doorway page generation.

---

## 4. Workstream A — Technical SEO & Canonical Consistency

- **Canonical & Hreflang Integrity:** Audited `742/742` pages locally via `audit:seo-production` and `audit-us04-technical-seo.mjs` (`816` total URLs crawled: `742` indexable `200`, `26` redirects tested, `7` `404` probes): `0` missing/multiple/mismatched canonicals, `0` trailing-slash canonical leaks, `0` hreflang reciprocity errors, `0` redirect chains on single-hop normalizations (`2` hops remain only for raw double-slash paths like `/about//` and `/en//about` as documented in `audit-us04`), `0` broken internal links, `0` orphan pages (`maxCrawlDepth: 2`).
- **Source Host Hygiene Fix:** `audit-us04` caught `SOURCE_HOST_LEAKAGE` on literal host strings in `lib/seo-intelligence/authority/nap-and-backlinks.ts` (`http://localhost` / `localhost`) and `lib/seo/phase9-production-readiness.ts` (`https://shirsath-and-advocates.vercel.app`). Refactored `nap-and-backlinks.ts` to check `rawOrigin.startsWith('https://')` and `phase9-production-readiness.ts` to import `CURRENT_DEPLOYED_PRODUCTION_ORIGIN` from `lib/constants.ts`. Re-running `audit-us04` passed with `0` critical failures.
- **Metadata Refinements Applied:**
  - `content/en.ts`: Tightened EN home meta description from `164` to `156` decoded chars (explicitly naming Dhule, Nandurbar, Nashik, Pune & Bombay High Court at Aurangabad).
  - `content/mr.ts`: Enriched Marathi `/mr/advocates` (`99` -> `140` raw HTML chars) and `/mr/declaration` (`98` -> `118` chars) descriptions.
  - Remaining optional metadata backlog (`P4-META-002`): ~`20` pre-edit Marathi `Practice_x_District` / location descriptions measured `96-109` chars in historical `ALL_PAGE_SEO_AUDIT.csv` — unique (`0` duplicates), flagged as P3 backlog.

---

## 5. Workstream B — Intent Alignment & Keyword-to-Page Architecture

Verified in `data/search-research-import.json` and `STAGE11_PAGE_OPPORTUNITY_DECISIONS.csv`:
- **`245` bilingual keywords** and **`920` location combinations** map cleanly onto the `742`-URL hierarchy without creating thin doorway pages (`tests/unit/search-research-import.test.ts` & `stages11-12-phase8.test.ts` pass).
- **`20` evaluated opportunity clusters:** `1 CREATE` (`P9_2-DRAFT-WILLS-SUCCESSION`), `7 EXPAND` (including `P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS` + `6` practice/topic enrichments), `4 MERGE`, `5 HOLD`, `3 REJECT`.
- All `8` created/expanded previews remain unpublished until Advocate and Owner sign-off (`P16-LEG-001..012`, `P16-PAR-001` pending).

---

## 6. Workstream C — Local SEO & Four-District Authority

Verified by `audit:mapping`, `audit:service-location`, and `audit:court-hierarchy`:
- **Single Office Fidelity:** Exclusively Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra 424306 (`0` fabricated branch claims across `742` pages). Office hours (`08:00–19:00`, Monday–Sunday) carry verification dependency (`P4-CON-001`).
- **Four-District & 39-Location Mapping:** `audit:service-location` verified `468` pages (`120` Adv. Chandan D. Shirsath across Dhule `48` + Nandurbar `72`; `180` Himanshu Sonawane across Nashik; `168` Yugandhara Gadage across Pune) with `0` advocate leaks, `minWordCountEn: 546`, `minWordCountMr: 484`, `maxProseSimilarityEn: 0.6012`, `maxProseSimilarityMr: 0.6046`, and `0` duplicate fingerprints.
- **Court Hierarchy:** `audit:court-hierarchy` checked `201` source files & `742` built HTML pages with `0` violations (`Taluka Courts -> District Courts -> High Court`).
- **Off-Page NAP Discrepancy (`P4-NAP-001`):** External Justdial snippet retains PIN `424305` vs verified owner PIN `424306`; owner action required outside repo.

---

## 7. Workstream D — GEO, AEO & Entity Graph Optimisation

Verified by `audit-us07-geo-entities.mjs` (`742/742` pages, `0` errors across all `10` checks):
- **Structured Data Graph Emitted & Enhanced:**
  - `WebPage` (`742`), `WebSite` (`2`), `Organization` (`6`), `LegalService` (`678`), `Person` (`668`), `AdministrativeArea` (`636`), `FAQPage` (`664`), `BreadcrumbList` (`740`), `Service` (`710`), `ItemList` (`2`), `ContactPoint` (`2`), `Article` (`116`).
  - **Added in Phase 4:** Structured `contactPoint` (`@type: 'ContactPoint'`, `contactType: 'enquiries'`, `url`, `availableLanguage: ['English', 'Hindi', 'Marathi']`, `hoursAvailable`, `telephone`, `email`) in `lib/entities/entity-jsonld.ts`, plus `image` (`/images/og-default.png`) and `isPartOf` (`#website`) on all `116` `Article` schemas in `lib/seo.ts`.
- **Internal Link Equity Fix Applied:** Added contextual `practice/high-court-matters` links inside Bombay High Court at Aurangabad callout sections (`components/home/OfficePreview.tsx` & `app/[locale]/areas/page.tsx`) while strictly avoiding unsupported cross-district High Court links for Nashik/Pune.

---

## 8. Workstream E — AI & LLM Crawler Access

- **Replaced Split-Brain Static Files with Dynamic App Router Routes:** Deleted `public/llms.txt` and `public/llms-full.txt`; created `app/llms.txt/route.ts` and `app/llms-full.txt/route.ts` (`dynamic = 'force-static'`), powered by `getSiteUrl()` and `isAllowedVercelProductionHost()` in `lib/seo/llms-manifests.ts`.
- **Built Output Verification (`.next/server/app`):**
  - `/llms.txt`: `32,086` bytes (`2,049` words, `264` lines), `214` `https://shirsath-and-advocates.vercel.app` URLs, `0` legacy domain strings.
  - `/llms-full.txt`: `47,940` bytes (`3,105` words, `353` lines), `281` `https://shirsath-and-advocates.vercel.app` URLs, `0` legacy domain strings, includes Q1–Q5 factual/compliance Q&A (`Q5` clarifies single office vs regional court coverage under BCI Rule 36 without triggering compliance filters).
- **Preview Fail-Closed Isolation Verified (`tests/unit/llms-manifests.test.ts`):** Branch/preview `VERCEL_ENV=preview` or `.vercel.app` non-production hosts return HTTP `404` with `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store`.
- **Benchmark & Crawler Policy Updated:** `data/ai-visibility-benchmark.json` (`version: 2026-12-13`, `canonicalOrigin: https://shirsath-and-advocates.vercel.app`, `20` EN/MR/HI/Roman-MR prompts) and `lib/seo/ai-visibility-eval.ts` (`allowedOrigins` restricted to active `expectedOrigin`). See [AI_VISIBILITY_BENCHMARK.md](file:///F:/Chandansite/docs/seo/AI_VISIBILITY_BENCHMARK.md).

---

## 9. Workstream F — Core Web Vitals & Performance Budget Audit

Verified locally via `node scripts/audit-us05-performance.mjs` (`desktop-1280` & `mobile-390-throttled` across `14` representative routes):
- **Static Chunks (`buildChunks`):** `totalJsBytes: 1,426,389`, `totalCssBytes: 79,456`, `totalFontBytes: 676,388` (`18` fonts), largest chunk `chunks/app/[locale]/layout-6dc46ae8fcb699ba.js` (`250,972 B`).
- **Desktop (`14` routes):** `ttfb` `3-13 ms`, `fcp` `104-256 ms`, `lcp` `104-256 ms`, `cls` `0.0001-0.0393`, `inp` `0-40 ms`, `tbt` `0-13 ms`.
- **Mobile Throttled (`14` routes):** `ttfb` `100 ms`, `fcp` `684-1304 ms`, `lcp` `716-2256 ms` (`/` `2232 ms`, `/mr` `2256 ms`), `cls` `0-0.0251`, `inp` `0-56 ms`, `tbt` `212-455 ms` (`/advocates` `455 ms`), `3-4` long tasks/route, Marathi Devanagari font transfer `389,744 B` vs `86,636 B` EN. `0` budget failures.
- **Future Non-Invasive CWV Opportunities (`P4-CWV-001`):** Audit hydration long tasks on `/advocates` and consider self-hosted `next/font/local` weights in a future pass (which would also resolve local Windows Turbopack Google Fonts fetch errors seen in `P4-BLD-001`).
- **Field Telemetry (`CrUX`):** **`NOT VERIFIED`**.

---

## 10. Content & Metadata Refinements + Legal Gate Preservation

- All technical edits (manifest routes, `ContactPoint`/`Article` JSON-LD, High Court internal links, EN home & MR advocates/declaration meta descriptions) preserved factual copy with zero legal conclusions altered.
- **Legal Gate Untouched:** `P9_2-DRAFT-WILLS-SUCCESSION`, `P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS`, and the `6` enrichment specs (`P9_2-EXP-*`) remain `unpublished` and `noindex`. All `13` legal/parity findings (`P16-LEG-001..012`, `P16-PAR-001`) continue to require signed Advocate + Owner adjudication decisions before any publication or wording update.

---

## 11. Post-Final-Edit Implementation & Verification Evidence

All verification runs below executed locally **after** the final code edit (`NEXT_PUBLIC_SITE_URL=https://shirsath-and-advocates.vercel.app`, `VERCEL_ENV=production`):

| Check / Command | Result | Scope & Exact Counts / Notes |
| :--- | :--- | :--- |
| `npm run typecheck` | **PASS** | `tsc --noEmit`, exit `0` |
| `npm run lint` | **PASS** | `eslint .`, exit `0` |
| `npm run test` | **PASS** | `58` test files, `274/274` tests passed (`0` failed, `0` skipped), includes disposable PostgreSQL migration tests & security tests |
| `npm run build` (default Turbopack) | **FAIL (Env)** | Failed in Windows env fetching `next/font/google` stylesheets (`Error: Failed to fetch ... from Google Fonts`); Webpack build used cleanly |
| `npx next build --webpack` | **PASS** | `783/783` static pages generated; static `/llms.txt`, `/llms-full.txt`, `/robots.txt`, `/sitemap.xml` built |
| `npm run audit:court-hierarchy` | **PASS** | `201` source files, `742` built HTML pages, `0` violations |
| `npm run audit:us12` | **PASS** | `742` sitemap URLs, `78` citywise URLs activated, `0` failures |
| `node scripts/audit-geo-and-inventory.mjs` | **PASS** | `742` pages, `260/260` query benchmarks passed, `0` orphans/duplicates, refreshed `SEO_PAGE_INVENTORY.csv` & `docs/SEO_URL_INVENTORY.csv` |
| `npm run audit:seo-production` | **PASS** | `742` pages audited against `https://shirsath-and-advocates.vercel.app`, `0` critical failures |
| `node scripts/audit-us04-technical-seo.mjs` | **PASS** | `816` crawled URLs (`742` indexable), `0` canonical/hreflang/sitemap/robots/link/host-leakage failures |
| `node scripts/audit-us06-compliance.mjs` | **PASS** | `742` pages, `0` violations, `3` expected `WITHHELD` notices |
| `node scripts/audit-us07-geo-entities.mjs` | **PASS** | `742` pages, `0` entity/schema/origin errors |
| `node scripts/audit-us05-performance.mjs` | **PASS** | `14` desktop + `14` mobile throttled routes, `0` failures |
| `node scripts/audit-us08-accessibility.mjs` | **PASS** | `743` pages audited, `0` critical/high/medium/low issues |
| `npm run audit:mapping` | **PASS** | `742` sitemap URLs, `11` redirects, `86` location URLs, `32` practice-district URLs, `0` failures |
| `npm run audit:service-location` | **PASS** | `468` pages verified, `minWordCountEn: 546`, `minWordCountMr: 484`, `0` critical failures |
| `npm run audit:seo-content` | **PASS** | `742` indexable pages, `20` withheld `404` routes verified, `0` critical failures |
| `npm run audit:final` | **PASS** | `742` sitemap URLs, `8` dummy routes `404`, `0` critical failures |
| `npx playwright test --workers=2 --reporter=list` | **PASS** | `120` total: `74 passed` (`54` `desktop-chromium` + `20` `mobile-chromium`), `46 skipped` by viewport config (`6` mobile specs on desktop, `40` desktop specs on mobile), `0` failed |

---

## 12. Live Deployment Gap & Unpushed Workspace Reality

Until separate **Git Push** + **Vercel Deployment** authorizations are executed:
- Live `https://shirsath-and-advocates.vercel.app` still runs `b9b927b`:
  - `/llms.txt` and `/llms-full.txt` still serve stale `shirsathassociates.in` links.
  - `/admin/login` still serves `200 noindex` rather than `404 noindex`.
  - `/api/ready` returns `503 databasePersistence: unconfigured`.
- **Important:** Pushing and deploying current workspace changes **requires owner review** of the existing prior uncommitted Admin Panel removal & Phase 2 hardening diffs alongside Phase 4 edits (zero files staged or committed here).

---

## 13. External Verification Runbook (`NOT VERIFIED` Items)

Execute manually only after owner-authorized deployment:
1. **Live Manifests & Admin Removal Check:** Fetch live `/llms.txt`, `/llms-full.txt`, and `/admin/login` on `https://shirsath-and-advocates.vercel.app` and verify `200` current-domain manifests + `404 noindex` on `/admin/login`.
2. **Search Consoles (Optional Interim Step vs Custom-Domain Launch):** Connect Google Search Console / Bing Webmaster only if tracking interim performance on `shirsath-and-advocates.vercel.app`, remembering custom-domain cutover later requires Change of Address.
3. **CrUX & Core Web Vitals:** Monitor Google Search Console Core Web Vitals / PageSpeed Insights field data once real search impressions accrue.
4. **Live AI Search Engines:** Run all `20` prompts in [AI_VISIBILITY_BENCHMARK.md](file:///F:/Chandansite/docs/seo/AI_VISIBILITY_BENCHMARK.md) in ChatGPT Search, Claude Search, and Perplexity, recording raw outputs with `evaluateAiVisibilityBenchmarkResponse()`.

---

## 14. Risk Register & Guardrails

- **Shared `.vercel.app` Authority Ceiling:** While search engines and AI search bots can crawl `https://shirsath-and-advocates.vercel.app`, long-term firm brand authority and Resend domain verification remain constrained until the firm launches `shirsathassociates.in`.
- **Pre-Deploy Build Check on Vercel:** Confirm Vercel Linux production builds cleanly with `next build` (no Windows Google Fonts fetch restriction observed locally on Turbopack).
- **Secrets & Compromised Key:** Previously exposed Resend API key remains revoked/excluded from use; do not push or reuse `.env.local` values.
- **Compliance Lock:** Zero testimonials, rankings, fees, or unapproved practice/court claims permitted anywhere in metadata, JSON-LD, or manifests.

---

## 15. Deliverable Index

1. Master Plan (this document): [PHASE_4_CURRENT_DOMAIN_SEO_GEO_AEO_LLM_PLAN.md](file:///F:/Chandansite/docs/sprint/PHASE_4_CURRENT_DOMAIN_SEO_GEO_AEO_LLM_PLAN.md)
2. Visibility Baseline: [CURRENT_DOMAIN_VISIBILITY_BASELINE.md](file:///F:/Chandansite/docs/seo/CURRENT_DOMAIN_VISIBILITY_BASELINE.md)
3. Prioritized Issue Register: [SEO_GEO_AEO_ISSUE_REGISTER.csv](file:///F:/Chandansite/docs/seo/SEO_GEO_AEO_ISSUE_REGISTER.csv)
4. AI Search Benchmark: [AI_VISIBILITY_BENCHMARK.md](file:///F:/Chandansite/docs/seo/AI_VISIBILITY_BENCHMARK.md)
5. Future Migration Runbook: [FUTURE_DOMAIN_MIGRATION_NOTES.md](file:///F:/Chandansite/docs/seo/FUTURE_DOMAIN_MIGRATION_NOTES.md)

---

## 16. Release Gate & Recommendation

**Recommendation:** **`CONDITIONAL GO`** for **Controlled Git Staging/Commit Review -> Authorized Push -> Vercel Production Redeployment on `https://shirsath-and-advocates.vercel.app`** — **strictly for current-domain technical/SEO/AI manifest alignment**, with explicit separation from:

1. **Git Staging & Push Authorization (Owner Review Required):** Stage and commit accumulated workspace diffs cleanly (`Admin removal`, `Phase 2 hardening`, `Phase 4 current-domain SEO/GEO/AEO/LLM changes`) after owner inspection; zero secret leakage found.
2. **Vercel Production Redeployment (`shirsath-and-advocates.vercel.app`):** Resolves the live P0 `/llms.txt` / `/llms-full.txt` origin split-brain defect and deploys Admin Panel `404` removal + JSON-LD + High Court internal links. *(Note: `/api/ready` contact-form DB persistence and Resend production key rotation remain separate external ops blockers unless configured before or alongside deploy.)*
3. **Legal Content Publication (`HOLD / NO-GO` until Adjudicated):** All `8` Phase 9.2 previews and `13` pending findings (`P16-LEG-001..012`, `P16-PAR-001`) stay unpublished until signed Advocate + Owner approval.
4. **Custom Domain Migration (`DEFERRED` by Strategy):** `https://shirsathassociates.in` cutover remains a dedicated future phase per [FUTURE_DOMAIN_MIGRATION_NOTES.md](file:///F:/Chandansite/docs/seo/FUTURE_DOMAIN_MIGRATION_NOTES.md).
