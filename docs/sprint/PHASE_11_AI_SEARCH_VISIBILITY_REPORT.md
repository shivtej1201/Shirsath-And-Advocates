# Phase 11 — AI Search, AEO, GEO & LLM Discoverability Report

**Firm:** Shirsath & Associates (`शिरसाठ अँड असोसिएट्स`)  
**Repository:** `F:\Chandansite` (`Shirsath-And-Associates`)  
**Baseline Commit:** `b9b927be9f9b569987ecd766624b6690afa007a1` (`main`)  
**Active Deployment Target:** `https://shirsath-and-advocates.vercel.app` (`NEXT_PUBLIC_SITE_URL`, `VERCEL_ENV=production`)  
**Deferred Custom Domain (Excluded):** `shirsathassociates.in`  
**Audit Date:** 2026-12-14  
**Phase Decision:** `LOCALLY_VALIDATED_PENDING_EXTERNAL_DEPLOY_AND_SAAS_VERIFICATION`

> [!NOTE]
> Discoverability and accurate factual representation across search-enabled AI systems are the objectives of this phase. Technical readiness, `llms.txt`, `FAQPage` JSON-LD, and open crawler permissions never guarantee AI citations, answer inclusion, or search rankings.

---

## 1. Measurement Classification & Evidence Separation

To prevent conflating local validation checks with live search visibility:

| Measurement Stream | Evidence Class | Coverage | Verified Summary (`2026-12-14`) |
|---|---|---|---|
| **Google / Vertex Web Grounding (`search_web`)** | **Measured (Live Web Search Grounding)** | `9` multi-language queries (EN, MR, HI, Roman-MR, Hinglish) | **`0/9` cited `shirsath-and-advocates.vercel.app`**. Brand/office queries grounded via `justdial.com` only (wrong PINs `424305`/`424204`, wrong hours `7:00 AM`, unverified tax/IP tags); Nashik & HC lookups surfaced external collisions (`S. D. Shirsat & Associates`, `Advocate S. R. Shirsat`). |
| **ChatGPT Search, Claude Search, Perplexity, Google AI Overviews UI** | **Unavailable (`NOT VERIFIED`)** | `20` prompts (`data/ai-visibility-benchmark.json`) | External interactive consumer SaaS / API sessions cannot be executed from this CLI workspace. **Zero external SaaS citation metrics invented.** |
| **Local AI Visibility Contract Validator (`evaluateAiVisibilityResponse`)** | **Measured (Contract / Guardrail Unit Check Only)** | `20` multilingual prompt specs + collision tests | Passes unit validation in `tests/unit/ai-visibility-benchmark.test.ts` and `tests/unit/phase11-aeo-geo-discoverability.test.ts` (`4/4`); fails closed on entity collisions, wrong PINs, and missing canonical URLs. **Does NOT measure live AI answers.** |
| **Built Site AEO / Schema / `llms.txt` / Crawler Readiness** | **Measured (Local Production Build `.next/server/app`)** | `742` canonical HTML pages (`783` built pages total) + manifests | **`742/742`** carry `Organization` schema & factual disclaimers; **`734/742`** render visible review labels in `<main>`; **`688/742`** emit `FAQPage` JSON-LD; `/llms.txt` (`32,275 B`, `214` URLs), `/llms-full.txt` (`48,692 B`, `278` URLs), and `/robots.txt` (`1,080 B`) validate cleanly. |

---

## 2. Phase 11 Deliverables

| Deliverable | File | Scope |
|---|---|---|
| Main Phase 11 Report | [`PHASE_11_AI_SEARCH_VISIBILITY_REPORT.md`](file:///f:/Chandansite/docs/sprint/PHASE_11_AI_SEARCH_VISIBILITY_REPORT.md) | Executive findings, code edits, verification & boundaries |
| Multi-Language Query Benchmark | [`PHASE_11_AI_QUERY_BENCHMARK.csv`](file:///f:/Chandansite/docs/seo/PHASE_11_AI_QUERY_BENCHMARK.csv) | `9` live `search_web` probes + `20` explicitly marked `NOT_VERIFIED_EXTERNAL_SAAS` benchmark prompts |
| Citation, Collision & Mention Ledger | [`PHASE_11_LLM_CITATION_REGISTER.csv`](file:///f:/Chandansite/docs/seo/PHASE_11_LLM_CITATION_REGISTER.csv) | Reconciles official-site miss, Justdial NAP drift, external namesake collisions, and live `b9b927b` endpoint drift |
| Entity Disambiguation & Accuracy Report | [`PHASE_11_ENTITY_ACCURACY_REPORT.md`](file:///f:/Chandansite/docs/seo/PHASE_11_ENTITY_ACCURACY_REPORT.md) | Firm vs Pimpalner HQ vs 4 districts vs 3 advocates vs 8 practice areas |
| Page-Group AEO Audit & Register | [`PHASE_11_AEO_CONTENT_IMPROVEMENTS.csv`](file:///f:/Chandansite/docs/seo/PHASE_11_AEO_CONTENT_IMPROVEMENTS.csv) | Built HTML counts across all `17` canonical page groups (`742` URLs) + `8` held Phase 9.2 items |
| AI Crawler & Manifest Validation | [`PHASE_11_AI_CRAWLER_VALIDATION.md`](file:///f:/Chandansite/docs/seo/PHASE_11_AI_CRAWLER_VALIDATION.md) | `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, training crawler separation, `robots.txt`, `llms.txt`, `llms-full.txt`, security headers |

---

## 3. Live Multi-Language Query & Citation Findings

Across `9` directly executed `search_web` probes on `2026-12-14` (`PHASE_11_AI_QUERY_BENCHMARK.csv`):
1. **Domain indexability gap (`P11-WEB-01`):** `site:shirsath-and-advocates.vercel.app` returned `0` site citations and retrieved unrelated advocate websites (`vml.in` / Tanmay S. Shirsat). Live production still reflects pre-sprint commit `b9b927b` until owner-authorized push and deployment.
2. **Third-party directory drift overriding canonical NAP (`P11-WEB-02`, `P11-WEB-05`, `P11-WEB-06`, `P11-WEB-08`):** Branded English and Marathi searches cited `justdial.com`, surfacing wrong PIN codes (`424305` and Marathi `424204 / ४२४ २०४` vs verified `424306`), wrong hours (`7:00 AM` / `सकाळी ७:००` vs verified `08:00 AM – 7:00 PM`), unverified categories (*tax law* / `करविषयक कायदे`), and zero association with `shirsathassociates@gmail.com`.
3. **Critical regional namesake collisions (`P11-WEB-04`, `P11-WEB-07`):**
   - Searching `"Shirsath & Associates" Nashik criminal` returned unrelated Nashik firm **`S. D. Shirsat & Associates` (MG Road, Nashik)** on Justdial instead of Nashik district counsel **Adv. Himanshu Sonawane**.
   - Searching `"शिरसाठ एंड एसोसिएट्स" ... बॉम्बे हाई कोर्ट औरंगाबाद बेंच शिरसाठ` retrieved unrelated eCourts entry **`Advocate S. R. Shirsat`** and misspelled Sakri taluka as **`साखरे`** in summary text.
4. **Non-branded local and Hinglish misses (`P11-WEB-03`, `P11-WEB-09`):** Sakri/Dhule and Shahada/Nandurbar non-branded queries returned generic directories (`ecourtsindia.com`, `lawrato.com`, `freelaw.in`) and official `dcourts.gov.in` / `ecourts.gov.in` portals with `0` firm citations.

---

## 4. Phase 11 AEO & Machine-Readable Refinements Implemented

1. **Aligned AI Manifest Qualification & Governance (`lib/seo/llms-manifests.ts`):**
   - Qualified `24/7` enquiry availability in `buildLlmsTxt` and `buildLlmsFullTxt` (`Q1` EN & MR) to clarify *"enquiry intake only — personal consultations by appointment via Pimpalner office"*, matching Phase 10 UI components.
   - Added explicit editorial governance metadata (`Editorial & Factual Review: December 2026`) and Q6 confirming that `13` pending review findings, Phase 9.2 drafts, and excluded sub-localities stay offline (`HTTP 404`) and excluded from `sitemap.xml`.
2. **Visible Review-Date Hygiene Across Core Authority Templates (`components/seo/EntitySummaryAndSources.tsx` + 8 page templates):**
   - Added opt-in `includeReviewStamp` on `AuthoritativeSources` and enabled it across [`office/page.tsx`](file:///f:/Chandansite/app/%5Blocale%5D/office/page.tsx), [`AdvocateProfile.tsx`](file:///f:/Chandansite/components/advocate/AdvocateProfile.tsx), [`areas-served/[district]/page.tsx`](file:///f:/Chandansite/app/%5Blocale%5D/areas-served/%5Bdistrict%5D/page.tsx), [`practice/[slug]/page.tsx`](file:///f:/Chandansite/app/%5Blocale%5D/practice/%5Bslug%5D/page.tsx), [`about/page.tsx`](file:///f:/Chandansite/app/%5Blocale%5D/about/page.tsx), [`advocates/page.tsx`](file:///f:/Chandansite/app/%5Blocale%5D/advocates/page.tsx), [`areas/page.tsx`](file:///f:/Chandansite/app/%5Blocale%5D/areas/page.tsx), and [`practice/page.tsx`](file:///f:/Chandansite/app/%5Blocale%5D/practice/page.tsx).
   - Built-HTML sweep verified **`734 / 742`** pages now display visible review metadata (leaving only `Home`, `Contact`, `Declaration` and `Core_Legal_Resources`'s hub summary which displays `Statutory Review Status` labels).
   - Preserved `Practice_x_District` (`32` pages) free of synthetic FAQs or schema-only bloat unless validated by future GSC query demand.
3. **Regression Tests Added:** [`tests/unit/phase11-aeo-geo-discoverability.test.ts`](file:///f:/Chandansite/tests/unit/phase11-aeo-geo-discoverability.test.ts) (`4` tests covering `llms*.txt`, separated AI crawler policy, `includeReviewStamp` wiring, and `evaluateAiVisibilityResponse` collision fail-closed behavior).

---

## 5. Post-Edit Verification Results

| Check / Command | Result | Exact Observed Scope / Exception |
|---|---|---|
| `npm run typecheck` (`tsc --noEmit`) | **PASS** | `0` errors across repository |
| `npm run lint` (`eslint .`) | **PASS** | `0` errors across repository |
| `npm run test` (`vitest run`) | **61/62 files PASS** (`289/290` tests) | **1 infra failure:** `phase18-disposable-postgres.test.ts` failed with `psql: could not extend file "base/16388/2604": No space left on device` because local Windows `C:\` has ~`33 MB` free (`34,594,816` bytes; PostgreSQL lives on `C:\`). All `61` code/SEO/GEO/AEO/security test files passed completely (`289` tests, including `phase11-aeo-geo-discoverability.test.ts` `4/4`). |
| `next build --webpack` | **PASS** | `783/783` static pages generated cleanly (`NEXT_PUBLIC_SITE_URL=https://shirsath-and-advocates.vercel.app`) |
| `npm run audit:mapping` | **PASS** | `742` sitemap URLs, `11` redirects, `6` profiles, `86` location URLs, `32` practice-district URLs, `0` failures |
| `npm run audit:service-location` | **PASS** | `468/468` pages, `0` critical failures |
| `npm run audit:seo-production` | **PASS** | `742/742` pages, `0` canonical/hreflang/sitemap/broken-link errors |
| `npm run audit:court-hierarchy` | **PASS** | `201` source files, `742` built HTML pages, `0` violations |
| `node scripts/audit-us07-geo-entities.mjs` | **PASS** | `742/742` pages, `0` entity/schema/origin errors |
| `node scripts/audit-geo-and-inventory.mjs` | **PASS** | `742` pages, `260/260` benchmark queries, `0` duplicates, `0` orphans, max depth `2`, min inbound links `9` |
| Playwright E2E (`indexation-activation`, `entity-schema`, `compliance`, `--workers=1`) | **12 passed**, `8 skipped`, `0 failed` | Desktop-only specs skipped on `mobile-chromium`; verified live `/llms.txt`, `/llms-full.txt`, `/sitemap.xml`, `78` location hubs, entity schema, and compliance (`0` failures) |

---

## 6. Boundaries & Next Owner Actions

- **Boundaries honored:** Zero domain migration to `shirsathassociates.in`, zero fabricated AI citations or SaaS results, zero AI-only schema spam, zero legal draft promotions (`13` findings & `8` Phase 9.2 items remain held), and zero `git add`/`commit`/`push`/`deploy`.
- **Owner external actions:** Free disk space on local `C:\` if running local PostgreSQL migration tests; authorize deployment of accumulated local fixes (including `llms*.txt`, Admin removal, and UI/AEO updates); verify GSC + Bing Webmaster Tools; clean up external Justdial NAP/category drift (`424305`/`424204`/`7:00 AM` -> `424306`/`08:00 AM – 7:00 PM`); and spot-check interactive ChatGPT Search / Claude Search / Perplexity post-indexing.
- Phase 12 has **not** started. Stopping for owner review.
