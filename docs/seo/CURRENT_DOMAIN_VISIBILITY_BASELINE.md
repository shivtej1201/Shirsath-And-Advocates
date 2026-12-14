# Current-Domain SEO, GEO, AEO & LLM Visibility Baseline

**Firm:** Shirsath & Associates (`शिरसाठ अँड असोसिएट्स`)  
**Repository:** `F:\Chandansite` (branch `main`, HEAD `b9b927be9f9b569987ecd766624b6690afa007a1`)  
**Active Canonical Production Domain:** `https://shirsath-and-advocates.vercel.app`  
**Deferred Custom Domain (Out of Scope / Future Cutover):** `https://shirsathassociates.in`  
**Baseline Date:** 2026-12-13  

---

## 1. Stage A Baseline Summary (Live Deployment vs. Local Build vs. External Consoles)

This baseline strictly separates **(A) Live Deployed Host Verification (`b9b927b`)**, **(B) Local Workspace Verification After Phase 4/5 Technical Fixes**, and **(C) External Search/Telemetry Platforms (`NOT VERIFIED`)**.

| Metric / Signal | Status | Verified Finding / Measurement | Verification Source |
| :--- | :--- | :--- | :--- |
| Live Deployed Origin DNS | Verified (Live DNS) | `shirsath-and-advocates.vercel.app` -> `A 64.29.17.67`, `A 216.198.79.67` | `Resolve-DnsName` |
| Deferred Custom Domain DNS | Verified (Live DNS) | `shirsathassociates.in` -> `Non-existent domain` | `Resolve-DnsName` |
| Live Health & Readiness (`/api/health`, `/api/ready`) | Verified (Live HTTPS) | `/api/health` -> `200` (`commit: b9b927b`); `/api/ready` -> `503 degraded` (`emailTransport: "configured"`, `databasePersistence: "unconfigured"`) | Live `GET` probes |
| Total Submitted Sitemap URLs (`/sitemap.xml`) | Verified (Live & Local) | **`742`** canonical URLs (`371` EN + `371` MR); `0` `/admin`, `0` drafts | Live `GET /sitemap.xml` + `audit:seo-production` |
| Live `robots.txt` (`/robots.txt`) | Verified (Live HTTPS) | `200 OK`; declares `Sitemap: https://shirsath-and-advocates.vercel.app/sitemap.xml`; allows search + AI search/retrieval bots separately from training policies; disallows `/api/` and `/admin/` | Live `GET /robots.txt` |
| Live `/llms.txt` & `/llms-full.txt` (`b9b927b`) | **P0 Drift on Live -> Fixed Locally** | Live `b9b927b` served stale `public/llms*.txt` (`24,226 B` / `35,075 B`) with **0** `shirsath-and-advocates.vercel.app` URLs (`100%` `shirsathassociates.in`). Locally replaced by static App Router routes `app/llms.txt/route.ts` (`32,086 B`, `214` active URLs) and `app/llms-full.txt/route.ts` (`47,940 B`, `281` active URLs, `0` legacy domain strings). | Live `fetch` vs `.next/server/app/llms*.txt.body` |
| Google Indexed URLs, Submission Status, Impressions, Clicks, CTR, Position, Top Queries | **NOT VERIFIED** | Google Search Console OAuth/API credentials (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) are unconfigured, Admin OAuth routes return `503 ADMIN_PANEL_DISABLED`, and live GSC property telemetry is absent (`STAGE12_SEARCH_PERFORMANCE_BASELINE.csv`). **Never assumed indexed from sitemap count.** | `STAGE12_SEARCH_PERFORMANCE_BASELINE.csv` + `/api/seo/providers` |
| Bing Indexed Pages, Impressions, Clicks, Queries | **NOT VERIFIED** | `BING_WEBMASTER_API_KEY` is unconfigured and Bing Webmaster Portal telemetry is unavailable. | `STAGE12_PROVIDER_CONNECTIVITY_REPORT.csv` |
| CrUX Real-User Core Web Vitals | **NOT VERIFIED** | No CrUX API token or public field dataset accessed; only local Chromium lab telemetry is verified below. | Lab audit separation |
| Canonical Consistency & Hreflang Reciprocity | Verified (Live & Local) | `0` missing, duplicate, or mismatched canonicals; `0` trailing-slash canonicals; `0` hreflang errors across `742/742` pages (`en-IN`, `mr-IN`, `x-default`). | `audit:seo-production`, `audit-us04` |
| Crawl Errors, Redirects, Broken Links & Orphans | Verified (Local Build) | `816` crawled URLs: `742` indexable (`200`), `26` legacy redirect cases (`308`), `7` 404 probes (`404 noindex`), `20` withheld topic `404`s; `0` broken internal links, `0` orphan pages (`maxCrawlDepth: 2`, min inbound links `5` in `<main>` / `8` full nav on `/about`, `8-9` on matrix leaves). Double-slash probes (`/about//`, `/en//about`) normalize in `2` hops at server/proxy boundary (`audit-us04`). | `audit-us04`, `audit-geo-and-inventory.mjs` |
| Duplicate / Near-Duplicate Content | Verified (Local Build) | `0` duplicate titles, `0` duplicate descriptions, `0` duplicate H1s, `0` duplicate content fingerprints across `742` pages; across `468` `Service_x_Location` pages: `maxProseSimilarityEn: 0.6012`, `maxProseSimilarityMr: 0.6046`, `minWordCountEn: 546`, `minWordCountMr: 484`. | `audit:seo-content`, `audit:service-location` |
| JSON-LD Entity Coverage | Verified (Local Build) | `WebPage: 742`, `WebSite: 2`, `Organization: 6`, `LegalService: 678`, `Person: 668`, `AdministrativeArea: 636`, `FAQPage: 680` *(expanded `+16` across Practice Detail pages)*, `BreadcrumbList: 740`, `ContactPoint: 2`, `Service: 710`, `ItemList: 2`, `Article: 116` *(`+image`, `+isPartOf`)*; `0` validation errors. | `audit-us07-geo-entities.mjs` |
| Mobile Usability & WCAG 2.2 AA | Verified (Local Build) | `responsiveOverflowCount: 0` (`320px`–`1440px`), `audit-us08-accessibility.mjs` (`743` pages, `0` critical/high/medium/low issues), Playwright (`74 passed`, `46 skipped` by viewport project config, `0` failed). | `audit-us08`, `audit:final`, Playwright |
| Admin / Draft Security Parity | Local Verified / Live Drift | Live `b9b927b` `/admin/login` still returns `200 noindex`; locally removed Admin UI returns `404 noindex, no-store`. All `8` Phase 9.2 previews remain unpublished/`noindex` and `13` legal findings remain `PENDING`. | Live `fetch` vs `admin-panel-removal.test.ts` |

---

## 2. Stage E — Verified Canonical Entity Reference (Single Source of Truth)

Every GEO entity, directory audit, and AI benchmark must conform strictly to these verified facts:

| Entity Attribute | Verified Value | Guardrail / Prohibition |
| :--- | :--- | :--- |
| **Firm Name** | `Shirsath & Associates` (`शिरसाठ अँड असोसिएट्स`) | Never `"Shirsath & Advocates"`, `"chamber"`, or `"Dhule Law Firm"`. |
| **Principal Advocate** | `Adv. Chandan D. Shirsath` (`अ‍ॅड. चंदन डी. शिरसाठ`) — covers **Dhule** (`4` talukas) & **Nandurbar** (`6` talukas) + Bombay High Court, Bench at Aurangabad (Chhatrapati Sambhajinagar) matters as mapped. | Never claim Bombay HC Principal Seat Mumbai or Supreme Court; never fabricate enrolment number or years of experience. |
| **Associated Advocates** | **Himanshu Sonawane** (`हिमांशू सोनवणे`) — **Nashik** (`15` locations); **Yugandhara Gadage** (`युगंधरा गाडगे`) — **Pune** (`14` locations). | Strict district isolation (`0` cross-district advocate leaks); no unapproved branch office or continuous on-site taluka availability claim. |
| **Single Physical Office** | `Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra 424306, India` | Exclusively **one** physical office; never represent Nashik, Pune, or Nandurbar as branch offices. *(External Justdial PIN `424305` discrepancy queued for manual correction.)* |
| **Public Phone & Email** | `+91 7887512383` (`7887512383` in schema) / `shirsathassociates@gmail.com` | Zero legacy/obsolete firm email addresses allowed in public pages or SVGs. |
| **Office / Enquiry Hours** | `08:00–19:00`, Monday–Sunday *(marked subject to verification with Principal Advocate before custom-domain cutover)* | Distinguish general enquiry availability from physical consultation hours cleanly. |
| **Public Site Languages** | English (`/`) & Marathi (`/mr`) (`en-IN`, `mr-IN`, `hreflang`) | Contact schema `availableLanguage` includes `English`, `Hindi`, `Marathi`; zero duplicate Hindi or Roman-Marathi URL trees. |
| **Practice Areas (`8` Canonical)** | Criminal Law & Litigation, Civil Law & Litigation, Property & Land Disputes, Family & Matrimonial Matters, High Court Matters (Aurangabad Bench), Financial & Banking Matters, Legal Drafting & Documentation, Legal Consultation & Opinions | `6` areas populate the `39`-location matrix (`468` pages); `high-court-matters` & `legal-consultation` excluded from taluka matrix by design. |
| **Court Hierarchy** | `Taluka Courts -> District Courts -> High Court` | Never skip tiers or claim Supreme Court practice (`0` violations across `201` files / `742` HTML pages). |

---

## 3. Core Web Vitals Baseline (Lab vs. Field Separation)

- **Real-User CrUX Telemetry:** **`NOT VERIFIED`**.
- **Chromium Lab Telemetry (`node scripts/audit-us05-performance.mjs`, `14` desktop + `14` mobile throttled routes):**
  - **Build Chunk Totals:** JS `1,426,389 B` (top chunk `chunks/app/[locale]/layout-6dc46ae8fcb699ba.js` = `250,972 B`), CSS `79,456 B`, Fonts `676,388 B` (`18` font assets).
  - **Desktop (`1280px`, `14` routes):** TTFB `3–13 ms`, FCP `104–256 ms`, LCP `104–256 ms`, CLS `0.0001–0.0393`, INP `0–40 ms`, TBT `0–13 ms`, transfer weight `516.4–992.1 KB`.
  - **Mobile Throttled (`390px`, `14` routes):** TTFB `100 ms`, FCP `684–1304 ms`, LCP `716–2256 ms` (`/` `2232 ms`, `/mr` `2256 ms`), CLS `0–0.0251`, INP `0–56 ms`, TBT `212–455 ms` (`/advocates` peak `455 ms`), `3–4` long tasks per page, Marathi font payload `389,744 B` vs `86,636 B` on English routes. `0` performance budget failures.

---

## 4. Stage I — Search, Technical & AI Measurement Dashboard Specification

Every metric below avoids fabricated baselines and defines exact telemetry sources:

| Dashboard Pillar | Metric | Current Baseline | Verification Source / Query Cadence |
| :--- | :--- | :--- | :--- |
| **Google Search** | Indexed Pages vs Submitted (`742`), Impressions, Clicks, CTR, Average Position, Top Queries (`page` + `query` grain) | **`NOT VERIFIED`** (`GSC OAuth` unconfigured) | Google Search Console UI / API (`URL Inspection` + `Search Analytics`) after property verification on `https://shirsath-and-advocates.vercel.app` (weekly capture) |
| **Bing Search** | Indexed Pages, Search Impressions, Clicks, Top Queries | **`NOT VERIFIED`** (`BING_WEBMASTER_API_KEY` unset) | Bing Webmaster Tools Portal (`Sitemap` + `Search Performance`, weekly capture) |
| **Technical SEO** | Crawl Errors, Canonical Errors, Hreflang Errors, Broken Internal Links, Orphans, `FAQPage` Count, Sitemap URL Count | **Verified Locally:** `0` crawl/canonical/hreflang/link/orphan errors; `742` sitemap URLs; `680` `FAQPage`; `116` `Article` | Automated scripts (`audit:seo-production`, `audit-us04`, `audit-us07`, `audit:seo-content`) pre-release + live fetch checks post-deploy |
| **Performance / CWV** | Desktop & Mobile LCP, INP, CLS, TTFB, TBT, Font Transfer Bytes | **Lab Verified** (`0` failures); **CrUX `NOT VERIFIED`** | `audit-us05-performance.mjs` per build + PageSpeed Insights / GSC CWV report post-indexing |
| **GEO / AEO / LLM** | Firm Mention Rate (`%`), Citation Frequency (`%`), Citation URL Validity (`200` on active domain), Entity Accuracy (`Pimpalner 424306`, Advocate Isolation), Unsupported Claims (`0` target), Prompt Coverage (`20` prompts across EN/MR/HI/Roman MR) | **Mock Eval Verified (`20/20`)**; **Live SaaS `NOT VERIFIED`** (`ChatGPT Search`, `Claude Search`, `Perplexity`) | Monthly structured scoring of `data/ai-visibility-benchmark.json` via `evaluateAiVisibilityBenchmarkResponse()` logged in `docs/seo/AI_VISIBILITY_BENCHMARK.md` |

---

## 5. Manual External Verification Instructions (`GSC` & `Bing` Without Domain Cutover)

Until `shirsathassociates.in` launches in a later phase, owner action is optional on `shirsath-and-advocates.vercel.app` (or deferred until custom domain launch to avoid Search Console Change-of-Address overhead). If interim tracking on `https://shirsath-and-advocates.vercel.app` is desired **after** deploying the fixed `app/llms*.txt` release:
1. **Google Search Console:** Add URL-prefix property `https://shirsath-and-advocates.vercel.app/` (verification via HTML file/meta tag if owner supplies verification token in Vercel env; note DNS TXT is unavailable on shared `vercel.app`), submit `https://shirsath-and-advocates.vercel.app/sitemap.xml`, inspect Index Coverage & query clicks after 7–14 days.
2. **Bing Webmaster Tools:** Add `https://shirsath-and-advocates.vercel.app/`, verify via Bing meta/XML if authorized, submit `/sitemap.xml`, and inspect Index Explorer + Search Performance.
