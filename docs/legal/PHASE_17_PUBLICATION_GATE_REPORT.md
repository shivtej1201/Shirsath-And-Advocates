# Phase 17 — Publication Gate Enforcement Report

**Governance Core:** [expansion-governance.ts](file:///f:/Chandansite/lib/seo/expansion-governance.ts) (`transitionBilingualDraftWorkflow`, `checkBilingualPublicationPreconditions`)  
**Enforcement API:** [route.ts](file:///f:/Chandansite/app/api/seo/expansion/adjudication/route.ts) (`/api/seo/expansion/adjudication`)  

---

## 1. Seven Mandatory Publication Preconditions

Promotion to `READY_FOR_PUBLICATION` or `PUBLISHED` requires ALL `7` flags evaluated as `true` via `checkBilingualPublicationPreconditions(...)`:

1. `advocateApproved` — Separate non-author Advocate approval recorded against the exact current content hash.
2. `ownerApproved` — Distinct Owner approval recorded after Advocate approval against the exact current content hash.
3. `legalContentValidated` — Compliance audit clean (`screenRecommendationCompliance`) AND `unresolvedFindingIds.length === 0`.
4. `bilingualParityValidated` — `auditPhase17BilingualSemanticParity()` passes all checks (`overallSemanticParityPassed === true`).
5. `canonicalHreflangValidated` — Verified symmetric EN & `/mr/` canonical/hreflang references.
6. `indexabilityValidated` — Pre-publication non-indexable (`noindex, nofollow`) guard verified before controlled release.
7. `sitemapInclusionValidated` — Live sitemap exclusion verified (`742` URLs locked until authorized publication).

Missing any single flag blocks state promotion with `409 PUBLICATION_PRECONDITIONS_INCOMPLETE`.

---

## 2. Additional Hard Blocking Guards Verified in Phase 17

| Gate Name | Trigger Condition | Enforced Response |
|---|---|---|
| **Unresolved Findings Gate** | Any Phase 16 finding (`P16-LEG-*`, `P16-PAR-001`) tied to `targetId` lacks `finalRemediationStatus === 'REMEDIATION_APPLIED'` | `409 UNRESOLVED_LEGAL_FINDINGS` |
| **Explicit Confirmation Gate** | `explicitConfirmation !== true` on `READY_FOR_PUBLICATION` / `PUBLISHED` | `400 EXPLICIT_CONFIRMATION_REQUIRED` |
| **Content Hash Pinning** | Content edited after Advocate/Owner sign-off or client supplies stale `reviewedContentHash` | `409 STALE_CONTENT_REVISION` |
| **Dual Role Separation** | Author acting as Advocate (`SELF_APPROVAL_FORBIDDEN`), Owner lacking `owner` role (`OWNER_ROLE_REQUIRED`), or same user/email in both roles | `403` / `409` |
| **Optimistic Concurrency** | `expectedWorkflowVersion` or `expectedAdjudicationVersion` mismatch | `409 CONCURRENT_MODIFICATION` |
| **Replay Protection** | Duplicate `requestId` re-submitted against workflow or finding history | `409 REPLAYED_REQUEST` |
| **Public Exposure Lock** | All states other than `PUBLISHED` force `isPublicIndexable = false` and `inSitemap = false` (enforced in TS AND SQL `CHECK`) | `742` URL sitemap invariant |

---

## 3. Current Live Target Readiness Summary

Because all **13** findings remain `OPEN_FOR_ADVOCATE_REVIEW`, **0 of 8** targets are currently eligible for `ADVOCATE_APPROVED`, `OWNER_APPROVED`, `READY_FOR_PUBLICATION`, or `PUBLISHED`. Public exposure remains **0 drafts** (`742` EN+MR URLs preserved).
