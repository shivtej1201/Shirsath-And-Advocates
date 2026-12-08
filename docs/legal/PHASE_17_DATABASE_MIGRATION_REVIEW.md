# Phase 17 — Database Migration Review (`P16-WFL-002`)

**Migration File:** [202612080001_bilingual_adjudication_and_workflow.sql](file:///f:/Chandansite/supabase/migrations/202612080001_bilingual_adjudication_and_workflow.sql)  
**Production Database Execution Status:** **NOT EXECUTED REMOTELY** (local versioned migration awaiting explicit Owner deployment authorization).  

---

## 1. Schema Inventory & `P16-WFL-002` Closure

Addresses the persistence gap identified in Phase 16 (`P16-WFL-002`) with three additive, non-destructive PostgreSQL tables:

1. `public.seo_bilingual_draft_workflows`
   - `target_id text PRIMARY KEY`, `target_kind CHECK ('draft_topic', 'expand_blueprint')`
   - 11-state `current_state` `CHECK` constraint matching `BILINGUAL_DRAFT_APPROVAL_STATES`
   - `workflow_version integer >= 1`, `version_reviewed text`, `content_hash text`
   - **Database-level indexability lock:** `CHECK (is_public_indexable = false OR current_state = 'PUBLISHED')` and `CHECK (in_sitemap = false OR current_state = 'PUBLISHED')`
   - `advocate_approval jsonb`, `owner_approval jsonb`, `preconditions jsonb`, `changes_requested_log jsonb`, `revision_history jsonb`, `processed_request_ids text[]`

2. `public.seo_legal_finding_adjudications`
   - `finding_id text PRIMARY KEY`
   - `target_id text NOT NULL REFERENCES public.seo_bilingual_draft_workflows(target_id) ON DELETE CASCADE`
   - `adjudication_version integer >= 1`, `content_hash_reviewed text NOT NULL`
   - Independent `advocate_decision` and `owner_decision` `CHECK ('PENDING', 'APPROVED', 'REJECTED', 'REVISION_REQUIRED')`
   - `final_remediation_status` `CHECK ('OPEN_FOR_ADVOCATE_REVIEW', 'APPROVED_PENDING_OWNER', 'OWNER_APPROVED_READY_FOR_REMEDIATION', 'REMEDIATION_APPLIED', 'REVISION_REQUIRED', 'REJECTED')`
   - **Database-level role separation constraints:**
     - `seo_finding_distinct_advocate_owner_chk`: `advocate_reviewer_user_id <> owner_reviewer_user_id`
     - `seo_finding_owner_requires_advocate_chk`: `owner_decision <> 'APPROVED' OR advocate_decision = 'APPROVED'`

3. `public.seo_legal_finding_adjudication_history`
   - Append-only log referencing `finding_id` (`ON DELETE RESTRICT`) with `request_id text NOT NULL UNIQUE`
   - Protected by `prevent_finding_adjudication_history_mutation()` (`SET search_path = ''`) and trigger `trg_finding_adjudication_history_immutable` (`BEFORE UPDATE OR DELETE`) raising an exception on any mutation attempt.

---

## 2. Isolation, RLS & Safety Properties

- **PII / Client Data Isolation:** Strictly scoped to SEO editorial metadata; zero references or foreign keys to client intake, contact messages, or consultation PII tables.
- **Row-Level Security & Least Privilege:** Enables `ROW LEVEL SECURITY`, runs `REVOKE ALL ON TABLE ... FROM PUBLIC, anon, authenticated`, and grants access exclusively to `service_role`.
- **Application-Layer FK Ordering Fix:** Verified in [route.ts](file:///f:/Chandansite/app/api/seo/expansion/adjudication/route.ts) that when `adjudicate_finding` runs before a workflow row exists for `target_id`, the API seeds the initial `DRAFT` row in `seo_bilingual_draft_workflows` (`onConflict: 'target_id', ignoreDuplicates: true`) prior to upserting `seo_legal_finding_adjudications`.
- **Non-Destructive & Reversible:** Uses `CREATE TABLE IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION`, and includes explicit rollback SQL comments inside the migration file.
