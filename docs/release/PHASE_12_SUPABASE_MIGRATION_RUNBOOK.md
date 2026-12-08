# Phase 12 — Production Supabase Readiness & Migration Runbook

**Project:** Shirsath & Associates  
**Database Engine:** Supabase PostgreSQL (`pdsszcbepiqfhdpdjzln.supabase.co` public project host in `.env.local`)  
**Remote Execution Status in Phase 12:** **`BLOCKED_EXTERNAL`** (`SUPABASE_SERVICE_ROLE_KEY` unconfigured/empty locally; `supabase` MCP plugin `not connected`; `supabase` CLI not installed; zero remote migrations executed without Owner authorization & backup verification)

---

## 1. Security, RLS, Privilege & Client-Isolation Audit (`PASS` on Local Repository Code)

Verified directly across `lib/supabase/*`, `lib/seo-intelligence/*`, and `supabase/migrations/*.sql`:

1. **Service-Role Key Strictly Server-Only:**
   - `createSupabaseServiceClient()` (`lib/supabase/server.ts:79-100`) rejects browser execution (`typeof window !== 'undefined'`) and constructs `@supabase/supabase-js` with `persistSession: false`, `autoRefreshToken: false`, `detectSessionInUrl: false` strictly from server-only `process.env.SUPABASE_SERVICE_ROLE_KEY`.
   - `lib/supabase/client.ts` (`createBrowserClient`) and `lib/supabase/middleware.ts` (`updateSession` via `@supabase/ssr`) reference **only** `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Zero client components or browser chunks reference `SUPABASE_SERVICE_ROLE_KEY` (verified by `security-hardening.test.ts`).
2. **Row-Level Security (`RLS`) & SQL Privilege Revocation Across ALL `45` Tables:**
   - Every single table created across all `5` ordered migrations (`5 + 18 + 8 + 10 + 4 = 45` tables) executes:
     - `ALTER TABLE public.<table> ENABLE ROW LEVEL SECURITY;`
     - `REVOKE ALL ON TABLE public.<table> FROM PUBLIC, anon, authenticated;`
     - `GRANT ALL ON TABLE public.<table> TO service_role;`
   - Zero permissive policies grant read/write access to `anon` or `authenticated` browser roles (`0` direct browser SQL leakage; strict server-mediated access only).
   - Both security-sensitive trigger functions (`prevent_consent_event_mutation()`, `prevent_seo_audit_log_mutation()`) and RPC (`submit_website_enquiry(...)`) set `SET search_path = ''`, run `REVOKE ALL ... FROM PUBLIC, anon, authenticated`, and grant `EXECUTE` only to `service_role`.
3. **Admin Authorization & Role Checks (`lib/seo-intelligence/auth.ts`):**
   - Server RBAC `authenticateSeoAdmin()` verifies origin (`verifyAdminOrigin` on `POST`/`PATCH`/`PUT`/`DELETE`), checks `supabaseAuth.auth.getUser()` via cookie-bound SSR client, queries `public.seo_admin_users` using `service_role` (matching `auth_user_id` or lowercased `email`), enforces `active === true` and strict 4-role matrix (`owner`, `admin`, `analyst`, `reviewer`), and preserves `5`-stage publication exclusivity (`owner_review` & `final_publication_authorization` locked strictly to `owner`).
   - Strictly isolated from `clients`, `enquiries`, `consent_events`, and `interaction_events` PII tables.
   - Fails closed with HTTP `503 CONFIGURATION_ERROR` + `no-store` + `X-Robots-Tag: noindex, nofollow` when `SUPABASE_SERVICE_ROLE_KEY` is unconfigured (`app/api/ready` -> `503`).
4. **Database Error Handling & Logging Hygiene (`lib/observability/logger.ts`, `lib/supabase/enquiries.ts`):**
   - `SupabasePersistenceError` throws generic operational messages (`'Failed to persist enquiry.'`); structured logger automatically scrubs Supabase keys (`[REDACTED]`), JWTs, emails, phones, user-agents, and client IPs; dry-run SEO audit logs omit secrets (`SEO_AUDIT_EVENT_DRYRUN`).
5. **Seed Scripts & Idempotency:**
   - **No automatic standalone `seed.sql` exists** (preventing accidental insertion of unapproved dummy admin/SEO rows). Workbook import (`persistWorkbookImportBatch` / `research-import.ts`) uses SHA-256 `source_checksum UNIQUE` constraints for safe idempotent import, and SQL migrations use `CREATE TABLE IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`, and `DROP TRIGGER IF EXISTS ... CREATE TRIGGER`. Initial `owner` record in `public.seo_admin_users` must be seeded once manually or idempotently via `ON CONFLICT (email) DO NOTHING`.

---

## 2. Schema Snapshot & Ordered Migration Execution Plan (`5` Migrations -> `45` Tables)

All `5` SQL files contain **zero** destructive statements (`0` `DROP TABLE`, `0` `TRUNCATE`, `0` `DELETE FROM`). Local vs remote schema drift could **not** be queried directly (`NOT_TESTED` / `BLOCKED_EXTERNAL` — no live DB credentials or MCP connection). Apply strictly in exact timestamp sequence:

| Order | Migration File | Tables Created | Explicit Indexes | Triggers / RPCs | Destructive SQL |
|---:|---|---:|---:|---|---:|
| **1** | `202612010001_contact_enquiry_consent.sql` | **5** (`clients`, `enquiry_reference_counters`, `enquiries`, `consent_events`, `interaction_events`) | 7 | `trg_consent_events_immutable`, `submit_website_enquiry(...)` RPC | `0` |
| **2** | `202612060001_seo_command_center.sql` | **18** (`seo_admin_users`, `seo_search_providers`, `seo_provider_connections`, `seo_search_properties`, `seo_page_inventory`, `seo_query_registry`, `seo_page_keyword_mappings`, `seo_search_query_observations`, `seo_page_performance_observations`, `seo_url_inspection_records`, `seo_ranking_snapshots`, `seo_technical_issues`, `seo_cannibalization_groups`, `seo_content_opportunities`, `seo_optimization_recommendations`, `seo_ai_visibility_observations`, `seo_worker_runs`, `seo_audit_logs`) | 10 | `trg_seo_audit_logs_immutable` | `0` |
| **3** | `202612060002_seo_growth_engine.sql` | **8** (`seo_source_verifications`, `seo_link_recommendations`, `seo_competitor_sites`, `seo_competitor_observations`, `seo_recommendation_diffs`, `seo_change_publications`, `seo_rollback_snapshots`, `seo_impact_measurements`) | 4 | None | `0` |
| **4** | `202612060003_seo_digital_authority.sql` | **10** (`seo_entity_canonical_nodes`, `seo_entity_canonical_edges`, `seo_brand_mentions`, `seo_nap_listings`, `seo_backlinks`, `seo_authority_sources`, `seo_reputation_risks`, `seo_external_change_events`, `seo_authority_opportunities`, `seo_external_review_actions`) | 0 (PKs + FKs + UNIQUEs) | None | `0` |
| **5** | `202612070001_search_research_expansion.sql` | **4** (`seo_research_import_batches`, `seo_research_location_reconciliations`, `seo_research_keyword_records`, `seo_expansion_opportunities`) | 2 | None | `0` |

---

## 3. Mandatory Pre-Migration Backup, Rollback & Recovery Procedure

### A. Pre-Migration Requirements (Strict Go-Gate)
1. Confirm target Supabase project reference `pdsszcbepiqfhdpdjzln` in Supabase Dashboard -> Settings -> General matches production intent.
2. Verify **Point-in-Time Recovery (PITR)** status OR capture a manual pre-migration database snapshot/backup in Supabase Dashboard -> Database -> Backups (`NOT_VERIFIED` currently; **`BLOCKED_EXTERNAL`**).
3. Inspect `supabase_migrations.schema_migrations` (or existing public tables) on remote project `pdsszcbepiqfhdpdjzln` to detect any partially applied schemas before running migrations `001`–`005`.
4. Provision real server-only `SUPABASE_SERVICE_ROLE_KEY` into host runtime (`Vercel` Production env + local authorized ops shell only — never committed or printed).

### B. Owner Allowlist Seed (Post-Migration Step, Idempotent)
After migrations `001`–`005` finish cleanly and the Owner account signs up/exists in Supabase Auth (`auth.users`):
```sql
INSERT INTO public.seo_admin_users (email, display_name, role, active)
VALUES ('<VERIFIED_OWNER_EMAIL>', '<OWNER_DISPLAY_NAME>', 'owner', true)
ON CONFLICT (email) DO UPDATE
SET role = 'owner', active = true, updated_at = timezone('utc', now());
```

### C. Rollback Limitations & Recovery Procedure
- **Forward-Only Additive DDL Limitation:** Migrations `001`–`005` are additive DDL scripts (`CREATE TABLE IF NOT EXISTS`, triggers, functions); running automatic `DROP TABLE` rollback scripts risks losing live contact enquiries or append-only audit logs (`consent_events`, `seo_audit_logs` block `DELETE`/`UPDATE` via trigger).
- **Safe Recovery Protocol:**
  1. **Before Live Traffic / Schema Failure During Apply:** Restore immediately from the verified pre-migration Supabase snapshot / PITR restore point (`t0` pre-apply timestamp).
  2. **Post-Apply Application Issue:** Keep existing `45` database tables intact cleanly; revert Next.js deployment commit or feature/publication state (`simulatePhase92Rollback` / git revert -> `742` static sitemap baseline still functions independently without breaking public visitors).

### D. Mandatory Post-Migration Smoke Tests
1. Confirm `SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public';` shows all `45` expected tables cleanly.
2. Verify unauthenticated `anon` key query against `public.enquiries` and `public.seo_admin_users` returns **permission denied** (RLS + `REVOKE` verified live).
3. Verify `GET /api/ready` returns **HTTP `200 OK`** (`checks.databasePersistence === "configured"`).
4. Test `/admin/login` with seeded `owner` account -> lands cleanly on `/admin/seo` with `0` console errors; verify non-allowlisted user receives **HTTP `403`**.
5. Submit one test contact enquiry (`POST /api/contact`) -> confirm sequential `ENQ-YYYY-XXXXXX` row in `public.enquiries` + `GRANTED` record in `public.consent_events` + `email_delivery` status update cleanly, then archive/clean test entry without deleting immutable consent evidence inappropriately.

- **Responsible Owner:** Firm Owner & Authorized DevOps / Database Administrator.
- **Current Migration State:** **`BLOCKED_EXTERNAL` (No remote execution performed).**
