# Shirsath & Associates — AI Citation Benchmark & Discovery Readiness Report

- **Generated:** 2026-12-03
- **Benchmark Dataset:** [data/geo-query-benchmark.json](file:///f:/Chandansite/data/geo-query-benchmark.json) (`260` queries: `130` EN + `130` MR, upgraded from `212`)
- **Machine-Readable Outputs:** [AI_CITATION_BENCHMARK.csv](file:///f:/Chandansite/AI_CITATION_BENCHMARK.csv), [EXTERNAL_AI_CITATION_LOG.csv](file:///f:/Chandansite/EXTERNAL_AI_CITATION_LOG.csv), [LLM_DISCOVERY_CONSISTENCY_REPORT.csv](file:///f:/Chandansite/LLM_DISCOVERY_CONSISTENCY_REPORT.csv)

---

## 1. Benchmark Scope & Honest Measurement Boundary

Following strict evidence rules (**do not report on-site readiness as external citation success**), Phase 2 separates what is verified on the built application from real external platform checks:

| Metric | Result Observed | Verification Basis |
|---|---|---|
| **Total Benchmark Queries Evaluated** | **260** (`130` EN + `130` MR) | Brand/entity, Tier 1/2/3 local, Practice, Practice×Location, Knowledge, High Court, Conversational |
| **Live SSR/HTML + JSON-LD Retrieval Answer Readiness (`on-site`)** | **260 / 260 (100%)** | `audit-seo-authority-phase2.ts` & `audit-geo-and-inventory.mjs` |
| **Correct Entity & Location Consistency (`on-site`)** | **260 / 260 (100%)** | Verified against canonical `sitemap.xml` targets without branch/court drift |
| **External Google Search Grounding Sample (`search_web`, `10` queries)** | **Firm mentioned: `1 / 10` (third-party Justdial only) · Website cited: `0 / 10`** | Recorded verbatim in [EXTERNAL_AI_CITATION_LOG.csv](file:///f:/Chandansite/EXTERNAL_AI_CITATION_LOG.csv) (`2026-12-03`) |
| **External Google AI Overviews / ChatGPT Search / Perplexity / Gemini / Claude Citations** | **NOT MEASURED YET** | Requires custom firm domain cutover, GSC indexing, and live multi-platform prompt runs (`NOT_MEASURED` in `EXTERNAL_AI_CITATION_LOG.csv` & `AI_CITATION_BENCHMARK.csv`) |

---

## 2. Crawler Policy & `llms.txt` Alignment

- **`app/robots.ts` (Phase 16):** Explicitly distinguishes search/retrieval crawlers (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Perplexity-User`, `Applebot`) from foundation-model/grounding crawlers (`GPTBot`, `ClaudeBot`, `Claude-Web`, `Google-Extended`, `Applebot-Extended`). Public informational pages allow retrieval & grounding while `/api/` remains disallowed.
- **`public/llms.txt` & `public/llms-full.txt` (Phase 17):** Synchronized with `2026-12-03` editorial verification date, Tier 1/2/3 coverage, High Court Aurangabad scope, 26 statutory topic highlights, and institutional sources while remaining explicitly documented as an optional discovery summary (`not a Google Search ranking signal`).

---

## 3. Post-Cutover Live AI Citation Protocol

1. Attach custom firm domain (`NEXT_PUBLIC_SITE_URL`), verify GSC & Bing Webmaster Tools, and re-run the `260`-query benchmark across live custom-domain HTML/schema.
2. Execute monthly sampled prompt audits across Google AI Overviews, ChatGPT Search, Perplexity, Gemini, and Claude across a balanced subset (`30–50` Tier 1 Khandesh, Marathi, and knowledge queries), updating `mention_rate`, `citation_rate`, `correct_entity_rate`, and `competitor_citation_rate` in [AI_CITATION_BENCHMARK.csv](file:///f:/Chandansite/AI_CITATION_BENCHMARK.csv).
