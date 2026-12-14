# Phase 8 — SEO, GEO, AEO & LLM Visibility Measurement Report

**Firm:** Shirsath & Associates (`शिरसाठ अँड असोसिएट्स`)  
**Repository:** `F:\Chandansite` (`main`, baseline HEAD `b9b927be9f9b569987ecd766624b6690afa007a1`, uncommitted Phase 2–7 changes preserved; zero staged/committed/pushed changes)  
**Active Deployment Host Audited:** `https://shirsath-and-advocates.vercel.app` (`NEXT_PUBLIC_SITE_URL`, `VERCEL_ENV=production`)  
**Deferred Custom Domain (Not Active / Excluded):** `shirsathassociates.in`  
**Collection Date:** `2026-12-14`  
**Objective:** Establish an empirical, fabrication-free visibility measurement baseline across Google Search, Bing, Answer Engines (AEO), Local Discovery, Competitor Landscape, and LLM Citation Systems. *Discoverability and factual entity accuracy are the goals — neither guaranteed search rankings nor guaranteed AI recommendations are claimed.*

---

## 1. Executive Summary & Strict Reporting Disclosure (Section 9 Compliance)

| Measurement Pillar | Classification | Source | Method & Sample Size | Key Measured Result (`2026-12-14`) | Limitations |
| --- | --- | --- | --- | --- | --- |
| **Live Production Deployment vs. Local Build (`shirsath-and-advocates.vercel.app`)** | **Measured** | Live `https://shirsath-and-advocates.vercel.app` + local `.next/` | Direct `Invoke-WebRequest` non-redirecting GET probes (`7` key routes) | Live still serves `b9b927b`: `/sitemap.xml` (`200`, `435,811 B`, active host) & `/robots.txt` (`200`, `1,080 B`, active host), **BUT live `/llms.txt` (`29,518 B`) and `/llms-full.txt` (`44,183 B`) still serve `0` active vercel URLs & `>=1` legacy `shirsathassociates.in` strings**, and `/admin/login` still returns `200 noindex`. Locally fixed (`app/llms*.txt/route.ts` + Admin `404`), awaiting owner push+deploy. | Read-only live HTTP probe reflects unpushed `b9b927b` production state. |
| **Google Web Indexation & Grounding Probes (`search_web`)** | **Measured** | Live Google / Vertex Web Grounding (`search_web`) | `8` targeted queries (`2026-12-14`): domain `site:`, firm/Pimpalner EN/MR, Sakri property, competitor lookups | **`site:shirsath-and-advocates.vercel.app` returned `0` indexed matches** (confused with unrelated *Shirsat* firms). **`0 / 8` probes cited `shirsath-and-advocates.vercel.app`**. Brand/office queries cited **`justdial.com` only**, exposing third-party PIN drift (`424305` vs `424306`), unverified practice tags (*taxation, IP, accident claims*), and missing `shirsathassociates@gmail.com` brand linkage. | `search_web` reflects live Google web-grounding index state (currently unindexed + stale live `b9b927b` `/llms.txt`), not interactive consumer SaaS UI. |
| **GSC & Bing Metrics (`Impressions`, `Clicks`, `CTR`, `Position`, `Country`, `Device`)** | **Unavailable (`NOT VERIFIED`)** | `.env.local` & `lib/seo-intelligence/providers/status.ts` | Inspect provider env vars & `STAGE12_SEARCH_PERFORMANCE_BASELINE.csv` (`505` unified queries; `742` pages) | **`NOT VERIFIED` (`null`)** — `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SEO_TOKEN_ENCRYPTION_KEY`, `BING_WEBMASTER_API_KEY`, and `BING_WEBMASTER_SITE_URL` are unset (`NOT_CONFIGURED`). | Zero search volume, keyword difficulty, impression counts, CTR, or position numbers fabricated or extrapolated. |
| **Interactive AI Assistants (`ChatGPT Search`, `Claude Search`, `Perplexity`, UI `Google AI Overviews`)** | **Unavailable (Could Not Reproduce)** | External SaaS UIs / `data/ai-visibility-benchmark.json` | Interactive SaaS query checks vs local `20`-prompt contract validator (`evaluateAiVisibilityResponse`) | Interactive SaaS results **`NOT VERIFIED`** (*could not be reproduced from CLI workspace*). Local unit evaluator (`20` prompts across EN/MR/HI/Roman-MR) & `260`-query corpus check pass structurally (`20/20`, `260/260`). | Local unit evaluation tests schema/guardrail validation only — **it does NOT measure or guarantee live model recommendations**. |
| **AEO Structural & Content Readiness Audit** | **Measured** | `.next/server/app/*.html` + `PHASE_7_STRUCTURED_DATA_AUDIT.csv` | Direct DOM parse of all **`742`** built canonical pages + **`8`** held Phase 9.2 items | **`742/742` (`100%`)** carry informational-vs-legal-advice BCI disclaimers; **`736/742` (`99.2%`)** render statutory/Bar source links cleanly; **`688/742` (`92.7%`)** carry `FAQPage` Q&As. **Measured Gaps:** **`0/742`** render an explicit visible *"Last reviewed"* freshness date in `<main>`; **`0/32`** `Practice_x_District` pages carry FAQ Q&As; **`8`** Phase 9.2 statutory drafts/enrichments remain held off-site pending `13` `P16` findings. | HTML/DOM structure supports AEO parsing but never guarantees inclusion in AI Overviews or answer citations. |
| **Local Discovery & Single-Office Compliance** | **Measured (Repo/Web) / Unavailable (Map Pack)** | `lib/location-directory.ts`, `audit:mapping`, `search_web` | `1` Office HQ + `4` Districts + `39` Talukas (`44` rows) + `468` service-location pages | **`44/44`** local entities preserve strictly **1** physical office (`Pimpalner, Tal. Sakri, Dist. Dhule 424306`), `0` fake branches, `0` advocate leaks. Live Map Pack / GBP Insights rank is **`NOT VERIFIED`**. Third-party Justdial NAP shows conflicting PIN `424305` on brand search. | No fake local offices or GPBs claimed; Map Pack rank unverified without external local tracker/GBP console. |
| **CrUX Real-User Core Web Vitals** | **Unavailable (`NOT VERIFIED`)** vs **Lab Measured** | Phase 7 `US05` Chromium telemetry | `14` desktop + `14` throttled mobile lab runs vs external CrUX | **CrUX Field:** `NOT VERIFIED`. **Chromium Lab (`0` failures):** Desktop LCP `136–244 ms`, Mobile throttled LCP `744–1,152 ms` (content leaves) & `2,292–2,328 ms` (Home), Mobile TBT `488–1,102 ms` (Marathi fonts `380.6 KB` vs EN `84.6 KB`). | Lab telemetry cannot substitute for real-user CrUX distributions. |

---

## 2. Preflight & Live Domain State Verification (`2026-12-14`)

Inspecting `PHASE_5_KEYWORD_PAGE_EXPANSION_REPORT.md`, `PHASE_6_IMPLEMENTATION_REPORT.md`, `PHASE_7_TECHNICAL_SEO_REPORT.md`, `SEARCH_RANKING_BASELINE_AND_TRACKING.md`, `COMPETITOR_GAP_ANALYSIS.md`, and live `https://shirsath-and-advocates.vercel.app` confirms:

1. **Public Page Architecture Remains Locked at `742` Canonical URLs:** `371` EN + `371` MR across `10` route families; zero unapproved drafts promoted (`20` withheld topic routes and `2` held Phase 9.2 drafts return `404` locally).
2. **Active Split-Brain Live Deployment Drift Measured Today (`2026-12-14`):**
   - `GET https://shirsath-and-advocates.vercel.app/sitemap.xml` -> `200`, `435,811 B` (`shirsath-and-advocates.vercel.app`)
   - `GET https://shirsath-and-advocates.vercel.app/robots.txt` -> `200`, `1,080 B` (`shirsath-and-advocates.vercel.app`)
   - **`GET https://shirsath-and-advocates.vercel.app/llms.txt`** -> `200`, `29,518 B`, **`0` active Vercel host hits / `shirsathassociates.in` hits present** (live production still runs `b9b927b` before Phase 4–6 fixes).
   - **`GET https://shirsath-and-advocates.vercel.app/llms-full.txt`** -> `200`, `44,183 B`, **`0` active Vercel host hits / `shirsathassociates.in` hits present**.
   - **`GET https://shirsath-and-advocates.vercel.app/admin/login`** -> `200` (`X-Robots-Tag: noindex, nofollow`), whereas local repository returns `404` (`noindex, nofollow, no-store`).

---

## 3. Multi-Language Keyword Universe Measurement ([`PHASE_8_KEYWORD_PERFORMANCE_REGISTER.csv`](file:///f:/Chandansite/docs/seo/PHASE_8_KEYWORD_PERFORMANCE_REGISTER.csv))

All **`505`** unique tracked queries across two verified catalogs are reconciled cleanly by language stream and search intent with **`0` fabricated search metrics**:

| Catalog & Language Stream | Count | Canonical Mapping Status | Live External Telemetry (`GSC` / `Bing`) |
| --- | ---: | --- | --- |
| **`GEO_BENCHMARK_260` — English** (`data/geo-query-benchmark.json`) | `130` | `PUBLISHED_CANONICAL_742` | **`NOT_VERIFIED`** (`GOOGLE_CLIENT_ID` / `BING_WEBMASTER_API_KEY` unset) |
| **`GEO_BENCHMARK_260` — Marathi** (`data/geo-query-benchmark.json`) | `130` | `PUBLISHED_CANONICAL_742` | **`NOT_VERIFIED`** |
| **`WORKBOOK_RESEARCH_245` — Hinglish** (`data/search-research-import.json`) | `157` | `EXPAND`, `MERGE`, `HOLD_LEGAL_REVIEW`, `REJECT`, `CREATE_DRAFT` | **`NOT_VERIFIED`** |
| **`WORKBOOK_RESEARCH_245` — Marathi** | `19` | Reconciled in Phase 5 (`TRANSLATE` / `EXPAND` / `MERGE` / `HOLD` / `REJECT`) | **`NOT_VERIFIED`** |
| **`WORKBOOK_RESEARCH_245` — Marathi (Roman)** | `10` | Normalized into `/mr/*` or `/legal-resources/*` without doorway URLs | **`NOT_VERIFIED`** |
| **`WORKBOOK_RESEARCH_245` — Hinglish / Marathi** | `15` | Consolidated onto canonical EN+MR targets | **`NOT_VERIFIED`** |
| **`WORKBOOK_RESEARCH_245` — Hindi Script** | `10` | Mapped to EN/MR guides + `ContactPoint` `availableLanguage: Hindi` (`0` `/hi/` clones) | **`NOT_VERIFIED`** |
| **`WORKBOOK_RESEARCH_245` — Hinglish / Urdu** | `10` | `MERGE` (`1`), `HOLD` (`7` Malegaon specialized), `REJECT` (`2` Urdu script clones) | **`NOT_VERIFIED`** |
| **`WORKBOOK_RESEARCH_245` — English / Spelling Variants / Voice Style** | `24` (`9 + 9 + 6`) | Consolidated & deduplicated onto canonical hubs | **`NOT_VERIFIED`** |
| **Total Reconciled Keyword Inventory** | **`505`** | `260` Published Benchmark + `245` Reconciled Workbook (`10` `CREATE`, `54` `EXPAND`, `29` `TRANSLATE`, `51` `MERGE`, `44` `REJECT`, `57` `HOLD_LEGAL_REVIEW`) | **All Impressions / Clicks / CTR / Avg Position / Country / Device / Movement = `NOT_VERIFIED`** |

---

## 4. Local & Geographic Discovery ([`PHASE_8_LOCAL_VISIBILITY_REGISTER.csv`](file:///f:/Chandansite/docs/seo/PHASE_8_LOCAL_VISIBILITY_REGISTER.csv))

Tracked **`44`** local entities (`1` Physical Office HQ + `4` Districts + `39` Approved Locations):
- **Single-Office Fidelity (`100%`):** Only `Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra 424306` is declared as a physical office across all `742` pages. Nashik (`15` locations, **Adv. Himanshu Sonawane**), Pune (`14` locations, **Adv. Yugandhara Gadage**), and Nandurbar (`6` locations, **Adv. Chandan D. Shirsath**) represent regional practice/court coverage only. Zero fake branches or fabricated GBPs exist.
- **Measured External Local Entity Issue:** Live `search_web` probes on `2026-12-14` surfaced third-party **`justdial.com`** as the sole web-grounded citation for brand/office queries in Pimpalner, showing **conflicting PIN `424305` vs `424306`** and listing unverified categories (*taxation, accident claims, intellectual property cases, service matters*), while failing to associate `shirsathassociates@gmail.com` or `https://shirsath-and-advocates.vercel.app`.
- **Map Pack Ranking Status:** **`NOT_VERIFIED`** across all `44` rows (no GBP Insights or Map Pack rank API connected).

---

## 5. AEO Content Quality Audit Across All `742` Pages ([`PHASE_8_AEO_CONTENT_GAP_REGISTER.csv`](file:///f:/Chandansite/docs/seo/PHASE_8_AEO_CONTENT_GAP_REGISTER.csv))

Measured directly across every HTML document in `.next/server/app/`:

1. **Strengths Verified at `742`-Page Scale:**
   - **Legal-Info vs. Legal-Advice Distinction & BCI Safeguard:** **`742/742` (`100%`)** pages carry clear non-solicitation & informational-scope disclaimers.
   - **Authoritative Official Sources:** **`736/742` (`99.2%`)** published pages include official judicial, statutory, or Bar Council citations (`indiaCode`, `dcourts`, `bhulekh`, `nalsa`, `barcouncilofindia`, `barcouncilmahgoa`). Only `Home` (`2`), `Contact` (`2`), and `Declaration` (`2`) omit them cleanly.
   - **FAQ & Answer Structuring:** **`688/742` (`92.7%`)** pages render structured visible FAQs + matching `FAQPage` JSON-LD (improved `+8` in Phase 6 via District Hubs). Word counts run concisely `456–1,201` words on substantive hubs/matrices (`179–250` on `Contact`/`Declaration`).
2. **Concrete AEO Content Gaps Measured Today:**
   - **Missing Visible Verification / Review Dates (`0/742` in `<main>`):** Neither `Legal_Topic_Guide` (`52`) nor `Legal_Topic_x_District` (`64`) nor `Office`/`Advocate_Profile` visibly prints a clear *"Last reviewed / अद्यतनित दिनांक"* metadata stamp inside `<main>`. *(Do not fabricate dates — stamp actual review dates only as human reviews occur.)*
   - **`Practice_x_District` Landing Pages (`0/32` FAQ coverage):** The `32` high-intent district-practice pages (`criminal-lawyers-in-dhule`, etc.) currently lack Q&As (`0/32`). *(Do NOT add FAQs purely for schema markup; evaluate adding 2 genuinely useful, court-specific Q&As per district only where GSC query data justifies it.)*
   - **Held Statutory Richness (`8` Phase 9.2 Blueprints/Drafts):** Deeper Maharashtra explainers (7/12 & Ferfar RTS appeals, Mamlatdars' Court boundary limitations, BNSS Zero FIR/Bail sections, Civil pecuniary jurisdiction, Marathi revenue glossary, Wills/Succession, and Marriage 3-witness correction) remain held offline cleanly behind `13` pending `P16` legal/parity adjudications (`PHASE_17_FINDING_ADJUDICATION_REGISTER.csv`).

---

## 6. GEO & LLM Citation Benchmark ([`PHASE_8_LLM_CITATION_BENCHMARK.csv`](file:///f:/Chandansite/docs/seo/PHASE_8_LLM_CITATION_BENCHMARK.csv))

Measured with strict separation between answer classes (**remember: `llms.txt`, JSON-LD, and open `robots.txt` enable retrieval — they never guarantee citations or recommendations**):

1. **Search-Enabled Live Web Grounding (`search_web`, `7` probes on `2026-12-14`):**
   - **Domain Grounding (`site:shirsath-and-advocates.vercel.app`):** **Unindexed (`0` domain mentions / `0` citations)**; model retrieved unrelated firms (*Tanmay S. Shirsat*, *V-Maverick Legal*).
   - **Branded & Office Probes (`EN` / `MR` / `Pimpalner` / `Gmail`):** **`0 / 4` cited `https://shirsath-and-advocates.vercel.app`**. Grounding relied **100% on `justdial.com`**, surfacing `PIN 424305` on branded search vs `PIN 424306` on address search, emitting unverified categories (*taxation, IP, accident claims*), omitting Pune/Nashik/Nandurbar advocate assignments, and reporting `"unable to find records"` connecting `"Shirsath & Associates"` with `shirsathassociates@gmail.com`.
   - **Unbranded Regional Property Probe (`Sakri Dhule`):** **`0` mentions, `0` citations** for Shirsath & Associates (cited `ecourtsindia.com`, `lawrato.com`, `justdial.com`).
2. **Model-Generated & Interactive Search-Enabled SaaS Platforms (`ChatGPT Search`, `Claude Search`, `Perplexity`, UI `Google AI Overviews`):**
   - **Could Not Be Reproduced (`20/20` prompts `NOT VERIFIED`):** External interactive SaaS sessions/APIs are unavailable from this agent workspace. Local unit benchmark tests (`tests/unit/ai-visibility-benchmark.test.ts` + `audit-geo-and-inventory.mjs`) verify deterministic guardrail validation cleanly (`20/20` and `260/260`), but are explicitly excluded from real citation metrics.

---

## 7. Competitor & Search-Intent Gap Analysis ([`PHASE_8_COMPETITOR_GAP_REGISTER.csv`](file:///f:/Chandansite/docs/seo/PHASE_8_COMPETITOR_GAP_REGISTER.csv))

Publicly observed competing legal platforms via live `search_web` (`2026-12-14`):
- **Legal Aggregators & Directories (`lawrato.com`, `freelaw.in`, `vakilsearch.com`, `justdial.com`):** Dominate city-level transactional searches across Dhule, Nandurbar, Nashik, and Pune; `lawrato.com` includes Marathi guidance; `freelaw.in` indexes categorized Dhule/Nandurbar court directories; `justdial.com` currently captures branded Pimpalner queries due to third-party authority while introducing NAP drift (`424305`).
- **Statutory & Court Portals (`indiankanoon.org`, `dcourts.gov.in`, `ecourts`):** Own raw statutory/judgment and official pleader lookups; lack bilingual plain-language procedural guides for lay litigants.
- **Indexed Regional Firms (`dnlegal.in`, `advjayasharma.com` in Nashik; `solomonco.in`, `atlegal.in` in Pune):** Benefit from custom-domain indexing for corporate/civil/7/12 agricultural property intent — whereas **none surfaced comparable dual-script EN+MR `39`-taluka coverage**, leaving a clear, ethical differentiation lane once Shirsath & Associates deploys, indexes, and adjudicates its held 7/12 & rural property explainers. *(Traffic volumes, backlink counts, and domain authority of competitors are `NOT VERIFIED` without external paid SERP tools.)*

---

## 8. Prioritized Backlog & 30/60/90-Day Plan

Full scored backlog resides in [`PHASE_8_PRIORITIZED_ACTION_BACKLOG.csv`](file:///f:/Chandansite/docs/seo/PHASE_8_PRIORITIZED_ACTION_BACKLOG.csv) (`10` items), ordering **(1) Live `llms.txt`/Admin deployment parity -> (2) GSC/Bing indexation setup -> (3) Justdial NAP correction (`424305 -> 424306`) & hours signoff -> (4) Adjudicating held statutory enrichments on existing URLs -> (5) Visible AEO review-date hygiene -> (6) Held draft adjudication (`Wills`, `Marriage` P0 witness fix) ONLY AFTER existing-page enrichments**.

See the complete operational cadence in [`PHASE_8_30_60_90_DAY_MEASUREMENT_PLAN.md`](file:///f:/Chandansite/docs/seo/PHASE_8_30_60_90_DAY_MEASUREMENT_PLAN.md).

---

## 9. Complete Phase 8 Deliverables Checklist

1. [`PHASE_8_VISIBILITY_MEASUREMENT_REPORT.md`](file:///f:/Chandansite/docs/sprint/PHASE_8_VISIBILITY_MEASUREMENT_REPORT.md) *(this report)*
2. [`PHASE_8_KEYWORD_PERFORMANCE_REGISTER.csv`](file:///f:/Chandansite/docs/seo/PHASE_8_KEYWORD_PERFORMANCE_REGISTER.csv) (`505` unified keyword rows)
3. [`PHASE_8_LOCAL_VISIBILITY_REGISTER.csv`](file:///f:/Chandansite/docs/seo/PHASE_8_LOCAL_VISIBILITY_REGISTER.csv) (`44` HQ/District/Taluka rows)
4. [`PHASE_8_AEO_CONTENT_GAP_REGISTER.csv`](file:///f:/Chandansite/docs/seo/PHASE_8_AEO_CONTENT_GAP_REGISTER.csv) (`25` template/draft AEO rows)
5. [`PHASE_8_LLM_CITATION_BENCHMARK.csv`](file:///f:/Chandansite/docs/seo/PHASE_8_LLM_CITATION_BENCHMARK.csv) (`27` live-web & SaaS-benchmark rows)
6. [`PHASE_8_COMPETITOR_GAP_REGISTER.csv`](file:///f:/Chandansite/docs/seo/PHASE_8_COMPETITOR_GAP_REGISTER.csv) (`9` verified competitor/directory comparisons)
7. [`PHASE_8_PRIORITIZED_ACTION_BACKLOG.csv`](file:///f:/Chandansite/docs/seo/PHASE_8_PRIORITIZED_ACTION_BACKLOG.csv) (`10` prioritized items)
8. [`PHASE_8_30_60_90_DAY_MEASUREMENT_PLAN.md`](file:///f:/Chandansite/docs/seo/PHASE_8_30_60_90_DAY_MEASUREMENT_PLAN.md)
