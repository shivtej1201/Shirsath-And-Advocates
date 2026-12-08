# Phase 17 — Approval Evidence & Legal Adjudication Specification

**Project:** Shirsath & Associates (`https://shirsathassociates.in`)  
**Phase:** 17 — Legal Findings Adjudication & Approval Evidence  
**Authority:** Advocate / Owner Decision Required Prior to Any Text Edit or Publication  

---

## 1. Governance Principle: Zero Fabricated Approvals

Phase 17 strictly separates technical/statutory issue triage from actual human legal approval:

- All **13** findings (`P16-LEG-001`–`P16-LEG-012` and `P16-PAR-001`) are initialized in [PHASE_17_FINDING_ADJUDICATION_REGISTER.csv](file:///f:/Chandansite/docs/legal/PHASE_17_FINDING_ADJUDICATION_REGISTER.csv) with `advocateDecision = PENDING`, `ownerDecision = PENDING`, empty decision timestamps, `UNASSIGNED_PENDING` reviewer slots, and `finalRemediationStatus = OPEN_FOR_ADVOCATE_REVIEW`.
- Zero unapproved wording revisions are written to English or Marathi legal content prior to recorded dual-lane adjudication.
- Automated vitest / Playwright / compliance checks verify **gates and structural safety** only; they never count as advocate or owner legal approval.

---

## 2. Two-Lane Role Separation & Anti-Self-Approval Rules

Implemented cleanly in [expansion-governance.ts](file:///f:/Chandansite/lib/seo/expansion-governance.ts) via `adjudicateLegalFinding(...)` and enforced server-side in [route.ts](file:///f:/Chandansite/app/api/seo/expansion/adjudication/route.ts):

1. **Advocate Review Lane (`reviewLane: 'advocate'`)**
   - Requires active SEO admin user with `canApproveChanges` (`reviewer`, `admin`, or distinct non-owner reviewer — blocked if user equals content `authorUserId` or matches existing `ownerReviewerUserId`/`ownerReviewerEmail` via `SELF_APPROVAL_FORBIDDEN`).
   - Selecting `APPROVED` strictly requires non-empty `approvedWordingEn` AND `approvedWordingMr` (`400 APPROVED_WORDING_REQUIRED`).
   - Selecting `REVISION_REQUIRED` or `REJECTED` clears any downstream owner sign-off and moves `finalRemediationStatus` to `REVISION_REQUIRED` or `REJECTED`.
   - Selecting `APPROVED` transitions `finalRemediationStatus` to `APPROVED_PENDING_OWNER`.

2. **Owner Confirmation Lane (`reviewLane: 'owner'`)**
   - Strictly restricted to `actorUser.role === 'owner'` (`403 OWNER_ROLE_REQUIRED`).
   - Blocked if Advocate has not first recorded `APPROVED` (`409 ADVOCATE_APPROVAL_REQUIRED`).
   - Blocked if Owner matches `advocateReviewerUserId` or `advocateReviewerEmail` (`409 SELF_APPROVAL_FORBIDDEN`).
   - Moves `finalRemediationStatus` to `OWNER_APPROVED_READY_FOR_REMEDIATION` upon Owner `APPROVED`.

---

## 3. Immutable Revision Evidence & Hash Pinning

| Control | Implementation Mechanism |
|---|---|
| **Deterministic Content Hash** | `computeBilingualContentRevisionHash(...)` produces `"sha256-" + 64 hex` per target item (`getBilingualItemContentHash(targetId)`). |
| **Stale Content Rejection** | Submitting a `reviewedContentHash` different from the current repository hash fails closed with `409 STALE_CONTENT_REVISION`. Any workflow transition to `OWNER_APPROVED`, `READY_FOR_PUBLICATION`, or `PUBLISHED` also rejects stale Advocate/Owner sign-off hashes. |
| **Optimistic Concurrency** | Both `seo_legal_finding_adjudications` (`adjudication_version`) and `seo_bilingual_draft_workflows` (`workflow_version`) check expected versions (`409 CONCURRENT_MODIFICATION`). |
| **Replay Protection** | `requestId` is tracked in `processedRequestIds` and enforced via `request_id UNIQUE` in `seo_legal_finding_adjudication_history` (`409 REPLAYED_REQUEST`). |
| **Append-Only Evidence Trail** | Every finding adjudication writes to immutable `seo_legal_finding_adjudication_history` (`BEFORE UPDATE OR DELETE` trigger) and logs `'LEGAL_FINDING_ADJUDICATED'` / `'BILINGUAL_DRAFT_WORKFLOW_TRANSITIONED'` to `seo_audit_logs`. |

---

## 4. Exact Execution Protocol for Human Sign-Off

1. Apply database migration [202612080001_bilingual_adjudication_and_workflow.sql](file:///f:/Chandansite/supabase/migrations/202612080001_bilingual_adjudication_and_workflow.sql) **only after explicit owner authorization**.
2. Distinct enrolled Advocate reviews each preview under `/admin/seo/drafts/[draftId]` and adjudicates `P16-LEG-001`..`012` & `P16-PAR-001` via `PATCH /api/seo/expansion/adjudication` (`action: 'adjudicate_finding'`, `reviewLane: 'advocate'`) supplying exact EN and MR wording.
3. Distinct Firm Owner confirms each finding (`reviewLane: 'owner'`).
4. Engineers apply ONLY the exact Advocate+Owner approved EN/MR revisions to [phase9-2-bilingual-expansion.ts](file:///f:/Chandansite/lib/seo/phase9-2-bilingual-expansion.ts), updating finding remediation state to `REMEDIATION_APPLIED`, re-verifying all `8/8` semantic parity checks pass, and re-running dual Advocate+Owner sign-off on the new content hash before any publication consideration.
