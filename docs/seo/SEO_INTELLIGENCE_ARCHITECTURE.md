# Shirsath & Associates — SEO Intelligence & Ranking Command Center Architecture & Phased Plan (Stage 0)

- **Document Stage:** Stage 0 — Existing Architecture Inspection & Master Implementation Plan
- **Prepared:** 2026-12-06
- **Baseline Git HEAD:** `23bac06` (plus verified, uncommitted all-page optimization workspace changes)
- **Status:** **STAGE 0 DELIVERED — AWAITING OWNER APPROVAL TO EXECUTE STAGES 1–11** *(Stage 12 Live Provider Activation remains gated on production credentials, `SUPABASE_SERVICE_ROLE_KEY`, custom domain attachment, GSC property verification, and Bing Webmaster API configuration)*

---

## 1. Verified Repository & Actual Execution State

Before designing any new module, the repository, git status, dependencies, Supabase schema, routing middleware (`proxy.ts`), and background logs were inspected directly.

### 1.1 Prior All-Page Optimization State (Empirically Verified)
1. **Background Audit Suite (`task-10798`) Completed with Exit Code `0`:**
   - `scripts/audit-all-pages-seo.ts`: **PASS** (`742` pages audited, `gapRowsCount: 0`, `propertyGapPages: 0`, `missingArticleOnEditorial: 0`, `titleTooLong/Short: 0`, `descTooLong/Short: 0`, `headingSkips: 0`, `dupTitles/Descs/H1s/Keywords: 0`, `zeroMainInbound: 0`, `zeroFullInbound: 0`, `entityIssues: 0`, `maxDepth: 2`, `inLlmsTxtCount: 210` / `214` unique manifest URLs, `inLlmsFullCount: 270` / `274` unique manifest URLs).
   - `audit-seo-authority-phase2.ts`: **PASS** (`742` pages, `260/260` AI retrieval benchmark ready, `0` orphans, `742` `WebPage` publisher+dateModified, `722` institutional citations).
   - `audit-geo-and-inventory.mjs`: **PASS** (`742` indexable pages, `260/260` benchmark queries).
   - `audit:court-hierarchy`: **PASS** (`118` source files, `742` HTML pages, `0` violations).
   - `audit:seo-production`: **PASS** (`742` pages, `0` canonical/hreflang/sitemap/meta issues).
   - `audit:service-location`: **PASS** (`468/468` pages, `maxProseSimilarityEn=0.6012`, `maxProseSimilarityMr=0.6046`, `maxFullSimilarityEn=0.6497`, `maxFullSimilarityMr=0.6475`, `0` critical failures).
   - `audit:seo-content`: **PASS** (`742` indexable, `20` withheld `404`s verified).
   - `audit:mapping`: **PASS** (`742` URLs, `11` redirects verified).
   - `audit-us06-compliance.mjs`: **PASS** (`742` pages, `0` violations).
   - `audit-us08-accessibility.mjs`: **PASS** (`743` pages audited, `0` critical/high/medium/low issues).
   - `next build`: **PASS** (`749/749` static routes compiled in `30.9s`).
2. **CSV Inventory State Verified on Disk:**
   - `ALL_PAGE_SEO_AUDIT.csv`: `742` data rows
   - `ALL_PAGE_KEYWORD_MAP.csv`: `742` data rows
   - `ALL_PAGE_CONTENT_GAP_REPORT.csv`: `0` remaining gap rows
   - `ALL_PAGE_INTERNAL_LINK_AUDIT.csv`: `742` data rows
   - `ALL_PAGE_INDEXABILITY_REPORT.csv`: `742` data rows
   - `SEO_RANKING_BASELINE.csv`: `742` data rows (`telemetry_status: NOT_CONNECTED_EXTERNAL_BLOCKER`)
   - `TARGET_QUERY_TRACKER.csv`: `260` data rows
   - `DISTRICT_VISIBILITY_REPORT.csv`: `8` data rows (4 districts × EN/MR)
   - `PRACTICE_VISIBILITY_REPORT.csv`: `16` data rows (8 practices × EN/MR)
   - `AI_CITATION_MONITORING.csv`: `260` data rows (`UNMEASURED_PENDING_LIVE_UI_PROBE` / `UNMEASURED_PENDING_GSC_AI_OVERVIEW`)
3. **Uncommitted Working Tree State & Pending Items from Prior Pass:**
   - Git working tree on `main` holds `24` modified files and `12` untracked files from the just-completed all-page optimization pass (`content/*`, `lib/seo.ts`, `app/[locale]/*`, `public/llms*.txt`, `scripts/audit-all-pages-seo.ts`, `scripts/generate-llms-manifests.ts`, and regenerated CSV/JSON artifacts).
   - Playwright E2E post-edit run and optional commit/push of those optimization changes should occur cleanly as a pre-Stage-1 hygiene step so all Stage 1 Command Center additions sit on top of a clean, committed baseline.

---

## 2. Existing System Architecture Audit

| Layer | Current Implementation | Constraints & Integration Boundaries |
|---|---|---|
| **Framework & Runtime** | Next.js `16.4.6` (App Router, Turbopack), React `19.3.1`, TypeScript `6.0.3` (`strict: true`) | Zero new frameworks. Command Center UI lives strictly under `/admin/seo` + `/admin/login`. |
| **Routing (`proxy.ts`)** | Replaces deprecated middleware; rewrites non-`/mr`, non-excluded routes to `/en/...` (`matcher` skips `/api`, `_next`, `/images`, `robots.txt`, `sitemap.xml`, `llms*.txt`). | **MUST** add `admin` to `proxy.ts` exclusions + non-rewritten path handling so `/admin/*` never rewrites to `/en/admin/*` and always emits `X-Robots-Tag: noindex, nofollow`. |
| **Database (`supabase/`)** | PostgreSQL via Supabase (`supabase/migrations/202612010001_contact_enquiry_consent.sql`) with `clients`, `enquiry_reference_counters`, `enquiries`, `consent_events` (immutable trigger), `interaction_events`. Strict RLS (`REVOKE ALL FROM PUBLIC, anon, authenticated; GRANT ALL TO service_role`). | **Zero PII coupling:** Command Center tables use separate `seo_*` namespace, strict RLS (`service_role` + server-verified RBAC), and NEVER read/join `clients`, `enquiries`, or `consent_events`. |
| **Supabase SDK** | `@supabase/ssr` (`createClient()` cookie SSR + `updateSession()`), `@supabase/supabase-js` (`createSupabaseServiceClient()`). | `SUPABASE_SERVICE_ROLE_KEY` is currently unset in `.env.local` and Vercel Production (`/api/ready` returns `503`). Command Center must degrade cleanly when DB or providers are unconfigured. |
| **API & Security Patterns** | `app/api/contact/route.ts`, `health/route.ts`, `ready/route.ts`; Zod `4.6.7`, `lib/rate-limit.ts`, `lib/observability/logger.ts` (key/pattern redaction), `errors.ts`. | Reuse `logger.ts`, extend secret patterns for OAuth tokens/Bing API keys, enforce strict Origin/CSRF checks, HTTP `noindex`, and role-based session gates on `/api/seo/*`. |
| **Security Headers (`next.config.ts`)** | Strict CSP (`default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `form-action 'self'`), `X-Frame-Options: DENY`. | Dashboard SVG charts, inline tailwind styling, and OAuth callbacks must comply strictly with existing CSP without relaxing `script-src` or `frame-ancestors`. |
| **SEO Registries** | `lib/page-inventory.ts` (742 canonical EN+MR pages), `lib/seo/entity-registry.ts`, `lib/seo/local-intent-matrix.ts`, `lib/seo/legal-source-registry.ts`, `lib/seo/page-priority.ts`, `data/geo-query-benchmark.json`, `scripts/audit-*.{ts,mjs}`. | Single source of truth for the `742` canonical URLs. Database table `seo_page_inventory` syncs idempotently from `getMasterPageInventory()` without ever auto-deleting or auto-noindexing routes. |
| **Dependencies (`package.json`)** | No chart library (`recharts`), no `.xlsx` library, no Redis/BullMQ/Celery, no `googleapis`. | Keep dependency footprint minimal & bundle-safe: use native Node `crypto` (AES-256-GCM) + `fetch` REST adapters for GSC/Bing OAuth/API + accessible custom SVG/DOM charts + native OOXML `.xlsx`/CSV generator (zero bloat, zero heavy client bundles). |

---

## 3. Target SEO Intelligence & Ranking Command Center Architecture

### 3.1 Route & Access Control Boundaries (`Module A`, `Module N`)
- **UI Routes (all excluded from `proxy.ts` `/en/*` rewrite, `sitemap.ts`, `llms*.txt`, with `noindex, nofollow`):**
  - `/admin/login` — Server-verified sign-in (Supabase Auth SSR session checked against `seo_admin_users` allowlist; zero public signup).
  - `/admin/seo` — Command Center Overview (Global KPIs with source/period attribution, trend & distribution charts, EN vs MR split, provider connection status).
  - `/admin/seo/queries` — Module D Query & Ranking Intelligence grid (search, filters, ranking buckets `1–3`, `4–10`, `11–20`, `21–50`, `51–100`, `>100`, `NOT_OBSERVED`, separate Google vs Bing tabs).
  - `/admin/seo/pages` — Module E 742-Page Intelligence & Explainable 0–100 Health Score Explorer (`25+20+20+10+10+10+5`, missing search metrics marked `"Unavailable"` not `"0/20 Fail"`).
  - `/admin/seo/opportunities` — Module F Cannibalization Groups, Module G Content Gaps & Module H Prioritized Recommendation Queue with explicit human `Approve / Reject / Mark Implemented / Verify` workflow (`NEVER` auto-deletes/redirects/noindexes).
  - `/admin/seo/geo` — Module I GEO/AI Search Visibility & 260-Query Benchmark Evidence Reviewer (crawl accessibility vs SSR retrieval vs observed mention vs observed citation vs verified traffic).
  - `/admin/seo/local` — Module J 4-District & 39-Location Local Intelligence (respecting single office `Pimpalner 424306` and advocate mapping).
  - `/admin/seo/technical` — Module K Technical SEO Issue History & Static/Audit Gate Monitor.
  - `/admin/seo/operations` — Module B/C Provider Connection Settings (`OAuth Connect / Disconnect / Sync`), Module L Idempotent Worker Queue & History, and Module M CSV/XLSX Report Center.
- **API Routes (`/api/seo/*`, JSON `Cache-Control: no-store`, `X-Robots-Tag: noindex, nofollow`, RBAC verified):**
  - `GET /api/seo/overview`, `GET /api/seo/queries`, `GET /api/seo/pages`, `GET /api/seo/pages/[id]`
  - `GET /api/seo/cannibalization`, `GET /api/seo/content-gaps`
  - `GET / PATCH /api/seo/recommendations`, `POST /api/seo/recommendations/generate` (owner/admin approval required to approve/reject state changes)
  - `GET / POST /api/seo/geo-observations` (supports manual verified evidence capture + provider notes; never fabricates AI answers as search citations)
  - `GET /api/seo/local`, `GET /api/seo/technical`
  - `GET /api/seo/providers`, `POST /api/seo/providers/gsc/connect` -> `GET /api/seo/providers/gsc/callback`, `POST /api/seo/providers/gsc/disconnect`, `POST /api/seo/providers/bing/connect`, `POST /api/seo/providers/bing/disconnect`
  - `GET / POST /api/seo/workers`, `POST /api/seo/workers/[runId]/cancel`, `GET / POST /api/seo/cron/[job]` (verified by Bearer `CRON_SECRET`)
  - `GET /api/seo/reports/export?type=...&format=csv|xlsx&...` (server-side streamed CSV/OOXML XLSX with date/source/filter headers)

### 3.2 Normalized Database Schema (`supabase/migrations/202612060001_seo_command_center.sql`)
16 normalized tables strictly under `public.seo_*` with foreign keys, composite unique constraints (idempotent upserts), time-series indexes, strict RLS (`service_role` only; no anonymous/browser access):
1. `seo_admin_users` (`id`, `auth_user_id`, `email`, `role` in `owner|admin|analyst|reviewer`, `active`, `created_at`)
2. `seo_search_providers` (`id`, `code` in `google_search_console|bing_webmaster|geo_manual`, `display_name`, `capabilities`)
3. `seo_provider_connections` (`id`, `provider_code`, `status`, `encrypted_credentials`, `key_version`, `token_expires_at`, `scopes`, `connected_by_user_id`, `last_verified_at`) — AES-256-GCM encrypted server-side via `SEO_TOKEN_ENCRYPTION_KEY`.
4. `seo_search_properties` (`id`, `connection_id`, `provider_code`, `property_uri`, `verification_state`, `is_primary`, `daily_inspection_quota`, `last_synced_at`)
5. `seo_page_inventory` (`id`, `canonical_path` UNIQUE, `canonical_url`, `locale`, `page_type`, `district_slug`, `practice_slug`, `location_slug`, `advocate_id`, `title`, `meta_description`, `h1`, `indexability_status`, `word_count`, `schema_types`, `inbound_links_count`, `outbound_links_count`, `health_score`, `health_breakdown` JSONB, `last_audited_at`)
6. `seo_query_registry` (`id`, `query_text`, `normalized_query`, `locale`, `search_intent`, `brand_class` in `brand|non_brand`, `district_slug`, `practice_slug`, `target_page_id`, UNIQUE `(normalized_query, locale)`)
7. `seo_page_keyword_mappings` (`id`, `page_id`, `query_id`, `mapping_role` in `primary|secondary|observed`, `confidence`, UNIQUE `(page_id, query_id)`)
8. `seo_search_query_observations` (`id`, `provider_code`, `property_id`, `observed_date`, `query_text`, `canonical_path`, `page_id`, `country`, `device`, `search_appearance`, `clicks`, `impressions`, `ctr`, `position`, `imported_at`, UNIQUE `(provider_code, property_id, observed_date, query_text, canonical_path, country, device, search_appearance)`) — **Google & Bing stored with explicit `provider_code` and never merged into shared avg position.**
9. `seo_page_performance_observations` (`id`, `provider_code`, `property_id`, `observed_date`, `canonical_path`, `page_id`, `clicks`, `impressions`, `ctr`, `position`, `imported_at`, UNIQUE `(provider_code, property_id, observed_date, canonical_path)`)
10. `seo_url_inspection_records` (`id`, `property_id`, `page_id`, `canonical_path`, `inspected_at`, `verdict`, `coverage_state`, `indexing_state`, `last_crawl_time`, `google_canonical`, `user_canonical`, `robots_txt_state`, `mobile_usability_verdict`, `quota_batch_id`)
11. `seo_ranking_snapshots` (`id`, `provider_code`, `snapshot_date`, `query_id`, `canonical_path`, `bucket` in `pos_1_3|pos_4_10|pos_11_20|pos_21_50|pos_51_100|beyond_100|not_observed`, `latest_position`, `previous_position`, `position_change`, `impressions`, `clicks`, `ctr`, `movement_status`, UNIQUE `(provider_code, snapshot_date, query_id, canonical_path)`)
12. `seo_technical_issues` (`id`, `issue_key`, `issue_type`, `severity` in `critical|high|medium|low`, `status` in `open|resolved|reopened`, `affected_path`, `evidence` JSONB, `first_detected_at`, `last_detected_at`, `resolved_at`, `reopened_at`, UNIQUE `(issue_key, affected_path)`)
13. `seo_cannibalization_groups` (`id`, `provider_code`, `query_text`, `locale`, `competing_paths` JSONB, `click_distribution` JSONB, `impression_distribution` JSONB, `intent_overlap_score`, `recommended_action`, `confidence`, `status`, `detected_at`)
14. `seo_content_opportunities` (`id`, `opportunity_key` UNIQUE, `source` in `gsc|bing|geo_benchmark|audit`, `opportunity_type`, `target_path`, `query_text`, `locale`, `district_slug`, `practice_slug`, `priority_score`, `evidence` JSONB, `status`)
15. `seo_optimization_recommendations` (`id`, `rec_code` UNIQUE, `affected_path`, `category`, `query_or_issue`, `current_state`, `recommended_change`, `evidence` JSONB, `priority`, `confidence`, `effort`, `expected_hypothesis`, `compliance_status` in `pending_review|compliant|requires_legal_approval|blocked`, `approval_status` in `pending_approval|approved|rejected`, `approved_by_user_id`, `approved_at`, `implementation_status` in `open|in_progress|implemented|verified|dismissed`, `verification_result` JSONB, `created_at`, `updated_at`)
16. `seo_ai_visibility_observations` (`id`, `benchmark_query_id`, `provider` in `google_ai_overviews|chatgpt_search|perplexity|gemini|claude|manual_web_search`, `observed_date`, `result_url`, `cited_source_url`, `firm_mentioned`, `advocate_mentioned`, `website_cited`, `citation_position`, `visibility_stage` in `crawl_accessible|ssr_retrieval_ready|ai_mention|ai_citation|verified_referral`, `evidence_note`, `verification_status` in `unverified|verified|disputed`, `verified_by_user_id`, `created_at`)
17. `seo_worker_runs` (`id`, `job_name`, `trigger_source` in `manual|cron`, `status` in `queued|running|completed|failed|cancelled`, `idempotency_key` UNIQUE, `checkpoint` JSONB, `progress_pct`, `rows_processed`, `retry_count`, `error_code`, `error_message`, `started_at`, `finished_at`)
18. `seo_audit_logs` (`id`, `actor_user_id`, `action`, `resource_type`, `resource_id`, `metadata` JSONB, `request_id`, `created_at`)

### 3.3 Provider Adapter, Encryption, Worker & Compliance Guarantees
- **OAuth 2.0 & API Adapters (`lib/seo-intelligence/providers/`):**
  - `gsc.ts`: Official Google OAuth 2.0 (`webmasters.readonly`), automatic refresh-token exchange encrypted in `seo_provider_connections`, Search Analytics dimension sync (`query`, `page`, `country`, `device`, `searchAppearance`, `date`), and quota-aware URL Inspection (capped queue prioritizing high-value hubs & pages with recent technical updates, default `<= 200` per batch unless raised inside Google Search Console Inspection daily quota).
  - `bing.ts`: Bing Webmaster API adapter (`GetQueryStats`, `GetPageStats`, `GetCrawlStats`, `GetUrlInfo`) storing metrics strictly under `provider_code = 'bing_webmaster'`.
  - Graceful fallback: When `SUPABASE_SERVICE_ROLE_KEY`, `GOOGLE_CLIENT_ID`/`SECRET`, or `BING_WEBMASTER_API_KEY` are missing, UI and APIs explicitly report `"Not Connected / Unconfigured"` cleanly with setup checklists and **never synthesize or display fake impressions, clicks, rankings, or citations**.
- **Explainable Page Health Score (0–100):**
  - Strictly deterministic rubric: Technical SEO (`25`), Search Performance (`20` — marked `UNAVAILABLE` and excluded from denominator or clearly labeled when GSC/Bing unconfigured rather than falsely flagged as failing), Content Quality (`20`), Internal Linking (`10`), Structured Data (`10`), Search Intent Alignment (`10`), Localization (`5`). UI displays itemized deductions + explicit note: *"Internal technical readiness metric — NOT a Google Search ranking signal."*
- **Workers Without Extra Infrastructure (`Module L`):**
  - Database-backed idempotent job runner triggered safely by Vercel Cron (`vercel.json` + `/api/seo/cron/[job]` guarded by `CRON_SECRET`) or authorized admin trigger (`/api/seo/workers`), supporting exponential backoff retries, chunked checkpoints (serverless duration safety), cooperative cancellation checks, and structured logs with secret redaction. Zero Redis/Celery required.

---

## 4. Phased Implementation Plan (Stages 1–12)

| Stage | Scope | Primary Deliverables & Files | Verification Gate |
|---|---|---|---|
| **Pre-Stage-1** | Commit verified 742-page optimization pass + run Playwright E2E + report | Commit all-page audit CSVs/scripts/content updates cleanly | Playwright + Vitest + all 9 audit scripts PASS |
| **Stage 1** | DB schema migration & provider contracts | `supabase/migrations/202612060001_seo_command_center.sql`, `lib/seo-intelligence/types.ts`, `crypto.ts`, `db.ts`, `page-sync.ts`, `docs/seo/SEO_DATA_DICTIONARY.md` | Unit tests for encryption, schema constraints, and 742-page DB seed sync |
| **Stage 2** | Google Search Console integration | `lib/seo-intelligence/providers/gsc.ts`, `/api/seo/providers/gsc/*`, quota-managed URL Inspection queue | Mocked OAuth flow, refresh, quota backpressure, duplicate import prevention tests |
| **Stage 3** | Bing Webmaster integration | `lib/seo-intelligence/providers/bing.ts`, `/api/seo/providers/bing/*`, separate Bing queries/page ingestion | Mocked API parsing, error handling, strict provider separation tests |
| **Stage 4** | Keyword & ranking intelligence engine | `lib/seo-intelligence/ranking-engine.ts` (`pos_1_3`..`beyond_100` vs `not_observed`, gainers/decliners, low-CTR, provider separation) | Position bucket, movement & CTR math unit tests |
| **Stage 5** | 742-Page intelligence & health scorer | `lib/seo-intelligence/page-health.ts`, `inventory-service.ts`, explainable `25/20/20/10/10/10/5` rubric with unavailable-data safety | Unit tests proving missing provider data != failure score & 742 inventory parity |
| **Stage 6** | Cannibalization, Content Gap & Recommendation engine | `lib/seo-intelligence/cannibalization.ts`, `content-gap.ts`, `recommendations.ts` + approval workflow (`NEVER` auto-delete/noindex) | Confidence/evidence unit tests & approval state machine tests |
| **Stage 7** | GEO / AI search & Local SEO intelligence | `lib/seo-intelligence/geo-monitor.ts`, `local-intelligence.ts` (39 locations, 4 districts, `Pimpalner 424306` single-office rule) | Benchmark parity, zero fake citations, compliance verification tests |
| **Stage 8** | Technical SEO monitoring integration | `lib/seo-intelligence/technical-monitor.ts` integrating static/build audit checks + issue lifecycle (`open/resolved/reopened`) | Issue lifecycle tracking & regression detection tests |
| **Stage 9** | Worker scheduler & operational endpoints | `lib/seo-intelligence/workers/runner.ts`, `/api/seo/workers/*`, `/api/seo/cron/*`, `vercel.json`, idempotent checkpoints/retries/cancel | Idempotency, cancellation, retry backoff, `CRON_SECRET` auth tests |
| **Stage 10** | Enterprise Command Center UI & CSV/XLSX exports | `/admin/login`, `/admin/seo/*` (9 views/modules), accessible SVG charts, `/api/seo/reports/export` (CSV + OOXML XLSX), user & integration guides | Unit + Playwright responsive UI, empty/loading/error/filter/export tests |
| **Stage 11** | Security, QA & Full Site Regression | Security audit (token encryption, RBAC, CSRF, PII isolation, rate limits), full Vitest + Playwright + all 742-page SEO/GEO/A11y/Compliance suites, `SEO_INTELLIGENCE_QA_REPORT.md`, `SEO_INTELLIGENCE_IMPLEMENTATION_REPORT.md` | 100% existing 742-page regression + Command Center security & QA tests PASS |
| **Stage 12** | Production Activation | Configure live env keys (`SUPABASE_SERVICE_ROLE_KEY`, `SEO_TOKEN_ENCRYPTION_KEY`, `CRON_SECRET`, GSC OAuth, Bing key), apply SQL migration, connect property, run initial sync & verify live data | Live `/api/ready = 200`, live OAuth + Bing sync verified (currently **BLOCKED** pending credentials) |

---

## 5. Immediate Pre-Implementation Decision Checklist for Owner Approval

1. **Preserve & Commit Prior 742-Page Pass First:** Confirm committing the verified 742-page all-page SEO/GEO/AEO changes and 10 CSV/MD deliverables before creating Command Center tables/routes.
2. **Authentication Model (`Module N`):** Confirm **Supabase Auth (allowlisted `seo_admin_users` RBAC)** under `/admin/login` + `/admin/seo` with `X-Robots-Tag: noindex, nofollow`.
3. **Worker Execution (`Module L`):** Confirm **Vercel Cron + Next.js signed worker routes (`/api/seo/cron/[job]`) + PostgreSQL job state** (zero Redis/Celery).
4. **Export Format (`Module M`):** Confirm **zero-bloat pure-TypeScript CSV + native OOXML `.xlsx` builder** (keeping production bundle slim).
