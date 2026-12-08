# Phase 18 — RLS, Table Grants & Function Privilege Validation Report

**Validation Source:** Disposable Local PostgreSQL `19.0` Cluster (`shirsath_full_chain`)  
**Script & Test Suite:** [test-disposable-postgres.mjs](file:///f:/Chandansite/scripts/test-disposable-postgres.mjs) / [phase18-disposable-postgres.test.ts](file:///f:/Chandansite/tests/unit/phase18-disposable-postgres.test.ts)  

---

## 1. Row-Level Security Status (`4 / 4` Tables Enabled)

Verified directly against `pg_class.relrowsecurity = true`:
- `public.seo_bilingual_draft_workflows` — `RLS ENABLED`
- `public.seo_legal_finding_adjudications` — `RLS ENABLED`
- `public.seo_legal_finding_adjudication_history` — `RLS ENABLED`
- `public.seo_bilingual_workflow_history` — `RLS ENABLED`

With zero permissive `anon` or `authenticated` RLS policies defined AND explicit `REVOKE ALL ON TABLE ... FROM PUBLIC, anon, authenticated` applied, browser roles have zero table visibility or mutation capability.

---

## 2. Live Role-Denial Proof (`36 / 36` Table/RPC Denials + `14 / 14` Function Privilege Checks)

Tested under real PostgreSQL `SET LOCAL ROLE anon` and `SET LOCAL ROLE authenticated` inside isolated transactions:

- **Table CRUD Denials (`32 / 32` `insufficient_privilege` `42501` exceptions):**
  - `anon` denied `SELECT`, `INSERT`, `UPDATE`, `DELETE` across all 4 tables (`16 / 16`)
  - `authenticated` denied `SELECT`, `INSERT`, `UPDATE`, `DELETE` across all 4 tables (`16 / 16`)
- **Direct RPC Execution Denials (`4 / 4` `insufficient_privilege` `42501` exceptions):**
  - `anon` denied `EXECUTE` on `rpc_adjudicate_legal_finding` and `rpc_transition_bilingual_draft_workflow` (`2 / 2`)
  - `authenticated` denied `EXECUTE` on `rpc_adjudicate_legal_finding` and `rpc_transition_bilingual_draft_workflow` (`2 / 2`)
- **PostgreSQL `has_function_privilege` Audit (`14 / 14`):**
  - Verified `PUBLIC`, `anon`, and `authenticated` hold `false` (`EXECUTE`) across all `4` functions (`prevent_finding_adjudication_history_mutation`, `prevent_bilingual_workflow_history_mutation`, `rpc_adjudicate_legal_finding`, `rpc_transition_bilingual_draft_workflow`).
  - Verified `service_role` holds `true` (`EXECUTE`) on both transactional RPCs (`rpc_adjudicate_legal_finding`, `rpc_transition_bilingual_draft_workflow`) and full table access (`serviceRoleAccessPassed: true`).
