# Phase 4 — Impact Measurement & Learning Report

## Multi-Window Fair Attribution (`evaluatePostPublicationImpact`)
- **Provider Separation:** Google Search Console (`google_search_console`) and Bing Webmaster (`bing_webmaster`) measurements are stored and evaluated per `provider_code` across `7d`, `14d`, and `28d` windows.
- **Metrics Tracked:** Baseline vs post-publication clicks, impressions, computed CTR, average position, page structural health score (`pageHealthBefore` / `pageHealthAfter`), URL inspection indexation status, and verified AI citation status.
- **Confounding Factor & Causality Discipline:**
  - Always logs search telemetry reporting latency (`48–72` hours) and optional district/court calendar seasonality notes inside `confoundingFactors[]`.
  - When live provider data is disconnected or `publishedAt` is unset -> `measurementStatus: 'unmeasured_pending_provider'`, `causalConfidence: 'insufficient_evidence'`, `learningOutcome: 'pending'`.
  - When sample size is `< 50` impressions or window is `< 14` days -> `measurementStatus: 'inconclusive'`, `causalConfidence: 'insufficient_evidence'` (causal improvement claims are explicitly prohibited).
