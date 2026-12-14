# Phase 8 — 30 / 60 / 90-Day Search, AEO, Local & AI Visibility Measurement Plan

**Active Property Measured:** `https://shirsath-and-advocates.vercel.app` *(Custom domain `shirsathassociates.in` deferred to a separate authorized cutover phase)*  
**Plan Created:** `2026-12-14`  
**Strict Policy:** Milestones measure *execution readiness, indexation telemetry, factual entity hygiene, and observed citations* — never promised rankings, guaranteed traffic growth, or guaranteed AI recommendations. Search-engine crawl and re-ranking timelines depend on external algorithms outside firm control.

---

## Prerequisites Before Day 1 Tracking Starts

Until authorized by the owner outside this read-only phase:
1. **Deploy Pending Workspace Release:** Commit/push and deploy local fixes (`app/llms.txt/route.ts`, `app/llms-full.txt/route.ts`, Admin `404 noindex`, Phase 6 District FAQs & internal links) to `https://shirsath-and-advocates.vercel.app`.
2. **External Verification Setup:** Complete `PHASE_7_SEARCH_ENGINE_VERIFICATION_CHECKLIST.md` (`GSC` URL-prefix property, `Bing` Webmaster Tools, submit `sitemap.xml`).
3. **External Justdial NAP Cleanup:** Owner corrects `Karasut Nivas, Pimpalner, Tal. Sakri, Dist. Dhule` PIN `424305 -> 424306`, removes unverified category tags (*taxation, IP, accident claims*), and confirms office hours (`08:00–19:00`).

---

## Days 1–30 — Indexation Baseline, Live Entity Correction & SaaS Cycle 1

| Metric / Activity | Data Source & Method | Target Check / Success Signal (No Guarantees) | Owner / Reviewer |
| --- | --- | --- | --- |
| **1. Post-Deploy Live Route Audit** | Direct HTTPS `GET` checks on `/llms.txt`, `/llms-full.txt`, `/sitemap.xml`, `/robots.txt`, `/admin/login` | Live `/llms*.txt` serves `100%` `shirsath-and-advocates.vercel.app` (`0` `shirsathassociates.in`); `/admin/login` returns `404 noindex, nofollow, no-store`. | Technical Lead |
| **2. GSC & Bing Coverage Capture (Cycle 1)** | GSC *Indexing -> Pages* + *Sitemaps* + *Search Analytics*; Bing *Sitemaps* & *Index Explorer* (`page` + `query` + `country` + `device`) | Verify `742` submitted URLs parsed cleanly without server `5xx` or accidental `noindex` errors; export baseline impressions, clicks, CTR, and position across all 4 language streams (`EN`, `MR`, `HI`, `Roman-MR`). | Owner / Analyst |
| **3. First Live 20-Prompt LLM SaaS Benchmark** | Interactive execution of all `20` prompts (`data/ai-visibility-benchmark.json`) across **ChatGPT Search**, **Claude Search**, **Perplexity**, **Google AI Overviews** (`80` total observations) | Score verbatim `firmMentioned`, `currentDomainCited` (vs uncited mention), `officeAddressCorrect` (`Pimpalner 424306`), `advocateIsolation`, `zeroFabricatedClaims` via `evaluateAiVisibilityResponse()`. Separate live web-search answers from ungrounded answers cleanly. | Search Analyst |
| **4. Re-Run `search_web` Pimpalner Grounding Check** | Repeat the `8` `2026-12-14` web-grounding probes (`site:`, Brand, Advocate, Sakri Property, Marathi Office, Gmail) | Observe whether `424305` Justdial drift clears after owner edit and whether official pages appear in search grounding. | Search Analyst |
| **5. Priority P0/P1 Legal Adjudication Batch 1** | Owner + Advocate adjudication (`PHASE_17_FINDING_ADJUDICATION_REGISTER.csv`) | Adjudicate `P16-LEG-005..012` enabling Phase 9.2 enrichments on **existing** `/legal-resources/*` pages (`7/12`, `Ferfar`, `Ancestral Partition`, `Mamlatdars' Court`, `BNSS FIR/Bail`, `Civil Jurisdiction`). | Assigned Advocates + Owner |

---

## Days 31–60 — Existing-Page AEO Optimization, Low-CTR Diagnosis & CrUX Check

| Metric / Activity | Data Source & Method | Target Check / Success Signal (No Guarantees) | Owner / Reviewer |
| --- | --- | --- | --- |
| **1. Low-CTR & Intent Mismatch Audit (`505`-Query Matrix)** | Join real GSC/Bing `30-day` export (`impressions`, `clicks`, `CTR`, `position`) into `PHASE_8_KEYWORD_PERFORMANCE_REGISTER.csv` + `ranking-engine.ts` `detectLowCtrOpportunities()` | Identify **existing** pages with observed impressions where Marathi, English, or Hinglish title/meta or H2 clarity fails to match user intent — optimize existing pages BEFORE creating any new pages. | Search Analyst |
| **2. Apply Approved Existing-Page Enrichments & AEO Review Stamps** | Approved `P16-LEG-005..012` copy + `<main>` last-reviewed dates (`LegalTopicPage.tsx`, `TopicLocationPage.tsx`) | Zero unapproved legal text published; EN & MR legal meaning equivalence verified cleanly on enriched existing guides; authentic review dates displayed visibly. | Technical Lead + Advocate |
| **3. CrUX vs. Lab Mobile CWV Review** | GSC *Core Web Vitals* / CrUX Field Data compared against `audit-us05-performance.mjs` Lab Baseline | Verify whether field mobile INP/LCP mirrors lab passes (`744–2,328 ms` LCP) or requires client hydration trimming on `[locale]/layout` (`250,972 B`) & Devanagari font optimization (`380.6 KB`). | Frontend Engineer |
| **4. District Hub & `Practice_x_District` Evaluation** | Inspect GSC query logs for `areas-served/[district]` and `*-lawyers-in-*` (`32` pages) | Decide using real impression data whether any `Practice_x_District` page merits `2` court-specific factual FAQs (only if helpful to litigants, never for schema alone). | Search Analyst + Advocate |
| **5. Live 20-Prompt LLM SaaS Benchmark (Cycle 2)** | Repeat `20` prompts × `4` platforms + `delta vs. Day 30` column | Track change in accurate citation rate (`shirsath-and-advocates.vercel.app`), suppression of `424305` / unverified tags, and elimination of wrong-district advocate attribution. | Search Analyst |

---

## Days 61–90 — Draft Promotion Eligibility, Scope Review & Cutover Decision Gate

| Metric / Activity | Data Source & Method | Target Check / Success Signal (No Guarantees) | Owner / Reviewer |
| --- | --- | --- | --- |
| **1. Held Draft Adjudication (`P9_2-DRAFT-WILLS` & `P9_2-DRAFT-MARRIAGE`)** | Phase 17 adjudication workflow (`P16-LEG-001..004`, `P16-PAR-001` including Sec. 6B 3-witness fix) | Only if Advocate AND Owner decisions are both signed and parity-verified may Wills/Succession or Marriage drafts advance past `DRAFT_READY` -> `PUBLICATION_APPROVED` (raising sitemap carefully only after approval). | Assigned Advocates + Owner |
| **2. Held Cluster Scope Decision (`57` Held Keywords / `5` Clusters)** | Advocate written confirmation for Tribal/FRA, APMC/Crop Insurance, Consumer/Cyber/MACT/Labour, Malegaon Personal Law/Wakf, Pimpri-Chinchwad / Manmad / Dondaicha | Either confirm active practice acceptance (queue carefully researched bilingual briefs) OR formally mark **OUT OF SCOPE / REJECT** to avoid holding orphaned backlog items indefinitely. | Principal Advocate & Associated Advocates |
| **3. Quarterly Competitive & Content Quality Audit** | Re-check `lawrato.com`, `freelaw.in`, regional Nashik/Pune firms, `search_web`, `audit-us06-compliance.mjs`, `audit-us07-geo-entities.mjs` | Confirm `0` BCI Rule 36 compliance drift, `0` single-office violations across 4 districts, `0` duplicate metadata across `742+` pages. | Compliance & QA Lead |
| **4. Custom-Domain Readiness Review (`shirsathassociates.in` Future Decision)** | Separate owner authorization review (OUT OF SCOPE FOR PHASE 8) | Determine if `shirsathassociates.in` DNS, SSL, Resend sender domain verification, and `301/308` migration checklist are ready for a dedicated future cutover phase — ensuring Search Console Change of Address preserves accrued signals cleanly. | Owner & Release Lead |
