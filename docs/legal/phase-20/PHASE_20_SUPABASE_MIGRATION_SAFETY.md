# Phase 20 — Supabase Migration Safety, Checksum & Fallback Audit

**Database Target:** Production Supabase (`NOT_VERIFIED` / unexecuted remotely)  
**Local Validation:** Passed cleanly on disposable PostgreSQL `19.0` (`test-disposable-postgres.mjs`)  

---

## 1. Ordered Migration Inventory & Repository SHA-256 Checksums

| Order | Filename | Dependencies | Repository File SHA-256 | Objects Created |
|---:|---|---|---|---|
| `1` | `202612010001_contact_enquiry_consent.sql` | PostgreSQL core (`anon`, `authenticated`, `service_role`) | `32edfa418c8b5042994a23b9cbd6627281418ab6ea10538dd081c20cdab6d2e0` | `5` tables, `7` indexes, `2` functions, `1` immutable trigger |
| `2` | `202612060001_seo_command_center.sql` | Baseline schema | `549c0e143db81bb8120d70f8005255150a1fe2313a1aac6df7860cc1533d44ca` | `18` tables, `10` indexes, `1` function, `1` immutable trigger |
| `3` | `202612060002_seo_growth_engine.sql` | `202612060001` | `fa01531e63079cd526fc2a1e68756b078e1b17ee3a6358efd0c7ffebd6c95e05` | `8` tables, `4` indexes |
| `4` | `202612060003_seo_digital_authority.sql` | `202612060001`, `0002` | `02141c500baeebe1491d46dee08a5ff6750147276ab4099f174c111af6655e8c` | `10` tables |
| `5` | `202612070001_search_research_expansion.sql` | `202612060001` | `5b515bff13f64eef36e754d2ba0b5a6f44979342c3e0e68dc6281ea1ef91843e` | `4` tables, `2` indexes |
| `6` | `202612080001_bilingual_adjudication_and_workflow.sql` | `202612060001` (`seo_admin_users`) | `54519ee9f55caf1c488812db1aa9fbe74847cf7efdeadbcce7741f0c96cba537` | `3` tables, `3` indexes, `1` function, `1` immutable trigger |
| `7` | `202612080002_adjudication_transactions_and_locks.sql` | `202612060001`, `202612080001` | `e51ca2fb7b415d1e2c92cbadbd7c64184df0f2a3783ebf2bfd4bf9b30ce203ee` | `1` table, `1` index, `3` functions, `1` immutable trigger |

**Production Checksum Verification Status (`NOT_VERIFIED`):** Remote production database access is unauthorized and offline (`SUPABASE_SERVICE_ROLE_KEY` unset locally). Authorized DBAs must run preflight queries against live `supabase_migrations.schema_migrations` (`SELECT version, name, statements FROM supabase_migrations.schema_migrations ORDER BY version;`) and compare against the repository SHA-256 hashes above before executing any missing migrations.

---

## 2. Compensating Sequential Fallback Investigation & Production Hardening (`FIXED`)

Inspection of [route.ts](../../../app/api/seo/expansion/adjudication/route.ts) identified that prior phases included a non-RPC PostgREST fallback when `typeof service.rpc !== 'function'` for lightweight test mocks:
- **Why Sequential Fallback Is Unsafe in Production:**
  1. **TOCTOU Concurrency Window:** Reading `existingRow` / `existingWf`, checking versions in Node memory, and running `.upsert(..., { onConflict: ... })` without row locking (`SELECT ... FOR UPDATE`) or conditional version filters permits concurrent race overwrites.
  2. **Crash & Partial-State Vulnerability:** If a process terminates or network fails between updating `seo_legal_finding_adjudications` and inserting into `seo_legal_finding_adjudication_history`, compensating revert cannot run.
  3. **Missing Workflow History Table Append:** The fallback branch updated `seo_bilingual_draft_workflows` without writing `seo_bilingual_workflow_history`.
- **Phase 20 Fix Applied & Verified:** Both `adjudicate_finding` and `transition_draft_workflow` fallback paths in [route.ts](../../../app/api/seo/expansion/adjudication/route.ts) now enforce `if (process.env.NODE_ENV !== 'test')` -> fail closed **`503 CONFIGURATION_ERROR`**. In production, ONLY atomic PostgreSQL `rpc_adjudicate_legal_finding` and `rpc_transition_bilingual_draft_workflow` (`SELECT ... FOR UPDATE`) can ever commit writes.

---

## 3. Production Migration Execution Checklist

1. **Preflight:**
   - [ ] Obtain explicit Firm Owner + DBA authorization.
   - [ ] Confirm PITR enabled or capture manual Supabase pre-migration backup snapshot.
   - [ ] Check live `information_schema.tables` and `supabase_migrations.schema_migrations` vs SHA-256 list above.
2. **Execution:**
   - [ ] Apply only unapplied migrations strictly in order (`001` -> `007`) via `psql -v ON_ERROR_STOP=1` or authorized Supabase SQL Runner inside explicit transaction boundaries where DDL permits.
3. **Postflight:**
   - [ ] Verify `49` public tables exist, `49/49` have `rowsecurity = true`, `0` grants remain on `PUBLIC`/`anon`/`authenticated`, `has_function_privilege('anon' | 'authenticated' | 'public', 'rpc_*', 'EXECUTE') = false`, and `has_function_privilege('service_role', 'rpc_*', 'EXECUTE') = true`.
   - [ ] Confirm `trg_consent_events_immutable`, `trg_seo_audit_logs_immutable`, `trg_finding_adjudication_history_immutable`, and `trg_bilingual_workflow_history_immutable` are enabled.
4. **Rollback:**
   - [ ] If pre-traffic migration failure occurs: stop immediately and **restore from pre-migration Supabase backup/PITR** (preferred), or run documented `DROP FUNCTION` / `DROP TRIGGER` / `DROP TABLE` rollback blocks in `202612080002` and `202612080001` only when zero live audit data exists.
