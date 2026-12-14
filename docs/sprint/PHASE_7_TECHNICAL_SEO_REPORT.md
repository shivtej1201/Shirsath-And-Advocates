# Phase 7 — Technical SEO, Crawlability & Indexation Validation Report

**Firm:** Shirsath & Associates (`शिरसाठ अँड असोसिएट्स`)  
**Repository:** `F:\Chandansite` (`Shirsath-And-Associates`)  
**Branch / Baseline HEAD:** `main` @ `b9b927be9f9b569987ecd766624b6690afa007a1` (with preserved uncommitted Phase 2–6 working tree changes; `0` staged commits)  
**Active Deployment Host Audited:** `https://shirsath-and-advocates.vercel.app` (`NEXT_PUBLIC_SITE_URL`, `VERCEL_ENV=production`)  
**Deferred Custom Domain (Not Migrated):** `shirsathassociates.in` (`0` active host occurrences across public manifests/canonicals)  
**Phase Status:** **LOCALLY VALIDATED FOR CRAWL & TECHNICAL INDEXABILITY; EXTERNAL SEARCH INDEXATION `NOT VERIFIED`**

---

## 1. Executive Summary & Release Boundary Status

Phase 7 independently audited the built output (`.next/`), runtime HTTP routing (`next start` + `proxy.ts`), XML sitemap, `robots.txt`, optional AI discovery files (`llms.txt`, `llms-full.txt`), structured data JSON-LD graphs, lab Core Web Vitals/accessibility telemetry, and Phase 16–20 publication lock enforcement following Phase 6 completion.

### Key Distinction: Four Non-Interchangeable URL Inventories

| Inventory Layer | Exact Count | Scope & What It Proves |
| --- | ---: | --- |
| **1. URLs / Tasks in Next.js Build** | **`748`** prerender entries / **`744`** `.html` files (**`783`** build tasks) | Verified in `.next/prerender-manifest.json` & `.next/server/app`: `742` canonical EN+MR HTML pages + `/_not-found` + `/_global-error` (`744` HTML files) + `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/llms-full.txt` (`4` static bodies = `748` static routes), plus `17` dynamic route patterns and `/api/*` handlers (`783` total webpack build tasks). |
| **2. URLs in XML Sitemap (`sitemap.xml`)** | **`742`** (`371` EN + `371` MR) | Exact canonical public URLs declared for crawler discovery. Matches Phase 5 baseline (`742`) and Phase 6 internal-link register (`742 === 742`, `0` delta). |
| **3. URLs Reachable via Internal Links** | **`742`** (`0` orphans) | Verified by `audit-us04-technical-seo.mjs`: every sitemap URL is linked within `maxCrawlDepth = 2` from roots (`depth_0: 2`, `depth_1: 62`, `depth_2: 678`) with minimum inbound links = **`9`** (`max = 741`). |
| **4. URLs Indexed in Search Engines (GSC / Bing)** | **`NOT VERIFIED`** | **External Google Search Console & Bing Webmaster connectors are unconfigured in this workspace.** Sitemap inclusion or local HTTP `200` does NOT prove Google/Bing indexation. See [`PHASE_7_SEARCH_ENGINE_VERIFICATION_CHECKLIST.md`](file:///f:/Chandansite/docs/seo/PHASE_7_SEARCH_ENGINE_VERIFICATION_CHECKLIST.md). |

---

## 2. Preflight & Inventory Comparison vs. Phase 5 / Phase 6 Baseline

| Check Item | Phase 5 Baseline | Phase 7 Observed | Delta / Explanation |
| --- | ---: | ---: | --- |
| Total canonical sitemap URLs | `742` (`371` EN + `371` MR) | **`742`** (`371` EN + `371` MR) | `0` URL additions or removals. Phase 6 enriched existing hubs (`8` districts + `16` practice-district descriptions) without creating premature unreviewed routes. |
| Practice × Location matrix URLs | `468` (`234` EN + `234` MR) | **`468`** | `0` change (`chandan: 120`, `himanshu: 180`, `yugandhara: 168`). |
| Core & Index pages | `16` (`8` EN + `8` MR) | **`16`** | `/about`, `/advocates`, `/practice`, `/office`, `/contact`, `/declaration`, `/areas`, `/legal-resources` (EN + MR). |
| Homepages | `2` (`/` + `/mr`) | **`2`** | `/` rewrites internally in `proxy.ts` to `/en`; `/en` and `/en/` `308` redirect to `/`. |
| Advocate profiles | `6` (`3` EN + `3` MR) | **`6`** | Preserved exact 3-advocate, 4-district model & Pimpalner HQ. |
| Practice areas | `16` (`8` EN + `8` MR) | **`16`** | Preserved 8 approved practice areas. |
| District hubs (`areas-served/[district]`) | `8` (`4` EN + `4` MR) | **`8`** | Enriched in Phase 6 with 2 factual FAQs per district + `FAQPage` JSON-LD + expanded MR descriptions. |
| Approved city/taluka hubs | `78` (`39` EN + `39` MR) | **`78`** | Strictly the approved 39-location matrix. |
| Practice × District landing pages | `32` (`16` EN + `16` MR) | **`32`** | `/{criminal,civil,family,property}-lawyers-in-{dhule,pune,nashik,nandurbar}` EN + MR. |
| Legal resource topics | `52` (`26` EN + `26` MR) | **`52`** | Preserved; `20` merged/withheld topic routes & `2` Phase 9.2 held drafts remain excluded (`404`). |
| Legal topic × district guides | `64` (`32` EN + `32` MR) | **`64`** | Preserved; `6` Phase 9.2 enrichments remain held in `DRAFT_READY`. |
| **Total Canonical Sitemap Sum** | **`742`** | **`742`** | `2 + 16 + 6 + 16 + 8 + 78 + 32 + 468 + 52 + 64 = 742` (`100%` exact). |
| Held Phase 9.2 drafts / Phase 16–20 findings | Held (`2` drafts, `6` enrichments, `13–15` findings) | **Held (`404`, unpublished)** | Live HTTP check confirmed `GET /legal-resources/wills-succession-and-legal-heir-procedure-maharashtra` returns **`404`**. |
| Removed Admin Panel routes | Removed (`404` + `noindex`) | **`404` + `noindex`** | Live HTTP check confirmed `GET /admin` and `GET /admin/login` return **`404`**, `X-Robots-Tag: noindex, nofollow`, `Cache-Control: no-store, max-age=0`. |

---

## 3. Verification Evidence & Automated Suite Summary (Post-Final-Edit)

All checks below ran after all Phase 2–6 code edits with `NEXT_PUBLIC_SITE_URL=https://shirsath-and-advocates.vercel.app` and `VERCEL_ENV=production`:

| Suite / Command | Scope Covered | Observed Result |
| --- | --- | --- |
| `npm run typecheck` | Repository-wide TypeScript compiler check | **PASS** (`0` errors) |
| `npm run lint` | ESLint static rules across source & tests | **PASS** (`0` errors) |
| `npm run test` (Vitest) | Unit & integration regression suites | **PASS** (`59/59` files, `278/278` tests passed, `0` failed, `0` skipped) |
| `.\node_modules\.bin\next.cmd build --webpack` | Production static & server bundle build | **PASS** (`783/783` static tasks, `0` build errors) |
| `npm run audit:seo-production` | Origin, sitemap, canonicals, trailing-slash audit | **PASS** (`742` pages, `configuredOrigin: https://shirsath-and-advocates.vercel.app`, `0` errors) |
| `npm run audit:mapping` | Advocate-to-district/taluka mapping & redirects | **PASS** (`742` sitemap URLs, `11` redirects checked, `6` profiles, `86` locations, `32` practice-district URLs, `0` failures) |
| `npm run audit:service-location` | `468` Practice × Location quality & similarity | **PASS** (`minWordCountEn: 546`, `minWordCountMr: 484`, `maxProseSimilarityEn: 0.6012`, `maxProseSimilarityMr: 0.6046`, `0` leaks/orphans) |
| `npm run audit:seo-content` | Content parity, withheld `404`s, BCI Rule 36 | **PASS** (`742` indexable, `0` drafts, `20` withheld `404` routes verified, `0` errors) |
| `npm run audit:court-hierarchy` | Accurate court hierarchy order | **PASS** (`201` source files + `742` HTML pages, `0` violations) |
| `npm run audit:us12` & `npm run audit:final` | Citywise links, legacy brands, dummy `404`s | **PASS** (`78/78` citywise URLs, `742` pages, `8` dummy routes `404`, `0` violations) |
| `node scripts/audit-us04-technical-seo.mjs` | Live Playwright/HTTP crawl (`816` total URLs) | **PASS** (`200: 1554`, `308: 28`, `404: 7`, `0` canonical/hreflang/sitemap/robots/orphan/broken-internal errors) |
| `node scripts/audit-us06-compliance.mjs` | Legal & BCI Rule 36 compliance audit | **PASS** (`742` pages, `0` critical/high/medium/low/info findings, `3` intentional `WITHHELD`) |
| `node scripts/audit-us07-geo-entities.mjs` | JSON-LD entity & schema validation | **PASS** (`742` pages, `0` schema errors) |
| `node scripts/audit-geo-and-inventory.mjs` | Geo inventory & `260`-query benchmark | **PASS** (`742` indexable, `748` CSV rows, `260/260` benchmark queries passed) |
| `node scripts/audit-us05-performance.mjs` | Lab Desktop (`1280px`) & Throttled Mobile (`390px`) | **PASS** (`0` responsive issues, `0` warnings, `0` failures) |
| `node scripts/audit-us08-accessibility.mjs` | Automated a11y audit (`743` built/evaluated pages) | **PASS** (`critical: 0`, `high: 0`, `medium: 0`, `low: 0`, `info: 0`) |
| `.\node_modules\.bin\playwright.cmd test --workers=2 --reporter=list` | End-to-end Playwright suite (multi-viewport projects) | **PASS** (`74` passed, `46` skipped due to viewport-scoped project pairs, `0` failed) |
| Phase 7 HTML & Header CSV Audit (`PHASE_7_*` generators) | Direct DOM & JSON-LD parse of all `742` HTML files + live `next start` probes | **PASS** (`742/742` self-canonical, `742/742` unique `<title>` [`44–65` chars] & `<meta description>` [`102–160` chars], `0` missing `<h1>`, `0` prohibited schema keys) |

---

## 4. Technical SEO, Canonical, Hreflang & Crawler Findings

1. **Canonical & Hreflang Integrity (`PHASE_7_CANONICAL_HREFLANG_AUDIT.csv`):**
   - Across all `742` built HTML pages, `<link rel="canonical">` self-matches cleanly (`742/742`, including un-slashed origin `https://shirsath-and-advocates.vercel.app` on `/`, matching `trailingSlash: false` in `next.config.ts`).
   - All `742` pages emit valid reciprocal `en-IN`, `mr-IN`, and `x-default` hreflang links pointing to sitemap-present equivalents (`0` broken or asymmetric pairs).
   - Zero `noindex` tags appear on any of the `742` canonical HTML files (`noindexPublic: 0`).

2. **Title, Description & Heading Uniqueness:**
   - Verified directly across `.next/server/app/*.html`: `742` unique `<title>` elements (length `44–65` chars, `0` duplicates) and `742` unique `<meta name="description">` elements (length `102–160` chars, `0` duplicates).
   - Zero canonical pages are missing an `<h1>` element (`h1Missing: 0`).

3. **Redirects & Normalization (`proxy.ts` + Live `next start` Probe):**
   - `26` legacy/variant URL patterns were crawled in `US04` (`308` count = `28` responses across the 26 test paths because `2` malformed double-slash paths traverse 2 hops):
     - Single-hop `308`: `/en` -> `/`, `/en/` -> `/`, `/en/about/` -> `/about`, `/areas-served/` -> `/areas`, `/mr/areas-served/` -> `/mr/areas`, `/advocate/` -> `/advocates/chandan-d-shirsath`, `/areas-served/pune/pune-city/` -> `/areas-served/pune/pune`, `/mr//contact` -> `/mr/contact`, case-variants (`/About` -> `/about`), trailing-slash paths (`/about/` -> `/about`, `/mr/` -> `/mr`).
     - Two-hop `308 -> 308`: observed cleanly only on artificially malformed double-slash + legacy paths (`/en//about` -> `/en/about` -> `/about` and `/about//` -> `/about/` -> `/about`), because Next.js server path normalization emits its own initial `308` slash/prefix cleanup before `proxy.ts` strips `/en` or trailing `/`. Neither pattern exists in internal links or the sitemap.

4. **Current Domain Consistency & Preview Isolation:**
   - Direct string scan of `.next/server/app/*.body` manifests confirms `https://shirsath-and-advocates.vercel.app` is used uniformly:
     - `sitemap.xml`: `2,968` matches (`4` host strings per URL × `742` = `2,968`), **`0`** matches for `shirsathassociates.in`.
     - `llms.txt`: `214` vercel URLs (`32,086` UTF-8 bytes served), **`0`** matches for `shirsathassociates.in`.
     - `llms-full.txt`: `281` vercel URLs (`47,940` UTF-8 bytes served), **`0`** matches for `shirsathassociates.in`.
   - Under `VERCEL_ENV=preview`, programmatic evaluation confirmed `isIndexingAllowed() === false` and `robots()` outputs `{ rules: { userAgent: '*', disallow: '/' } }` while `proxy.ts` adds `X-Robots-Tag: noindex, nofollow`.

5. **Search Engine & AI Crawler Policy (`app/robots.ts` & `lib/seo/ai-crawler-policy.ts`):**
   - Live `/robots.txt` (`1,080` bytes) explicitly permits `*`, `Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, and `Applebot` on `Allow: /` while disallowing `/api/` and `/admin/`.
   - Training crawlers (`GPTBot`, `ClaudeBot`, `Claude-Web`, `Google-Extended`, `Applebot-Extended`) are maintained in a separate policy list (currently allowed in default config; toggleable to `Disallow: /` independently via `BLOCK_AI_TRAINING_CRAWLERS=true` without blocking AI Search/retrieval bots).
   - **External CDN/WAF caveat:** Vercel Edge network / Cloudflare / Edge Bot Fight settings are external to the repository; verify after deployment that no Vercel Attack Challenge / WAF rule blocks `OAI-SearchBot` or `Claude-SearchBot`.

6. **External Links Observation (`US04`):**
   - `12` external destination hosts (`wa.me`, `indiacode.nic.in`, `barcouncilofindia.org`, `barcouncilmahgoa.org`, `bhulekh.mahabhumi.gov.in`, `dhule.dcourts.gov.in`, `nandurbar.dcourts.gov.in`, `nashik.dcourts.gov.in`, `pune.dcourts.gov.in`, `nalsa.gov.in`, `maharashtra.gov.in`, `sci.gov.in`) returned HTTP `200` over HTTPS.
   - `services.ecourts.gov.in` returned HTTP `403`, and `bombayhighcourt.nic.in` and `legalservices.maharashtra.gov.in` timed out / aborted under headless automated `fetch` (common government portal bot/WAF filtering on automated HEAD/GET clients; zero broken internal URLs exist).

---

## 5. Structured Data Integrity (`PHASE_7_STRUCTURED_DATA_AUDIT.csv`)

Verified directly across all `742` HTML files:

| JSON-LD `@type` | Total Nodes Emitted | Pages Containing Type | Entity Accuracy & Grounding Notes |
| --- | ---: | ---: | --- |
| `WebPage` | `742` | `742` | Every canonical EN/MR route. |
| `BreadcrumbList` | `740` | `740` | Every inner canonical route (`742` minus `/` and `/mr` roots). |
| `Service` | `710` | `710` | Practice, Practice×District, Practice×Location, Legal Topics, Legal Topic×District. |
| `FAQPage` | `688` | `688` | Includes the `8` District Hubs added in Phase 6 (`680 + 8 = 688`). |
| `LegalService` | `678` | `678` | Scoped cleanly with single physical Pimpalner office + verified practice scope. |
| `Person` | `668` | `660` | `3` Advocate nodes on `/` + `/mr` + `/advocates` + `/mr/advocates`, plus single assigned Advocate per detail/location/practice-location page (`+8` multi-node delta = `668`). |
| `AdministrativeArea` | `636` | `636` | Strictly matches the 4 approved districts and 39 approved locations (`0` unapproved districts). |
| `Article` | `116` | `116` | Published informational guides (`/legal-resources/[topic]` + `[district]`: `52 + 64 = 116`). |
| `Organization` | `6` | `6` | Home (`/`, `/mr`), About (`/about`, `/mr/about`), Advocates (`/advocates`, `/mr/advocates`). |
| `WebSite` | `2` | `2` | `/` and `/mr`. |
| `ContactPoint` | `2` | `2` | `/contact` and `/mr/contact` (`shirsathassociates@gmail.com`, `+91 7887512383`, subject-to-verification hours). |
| **Prohibited Rich-Result Properties** | **`0`** | **`0`** | `AggregateRating`, `Review`, `Rating`, unverified awards, fake enrolment IDs, and phantom offices verified absent across all `742` pages. |

---

## 6. Generated Phase 7 Deliverables

| Deliverable | Path | Scope Verified |
| --- | --- | --- |
| Technical SEO Master Report | [`PHASE_7_TECHNICAL_SEO_REPORT.md`](file:///f:/Chandansite/docs/sprint/PHASE_7_TECHNICAL_SEO_REPORT.md) | Consolidated crawl, build, schema, AI bot, and boundary signoff. |
| URL Indexability Register | [`PHASE_7_URL_INDEXABILITY_REGISTER.csv`](file:///f:/Chandansite/docs/seo/PHASE_7_URL_INDEXABILITY_REGISTER.csv) | `762` rows (`742` canonical sitemap URLs + `20` system/308/404/API/withheld/held boundary entries). |
| Canonical & Hreflang Audit | [`PHASE_7_CANONICAL_HREFLANG_AUDIT.csv`](file:///f:/Chandansite/docs/seo/PHASE_7_CANONICAL_HREFLANG_AUDIT.csv) | `742` rows (`100%` `PASS`; title/description lengths, canonical self-match, reciprocal EN/MR/`x-default`). |
| Structured Data Audit | [`PHASE_7_STRUCTURED_DATA_AUDIT.csv`](file:///f:/Chandansite/docs/seo/PHASE_7_STRUCTURED_DATA_AUDIT.csv) | `742` rows (`100%` `PASS`; `0` prohibited rich-result properties). |
| Crawl & Internal Link Report | [`PHASE_7_CRAWL_AND_INTERNAL_LINK_REPORT.md`](file:///f:/Chandansite/docs/seo/PHASE_7_CRAWL_AND_INTERNAL_LINK_REPORT.md) | Depth distribution, min inbound links (`9`), redirect hop analysis, `404` & `noindex` rules. |
| Performance & Accessibility Report | [`PHASE_7_PERFORMANCE_ACCESSIBILITY_REPORT.md`](file:///f:/Chandansite/docs/seo/PHASE_7_PERFORMANCE_ACCESSIBILITY_REPORT.md) | Desktop + Throttled Mobile lab CWV (Chromium), bundle/font sizes, US08 `743`-page a11y audit, CrUX `NOT VERIFIED`. |
| Search-Engine Verification Checklist | [`PHASE_7_SEARCH_ENGINE_VERIFICATION_CHECKLIST.md`](file:///f:/Chandansite/docs/seo/PHASE_7_SEARCH_ENGINE_VERIFICATION_CHECKLIST.md) | GSC & Bing owner checklist (`NOT VERIFIED` baseline, sitemap submission, URL inspection, metrics). |
