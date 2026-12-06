# Phase 4 — Controlled Publication & Rollback Audit

## Pre-Publication Controls (`buildPublicationPreview` & `transitionGrowthDiffState`)
1. **Preview Validation Gate:** Verifies `complianceStatus === 'compliant'`, `workflowState` in `['approved', 'scheduled']`, and non-null `approvedAt` timestamp before release.
2. **Automatic Indexability Guard:** `transitionGrowthDiffState` blocks proposals injecting `noindex` directives (`INDEXABILITY_PROTECTION_BLOCKED`) unless explicitly overridden (`allowDestructiveNoindex: true`), protecting all `742` canonical EN/MR routes from accidental de-indexation.
3. **Immutable Pre-Publish Snapshot (`seo_rollback_snapshots`):** Moving to `published` records the exact pre-change `beforeContent` alongside `afterContent` and `capturedAt`.
4. **Traceable Publication Ledger (`seo_change_publications`):** Writes `bundle_reference` (`growth-patch-<diffCode>-v<version>`), `published_by_user_id`, and `verification_status`.
5. **Reversible Rollback (`rolled_back`):** Restores verified baseline `beforeContent`, records `restore_reason`, updates `versionHistory`, and audits `GROWTH_DIFF_ROLLED_BACK`.
