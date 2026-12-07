# Search Expansion Stage 10 — Integration Hardening, Security & Approval Report

**Repository:** `Shirsath-And-Associates`  
**Verified Baseline Commit:** `d4937ff880bb5646d1b96c46cdc9b80e35e63c76`  
**Public Sitemap Invariant:** Locked at `742` canonical EN/MR URLs (`371` EN + `371` MR); zero new public pages generated or published in Stage 10.  
**Verified Physical Office:** Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra 424306 (`+91 7887512383`).

---

## 1. Verified Implementation Inspection (Stage 1)
Audit of commit `d4937ff` on `main` confirmed:
- Static snapshot preservation at [search-research-import.json](file:///f:/Chandansite/data/search-research-import.json), research parser/reconciler [research-import.ts](file:///f:/Chandansite/lib/seo/research-import.ts), coverage/topical engine [coverage-expansion.ts](file:///f:/Chandansite/lib/seo/coverage-expansion.ts), API handler [route.ts](file:///f:/Chandansite/app/api/seo/expansion/route.ts), and Admin interface [queries/page.tsx](file:///f:/Chandansite/app/admin/seo/queries/page.tsx).
- Stage 10 added PostgreSQL migration [202612070001_search_research_expansion.sql](file:///f:/Chandansite/supabase/migrations/202612070001_search_research_expansion.sql), pure precondition/transition governance [expansion-governance.ts](file:///f:/Chandansite/lib/seo/expansion-governance.ts), interactive filter/approval UI [ExpansionReviewClient.tsx](file:///f:/Chandansite/components/admin/ExpansionReviewClient.tsx), API security/precondition unit suite [search-expansion-stage10.test.ts](file:///f:/Chandansite/tests/unit/search-expansion-stage10.test.ts), and performance-cached 742-page tokenization inside `compareCandidateAgainst742Pages()`.

---

## 2. API Security Verification (`app/api/seo/expansion/route.ts`, Stage 2)
Hardened and verified against all Command Center authorization boundaries in [route.ts](file:///f:/Chandansite/app/api/seo/expansion/route.ts) and [search-expansion-stage10.test.ts](file:///f:/Chandansite/tests/unit/search-expansion-stage10.test.ts):
- **Unauthenticated Access:** `GET`, `POST`, and `PATCH` return `401 UNAUTHORIZED` when unauthenticated with Supabase configured (`503 CONFIGURATION_ERROR` when unconfigured).
- **Allowlist & RBAC Role Restrictions:** Non-allowlisted, inactive, or invalid role users receive `403 FORBIDDEN` via `resolveAuthorizedAdminRecord()`. `analyst` cannot call `PATCH` (`403 INSUFFICIENT_ROLE`); `reviewer` cannot call `POST` (`403 INSUFFICIENT_ROLE`).
- **Spoofing & CSRF Defense:** `verifyAdminOrigin()` enforces `403 FORBIDDEN_ORIGIN` on disallowed `Origin` headers. Strict `.strict()` Zod schemas (`PostSyncSchema`, `PatchApprovalSchema`, `GetQuerySchema`) reject client-supplied role fields (`{ role: 'owner' }`) and invalid query parameters with `400 VALIDATION_ERROR`.
- **Method Restriction & Cache/Search Headers:** Unsupported HTTP verbs (`PUT`, `DELETE`) return `405 METHOD_NOT_ALLOWED` with `Allow: GET, POST, PATCH`. Every response includes `Cache-Control: no-store, max-age=0` and `X-Robots-Tag: noindex, nofollow`.
- **Credential & PII Isolation:** Zero service keys, credentials, or `clients` / `enquiries` / `consent_events` PII tables are queried or exposed (`GET 200` serialization checked directly).

---

## 3. Persistent Data Integrity Status (Stage 3)
- **Baseline Limitation Identified:** Prior to Stage 10 (`d4937ff`), workbook imports and opportunity decisions were computed purely in-memory from static JSON ([search-research-import.json](file:///f:/Chandansite/data/search-research-import.json)) without PostgreSQL storage or persistent human review history.
- **Additive Schema Delivered:** Added [202612070001_search_research_expansion.sql](file:///f:/Chandansite/supabase/migrations/202612070001_search_research_expansion.sql) reusing existing `seo_admin_users` and `seo_audit_logs` (`service_role` RLS only; `anon` & `authenticated` revoked):
  1. `seo_research_import_batches` (unique `source_checksum` SHA-256 provenance guarantees idempotent re-imports).
  2. `seo_research_location_reconciliations` (`UNIQUE (batch_id, row_number)`).
  3. `seo_research_keyword_records` (`UNIQUE (batch_id, row_number)`, `search_volume` strictly `NULL`).
  4. `seo_expansion_opportunities` (`cluster_id` primary key preserving review state, 6 preconditions booleans, reviewer ID/email/timestamp, and `approval_history` JSONB array; `ignoreDuplicates: true` on re-sync prevents overwriting completed reviews).

---

## 4. Exact Workbook Reconciliation Verification (Stage 4)
Validated verbatim row counts and audit invariants across source sheets and regenerated CSV deliverables:
- `Keywords`: `245` rows (`KEYWORD_NORMALIZATION_REPORT.csv`: `245` rows × `16` cols; `KEYWORD_TO_EXISTING_URL_MAP.csv`: `245` rows × `18` cols with strictly `null` search volume/difficulty/ranking/impressions/clicks).
- `Locations`: `55` rows (`LOCATION_RECONCILIATION_REPORT.csv`: `55` rows × `20` cols; `31` canonical matches, `4` Taluka HQ synonyms, `1` spelling variant `Nawapur -> navapur`, `1` primary office HQ `Pimpalner -> sakri`, `18` unapproved sub-taluka/urban areas held `DO_NOT_AUTO_ADD`, `16` missing `Local Court`, `39` `(verify)` court notes, and `Dondaicha` Taluka mismatch flagged).
- `Page Combos`: `920` rows (`23` cities × `40` Hinglish base keywords — `100%` blocked under `CLU-REJECT-920-DOORWAY-COMBOS`).
- `Page Patterns`: `8` rows (`Notes`: `6` rows).
- `SEARCH_INTENT_CLUSTER_REPORT.csv`: `20` clusters × `24` cols; `NEW_PAGE_OPPORTUNITY_REGISTER.csv`: `31` rows × `22` cols; `QUERY_TO_URL_MAPPING.csv`: `970` rows × `18` cols.

---

## 5. Opportunity Review UI & Stage 6 Approval Workflow (Stages 5 & 6)
- **Interactive Review UI ([ExpansionReviewClient.tsx](file:///f:/Chandansite/components/admin/ExpansionReviewClient.tsx)):** Integrated on `/admin/seo/queries` with decision filter tabs (`All Clusters`, `CREATE`, `EXPAND`, `MERGE`, `HOLD`, `REJECT`), full Stage 5 cluster cards (keywords, sample queries, canonical & draft URLs, semantic overlap %, legal sources, EN/MR requirements, geographic relevance, compliance status, rationale, and audit log history), and PostgreSQL idempotent sync trigger (`POST /api/seo/expansion`).
- **Precondition-Locked `CREATE` Transitions (`applyClusterApprovalTransition`):** Any transition of a `CREATE` item from `DRAFT_AWAITING_APPROVAL` to `APPROVED_FOR_AUTHORING` fails with `409 APPROVAL_PRECONDITIONS_INCOMPLETE` unless all `6` preconditions are verified (`contentPrepared`, `legalSourcesVerified`, `advocateScopeConfirmed`, `bilingualReviewPassed`, `cannibalizationCheckPassed`, `complianceApproved`), requires >=8 char rationale, records `reviewedByUserId`, `reviewedByEmail`, `reviewedAt`, and appends to `seo_audit_logs` (`RECOMMENDATION_CLUSTER_REVIEWED`). Promoting a cluster never auto-publishes a public route (`publicPageAutoPublished: false`).

---

## 6. Stage 7 Manual Quality Audit Results (All 5 Prior `CREATE` + 3 `EXPAND` Clusters)
Manual audit of candidate topics against the `26` live canonical topic pages in `content/legal-resources/` caught significant pre-existing page overlap:
1. **`CLU-P1-ANCESTRAL-PARTITION` -> Downgraded `CREATE` to `EXPAND`:** Existing `/legal-resources/property-disputes` (*"Immovable Property, Partition & Possession Disputes"*) already covers ancestral partition shares, 7/12 extracts, partition deeds, and genealogy records.
2. **`CLU-P2-7-12-MUTATION-RECORDS` -> Downgraded `CREATE` to `EXPAND`:** Existing `/legal-resources/property-mutation-and-land-records` (*"Property Mutation (Ferfar), 7/12 Extract & Land Record Appeals"*) already covers MLRC Sections 149–155, 7/12 corrections, and SDO appeals.
3. **`CLU-P4-INHERITANCE-WILL-SUCCESSION` -> Retained as Single Verified `CREATE` (`DRAFT_AWAITING_APPROVAL`):** None of the `26` existing live topics covers Will drafting/registration (Indian Succession Act), Probate, Sec. 372 Succession Certificates, or Bombay Regulation VIII Legal Heirship (`वारस नोंद` / `मृत्युपत्र`), targeting `/legal-resources/wills-succession-and-legal-heir-procedure-maharashtra` (`semanticOverlapPct` = `6.1%`, sources `indiacode.nic.in` & `igrmaharashtra.gov.in`). Still blocked behind `DRAFT_AWAITING_APPROVAL` until full EN/MR draft authoring (`contentPrepared: true`) and partner sign-off.
4. **`CLU-P7-CIVIL-RECOVERY-JURISDICTION` -> Downgraded `CREATE` to `EXPAND`:** Existing `/legal-resources/limitation-and-jurisdiction-assessment` plus `/recovery-of-money` and `/civil-disputes` already cover Taluka/District/High Court pecuniary & territorial jurisdiction and money recovery.
5. **`CLU-SEC-BANKING-CHEQUE-BOUNCE` -> Downgraded `CREATE` to `MERGE`:** Small `4`-keyword slice directly covered by `/legal-resources/banking-disputes` (*"Banking Disputes & Section 138 Cheque Dishonour"*), `/recovery-matters`, and `/loan-documentation`.
6. **Three Initial `EXPAND` Clusters Confirmed (`CLU-P3-AGRICULTURAL-BOUNDARY-POSSESSION`, `CLU-P5-CRIMINAL-FIR-BAIL`, `CLU-P8-MARATHI-NATURAL-TERMINOLOGY`):** Verified clean in-place content enrichment scope on existing canonical URLs without splitting URLs or adopting unconfirmed tribal/consumer/superlative claims.

Resulting 20-cluster balance: **`1` `CREATE` (`DRAFT_AWAITING_APPROVAL`), `6` `EXPAND`, `5` `MERGE`, `5` `HOLD FOR LEGAL REVIEW`, `3` `REJECT`**.

---

## 7. Stage 8 Full Post-Edit Regression Verification Evidence
All checks below ran after all Stage 10 code, migration, UI, test, and deliverable edits:
- **TypeScript (`npm run typecheck`):** Passed (`0` errors)
- **ESLint (`npm run lint`):** Passed (`0` errors / warnings)
- **Vitest (`npx vitest run --maxWorkers=4 --testTimeout=30000`):** `44` test files (`209` tests) passed
- **Production Build (`npx next build --webpack`):** `778/778` routes built (`sitemap.xml` preserved at `742` public URLs)
- **Court Hierarchy Audit (`npm run audit:court-hierarchy`):** `PASS` (`206` source files, `742` built HTML pages, `0` violations)
- **Advocate & Location Mapping Audit (`npm run audit:mapping`):** `PASS` (`742` sitemap URLs, `0` failures)
- **Service × Location Audit (`npm run audit:service-location`):** `PASS` (`468` EN/MR pages verified, `criticalFailures: []`)
- **SEO Content Quality Audit (`npm run audit:seo-content`):** `PASS` (`742` indexable pages, `20` withheld `404` routes verified, `criticalFailures: []`)
- **Production SEO Audit (`npm run audit:seo-production`):** `PASS` (`742` pages audited, `0` canonical/hreflang/broken-link/sitemap mismatches)
- **Compliance Audit (`node scripts/audit-us06-compliance.mjs`):** `PASS` (`742` indexable pages, `CRITICAL: 0`, `violations: []`)
- **Full Accessibility Audit (`node scripts/audit-us08-accessibility.mjs`):** `PASS` (`743` pages audited via `axe-core`, `0` critical/serious/moderate/minor findings, all `9` checks passed)
- **Playwright E2E (`npx playwright test --workers=2` on `next start -p 3000`):** `73 passed`, `43 skipped` (project-conditional desktop/mobile skips out of `116` total entries), `0 failed` (includes `/admin/seo/queries`, `/api/seo/expansion` unauthenticated fail-closed, and `PUT /api/seo/expansion` `405` verification)

---

## 8. Remaining Operational Blockers (Pre-Approval & Pre-Production)
1. **Apply New SQL Migration to Live Supabase:** `supabase/migrations/202612070001_search_research_expansion.sql` must be applied to the target PostgreSQL instance before `POST /api/seo/expansion` and `PATCH /api/seo/expansion` can persist state outside fallback static mode.
2. **Connect Live GSC & Bing Credentials:** Live impression, click, CTR, and rank position columns remain `null` until Google Search Console and Bing Webmaster OAuth/API credentials are configured in the Command Center.
3. **Human Legal & Content Authoring Sign-Off:** The single retained `CREATE` cluster (`CLU-P4-INHERITANCE-WILL-SUCCESSION`) stays in `DRAFT_AWAITING_APPROVAL` until EN/MR educational content is drafted (`contentPrepared: true`) and approved by an `owner`/`admin`/`reviewer` user, and the `5` `HOLD FOR LEGAL REVIEW` clusters await Partner practice-scope confirmation.
