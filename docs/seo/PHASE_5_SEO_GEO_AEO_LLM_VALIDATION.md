# Phase 5 — SEO, GEO, AEO & LLM Validation Report

**Firm:** Shirsath & Associates (`शिरसाठ अँड असोसिएट्स`)  
**Repository:** `F:\Chandansite` (branch `main`, baseline HEAD `b9b927be9f9b569987ecd766624b6690afa007a1`)  
**Active Production Host Preserved:** `https://shirsath-and-advocates.vercel.app`  
**Validation Execution Date:** 2026-12-13 *(Updated after recovery audit fixes to `lib/seo/research-import.ts` [`jamin` disambiguation & `rawCategory` Nashik routing], `lib/seo/phase9-2-bilingual-expansion.ts`, unit tests, and regenerated Phase 5 CSVs)*  
**Sitemap Impact (`Before -> After`):** **`742 -> 742`** indexable URLs (`371` EN + `371` MR; `0` unapproved drafts promoted)

---

## 1. Automated Code, Test, Build & Audit Verification Matrix

Every check below executed under `$env:NEXT_PUBLIC_SITE_URL='https://shirsath-and-advocates.vercel.app'` and `$env:VERCEL_ENV='production'` cleanly with zero errors:

| Check / Command | Scope | Timing Relative to Final Edit | Result | Key Observed Measurements |
|---|---|---|---|---|
| `npm run typecheck` | TypeScript (`tsc --noEmit`) | **Post-final-edit** | **PASS** (`0` errors) | Full repo typecheck clean after `research-import.ts` & `phase9-2` recovery edits |
| `npm run lint` | ESLint (`eslint .`) | **Post-final-edit** | **PASS** (`0` errors) | Clean lint pass across codebase and tests |
| `npm run test` | Full Vitest Suite (`vitest run`) | **Post-final-edit** | **PASS** | **`58/58` test files passed**, **`274/274` tests passed**, `0` failed, `0` skipped (`17.23s`) — includes `search-research-import.test.ts` & `phase9-2-bilingual-expansion.test.ts` regression cases for `jamin vad` vs `jamin vakil`, Malegaon & Satana/Baglan (`himanshu-sonawane`) |
| `verify-phase5-csvs.mjs` | All `6` Phase 5 CSV Registers | **Post-final-edit** | **PASS** | `Unique KW: 245` (`13` Creation / `80` Expand / `95` Merge+Reject / `57` Hold); `Unique COMBO: 920` (`228` Expand+Translate / `558` Merge+Reject / `134` Hold); `Workbook LOC: 55` + `39` canonical covered (`58` rows); `0` `[object Object]` |
| `.\node_modules\.bin\next.cmd build --webpack` | Next.js 16.4.6 Webpack Build | **Post-final-edit** | **PASS** | Compiled in `6.6s`, TS `3.2s`, generated **`783/783` static pages** (`20.6s`) |
| `npm run audit:seo-production` | All `742` Built Live Pages | **Post-final-edit** | **PASS** | `configuredOrigin: "https://shirsath-and-advocates.vercel.app"`, `0` canonical/hreflang/sitemap/ogUrl/jsonLdUrl/brokenLink/redirectChain/unexpectedNoindex errors |
| `npm run audit:mapping` | Advocate <-> District/Location Matrix | **Post-final-edit** | **PASS** | `sitemapUrls: 742`, `redirectsVerified: 11`, `advocateProfilesChecked: 6`, `mappedLocationUrlsChecked: 86`, `mappedPracticeDistrictUrlsChecked: 32`, `failures: []` |
| `npm run audit:seo-content` | Content Duplication & Withheld Topics | **Post-final-edit** | **PASS** | `indexablePages: 742`, `draftPages: 0`, `withheldPages: 20` (`20` `404` routes verified), `0` duplicate titles/descriptions/H1s/fingerprints, `0` prohibited claims |
| `node scripts/audit-geo-and-inventory.mjs` | Inventory & AI Benchmark | **Post-final-edit** | **PASS** | `742` indexable (`748` CSV rows inc. redirects/probes), `minInboundLinks: 8`, `maxCrawlDepthFromRoots: 2`, `benchmarkTotalQueries: 260`, `benchmarkPassedQueries: 260`, `failures: []` |
| `audit:service-location`, `audit:court-hierarchy`, `audit:us12`, `audit:final`, `audit-us04`, `audit-us06`, `audit-us07`, Playwright E2E | Pre-recovery-edit full runtime verification (public TSX/JSON-LD unchanged since run) | **Pre-final-edit** *(Prior Phase 5 run)* | **PASS** | All `468` service-location pages (`chandan: 120`, `himanshu: 180`, `yugandhara: 168`), `816` US04 URLs, `0` court/compliance errors, `FAQPage: 680`, `Article: 116`, Playwright `74 passed / 46 viewport-skipped / 0 failed` |

---

## 2. Built Output Verification (`llms.txt`, `llms-full.txt`, `robots.txt`, `sitemap.xml`)

Inspected directly from compiled `.next/server/app/*.body` artifacts after `next build --webpack`:
- **`.next/server/app/llms.txt.body`:** `26,794` bytes, **`214`** URL occurrences on `https://shirsath-and-advocates.vercel.app`, **`0`** references to `shirsathassociates.in`.
- **`.next/server/app/llms-full.txt.body`:** `38,832` bytes, **`281`** URL occurrences on `https://shirsath-and-advocates.vercel.app`, **`0`** references to `shirsathassociates.in`.
- **`.next/server/app/robots.txt.body`:** `1,080` bytes, `Sitemap: https://shirsath-and-advocates.vercel.app/sitemap.xml`, **`0`** references to `shirsathassociates.in`, search & AI citation crawlers (`OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, `Googlebot`, `Bingbot`, `Applebot`) cleanly separated from training bots while `/api/` & `/admin/` remain disallowed.
- **`.next/server/app/sitemap.xml.body`:** `435,811` bytes, **`2,968`** active-host URL occurrences (`742` canonical `<url>` entries × self + 3 hreflang alternates), **`0`** off-origin URLs, **`0`** drafts, **`0`** admin routes.

---

## 3. Reconciled Register Integrity Verification

- `PHASE_5_PAGE_CREATION_REGISTER.csv`: `15` data rows (`2` `NEW_PAGE_CANDIDATE` + `13` mapped `WORKBOOK_KEYWORD` rows), `0` `[object Object]`.
- `PHASE_5_EXISTING_PAGE_EXPANSION_REGISTER.csv`: `318` data rows (`80` `WORKBOOK_KEYWORD` + `6` `PHASE9_2_EXPANSION_BLUEPRINT` + `4` `PHASE5_STRUCTURAL_IMPROVEMENT` + `228` `WORKBOOK_COMBO_920`), `0` `[object Object]`.
- `PHASE_5_MERGE_AND_CANNIBALIZATION_REGISTER.csv`: `663` data rows (`95` `WORKBOOK_KEYWORD` + `10` `WITHHELD_TOPIC_CONSOLIDATION` + `558` `WORKBOOK_COMBO_920`), `0` `[object Object]`.
- `PHASE_5_LEGAL_REVIEW_HOLD_REGISTER.csv`: `209` data rows (`57` `WORKBOOK_KEYWORD` + `134` `WORKBOOK_COMBO_920` + `13` `ADJUDICATION_FINDING_P17` + `5` `RESEARCH_HOLD_CLUSTER`), `0` `[object Object]`.
- `PHASE_5_LOCATION_PAGE_DECISIONS.csv`: `58` data rows (`55` workbook locations + `3` registry-only talukas `Haveli`, `Maval`, `Mulshi` = all `39` canonical locations reconciled 100%), `0` `[object Object]`.
- `PHASE_5_BILINGUAL_CONTENT_PLAN.csv`: `13` data rows (`2` new drafts + `6` enrichments + `5` language-stream strategies), `0` `[object Object]`.

---

## 4. Honest Gaps & Remaining Owner / Advocate Decisions (`NOT VERIFIED` External Signals)

- **GSC / Bing / CrUX / Keyword Volumes:** Still **`NOT VERIFIED`** locally (no GSC OAuth, Bing API key, Google Keyword Planner volume export, or CrUX token available in workspace; search volumes remain `null`).
- **Live ChatGPT Search / Claude Search / Perplexity Citations:** **`NOT VERIFIED`** on live external engines; local `20`-prompt benchmark (`data/ai-visibility-benchmark.json`) passes unit and `260`-query corpus checks cleanly. Also note live commit `b9b927b` currently serves stale `public/llms*.txt` until the owner authorizes Git push and Vercel deployment of this workspace.
- **Unresolved Legal Gates Blocking Publication of Held Drafts/Enrichments:**
  1. All **`13`** findings (`P16-LEG-001..012`, `P16-PAR-001`) in `docs/legal/PHASE_17_FINDING_ADJUDICATION_REGISTER.csv` remain **`PENDING`** Advocate + Owner adjudication (including `P0` blocker `P16-LEG-003` on the Marriage draft).
  2. All **`5`** held research clusters (`57` held keywords inc. Tribal/FRA, APMC/Crop Insurance, Consumer/Cyber/MACT/Labour, Malegaon Wakf/Personal Law) require Advocate scope confirmation.
  3. Pimpalner hours (`08:00–19:00` all days), court verification statuses (`requires_verification` / `missing_unverified`), and optional Phase 5 editorial diffs (`District_Hub` AEO Q&As, Marathi `Practice_x_District` meta descriptions, `LegalTopicPage.tsx:78` Marathi question heading, isolated guide cross-links) require Owner/Advocate sign-off before editing copy or pushing live.
- **Git & Deployment Boundary Maintained:** Zero files staged, zero commits created, zero pushes, zero production deploys, zero production Supabase SQL executions, and zero custom-domain DNS changes executed.
