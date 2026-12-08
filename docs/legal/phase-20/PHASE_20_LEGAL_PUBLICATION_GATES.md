# Phase 20 — Legal Content, Parity, Office & Sitemap Publication Gates

**Governance Authority:** [lib/seo/expansion-governance.ts](../../../lib/seo/expansion-governance.ts)  
**Source Issue & Adjudication Registers:** [PHASE_16_CONTENT_ISSUE_REGISTER.csv](../PHASE_16_CONTENT_ISSUE_REGISTER.csv), [PHASE_17_FINDING_ADJUDICATION_REGISTER.csv](../PHASE_17_FINDING_ADJUDICATION_REGISTER.csv)  
**Authorization Status:** All legal review approvals remain **`PENDING`**. Zero prose edits, zero fake approvals, zero draft promotions applied.

---

## 1. Public Website & Sitemap Invariants (Enforced Pre-Deploy & Post-Deploy)

| Invariant | Required Policy | Verified Codebase Reality |
|---|---|---|
| **Public Sitemap Size** | Exactly **`742` canonical URLs** (`371` EN + `371` MR) | Confirmed via [app/sitemap.ts](../../../app/sitemap.ts), `sitemap-completeness.test.ts`, and `audit:seo-production` |
| **Held Previews Unpublished** | All `8` Phase 9.2 items remain **`noindex`** and excluded from sitemap | `allDraftsNonIndexable === true`; `/admin/seo/drafts*` protected with auth + `X-Robots-Tag: noindex, nofollow` |
| **Single Physical Office** | **Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra 424306** (`+91 7887512383`) only | Verified across all `742` built pages; incorrect pin `424305` absent; zero unverified branches |
| **Four-District Advocate Model** | Strict assignment via [lib/advocate-mapping.ts](../../../lib/advocate-mapping.ts): Dhule & Nandurbar -> `Adv. Chandan D. Shirsath`; Nashik -> `Adv. Himanshu Sonawane`; Pune -> `Adv. Yugandhara Gadage` | `audit:mapping` & `audit:service-location` report `0` cross-advocate leakage |
| **Bar Council Rule 36 Compliance** | Educational tone only; no solicitation, fake fees, unverified bar enrolment badges, or guarantees | `audit-us06-compliance.mjs` clean (`0` violations) |
| **Court Hierarchy Sequence** | Bottom-up (`Taluka Courts -> District Courts -> Bombay High Court`) | `audit:court-hierarchy` clean (`0` violations across source and built HTML) |

---

## 2. All Eight Held Phase 9.2 Bilingual Previews (`0 / 8` Publication-Eligible)

| Preview ID | Kind | Current Parity Status | Pending Finding IDs | Blockers Preventing Promotion |
|---|---|---|---|---|
| `P9_2-DRAFT-WILLS-SUCCESSION` | `BILINGUAL_CREATE_DRAFT` | `PASS_PENDING_ADVOCATE_REVIEW` | `P16-LEG-001`, `P16-LEG-002` | Both findings `PENDING`; `advocateApproved = false`, `ownerApproved = false` |
| `P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS` | `BILINGUAL_CREATE_DRAFT` | `NEEDS_CORRECTION_BEFORE_ADVOCATE_SIGNOFF` | `P16-LEG-003` (`P0`), `P16-LEG-004` (`P2`) | **Active Parity Blocker (`MISMATCH_WITNESS_COUNT` / Sec. 6 Maharashtra Marriage Act `3` vs `2` witnesses)** + `PENDING` findings |
| `P9_2-EXP-ANCESTRAL-PARTITION` | `INPLACE_EXPAND_SPEC` | `PASS_PENDING_ADVOCATE_REVIEW` | `P16-LEG-005` | Finding `PENDING` (`20 December 2004` statutory cut-off clarification) |
| `P9_2-EXP-7-12-FERFAR` | `INPLACE_EXPAND_SPEC` | `PASS_PENDING_ADVOCATE_REVIEW` | `P16-LEG-006`, `P16-LEG-007` | Both findings `PENDING` (`MLRC Sec. 250` receipt & `Sec. 155 >5 yr` caveat) |
| `P9_2-EXP-AGRI-BOUNDARY` | `INPLACE_EXPAND_SPEC` | `NEEDS_CORRECTION_BEFORE_ADVOCATE_SIGNOFF` | `P16-LEG-008` | **Needs SDO/Collector revision fix (`Mamlatdars' Courts Act Sec. 23(2)/(2A)`)** + `PENDING` |
| `P9_2-EXP-CRIMINAL-FIR-BAIL` | `INPLACE_EXPAND_SPEC` | `NEEDS_CORRECTION_BEFORE_ADVOCATE_SIGNOFF` | `P16-LEG-009`, `P16-LEG-010` | **Needs `BNSS Sec. 175(3)` pairing & `3-day` e-FIR rule (`Sec. 173(1)(ii)`)** + `PENDING` |
| `P9_2-EXP-CIVIL-JURISDICTION` | `INPLACE_EXPAND_SPEC` | `PASS_PENDING_ADVOCATE_REVIEW` | `P16-LEG-011`, `P16-LEG-012` *(+ `P16-MAP-002`)* | Findings `PENDING` (`Maharashtra Civil Courts Act Sec. 24 ₹5L`, `BSA Sec. 63(4)` Schedule) |
| `P9_2-EXP-MARATHI-GLOSSARY` | `INPLACE_EXPAND_SPEC` | `NEEDS_CORRECTION_BEFORE_ADVOCATE_SIGNOFF` | `P16-PAR-001` | **Active Parity Blocker (`PARTIAL_SCOPE_MISMATCH`: `धनादेश अनादर` / cheque dishonour present in MR summary, omitted in EN & URLs)** |

*(Shared Clarification Noted Separately: `P16-MAP-001` — P3 operational clarification on `SHARED_DISTRICT_FORUM_MATRIX` sub-taluka appearances managed via Pimpalner `424306` office — also `OPEN_FOR_ADVOCATE_REVIEW`.)*

---

## 3. All `13` Legal/Parity Findings & `7` Mandatory Publication Preconditions

- **Pending Adjudication Count:** **`13 / 13`** (`P16-LEG-001` through `P16-LEG-012`, plus `P16-PAR-001`) remain strictly `advocateDecision = PENDING`, `ownerDecision = PENDING`, `finalRemediationStatus = OPEN_FOR_ADVOCATE_REVIEW` with `UNASSIGNED_PENDING` reviewers.
- **Seven Mandatory Preconditions (`checkBilingualPublicationPreconditions()`):**
  1. `advocateApproved` (non-author Advocate approval on active content hash)
  2. `ownerApproved` (distinct Firm Owner approval on active content hash)
  3. `legalContentValidated` (compliance audit clean + `unresolvedFindingIds.length === 0`)
  4. `bilingualParityValidated` (`auditPhase17BilingualSemanticParity()` passes **`8 / 8`**; currently passes **`6 / 8`**, blocking Marriage & Marathi Glossary)
  5. `canonicalHreflangValidated` (symmetric EN & `/mr/` canonical + hreflang verified)
  6. `indexabilityValidated` (`noindex` protection verified prior to controlled release)
  7. `sitemapInclusionValidated` (only transitions when explicitly released)
- **Additional Hard Runtime Guards:** `explicitConfirmation === true`, anti-self-approval (`SELF_APPROVAL_FORBIDDEN`), content-hash pinning (`STALE_CONTENT_REVISION`), optimistic version concurrency (`CONCURRENT_MODIFICATION`), replay protection (`REPLAYED_REQUEST`), and atomic PostgreSQL `SELECT ... FOR UPDATE` RPCs (`503 CONFIGURATION_ERROR` fail-closed outside `NODE_ENV=test`).

---

## 4. Exact Path Before Future Content Publication

1. Infrastructure launch proceeds **without** publishing any of the `8` drafts (`742` URLs only).
2. Authorized `reviewer` Advocate + distinct `owner` sign in to live `/admin/seo/drafts/[draftId]`.
3. Every pending finding (`13 / 13` + map notes) receives human `APPROVED`/`REVISION_REQUIRED` adjudications -> approved wording updates are authored into source & hashed cleanly -> `auditPhase17BilingualSemanticParity()` passes `8 / 8` -> `REMEDIATION_APPLIED` recorded -> fresh dual Advocate + Owner workflow sign-off completed before any draft leaves `noindex`.
