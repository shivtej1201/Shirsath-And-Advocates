# SEO Intelligence & Ranking Command Center — Data Dictionary (`Stage 1`)

- **Migration File:** [202612060001_seo_command_center.sql](file:///f:/Chandansite/supabase/migrations/202612060001_seo_command_center.sql)
- **Isolation Guarantee:** Every table lives in the `public.seo_*` namespace with `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` and `REVOKE ALL FROM PUBLIC, anon, authenticated; GRANT ALL TO service_role`. Zero foreign keys, views, or joins touch website contact/consent tables (`clients`, `enquiries`, `consent_events`).

---

## Core Tables & Constraints

| # | Table | Primary Purpose | Idempotency / Unique Key |
|---|---|---|---|
| 1 | `seo_admin_users` | RBAC allowlist (`owner`, `admin`, `analyst`, `reviewer`); zero public signup | `email` (lowercase trimmed), `auth_user_id` |
| 2 | `seo_search_providers` | Registered telemetry providers (`google_search_console`, `bing_webmaster`, `geo_manual`) | `code` |
| 3 | `seo_provider_connections` | AES-256-GCM encrypted OAuth tokens / API keys (`key_version`, expiry, status) | `provider_code` |
| 4 | `seo_search_properties` | Verified properties attached to provider connections + URL Inspection daily budget | `(provider_code, property_uri)` |
| 5 | `seo_page_inventory` | Canonical `742` EN + MR page inventory, word count, schema list, and health breakdown | `canonical_path` |
| 6 | `seo_query_registry` | Bilingual query catalog classified by intent and `brand \| non_brand` | `(normalized_query, locale)` |
| 7 | `seo_page_keyword_mappings` | Query-to-page target assignment (`primary`, `secondary`, `observed`) | `(page_id, query_id)` |
| 8 | `seo_search_query_observations` | Time-series Search Analytics per `provider_code` (Google vs Bing never merged) | `(provider_code, property_id, observed_date, query_text, canonical_path, country, device, search_appearance)` |
| 9 | `seo_page_performance_observations` | Daily page-level impressions, clicks, CTR, and position per provider | `(provider_code, property_id, observed_date, canonical_path)` |
| 10 | `seo_url_inspection_records` | Quota-bounded GSC URL Inspection coverage and canonical verdicts | Indexed by `(canonical_path, inspected_at DESC)` |
| 11 | `seo_ranking_snapshots` | Deterministic bucket snapshots (`pos_1_3`..`beyond_100` vs `not_observed`) | `(provider_code, snapshot_date, query_id, canonical_path)` |
| 12 | `seo_technical_issues` | Lifecycle-tracked technical issues (`open \| resolved \| reopened`) | `(issue_key, affected_path)` |
| 13 | `seo_cannibalization_groups` | Competing URL clusters per query & provider | `(provider_code, query_text, locale)` |
| 14 | `seo_content_opportunities` | Prioritized SEO / GEO opportunity queue from telemetry and static audits | `opportunity_key` |
| 15 | `seo_optimization_recommendations` | Approval-gated recommendations with compliance & implementation tracking | `rec_code` |
| 16 | `seo_ai_visibility_observations` | Benchmark evidence across AI discovery surfaces with human verification | Indexed by `(benchmark_query_id, observed_date DESC)` |
| 17 | `seo_worker_runs` | PostgreSQL-backed idempotent worker execution ledger with JSON checkpoints & retries | `idempotency_key` |
| 18 | `seo_audit_logs` | Append-only governance ledger protected by `trg_seo_audit_logs_immutable` trigger | Immutable (`UPDATE` / `DELETE` blocked) |
