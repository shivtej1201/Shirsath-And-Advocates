# PHASE 5 — CURRENT-DOMAIN SEO, GEO, AEO & LLM VISIBILITY EXECUTION REPORT

**Firm:** Shirsath & Associates (`शिरसाठ अँड असोसिएट्स`)  
**Repository:** `F:\Chandansite` (branch `main`, HEAD `b9b927be9f9b569987ecd766624b6690afa007a1`)  
**Actual Current Deployed Domain:** `https://shirsath-and-advocates.vercel.app`  
**Deferred Future Custom Domain (Out of Scope / Not Launched):** `https://shirsathassociates.in`  
**Execution Date:** 2026-12-13  

---

## 1. Strategic Correction & Scope Compliance

In direct alignment with Phase 5 priorities, custom-domain cutover (`shirsathassociates.in`) and production remediation cutover steps remain **deferred** (`NON-DNS`, zero domain redirect changes, zero Vercel/DNS mutations). All SEO, GEO, AEO, and LLM visibility improvements target the **actual currently deployed domain** (`https://shirsath-and-advocates.vercel.app`, resolving to `A 64.29.17.67` and `A 216.198.79.67`), engineered cleanly around `NEXT_PUBLIC_SITE_URL` -> `VERCEL_PROJECT_PRODUCTION_URL` -> `getSiteUrl()` so any future domain migration shifts dynamically on build without re-architecting the website or repeating SEO work.

**Execution Rules Enforced:**
- Zero commits, staging, pushes, deployments, DNS edits, production SQL migrations, or secret changes executed.
- All prior uncommitted changes preserved intact (Admin Panel remains removed at `404 noindex` locally; Phase 2 backend hardening `NC-06..NC-08` preserved).
- All `8` held Phase 9.2 previews remain unpublished/`noindex` (`742` public URLs fixed) and all `13` findings (`P16-LEG-001..012`, `P16-PAR-001`) stay `PENDING` Advocate & Owner adjudication.

---

## 2. Stage A–I Execution Overview

- **Stage A (Baseline & Telemetry Honesty):** Live HTTPS probes confirmed `b9b927b` serving `742` sitemap URLs on `shirsath-and-advocates.vercel.app` cleanly, `200` on `/api/health`, `503` on `/api/ready`, `200` on `robots.txt`, and `0` canonical/hreflang errors — while exposing a **P0 live split-brain defect** on `/llms.txt` (`24,226 B`) and `/llms-full.txt` (`35,075 B`) returning unlaunched `shirsathassociates.in` links (`0` active links). Google Search Console, Bing Webmaster, and CrUX field metrics are explicitly marked **`NOT VERIFIED`**. See [CURRENT_DOMAIN_VISIBILITY_BASELINE.md](file:///F:/Chandansite/docs/seo/CURRENT_DOMAIN_VISIBILITY_BASELINE.md).
- **Stage B (Technical SEO Fixes Implemented Safely Locally):**
  1. Replaced static `public/llms*.txt` with `force-static` App Router route handlers ([app/llms.txt/route.ts](file:///F:/Chandansite/app/llms.txt/route.ts), [app/llms-full.txt/route.ts](file:///F:/Chandansite/app/llms-full.txt/route.ts)) and `isAllowedVercelProductionHost()` in [llms-manifests.ts](file:///F:/Chandansite/lib/seo/llms-manifests.ts) (verified `.next/server/app` outputs: `32,086 B` / `214` URLs and `47,940 B` / `281` URLs on `shirsath-and-advocates.vercel.app`; preview envs return `404 noindex`).
  2. Added `image` (`/images/og-default.png`) and `isPartOf` (`#website`) to all `116` legal guide `Article` schemas in [seo.ts](file:///F:/Chandansite/lib/seo.ts).
  3. Refactored shared `buildEnquiriesContactPoint()` and `buildFaqPageEntity()` helpers in [entity-jsonld.ts](file:///F:/Chandansite/lib/entities/entity-jsonld.ts), added `ContactPoint` (`English`, `Hindi`, `Marathi`, `hoursAvailable`) to `buildOrganizationEntity()`, and emitted `FAQPage` JSON-LD strictly matching the existing visible `geoQuestion`/`geoAnswer` Q&As across all `16` EN/MR Practice Detail pages in [app/[locale]/practice/[slug]/page.tsx](file:///F:/Chandansite/app/[locale]/practice/[slug]/page.tsx) (increasing verified `FAQPage` coverage from `664` to **`680`** across `742` pages).
  4. Added contextual links to `practice/high-court-matters` inside Bombay High Court at Aurangabad callout sections in [OfficePreview.tsx](file:///F:/Chandansite/components/home/OfficePreview.tsx) and [app/[locale]/areas/page.tsx](file:///F:/Chandansite/app/[locale]/areas/page.tsx).
  5. Updated metadata descriptions cleanly in [content/en.ts](file:///F:/Chandansite/content/en.ts) (`home` `156` decoded chars) and [content/mr.ts](file:///F:/Chandansite/content/mr.ts) (`/mr/advocates` `140`, `/mr/declaration` `118`), eliminated source host leakage flags in [nap-and-backlinks.ts](file:///F:/Chandansite/lib/seo-intelligence/authority/nap-and-backlinks.ts) and [phase9-production-readiness.ts](file:///F:/Chandansite/lib/seo/phase9-production-readiness.ts), and aligned `ai-visibility-benchmark.json`, `ai-visibility-eval.ts`, audit scripts, and tests to `CURRENT_DEPLOYED_PRODUCTION_ORIGIN`.
- **Stage C, D & F (Existing-Page Audit, Search Intent & AEO Proposals):** Documented complete classifications (`KEEP`, `IMPROVE`, `MERGE`, `HOLD_FOR_ADVOCATE_REVIEW`, `REJECT`), all `9` intent clusters across `245` workbook keywords, Hindi/Roman-Marathi non-duplicating policy, and proposed editorial diffs in [EXISTING_PAGE_OPTIMIZATION_PLAN.md](file:///F:/Chandansite/docs/seo/EXISTING_PAGE_OPTIMIZATION_PLAN.md).
- **Stage E, G, H & I (Entity Clarity, Bot Policies, AI Benchmark & Measurement):** Documented canonical entity single source of truth, crawler policy separation (`OAI-SearchBot`/`Claude-SearchBot`/`PerplexityBot` vs training crawlers), 20-prompt EN/MR/HI/Roman-MR Stage H multi-platform observation template (`NOT VERIFIED` live SaaS responses), and measurement dashboard specs across [CURRENT_DOMAIN_VISIBILITY_BASELINE.md](file:///F:/Chandansite/docs/seo/CURRENT_DOMAIN_VISIBILITY_BASELINE.md), [AI_VISIBILITY_BENCHMARK.md](file:///F:/Chandansite/docs/seo/AI_VISIBILITY_BENCHMARK.md), and [SEO_GEO_AEO_ISSUE_REGISTER.csv](file:///F:/Chandansite/docs/seo/SEO_GEO_AEO_ISSUE_REGISTER.csv).

---

## 3. Prioritized Backlog Summary (`P0`–`P3`)

Full schema-complete CSV register (`finding_id`, `url_or_file`, `priority`, `evidence`, `impact`, `recommended_correction`, `implementation_status`, `legal_approval_requirement`, `validation_method`) resides in [SEO_GEO_AEO_ISSUE_REGISTER.csv](file:///F:/Chandansite/docs/seo/SEO_GEO_AEO_ISSUE_REGISTER.csv):
- **`P0` (`2` items):** `P5-P0-001` (`/llms*.txt` origin mismatch fixed locally; pending authorized push/deploy), `P5-P0-002` (`8` Phase 9.2 previews + `13` pending legal/parity findings strictly held).
- **`P1` (`9` items):** `4` implemented locally (`FAQPage` on `16` Practice Detail pages `P5-P1-001`, `Article` schema `P5-P1-002`, `Organization.contactPoint` `P5-P1-003`, Aurangabad HC contextual links `P5-P1-004`, `SOURCE_HOST_LEAKAGE` hygiene `P5-P1-005`), `2` external/deploy parity gaps (`b9b927b` `/admin/login` `200` `P5-P1-006`, `/api/ready` `503` + GSC/Bing telemetry `P5-P1-007`), and `2` open proposed improvements (`District_Hub` depth & MR `Practice_x_District` meta descriptions `P5-P1-008`, isolated topic cross-links `P5-P1-009`).
- **`P2` (`8` items):** `2` fixed locally (`P5-P2-001` core EN/MR descriptions, `P5-P2-002` AI benchmark origin), external Justdial PIN `424305 -> 424306` (`P5-P2-003`), MR AEO question heading phrasing (`P5-P2-004`), Hindi/Roman-Marathi non-doorway strategy (`P5-P2-005`), office hours verification (`P5-P2-006`), mobile CWV TBT/Devanagari font sizing (`P5-P2-007`), live AI search test execution (`P5-P2-008`).
- **`P3` (`3` items):** Windows local Turbopack `--webpack` build note (`P5-P3-001`), 5 brief MR rural taluka descriptions (`P5-P3-002`), double-slash 2-hop edge redirect note (`P5-P3-003`).

---

## 4. Verification Ledger (After Final Code & Test Edit)

All local checks below ran under `$env:NEXT_PUBLIC_SITE_URL='https://shirsath-and-advocates.vercel.app'` and `$env:VERCEL_ENV='production'` **after** our final code edit to `entity-jsonld.ts`, `app/[locale]/practice/[slug]/page.tsx`, and `tests/unit/practice-areas.test.ts`:

| Check / Suite | Result | Observed Counts & Details |
|---|---|---|
| `npm run typecheck` & `npm run lint` | **PASS** | `0` TypeScript errors, `0` ESLint errors |
| `npm run test` (Vitest) | **PASS** | `58/58` test files, `274/274` tests passed (`0` failed, `0` skipped) |
| `npx next build --webpack` | **PASS** | `783/783` static pages compiled, static `/llms.txt` (`32,086 B`), `/llms-full.txt` (`47,940 B`), `/robots.txt`, `/sitemap.xml` built *(default Windows Turbopack failed fetching Google Fonts; Webpack build used)* |
| `node scripts/audit-us07-geo-entities.mjs` | **PASS** | `742` pages audited, **`FAQPage: 680`** (up from `664`), `Article: 116`, `ContactPoint: 2`, `0` errors across all `10` checks |
| `npm run audit:court-hierarchy` | **PASS** | `201` source files, `742` built HTML pages, `0` violations |
| `npm run audit:us12` | **PASS** | `742` sitemap URLs, `78` citywise URLs activated, `0` failures |
| `npm run audit:seo-production` | **PASS** | `742` pages audited on `https://shirsath-and-advocates.vercel.app`, `0` critical failures |
| `node scripts/audit-us06-compliance.mjs` | **PASS** | `742` pages audited, `0` violations (`3` intentional `WITHHELD` notices) |
| `npm run audit:seo-content` | **PASS** | `742` indexable pages, `20` withheld routes verified `404`, `0` critical failures |
| `node scripts/audit-geo-and-inventory.mjs` | **PASS** | `742` pages audited, `260/260` query benchmarks passed, `0` orphans/duplicates |
| `npx playwright test --workers=2 --reporter=list` | **PASS** | `120` total: **`74 passed`** (`54` `desktop-chromium` + `20` `mobile-chromium`), `46 skipped` by viewport config (`6` mobile specs on desktop, `40` desktop specs on mobile), `0` failed |

*(Note: Prior to the `entity-jsonld.ts` / `practice/[slug]/page.tsx` refactor, `audit-us04`, `audit-us05`, `audit-us08`, `audit:mapping`, `audit:service-location`, and `audit:final` also passed on the Phase 4 build; the post-refactor audit set above directly re-verified GEO/entities, court hierarchy, US-12, production SEO, compliance, content quality, inventory benchmark, full Vitest suite, build, and Playwright E2E.)*

---

## 5. External Access & Next Actions Remaining

1. **Google Search Console & Bing Webmaster Tools:** `NOT VERIFIED` (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `BING_WEBMASTER_API_KEY` unconfigured; manual verification protocol documented in `CURRENT_DOMAIN_VISIBILITY_BASELINE.md`).
2. **Authorized Git Commit, Push & Vercel Production Deploy:** Required before live `https://shirsath-and-advocates.vercel.app` receives the fixed `/llms*.txt`, `FAQPage`/`Article`/`ContactPoint` JSON-LD enhancements, Aurangabad HC links, and Admin `404` removal.
3. **Resend Key Rotation, Supabase Migrations & Justdial PIN (`424305 -> 424306`):** Separate owner operational actions already tracked in `PHASE_4_PRODUCTION_REMEDIATION_PLAN.md` and `SEO_GEO_AEO_ISSUE_REGISTER.csv`.
4. **Live AI Search Benchmark Testing:** Execute `20` prompts in `AI_VISIBILITY_BENCHMARK.md` across live ChatGPT Search, Claude Search, and Perplexity only **after** updated `/llms*.txt` routes deploy live.
