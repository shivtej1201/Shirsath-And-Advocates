# Phase 15 — Supabase Production Execution Runbook

**Database Host Observed in `.env.local`:** `https://pdsszcbepiqfhdpdjzln.supabase.co`  
**Execution Status in Phase 15:** **`NOT_EXECUTED` (`BLOCKED_EXTERNAL` — `SUPABASE_SERVICE_ROLE_KEY` missing locally; `supabase` MCP disconnected; zero remote mutations authorized)**

---

## 1. Audited Local Migrations & Security Verification (`5` Files -> `45` Tables)

| Order | Migration Timestamp File | Tables (`45` Total) | Indexes & Constraints | Security / RLS / Privilege Grants | Destructive SQL |
|---:|---|---|---|---|---:|
| **1** | `supabase/migrations/202612010001_contact_enquiry_consent.sql` | `clients`, `enquiry_reference_counters`, `enquiries`, `consent_events`, `interaction_events` (`5`) | 7 indexes + unique `clients_email_lower_uidx`, unique `reference_no` (`^ENQ-[0-9]{4}-[0-9]{6,}$`) | Explicit `ENABLE ROW LEVEL SECURITY`, `REVOKE ALL FROM PUBLIC, anon, authenticated`, `GRANT ALL TO service_role`, immutable `trg_consent_events_immutable`, `submit_website_enquiry(...)` RPC (`SECURITY INVOKER`, `SET search_path = ''`, `service_role` execute only) | `0` |
| **2** | `supabase/migrations/202612060001_seo_command_center.sql` | `seo_admin_users`, `seo_search_providers`, `seo_provider_connections`, `seo_search_properties`, `seo_page_inventory`, `seo_query_registry`, `seo_page_keyword_mappings`, `seo_search_query_observations`, `seo_page_performance_observations`, `seo_url_inspection_records`, `seo_ranking_snapshots`, `seo_technical_issues`, `seo_cannibalization_groups`, `seo_content_opportunities`, `seo_optimization_recommendations`, `seo_ai_visibility_observations`, `seo_worker_runs`, `seo_audit_logs` (`18`) | 10 indexes + unique constraints + seed `3` rows in `seo_search_providers` (`ON CONFLICT DO NOTHING`) | `DO/FOREACH` loop: `ENABLE ROW LEVEL SECURITY`, `REVOKE ALL FROM PUBLIC, anon, authenticated`, `GRANT ALL TO service_role` across all `18` tables; immutable `trg_seo_audit_logs_immutable` | `0` |
| **3** | `supabase/migrations/202612060002_seo_growth_engine.sql` | `seo_source_verifications`, `seo_link_recommendations`, `seo_competitor_sites`, `seo_competitor_observations`, `seo_recommendation_diffs`, `seo_change_publications`, `seo_rollback_snapshots`, `seo_impact_measurements` (`8`) | 4 indexes + FK/UNIQUE | `DO/FOREACH` loop: RLS + `REVOKE ALL` + `GRANT service_role` on all `8` tables | `0` |
| **4** | `supabase/migrations/202612060003_seo_digital_authority.sql` | `seo_entity_canonical_nodes`, `seo_entity_canonical_edges`, `seo_brand_mentions`, `seo_nap_listings`, `seo_backlinks`, `seo_authority_sources`, `seo_reputation_risks`, `seo_external_change_events`, `seo_authority_opportunities`, `seo_external_review_actions` (`10`) | PK/FK/UNIQUE constraints | `DO/FOREACH` loop: RLS + `REVOKE ALL` + `GRANT service_role` on all `10` tables | `0` |
| **5** | `supabase/migrations/202612070001_search_research_expansion.sql` | `seo_research_import_batches`, `seo_research_location_reconciliations`, `seo_research_keyword_records`, `seo_expansion_opportunities` (`4`) | 2 indexes + UNIQUE `(batch_id, row_number)` | `DO/FOREACH` loop: RLS + `REVOKE ALL` + `GRANT service_role` on all `4` tables | `0` |

---

## 2. Admin Authentication, Key Isolation & Readiness Integration

- **Browser & SSR Cookie Clients (`lib/supabase/client.ts`, `lib/supabase/middleware.ts`):** Only access `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; zero coupling to `SUPABASE_SERVICE_ROLE_KEY`.
- **Privileged Server Client (`lib/supabase/server.ts`):** `createSupabaseServiceClient()` throws if executed in browser context (`typeof window !== 'undefined'`), disables auth persistence/refresh, and accepts `SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_URL` + server-only `SUPABASE_SERVICE_ROLE_KEY`.
- **RBAC (`lib/seo-intelligence/auth.ts`):** `authenticateSeoAdmin()` checks cookie session via `supabaseAuth.auth.getUser()`, verifies mutating `Origin`, checks `public.seo_admin_users` (`active = true`, role in `owner | admin | analyst | reviewer`), and reserves publication/admin-user control strictly for `owner`.
- **Readiness Endpoint (`app/api/ready/route.ts`):** Fails closed with HTTP `503` (`checks.databasePersistence: "unconfigured"`) whenever `SUPABASE_SERVICE_ROLE_KEY` or Supabase URL is absent.

---

## 3. Ordered Preconditions, Migration Execution & Owner Gate

### Gate A — Preconditions & Mandatory Backup (Owner + DBA Authorization Required)
1. Confirm target Supabase project host matches firm production ownership in Supabase Dashboard.
2. Verify **Point-in-Time Recovery (PITR)** is enabled OR capture a **manual pre-migration backup snapshot** in Supabase Dashboard -> Database -> Backups (`NOT_VERIFIED` locally).
3. Inspect existing remote state (`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name;` and `supabase_migrations.schema_migrations`) to check whether any tables already exist.

### Gate B — Ordered Execution Sequence
Execute migrations strictly in timestamp order (`001` -> `002` -> `003` -> `004` -> `005`):
1. `supabase/migrations/202612010001_contact_enquiry_consent.sql`
2. `supabase/migrations/202612060001_seo_command_center.sql`
3. `supabase/migrations/202612060002_seo_growth_engine.sql`
4. `supabase/migrations/202612060003_seo_digital_authority.sql`
5. `supabase/migrations/202612070001_search_research_expansion.sql`

### Gate C — Seed Initial `owner` Row in `public.seo_admin_users`
1. Create or verify the Firm Owner user account in **Supabase Dashboard -> Authentication -> Users** (no automatic `seed.sql` exists by design).
2. Run idempotent SQL (substituting Owner email & display name):
```sql
INSERT INTO public.seo_admin_users (auth_user_id, email, display_name, role, active)
SELECT id, lower(email), '<OWNER_DISPLAY_NAME>', 'owner', true
FROM auth.users
WHERE lower(email) = lower('<VERIFIED_OWNER_EMAIL>')
ON CONFLICT (email) DO UPDATE
SET
  auth_user_id = COALESCE(public.seo_admin_users.auth_user_id, EXCLUDED.auth_user_id),
  role = 'owner',
  active = true,
  updated_at = timezone('utc', now());
```

### Gate D — Mandatory Verification SQL & Expected Outcomes
```sql
-- 1. Expect 45 public tables
SELECT count(*) AS public_table_count
FROM information_schema.tables
WHERE table_schema = 'public';

-- 2. Expect 45 tables with rowsecurity = true
SELECT count(*) AS rls_enabled_count
FROM pg_tables
WHERE schemaname = 'public' AND rowsecurity = true;

-- 3. Expect 0 grants remaining for anon / authenticated roles
SELECT table_name, grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public' AND grantee IN ('anon', 'authenticated', 'PUBLIC');

-- 4. Expect 3 default provider rows
SELECT code, display_name FROM public.seo_search_providers ORDER BY code;

-- 5. Expect active owner record
SELECT email, role, active, auth_user_id IS NOT NULL AS linked
FROM public.seo_admin_users;
```
- **Expected Outcomes:** `public_table_count = 45`, `rls_enabled_count = 45`, `0` `anon`/`authenticated`/`PUBLIC` table privileges, `3` rows in `seo_search_providers`, active `owner` row linked, and `GET https://shirsathassociates.in/api/ready === 200`.

### Gate E — Rollback & Recovery Strategy
- **Limitation:** Because `202612010001`–`202612070001` are forward-only additive DDL scripts with append-only `trg_consent_events_immutable` and `trg_seo_audit_logs_immutable` triggers, ad-hoc `DROP` scripts risk losing client consent/enquiry records.
- **Recovery Protocol:** Restore to pre-migration PITR/manual snapshot (`t0`) if schema deployment fails pre-traffic; keep schema intact post-launch and roll back application code/deployments cleanly via Vercel (`git revert` / Instant Rollback).
