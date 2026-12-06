# Shirsath & Associates — Phase 4 Autonomous SEO Growth & Optimization Engine Architecture (Stage 0)

- **Document Stage:** Phase 4 Stage 0 — Prerequisite Inspection & Integrated Architecture Blueprint
- **Prepared:** 2026-12-06
- **Current Verdict:** **`BLOCKED — PREREQUISITE COMMAND CENTER NOT YET IMPLEMENTED`**
- **Companion Plan:** [SEO_INTELLIGENCE_ARCHITECTURE.md](file:///f:/Chandansite/docs/seo/SEO_INTELLIGENCE_ARCHITECTURE.md)

---

## 1. Stage 0 Inspection Result (Actual State on Disk)

Inspection of `app/`, `components/`, `lib/`, `supabase/migrations/`, and `docs/seo/` confirms:

1. **Completed & Audited 742-Page Foundation:**
   - All `742` canonical English & Marathi pages (`749` static build routes), `public/llms.txt`, `public/llms-full.txt`, 9 post-optimization audit suites (`task-10798`), and 10 baseline CSVs are present in the working tree on branch `main` (uncommitted on top of `23bac06`).
2. **Command Center Prerequisite Status (Gap Found):**
   - Only the Command Center **Stage 0 Architecture Blueprint** ([SEO_INTELLIGENCE_ARCHITECTURE.md](file:///f:/Chandansite/docs/seo/SEO_INTELLIGENCE_ARCHITECTURE.md)) exists right now.
   - **Stages 1–12 of the SEO Intelligence & Ranking Command Center have NOT yet been implemented:**
     - Zero `/admin/seo` UI routes or `/api/seo/*` endpoints exist.
     - Only `supabase/migrations/202612010001_contact_enquiry_consent.sql` exists in `supabase/migrations/` (no `seo_*` database schema deployed).
     - `SUPABASE_SERVICE_ROLE_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `BING_WEBMASTER_API_KEY`, `SEO_TOKEN_ENCRYPTION_KEY`, and `CRON_SECRET` are currently unset locally (`/api/ready` returns `503`).
3. **Why Implementation Stops Here Pending Approval:**
   - Phase 4 explicitly stipulates: *"Do not create a second analytics platform or crawler"*, *"Stage 0 — Inspect the completed SEO Intelligence Command Center"*, and *"Do not skip stages."*
   - Implementing Phase 4 in isolation would violate single-platform integration rules; implementing Command Center Stages 1–11 cleanly first requires owner approval per the Command Center directive (*"Then deliver the architecture report and phased execution plan. After approval, implement the modules incrementally..."*).

---

## 2. How Phase 4 Integrates Cleanly Into the Command Center Schema & Modules

Once Command Center Stages 1–11 are approved and implemented, Phase 4 attaches cleanly onto the same database, adapters, worker queue, and `/admin/seo` UI without duplicating crawlers, registries, or analytics tables:

### 2.1 Shared Infrastructure Reused Directly
- **Page & Keyword Truth:** Reuses `lib/page-inventory.ts` (`742` pages), `lib/seo/*`, and Command Center `seo_page_inventory` / `seo_query_registry` / `seo_page_keyword_mappings`.
- **Provider Observations:** Reuses `seo_search_query_observations`, `seo_page_performance_observations`, `seo_url_inspection_records`, `seo_ranking_snapshots`, and `seo_ai_visibility_observations`.
- **Worker & Scheduler:** Reuses Command Center `seo_worker_runs` + `/api/seo/cron/[job]` + `/api/seo/workers` (idempotent retries, checkpoints, backoff, cancellation, structured secret-redacting logs).
- **Compliance & Technical Validators:** Reuses `lib/seo-content-linter.ts`, `lib/indexation-validator.ts`, `lib/entities/entity-consistency.ts`, and Bar Council compliance rules (`PROHIBITED_SEO_PATTERNS`, court hierarchy bottom-up order, verified Pin `424306` single-office rule).

### 2.2 Phase 4 Additive Schema Extension (`supabase/migrations/202612060002_seo_growth_engine.sql`)
Adds strictly normalized extension tables (isolated under `service_role` RLS, zero enquiry PII access):
1. `seo_source_verifications`: Tracks primary legal source URLs (`legal-source-registry`), supported legal propositions, `last_verified_at`, staleness flags (`outdated_flag`), and required legal-review markers (`Module D`).
2. `seo_link_recommendations`: `source_path`, `destination_path`, `suggested_anchor`, `context_snippet`, `relevance_reason`, `semantic_score`, `approval_status`, `applied_change_id` (`Module F`).
3. `seo_competitor_sites` & `seo_competitor_observations`: Controlled, owner-added legal-practice domains observing **strictly public** search visibility, topic coverage, geographic claims, and public technical SEO (`Module H` — zero scraping behind auth, zero content copying, zero comparative advocate claims).
4. `seo_recommendation_diffs` (extending `seo_optimization_recommendations`): Supports the full **11-state lifecycle** (`detected | analyzed | draft_generated | compliance_review | awaiting_approval | approved | rejected | scheduled | published | verified | rolled_back`), stores `before_payload`, `proposed_payload`, `diff_summary`, `compliance_report` JSONB, `priority_breakdown` JSONB (`25/20/15/15/10/10/5` `Module L` weights + mandatory compliance gate), `reviewer_user_id`, `approved_at`.
5. `seo_change_publications` & `seo_rollback_snapshots`: Traceable publication ledger linking approved recommendations to controlled source-of-truth patches/PR metadata, pre-change snapshots, affected route tests, deployment verification status, and rollback target (`Module J`).
6. `seo_impact_measurements`: Tracks baseline period vs post-publication period per provider (`google_search_console` vs `bing_webmaster` kept strictly separated), impressions/clicks/CTR/position deltas, indexed state, EN/MR & district deltas, and documented confounding factors (`Module K` — correlation vs causation clearly distinguished).

### 2.3 Phase 4 Workflow & UI Tabs (Extending `/admin/seo`)
Instead of a second dashboard app, adds clean workflow panels & tabs inside `/admin/seo`:
- `/admin/seo/opportunities` -> Adds Module A **Opportunity Discovery**, Module B **Before/After Content Diffs & AI-Safe Proposals**, Module F **Internal-Link Queue**, and Module I **11-State Approval Workbench**.
- `/admin/seo/authority` -> Module D **Practice Cluster & Legal Citation Verification Ledger** + Module H **Controlled Competitor Research**.
- `/admin/seo/impact` -> Module J **Controlled Publication & Rollback Ledger** + Module K **Before/After Measured Impact Attribution**.
- `/admin/seo/operations` -> Extends Module M exports with Phase 4 Growth, Diff, Approval, and Impact CSV/XLSX reports + Module N growth-worker jobs.

---

## 3. Sequential Execution Plan Upon Approval

1. **Pre-Step:** Run Playwright E2E regression on the just-completed 742-page optimization pass, author `docs/seo/ALL_PAGE_RANKING_OPTIMIZATION_REPORT.md`, and optionally commit clean baseline to `main`.
2. **Command Center Stages 1–11:** Execute full Stage 1 (DB migration + TS domain/crypto) → Stage 2 (GSC OAuth + URL Inspection) → Stage 3 (Bing adapter) → Stage 4–8 (Ranking, Health Score, Cannibalization, Content Gaps, GEO, Technical Monitor) → Stage 9–11 (Workers, `/admin/seo` UI, CSV/XLSX exports, Security + Regression + QA Docs).
3. **Phase 4 Growth Engine Stages 1–12:** Execute Stage 1 (`202612060002_seo_growth_engine.sql` + 11-state model) → Stages 2–8 (Opportunity Discovery, Before/After Optimization Proposals with 25/20/15/15/10/10/5 scorer, Keyword/Intent refinement, Source Verification Ledger, Geographic Growth, Link Recommendation Queue, GEO/AI Optimization, Competitor Research) → Stages 9–12 (11-State Approval Workbench, Controlled Publication & Rollback Patch Engine, Measured Impact Tracker, Regression/Security/Compliance Verification + all 5 Phase 4 docs).
4. **Live Activation (`Stage 12` Gate):** Remains cleanly decoupled until production credentials (`SUPABASE_SERVICE_ROLE_KEY`, `SEO_TOKEN_ENCRYPTION_KEY`, `CRON_SECRET`, GSC OAuth credentials, Bing API key) and custom domain + GSC/Bing verification are configured.
