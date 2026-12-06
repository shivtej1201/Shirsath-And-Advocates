# Phase 4 — Opportunity Discovery, Priority Scoring & Intent Report

## 1. Multi-Signal Opportunity Discovery (`discoverGrowthOpportunities`)
Aggregates signals from GSC/Bing query telemetry (or honest `telemetryMeasured = false` state when unconfigured), landing-page health scores, search intent classification (`classifyQueryAndPageIntent`), content gap audits, multi-URL cannibalization, technical audit snapshots, district/39-location visibility (`local-intelligence.ts`), internal linking diagnostics (`analyzeInternalLinkHealth`), and GEO/AI citation benchmarks (`/api/seo/growth/opportunities`).

## 2. Weighted Scoring Rubric (`25 / 20 / 15 / 15 / 10 / 10 / 5`)
Implemented in `computeGrowthOpportunityScore` (`lib/seo-intelligence/growth/scorer.ts`):
- **Impression Volume (`25`):** Telemetry-gated; `0` and flagged unmeasured when GSC/Bing offline.
- **Ranking Strike Distance (`20`):** Prioritizes positions `4..22` when live observations exist.
- **CTR Gap Potential (`15`):** Flags snippets below expected position CTR floor.
- **Business & Local District Priority (`15`):** Weights primary Khandesh headquarters (`Dhule`/`Nandurbar`) and core practice hubs (`15`/`14`/`12`).
- **Content Depth Gap (`10`):** Identifies light-editorial routes for statutory/jurisdictional depth expansion.
- **GEO / AI Citation Opportunity (`10`):** Aligns prompts with SSR retrieval-ready landing pages while separating crawlability from verified AI citations.
- **Conversion & Navigation Alignment (`5`):** Checks inbound/outbound anchor completeness.

Every computed score records `rationale[]` and remains strictly decoupled from the Bar Council legal compliance gate.
