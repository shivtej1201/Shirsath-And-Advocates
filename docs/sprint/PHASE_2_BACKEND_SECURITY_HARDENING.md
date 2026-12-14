# Shirsath & Associates — Phase 2 Backend Security Hardening (`NC-06`, `NC-07`, `NC-08`)

**Date:** `2026-12-13` (IST)  
**Repository:** `F:\Chandansite`  
**Branch / Baseline Commit:** `main` @ `b9b927be9f9b569987ecd766624b6690afa007a1`  
**Context:** Post-Admin Panel Removal (`ADMIN_PANEL_REMOVAL_REVIEW.md` & `ADMIN_REMOVAL_API_REGRESSION_REVIEW.md`)  
**Git & Environment Policy:** Local implementation and verification only; zero files staged, committed, pushed, or deployed; zero Admin UI routes restored.

---

## 1. Executive Summary

Phase 2 resolves the three backend findings identified in [`POST_PUSH_SECURITY_REVIEW.md`](./POST_PUSH_SECURITY_REVIEW.md) and [`ADMIN_REMOVAL_API_REGRESSION_REVIEW.md`](./ADMIN_REMOVAL_API_REGRESSION_REVIEW.md) (`NC-07`, `NC-08`, and `NC-06`) across the retained `/api/seo/**` backend surface while preserving the Admin Panel removal, public routes, legal publication locks, and the `742`-URL public sitemap:

1. **`NC-07` (Authorization Hardening — Resolved):** Enforced explicit role separation (`reviewer` vs `owner`), anti-self-approval (`409 SELF_APPROVAL_FORBIDDEN`), state/decision integrity, strict Zod `.strict()` schema rejection of client-supplied role/actor fields (`400 VALIDATION_ERROR`), and exclusive server-side `auth.user.role` attribution across `/api/seo/expansion`, `/api/seo/growth/diffs`, and `/api/seo/authority/actions` `PATCH` handlers without blanket owner-locking legitimate reviewer triage/approval workflows.
2. **`NC-08` (Supabase Write Reliability — Resolved):** Audited all retained Supabase `.upsert()`, `.update()`, and `.insert()` call sites across retained API route handlers and internal SEO backend modules. Every retained write now inspects `{ error }` (plus concurrent update row checks on `PATCH`) before writing `seo_audit_logs` or returning success, includes compensating diff state reversion on secondary publication/snapshot insert failures in `growth/diffs`, and returns sanitized `500 DB_ERROR` / `REQUEST_FAILED` responses without exposing Postgres details.
3. **`NC-06` (Cron Response Hardening — Resolved):** Removed internal environment variable identifiers (`CRON_SECRET`) and arbitrary `[job]` path echo from unauthorized/invalid `/api/seo/cron/[job]` JSON error messages while preserving constant-time SHA-256 `crypto.timingSafeEqual` Bearer validation (`verifyCronSecret`).

**Honesty & Environment Scope Note:** Remote Supabase GoTrue JWT issuance against live `seo_admin_users` rows was **not** executed because production `SUPABASE_SERVICE_ROLE_KEY` and `CRON_SECRET` are absent locally (`/api/ready` returns `503 degraded` on local `next start`). Authenticated role/DB tests use deterministic unit/integration test doubles for Supabase Auth/DB, combined with live Disposable PostgreSQL 19 testing (`tests/unit/phase18-disposable-postgres.test.ts`) and live local `next start` HTTP verification (including a temporary `CRON_SECRET` process check for `/api/seo/cron/[job]`).

---

## 2. Files Changed in Phase 2

### 2.1 Application Code (`15` Modified Files)

| File | Finding(s) | Summary of Hardening Changes |
|---|---|---|
| [`lib/seo/expansion-governance.ts`](../../lib/seo/expansion-governance.ts) | `NC-07` | Added `EXPECTED_DECISION_BY_RELEASE_STATUS` pairing validation (`400 VALIDATION_ERROR`), `OWNER_ROLE_REQUIRED` (`403`) on `APPROVED_FOR_AUTHORING`, `EXPAND_EXISTING_TARGET`, and `MERGED_INTO_CANONICAL` while preserving `reviewer`/`admin` `HOLD_FOR_LEGAL_REVIEW`, `REJECTED_DO_NOT_CREATE`, and `DRAFT_AWAITING_APPROVAL`; added `SELF_APPROVAL_FORBIDDEN` (`409`) blocking self-escalation of pending/hold entries. |
| [`app/api/seo/expansion/route.ts`](../../app/api/seo/expansion/route.ts) | `NC-07`, `NC-08` | Wired `{ error }` checks on `POST` child upserts (`seo_research_location_reconciliations`, `seo_research_keyword_records`, `seo_expansion_opportunities`), `PATCH` lookup (`lookupError`), and `PATCH` upsert (`seo_expansion_opportunities`) returning `500 DB_ERROR` before audit logging or `200`/`201`. |
| [`lib/seo-intelligence/growth/diff-workflow.ts`](../../lib/seo-intelligence/growth/diff-workflow.ts) | `NC-07` | Added server-supplied `actorRole`, `actorEmail`, `proposedByUserId`, and `proposedByEmail` support; restricted `scheduled`, `published`, `rolled_back`, and mutations out of `scheduled` to `owner` (`403 OWNER_ROLE_REQUIRED`); blocked proposer self-approval/self-publication (`409 SELF_APPROVAL_FORBIDDEN`) on `approved`, `scheduled`, and `published`; preserved legitimate `reviewer`/`admin` `approved`, `rejected`, `verified`, and compliance-review transitions. |
| [`app/api/seo/growth/diffs/route.ts`](../../app/api/seo/growth/diffs/route.ts) | `NC-07`, `NC-08` | Made `CreateDiffSchema` and `PatchDiffSchema` `.strict()` to reject client-supplied `role`/`actorId` (`400`), passed server `auth.user.role`/`email`/`proposed_by_user_id`, mapped `OWNER_ROLE_REQUIRED -> 403` and `SELF_APPROVAL_FORBIDDEN -> 409`, distinguished `lookupErr`/`updateErr` (`500`) from `CONCURRENT_STATE_CONFLICT` (`409`), and added `{ error }` checks + compensating diff state reversion on `seo_rollback_snapshots` and `seo_change_publications` inserts. |
| [`lib/seo-intelligence/authority/review-workflow.ts`](../../lib/seo-intelligence/authority/review-workflow.ts) | `NC-07` | Recorded creator attribution (`proposedByUserId`, `proposedByEmail`) in `evidence` and `actionHistory[0]`; required `canApproveChanges` across all transitions (`FORBIDDEN_ROLE` for `analyst`), restricted `approved`, `action_completed`, and post-approval mutations to `owner` (`403 OWNER_ROLE_REQUIRED`), and blocked proposer self-approval/completion (`409 SELF_APPROVAL_FORBIDDEN`) while preserving `reviewer`/`admin` verification and pre-approval triage. |
| [`app/api/seo/authority/actions/route.ts`](../../app/api/seo/authority/actions/route.ts) | `NC-07`, `NC-08` | Made `CreateActionSchema` and `PatchActionSchema` `.strict()`; passed `auth.user.id`/`email` on `POST` and `auth.user.role`/`email` on `PATCH`; mapped `OWNER_ROLE_REQUIRED -> 403` and `SELF_APPROVAL_FORBIDDEN -> 409`; inspected `POST` upsert error, `PATCH` lookup error, and `PATCH` optimistic update (`.eq('workflow_state', ...).select('id')` -> `500 DB_ERROR` / `409 CONCURRENT_STATE_CONFLICT`). |
| [`app/api/seo/authority/mentions/route.ts`](../../app/api/seo/authority/mentions/route.ts) | `NC-08` | Inspected `{ error }` on `seo_brand_mentions` and `seo_backlinks` upserts before audit log / `201`. |
| [`app/api/seo/authority/nap/route.ts`](../../app/api/seo/authority/nap/route.ts) | `NC-08` | Inspected `{ error }` on `seo_nap_listings` upsert before audit log / `201`. |
| [`app/api/seo/growth/sources/route.ts`](../../app/api/seo/growth/sources/route.ts) | `NC-08` | Inspected `{ error }` on `seo_source_verifications` upsert before audit log / `201`. |
| [`lib/seo-intelligence/workers/runner.ts`](../../lib/seo-intelligence/workers/runner.ts) | `NC-08` | Checked `{ error }` on `gsc_sync`, `bing_sync`, `url_inspection_batch`, `technical_audit`, and `cannibalization_detect` batch writes, throwing `DB_WRITE_FAILED` so failed persistence marks worker runs `failed` rather than `completed`. |
| [`lib/seo-intelligence/db.ts`](../../lib/seo-intelligence/db.ts) | `NC-08` | Checked resolved `auditRes?.error` on `seo_audit_logs` insert (`recordSeoAuditLog`) so DB write rejections log `SEO_AUDIT_LOG_FAILED` telemetry instead of succeeding silently. |
| [`lib/seo-intelligence/auth.ts`](../../lib/seo-intelligence/auth.ts) | `NC-08` | Checked `{ error }` when binding `auth_user_id` on initial email-matched `seo_admin_users` login (`500 REQUEST_FAILED`). |
| [`lib/seo-intelligence/providers/gsc.ts`](../../lib/seo-intelligence/providers/gsc.ts) | `NC-08` | Checked `{ error }` on `seo_provider_connections` and `seo_search_properties` writes inside `saveEncryptedGscCredentials` and `selectPrimaryGscProperty`. |
| [`lib/seo-intelligence/providers/bing.ts`](../../lib/seo-intelligence/providers/bing.ts) | `NC-08` | Checked `{ error }` and row existence on `seo_provider_connections` and `seo_search_properties` writes inside `saveEncryptedBingCredentials`. |
| [`app/api/seo/cron/[job]/route.ts`](../../app/api/seo/cron/[job]/route.ts) | `NC-06` | Replaced `'Valid CRON_SECRET bearer token is required.'` with `'Valid bearer authorization token is required.'` and removed raw `[job]` reflection on `400 INVALID_JOB_NAME`. |

### 2.2 Tests & Documentation Added (`2` New Files)

- [`tests/unit/phase2-backend-hardening.test.ts`](../../tests/unit/phase2-backend-hardening.test.ts) — 6 comprehensive regression test blocks verifying `NC-07`, `NC-08`, and `NC-06`.
- [`docs/sprint/PHASE_2_BACKEND_SECURITY_HARDENING.md`](./PHASE_2_BACKEND_SECURITY_HARDENING.md) — This engineering report.

---

## 3. Authorization Policy Decisions (`NC-07`)

Per the existing governance architecture, every protected `PATCH` endpoint derives identity and role solely from `authenticateSeoAdmin({ request, requiredPermission: 'canApproveChanges' })` (`seo_admin_users` DB row), while `.strict()` Zod schemas reject unexpected client keys (`role`, `actorId`, `reviewerId`, etc.) with `400 VALIDATION_ERROR`. `analyst` (`canApproveChanges: false`) is blocked from all three `PATCH` routes with `403 INSUFFICIENT_ROLE`.

| Endpoint | Legitimate `reviewer` / `admin` Authority | Strict `owner`-Only Operations (`403 OWNER_ROLE_REQUIRED`) | Anti-Self-Approval (`409 SELF_APPROVAL_FORBIDDEN`) | Design Rationale |
|---|---|---|---|---|
| `PATCH /api/seo/expansion` | `HOLD_FOR_LEGAL_REVIEW` (`HOLD FOR LEGAL REVIEW`), `REJECTED_DO_NOT_CREATE` (`REJECT`), `DRAFT_AWAITING_APPROVAL` (`CREATE`) checklist updates | `APPROVED_FOR_AUTHORING` (`CREATE`), `EXPAND_EXISTING_TARGET` (`EXPAND`), `MERGED_INTO_CANONICAL` (`MERGE`) | User who previously submitted a pending `DRAFT_AWAITING_APPROVAL` or `HOLD_FOR_LEGAL_REVIEW` entry cannot self-approve final owner authorization | Reviewers must be able to place legal compliance holds and reject doorway candidates without owning site-architecture expansion or canonical merges (`POST` workbook sync remains idempotent static seed import). |
| `PATCH /api/seo/growth/diffs` | `detected`, `analyzed`, `draft_generated`, `compliance_review`, `awaiting_approval`, **`approved`**, **`rejected`**, **`verified`** | **`scheduled`**, **`published`**, **`rolled_back`**, and any modification out of **`scheduled`** | Original diff proposer (`proposed_by_user_id` / initial history actor) cannot transition their proposal to `approved`, `scheduled`, or `published` | Aligns with Stage 4 SEO Growth governance (`tests/unit/seo-growth-engine.test.ts`): `analyst` creates proposals (`POST`), `reviewer` performs compliance/content `approved`/`rejected` & post-deploy `verified`, and only `owner` commits live rollout manifests/rollbacks. |
| `PATCH /api/seo/authority/actions` | `detected`, `unverified`, `verified`, `review_required`, `correction_recommended`, `awaiting_approval`, pre-approval `rejected`, pre-approval `monitoring` | **`approved`**, **`action_completed`**, and any transition out of `approved` / `action_completed` | User who created the action (`POST` attribution in `evidence` & `actionHistory[0]`) cannot transition it to `approved` or `action_completed` | Matches `lib/seo-intelligence/authority/review-workflow.ts:81` (*"requires human owner approval prior to manual off-site execution"*), keeping reviewers able to verify/triage NAP/directory evidence while only non-proposing `owner` authorizes off-site firm representations. |

*Note:* Legal draft adjudication at `/api/seo/expansion/adjudication` remains separately hardened via Phase 17/18/20 atomic PostgreSQL RPCs (`role === 'owner'`, advocate vs owner separation, anti-self-approval, content hash locking, and `NODE_ENV !== 'test'` fail-closed mode) and was left untouched.

---

## 4. Regression Tests Added

Added [`tests/unit/phase2-backend-hardening.test.ts`](../../tests/unit/phase2-backend-hardening.test.ts) (`6/6` passed):

1. **Anonymous Fail-Closed Guard:** Verifies anonymous requests across `PATCH /api/seo/expansion`, `PATCH /api/seo/growth/diffs`, `PATCH /api/seo/authority/actions`, `POST /api/seo/authority/mentions`, `POST /api/seo/authority/nap`, and `POST /api/seo/growth/sources` return `401` with `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store`.
2. **`NC-07` Expansion `PATCH` Matrix:** Verifies `analyst` `403`, client `role` spoofing `400`, `reviewer`/`admin` blocked `403 OWNER_ROLE_REQUIRED` on `APPROVED_FOR_AUTHORING` & `EXPAND_EXISTING_TARGET`, legitimate `reviewer` hold (`200`), invalid `targetDecision`/`targetReleaseStatus` mismatch (`400`), distinct `owner` authorization (`200`), and same-user pending draft -> authoring self-approval rejection (`409 SELF_APPROVAL_FORBIDDEN`).
3. **`NC-07` Growth Diffs `PATCH` Matrix:** Verifies `analyst` creation (`201`) + `PATCH` block (`403`), client `role` spoofing (`400`), legitimate `reviewer` approval (`200`), `reviewer`/`admin` blocked `403 OWNER_ROLE_REQUIRED` on `published`/`scheduled`, `owner` publish (`200` + rollback snapshot & publication manifest), and owner self-created diff self-approval rejection (`409 SELF_APPROVAL_FORBIDDEN`).
4. **`NC-07` Authority Actions `PATCH` Matrix:** Verifies `analyst` creation (`201`) + `PATCH` block (`403`), client `role` spoofing (`400`), `reviewer` blocked `403 OWNER_ROLE_REQUIRED` on `approved`, legitimate `reviewer` pre-approval triage (`200`), distinct `owner` approval (`200`), `reviewer` post-approval mutation block (`403 OWNER_ROLE_REQUIRED`), and self-created action self-approval rejection (`409 SELF_APPROVAL_FORBIDDEN`).
5. **`NC-08` Database Write Success, Failure, Compensation & Leakage Checks:** Verifies happy-path `201` writes and forced DB `{ error }` failures (`500`) across all 8 retained write surfaces (`expansion POST` child upserts, `expansion PATCH`, `growth/diffs POST`, `growth/sources POST`, `authority/actions POST` & `PATCH`, `authority/mentions POST` mention+backlink, `authority/nap POST`), verifies zero false `seo_audit_logs` entries and zero raw Postgres error leaks (`INTERNAL_SQL_LEAK`), proves `growth/diffs` `PATCH` reverts primary diff state back to `approved` v2 on `seo_change_publications` insert failure, and proves `sync_inventory` worker marks its run `failed` on `seo_page_inventory` upsert failure.
6. **`NC-06` Cron Endpoint Checks:** Verifies missing bearer (`401`), wrong bearer (`401`), invalid job unauthenticated (`401`), invalid job authenticated with `<script>` probe (`400`, zero script reflection), and valid `Bearer <CRON_SECRET>` (`authority_brand_monitor` -> `200`, `run.status === 'completed'`, `triggerSource === 'cron'` with mocked worker DB) contain zero `CRON_SECRET` env-key leaks and enforce `noindex, nofollow` + `no-store`.

---

## 5. Complete Validation & Regression Results (`2026-12-13`)

Every check below ran **after** the final edit:

| Check | Command / Harness | Observed Result | What It Proves / Limits |
|---|---|---|---|
| **TypeScript & Route Types** | `npx next typegen` + `npm run typecheck` | **PASS (`0` errors)** | Full type integrity across hardened handlers, governance helpers, and tests. |
| **ESLint** | `npm run lint` | **PASS (`0` errors, `0` warnings)** | Clean lint compliance repository-wide. |
| **Full Vitest Suite** | `npm run test` (`vitest run`) | **PASS (`58/58` files, `274/274` tests, `0` failed, `0` skipped, `23.14s`)** | Includes new [`phase2-backend-hardening.test.ts`](../../tests/unit/phase2-backend-hardening.test.ts) (`6/6`), [`admin-panel-removal.test.ts`](../../tests/unit/admin-panel-removal.test.ts) (`3/3`), [`phase18-disposable-postgres.test.ts`](../../tests/unit/phase18-disposable-postgres.test.ts) (`1/1` live PG 19 `10777ms`), [`contact-api.test.ts`](../../tests/integration/contact-api.test.ts) (`10/10`), [`phase17-adjudication-gates.test.ts`](../../tests/unit/phase17-adjudication-gates.test.ts), [`phase18-auth-tx-security.test.ts`](../../tests/unit/phase18-auth-tx-security.test.ts), [`search-expansion-stage10.test.ts`](../../tests/unit/search-expansion-stage10.test.ts), [`seo-growth-engine.test.ts`](../../tests/unit/seo-growth-engine.test.ts), and [`seo-authority-intelligence.test.ts`](../../tests/unit/seo-authority-intelligence.test.ts). |
| **Production Build** | `$env:NEXT_PUBLIC_SITE_URL='https://shirsathassociates.in'; $env:VERCEL_ENV='production'; npx next build --webpack` | **PASS (`781/781` SSG pages compiled, `0` `/admin*` routes, `/robots.txt` + `/sitemap.xml` built, `1m21s`)** | Proves zero `/admin` UI restoration and clean production bundle. |
| **All 7 Project Audits** | `audit:mapping`, `audit:service-location`, `audit:seo-content`, `audit:court-hierarchy`, `audit:seo-production`, `audit:us12`, `audit:final` | **PASS (`7/7` PASS, `0` critical failures, `8m17s`)** | Verifies `742` sitemap URLs, `468` service-location pages, `78` citywise pages, `20` withheld `404`s, `8` dummy `404`s, `0` mapping/hierarchy/parity/compliance errors. |
| **Live `next start` API Regression Probes** | `probe_phase2_apis.mjs` (`127.0.0.1:3204`) | **PASS (`/` `200`, `/mr` `200`, `/sitemap.xml` `742` URLs / `0` admin, `/robots.txt` disallows `/admin/`, `/api/health` `200`, `/api/ready` `503 degraded`, `/admin*` `404 noindex no-store`, `/api/contact` `415`/`403`/`400`, `/api/seo/cron/*` `401` without `CRON_SECRET` string, all `35/35` `/api/seo/**` fail closed `401`/`503`/`403`; temporary-env `CRON_SECRET` check: bad bearer `401`, valid bearer + bad job `400`, valid bearer + real job -> `503 CONFIGURATION_ERROR` past auth)** | Live production-build HTTP verification with local `.env.local` (does not hit hosted Supabase/Resend). |
| **Playwright Public E2E Suite** | `npx playwright test --workers=2 --reporter=list` | **PASS (`74 passed`, `46 skipped` by viewport project guards, `0` failed, `3.0m`)** | Verifies public EN/MR navigation, WCAG 2.2 AA (`axe-core`), contact form, legal resources, advocate/location pages, and removed `/admin*` `404` security specs. |

---

## 6. Architectural Invariants & Remaining Risks

### Invariants Preserved
- **Admin UI:** `app/admin/**`, `components/admin/**`, and `DraftBilingualPreview.tsx` remain absent; `/admin*` returns HTML `404 noindex, nofollow, no-store` from `proxy.ts`.
- **Sitemap & Public SEO:** `/sitemap.xml` remains locked at exactly **`742`** eligible URLs (`0` admin/draft/withheld URLs).
- **Legal Publication Locks:** All `8` Phase 9.2 previews and `15` Phase 16–20 items remain unpublished and held behind adjudication locks.
- **Public Contact Form:** [`app/api/contact/route.ts`](../../app/api/contact/route.ts) remains unaffected (passes both Vitest integration/reliability suites and Playwright contact specs).

### Remaining Non-Code Operational Items
1. **Remote Supabase Auth & DB Execution (`ENV-01`):** `SUPABASE_SERVICE_ROLE_KEY` and `CRON_SECRET` remain unconfigured locally, so live hosted Supabase GoTrue JWT sessions, production Postgres RLS/RPC execution, and real scheduled Vercel Cron persistence cannot be executed until owner-authorized provisioning, SQL migrations, and staging/production verification occur.
2. **Resend Key Rotation (`OPS-02`):** Previously noted Resend API key rotation and verified `@shirsathassociates.in` sender DNS configuration remain pending before production email delivery cutover.
