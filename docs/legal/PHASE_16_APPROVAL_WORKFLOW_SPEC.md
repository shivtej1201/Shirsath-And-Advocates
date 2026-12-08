# Phase 16 — Bilingual Approval Workflow & Publication Safety Specification

**Project:** Shirsath & Associates  
**Workflow Implementation:** [expansion-governance.ts](file:///f:/Chandansite/lib/seo/expansion-governance.ts)  
**Sitemap & Indexability Guard:** [sitemap-inventory.ts](file:///f:/Chandansite/lib/seo/sitemap-inventory.ts) & [stage12-publication.ts](file:///f:/Chandansite/lib/seo/stage12-publication.ts)

---

## 1. Complete 11-State Lifecycle (`BILINGUAL_DRAFT_APPROVAL_STATES`)

Implemented deterministically in `lib/seo/expansion-governance.ts` via `transitionBilingualDraftWorkflow()`:

1. `DRAFT` -> `[READY_FOR_ADVOCATE_REVIEW, REJECTED]` *(Initial state; `isPublicIndexable: false`, `inSitemap: false`)*
2. `READY_FOR_ADVOCATE_REVIEW` -> `[ADVOCATE_REVIEW_IN_PROGRESS, REJECTED]`
3. `ADVOCATE_REVIEW_IN_PROGRESS` -> `[ADVOCATE_CHANGES_REQUIRED, ADVOCATE_APPROVED, REJECTED]`
4. `ADVOCATE_CHANGES_REQUIRED` -> `[READY_FOR_ADVOCATE_REVIEW, DRAFT, REJECTED]` *(Requires non-empty `changesRequested` list; clears prior approvals)*
5. `ADVOCATE_APPROVED` -> `[OWNER_REVIEW_PENDING, REJECTED]` *(Records Advocate reviewer ID, email, role, versionReviewed, comments, ISO timestamp, and `requestId`)*
6. `OWNER_REVIEW_PENDING` -> `[OWNER_CHANGES_REQUIRED, OWNER_APPROVED, REJECTED]` *(Strictly requires `role === 'owner'`)*
7. `OWNER_CHANGES_REQUIRED` -> `[READY_FOR_ADVOCATE_REVIEW, DRAFT, REJECTED]` *(Requires non-empty `changesRequested`; clears `ownerApproval`)*
8. `OWNER_APPROVED` -> `[READY_FOR_PUBLICATION, OWNER_CHANGES_REQUIRED, REJECTED]` *(Records separate Owner sign-off record; still `isPublicIndexable: false` and `inSitemap: false`)*
9. `READY_FOR_PUBLICATION` -> `[PUBLISHED, OWNER_CHANGES_REQUIRED, REJECTED]` *(Requires `explicitConfirmation === true` + all 7 Section 8 preconditions passed)*
10. `PUBLISHED` -> `[DRAFT]` *(Rollback path returning page off-sitemap; requires `explicitConfirmation === true` + all 7 preconditions prior to entry)*
11. `REJECTED` -> `[DRAFT]`

---

## 2. Enforced Governance Controls (`Section 7` & `Section 8`)

| Control Requirement | Implementation Mechanism in `expansion-governance.ts` | Status |
|---|---|---|
| **Separate Advocate vs. Owner Sign-Offs** | Stored independently in `advocateApproval` and `ownerApproval`; `OWNER_APPROVED` fails (`409 ADVOCATE_APPROVAL_REQUIRED`) if `advocateApproval` is null, and `OWNER_*` stages require `actorUser.role === 'owner'`. | **Verified** |
| **Anti-Self-Approval Guard (`409 SELF_APPROVAL_FORBIDDEN`)** | Blocks draft author (`authorUserId === actorUser.id`) from recording `ADVOCATE_APPROVED` / Owner advocacy override; blocks identical `userId` or normalized `email` from holding both `advocateApproval` and `ownerApproval`. Also enforced on legacy `applyMultiStageApprovalStep()` (`legal_review` vs `owner_review` / `final_publication_authorization`). | **Verified** |
| **Immutable Revision & Change History** | Appends every transition onto `revisionHistory[]` and every change request/rejection onto `changesRequestedLog[]`, capturing `actorUserId`, `actorEmail`, `actorRole`, `versionReviewed`, `comments` (`>= 8` chars), `decidedAt`, and `requestId`. | **Verified** |
| **7 Mandatory Pre-Publication Checks** | `checkBilingualPublicationPreconditions()` requires all 7 gates `true` before entering `READY_FOR_PUBLICATION` or `PUBLISHED`: (1) `advocateApproved`, (2) `ownerApproved`, (3) `legalContentValidated`, (4) `bilingualParityValidated`, (5) `canonicalHreflangValidated`, (6) `indexabilityValidated`, (7) `sitemapInclusionValidated`. | **Verified** |
| **Explicit Confirmation Gate** | `READY_FOR_PUBLICATION` & `PUBLISHED` reject with `400 EXPLICIT_CONFIRMATION_REQUIRED` unless `explicitConfirmation === true`. | **Verified** |
| **Zero Auto-Publish Invariant** | Builds (`next build`), passing tests (`Vitest`/`Playwright`), viewing `/admin/seo/drafts/*`, or holding `ADVOCATE_APPROVED`/`OWNER_APPROVED` leave `isPublicIndexable = false` and `inSitemap = false` (`sitemap.xml` stays strictly at `742` URLs). | **Verified** |

---

## 3. Documented Database Persistence Alignment Gap (`P16-WFL-002`)

- `supabase/migrations/202612070001_search_research_expansion.sql` (`seo_expansion_opportunities.release_status`) currently carries a 6-value SQL `CHECK` constraint (`DRAFT_AWAITING_APPROVAL` through `HOLD_FOR_LEGAL_REVIEW`), and remote Supabase migrations remain unexecuted (`BLOCKED_EXTERNAL` in Phase 15).
- **Smallest Safe Forward Change (Pending Owner Authorization):** When executing Phase 15 Supabase onboarding, append a tiny additive SQL table/column (`seo_bilingual_draft_workflows` with RLS + `REVOKE ALL` + `GRANT service_role`, storing `current_state CHECK (current_state IN ('DRAFT',...,'REJECTED'))`, `advocate_approval jsonb`, `owner_approval jsonb`, `revision_history jsonb`, `changes_requested_log jsonb`) rather than introducing any external workflow engine or breaking existing `seo_expansion_opportunities` rows.
