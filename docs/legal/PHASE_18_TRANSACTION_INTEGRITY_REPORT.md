# Phase 18 — Transactional Approval & Revision Integrity Report

**Atomic SQL Layer:** [202612080002_adjudication_transactions_and_locks.sql](file:///f:/Chandansite/supabase/migrations/202612080002_adjudication_transactions_and_locks.sql)  
**Application Layer:** [expansion-governance.ts](file:///f:/Chandansite/lib/seo/expansion-governance.ts) & [route.ts](file:///f:/Chandansite/app/api/seo/expansion/adjudication/route.ts)  

---

## 1. Transactional Locking & Concurrency Mechanisms

1. **Row-Level Pessimistic Locking (`SELECT ... FOR UPDATE`):**
   - `rpc_adjudicate_legal_finding` locks both the parent workflow row (`seo_bilingual_draft_workflows`) and the target finding row (`seo_legal_finding_adjudications`) inside one atomic PostgreSQL transaction.
   - `rpc_transition_bilingual_draft_workflow` locks `seo_bilingual_draft_workflows` `FOR UPDATE` and queries `seo_legal_finding_adjudications` inside the same snapshot before any state mutation.
2. **Optimistic Concurrency Versioning:** Every finding decision requires `expectedAdjudicationVersion` (`adjudication_version + 1` atomic bump), and every workflow transition requires `expectedWorkflowVersion` (`workflow_version + 1`). Mismatches reject cleanly with `409 CONCURRENT_MODIFICATION`.
3. **Content Hash Pinning:** Submitting an outdated `reviewedContentHash` rejects with `409 STALE_CONTENT_REVISION`. Any content modification invalidates prior Advocate and Owner sign-offs.
4. **Idempotent Replay Prevention:** Duplicate `requestId` values are blocked across domain checks (`processedRequestIds`), DB queries, and `request_id UNIQUE` indexes on both `seo_legal_finding_adjudication_history` and `seo_bilingual_workflow_history` (`409 REPLAYED_REQUEST`).
5. **Compensating Rollback on Non-RPC Test Doubles:** Sequential PostgREST calls verify `.error` on every step; if downstream history insert fails after finding upsert, the API restores the prior finding snapshot and fails closed (`500 REQUEST_FAILED`).

---

## 2. Lifecycle & Partial-Failure Verification Results

- **Full Adjudication Lifecycle Verified in Disposable PostgreSQL 19 & Unit Suites (`15 / 15` RPC checks):**
  - `PENDING` -> Advocate `REVISION_REQUIRED` -> Advocate `REJECTED` -> Advocate `APPROVED` (`APPROVED_PENDING_OWNER`)
  - Owner `REVISION_REQUIRED` -> Advocate re-approval -> Owner `REJECTED` -> Owner `APPROVED` (`OWNER_APPROVED_READY_FOR_REMEDIATION`)
- **Partial Failure Rollback (`partialFailureRollbackVerified: true`):** Verified via explicit PostgreSQL `BEGIN ... SELECT rpc_adjudicate_legal_finding(...) ... ROLLBACK` AND simulated mid-flight API `history.insert` failure — zero partial version increments, zero partial finding statuses, zero orphaned history rows, and zero audit logs remain on failure.
- **Unresolved Finding Publication Block:** Promotion to `READY_FOR_PUBLICATION` and `PUBLISHED` fails in both TypeScript (`UNRESOLVED_LEGAL_FINDINGS`) and SQL RPC (`UNRESOLVED_LEGAL_FINDINGS`) while any target finding lacks `REMEDIATION_APPLIED`.
