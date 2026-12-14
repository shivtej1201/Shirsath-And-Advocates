# Phase 6 — Publication Gate & Draft Lifecycle Verification Report

**Firm:** Shirsath & Associates (`शिरसाठ अँड असोसिएट्स`)  
**Repository:** `F:\Chandansite` (`main`, HEAD `b9b927be9f9b569987ecd766624b6690afa007a1`)  
**Active Sitemap Count:** **`742`** Canonical URLs (`371` EN + `371` MR — `0` unapproved routes included)

---

## 1. Three-State Draft Lifecycle Enforcement (`lib/seo/expansion-governance.ts`)

Per Section 7 of Phase 6, `resolveDraftLifecycleState(workflow, preconditions)` in [`expansion-governance.ts`](file:///F:/Chandansite/lib/seo/expansion-governance.ts) enforces strict transition separation on top of the 11-state bilingual review state machine:

| Lifecycle State | Required Conditions | Public Route Behavior | Indexable / Sitemap Status | Verified Unit Test Proof |
|---|---|---|---|---|
| **`DRAFT_READY`** | Default state for any drafted content, even when TSX compilation, lint, Vitest, and `next build` pass cleanly, or when any of Advocate approval, Owner approval, or 7 preconditions are missing | Serves **`404`** publicly (`noindex, nofollow` preview only when admin UI is enabled) | `indexable: false`, `inSitemap: false`, `publiclyPromoted: false` | `phase6-approved-optimizations.test.ts` proves `PUBLISHED` without `advocateApproval` + `ownerApproval` degrades safely to `DRAFT_READY` |
| **`PUBLICATION_APPROVED`** | `currentState` in `OWNER_APPROVED` / `READY_FOR_PUBLICATION` **AND** distinct `advocateApproval` + `ownerApproval` records **AND** all `7` `checkBilingualPublicationPreconditions()` satisfied | Still held offline until explicit authorized release toggle | `indexable: false`, `inSitemap: false`, `publiclyPromoted: false` | `phase6-approved-optimizations.test.ts` |
| **`PUBLISHED`** | Explicit `currentState === 'PUBLISHED'` + both `advocateApproval` and `ownerApproval` + all `7` preconditions + explicit `isPublicIndexable: true` & `inSitemap: true` | Public HTTP `200`, reciprocal `hreflang` | `indexable: true`, `inSitemap: true`, `publiclyPromoted: true` | `phase6-approved-optimizations.test.ts` & `phase18-auth-tx-security.test.ts` |

---

## 2. Verification of Held Assets Remaining Excluded

1. **Pending Phase 16 / Phase 17 Findings (`13/13` Remain `PENDING`):**
   - Verified directly in [`PHASE_17_FINDING_ADJUDICATION_REGISTER.csv`](file:///F:/Chandansite/docs/legal/PHASE_17_FINDING_ADJUDICATION_REGISTER.csv): `P16-LEG-001` through `P16-LEG-012` plus `P16-PAR-001` all carry `OPEN_FOR_ADVOCATE_REVIEW` with empty reviewer/owner decisions.
2. **Held Bilingual Creation Drafts (`2/2` Remain `DRAFT_READY`, `404` & Off-Sitemap):**
   - `P9_2-DRAFT-WILLS-SUCCESSION` (`/legal-resources/wills-succession-and-legal-heir-procedure-maharashtra`): blocked by `P16-LEG-001`, `P16-LEG-002`; verified `indexable: false`, `inSitemap: false`, absent from `.next/server/app/sitemap.xml.body`.
   - `P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS` (`/legal-resources/marriage-registration-and-conjugal-rights`): blocked by **`P0` severity `P16-LEG-003`** (Maharashtra Marriage Bureaus Act Sec. 6B **3-witness** statutory error) and `P16-LEG-004`; verified `indexable: false`, `inSitemap: false`, absent from `sitemap.xml`.
3. **Held Phase 9.2 Enrichments (`6/6` Remain `REVIEW_PENDING`):**
   - `P9_2-EXP-ANCESTRAL-PARTITION`, `P9_2-EXP-7-12-FERFAR`, `P9_2-EXP-AGRI-BOUNDARY`, `P9_2-EXP-CRIMINAL-FIR-BAIL`, `P9_2-EXP-CIVIL-JURISDICTION`, and `P9_2-EXP-MARATHI-GLOSSARY` (blocked by `P16-PAR-001` Cheque Dishonour parity mismatch) remain unmerged into public copy.
4. **Held Unconfirmed Specialty Clusters (`5/5` Clusters, `57` Held Keywords) & Unapproved Sub-Locations (`18/18`):**
   - Zero public routes generated for Tribal/FRA, APMC/Crop Insurance, Consumer/Cyber/MACT/Labour, Malegaon Wakf/Personal Law, or the `18` sub-localities (`Pimpri-Chinchwad`, `Dondaicha`, `Manmad`, etc.).
5. **Removed Admin UI (`404` Regression Preserved):**
   - `tests/unit/admin-panel-removal.test.ts` and Playwright `accessibility.spec.ts` confirm `/admin` and `/admin/login` return `404 noindex, no-store`, exposing zero internal drafts or review keys.
6. **Withheld Topic Merges (`20/20` EN+MR Return HTTP `404`):**
   - Verified by `npm run audit:seo-content` (`withheldPages: 20`, `withheldRoutes404Verified: 20`).
