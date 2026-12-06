# Phase 4 — 11-State Approval Workflow Report

## State Machine (`ALLOWED_DIFF_TRANSITIONS`)
Exact workflow aligned with [SEO_GROWTH_ENGINE_ARCHITECTURE.md](file:///f:/Chandansite/docs/seo/SEO_GROWTH_ENGINE_ARCHITECTURE.md):
1. `detected` -> `analyzed` | `rejected`
2. `analyzed` -> `draft_generated` | `rejected`
3. `draft_generated` -> `compliance_review` | `rejected`
4. `compliance_review` -> `awaiting_approval` | `rejected`
5. `awaiting_approval` -> `approved` | `rejected` | `compliance_review`
6. `approved` -> `scheduled` | `published` | `rejected`
7. `rejected` -> `detected`
8. `scheduled` -> `published` | `approved` | `rejected`
9. `published` -> `verified` | `rolled_back`
10. `verified` -> `rolled_back`
11. `rolled_back` -> `detected`

## Governance Controls Verified
- **Mandatory Legal Compliance Separation:** Bar Council Rule 36 screening (`complianceStatus: 'blocked' | 'compliant'`) blocks transition into `awaiting_approval`, `approved`, `scheduled`, `published`, or `verified` (`COMPLIANCE_BLOCKED`, HTTP `422`), regardless of numerical priority score.
- **RBAC Enforcement:** Analysts (`canApproveChanges = false`) cannot approve, reject, schedule, publish, or roll back proposals (`FORBIDDEN_ROLE`, HTTP `403`).
- **Concurrent Approval Protection:** `expectedVersion` / `expectedCurrentState` plus atomic `.eq('version', existing.version)` DB update reject stale concurrent transitions with HTTP `409 CONCURRENT_STATE_CONFLICT`.
- **Full Audit & Version History:** Every state transition increments `version` and appends `{ version, workflowState, changedBy, changedAt, note }` to `versionHistory`, alongside writing an immutable `seo_audit_logs` record.
