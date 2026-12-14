# Shirsath & Associates — Final API Regression Review (Post Admin Panel Removal)

**Date:** 2026-12-13  
**Repository:** `F:\Chandansite`  
**Branch / Baseline Commit:** `main` @ `b9b927be9f9b569987ecd766624b6690afa007a1`  
**Review Mode:** Strict Read-Only Verification over Uncommitted Local Admin Panel Removal  
**Baseline Reference Reviewed:** [`docs/sprint/ADMIN_PANEL_REMOVAL_REVIEW.md`](./ADMIN_PANEL_REMOVAL_REVIEW.md)

---

## 1. Executive Summary & Overall Verdict

**Verdict:** **`PASS — SAFE PUBLIC & RETAINED API SURFACE (WITH AUTHENTICATED REMOTE EXECUTION UNTESTED LOCALLY & THREE NON-BLOCKING INTERNAL FINDINGS RETAINED)`**

An independent read-only audit of all **38** `app/api/**/route.ts` route handlers (**35** under `app/api/seo/**` plus **3** public/operational endpoints: `/api/contact`, `/api/health`, `/api/ready`), shared authentication/governance modules, dependency/consumer graphs, mocked Vitest suites, real disposable PostgreSQL 19 migration/RPC tests, and live `next start` HTTP probes confirms:

1. **All 25 Disabled Admin UI & OAuth Routes Cannot Perform Protected Operations:** Every disabled route runs `authenticateSeoAdmin(...)` **before** checking `isAdminPanelEnabled()`. Unauthenticated callers receive `401 UNAUTHENTICATED`, forged-origin requests receive `403 FORBIDDEN_ORIGIN`, missing configuration receives `503 CONFIGURATION_ERROR`, and even authenticated active `owner` sessions receive `503 ADMIN_PANEL_DISABLED` (`Cache-Control: no-store, max-age=0`, `X-Robots-Tag: noindex, nofollow`) prior to executing any feature query or mutation.
2. **All 10 Retained Protected `/api/seo/**` Endpoints Remain Enabled & Guarded:** Zero retained `/api/seo/**` handlers call `isAdminPanelEnabled()`. All 9 internal governance/SEO/worker handlers remain gated by `authenticateSeoAdmin(...)`, and `/api/seo/cron/[job]` remains independently gated by `verifyCronSecret(request)`.
3. **Adjudication Role Separation & Anti-Self-Approval Remain Intact:** `/api/seo/expansion/adjudication` continues to enforce server-derived `role`, `role === 'owner'` (`403 OWNER_ROLE_REQUIRED`) for owner/publication transitions, anti-self-approval (`409 SELF_APPROVAL_FORBIDDEN`), content-hash revision locking (`409 STALE_CONTENT_REVISION`), explicit confirmation gates, rate limiting (`429`), size/type checks (`413`/`415`), and atomic PostgreSQL RPC execution (`NODE_ENV !== 'test'` fail-closed).
4. **Public & Health Routes Behave Normally:** `/api/health` returns `200 healthy`, `/api/ready` accurately reports dependency readiness (`503 degraded` when DB service-role key is absent locally while Resend transport is configured), and `/api/contact` preserves Origin/Referer CSRF (`403`), Content-Type (`415`), 16 KiB limit (`413`), Zod validation (`400`), rate limiting (`429`), PostgreSQL consent persistence, and Resend dispatch.
5. **No Active Frontend, Worker, or Scheduled Callers Depend on Disabled Endpoints:** Only one reference exists across the codebase (`lib/seo-intelligence/providers/gsc.ts:88`, constructing the OAuth callback URI inside `getGscOAuthConfig()`), which is inert while OAuth initiation (`/api/seo/providers/gsc/connect`) is disabled.

**Critical Truthfulness Boundary:** Remote production/staging Supabase Auth (real GoTrue JWT issuance against live `seo_admin_users` rows) was **not** tested in this local read-only run because live Supabase service credentials and reviewer accounts are intentionally absent from `.env.local` (`SUPABASE_SERVICE_ROLE_KEY` unconfigured, `CRON_SECRET` unconfigured). Authenticated execution is therefore proven through mocked Vitest unit/integration suites (`tests/unit/admin-panel-removal.test.ts`, `tests/unit/phase17-adjudication-gates.test.ts`, `tests/unit/phase18-auth-tx-security.test.ts`, etc.) and real local Disposable PostgreSQL 19 execution (`tests/unit/phase18-disposable-postgres.test.ts`), distinctly separated from live `next start` unconfigured HTTP verification.

---

## 2. Verification of Scope & Route Count Ambiguity

The review brief refers to "all 38 `/api/seo/**` route handlers" and asks to validate the classification in [`docs/sprint/ADMIN_PANEL_REMOVAL_REVIEW.md`](./ADMIN_PANEL_REMOVAL_REVIEW.md). Direct filesystem inspection confirms:

- **Total `app/api/**/route.ts` files:** **`38`**
  - **`35`** route files under `app/api/seo/**` (`25` disabled + `10` retained)
  - **`3`** core public/operational route files under `app/api/**` (`/api/contact`, `/api/health`, `/api/ready`)

Every single one of the **38** route files matches the classification documented in `docs/sprint/ADMIN_PANEL_REMOVAL_REVIEW.md` with zero unclassified or missing handlers.

---

## 3. Complete Route-by-Route Classification (All 38 Route Handlers)

### 3A. Disabled Admin UI-Only Endpoints (19 Routes)

All 19 routes authenticate first via `authenticateSeoAdmin({ request, requiredPermission })` and immediately short-circuit with `buildAdminPanelDisabledResponse(auth.requestId)` (`503`, `errorCode: "ADMIN_PANEL_DISABLED"`, `X-Robots-Tag: noindex, nofollow`, `Cache-Control: no-store, max-age=0`) before any downstream database read/write or business logic executes.

| # | Route Path | Exported Methods | Classification | Status | Required Permission(s) | Auth Runs Before Gate | Consumer / Caller Status |
|---|------------|------------------|----------------|--------|------------------------|-----------------------|--------------------------|
| 1 | `/api/seo/overview` | `GET` | Admin UI-only | Disabled (`503`) | `canViewDashboard` | Yes | None (`app/admin/**` removed) |
| 2 | `/api/seo/pages` | `GET` | Admin UI-only | Disabled (`503`) | `canViewDashboard` | Yes | None |
| 3 | `/api/seo/pages/[id]` | `GET` | Admin UI-only | Disabled (`503`) | `canViewDashboard` | Yes | None |
| 4 | `/api/seo/queries` | `GET` | Admin UI-only | Disabled (`503`) | `canViewDashboard` | Yes | None |
| 5 | `/api/seo/technical` | `GET` | Admin UI-only | Disabled (`503`) | `canViewDashboard` | Yes | None |
| 6 | `/api/seo/local` | `GET` | Admin UI-only | Disabled (`503`) | `canViewDashboard` | Yes | None |
| 7 | `/api/seo/content-gaps` | `GET` | Admin UI-only | Disabled (`503`) | `canViewDashboard` | Yes | None |
| 8 | `/api/seo/cannibalization` | `GET` | Admin UI-only | Disabled (`503`) | `canViewDashboard` | Yes | None |
| 9 | `/api/seo/monitoring` | `GET` | Admin UI-only | Disabled (`503`) | `canViewDashboard` | Yes | None |
| 10 | `/api/seo/providers` | `GET` | Admin UI-only | Disabled (`503`) | `canViewDashboard` | Yes | None |
| 11 | `/api/seo/reports/export` | `GET` | Admin UI-only | Disabled (`503`) | `canExportReports` | Yes | None |
| 12 | `/api/seo/geo-observations` | `GET`, `POST` | Admin UI-only | Disabled (`503`) | `canViewDashboard`, `canVerifyAiObservations` | Yes | None |
| 13 | `/api/seo/growth/opportunities` | `GET` | Admin UI-only | Disabled (`503`) | `canViewDashboard` | Yes | None |
| 14 | `/api/seo/growth/impact` | `GET` | Admin UI-only | Disabled (`503`) | `canViewDashboard` | Yes | None |
| 15 | `/api/seo/growth/competitors` | `GET`, `POST` | Admin UI-only | Disabled (`503`) | `canViewDashboard`, `canGenerateProposals` | Yes | None |
| 16 | `/api/seo/growth/links` | `GET`, `PATCH` | Admin UI-only | Disabled (`503`) | `canViewDashboard`, `canApproveChanges` | Yes | None |
| 17 | `/api/seo/recommendations` | `GET`, `PATCH` | Admin UI-only | Disabled (`503`) | `canViewDashboard`, `canApproveChanges` | Yes | None |
| 18 | `/api/seo/recommendations/generate` | `POST` | Admin UI-only | Disabled (`503`) | `canGenerateProposals` | Yes | None |
| 19 | `/api/seo/authority/entity` | `GET` | Admin UI-only | Disabled (`503`) | `canViewDashboard` | Yes | None |

### 3B. Disabled Admin OAuth & Provider Integration Endpoints (6 Routes)

All 6 routes enforce `authenticateSeoAdmin({ request, requiredPermission: 'canManageProviders' })` (`owner` / `admin` only per `ROLE_PERMISSIONS_MAP`) before returning `503 ADMIN_PANEL_DISABLED`.

| # | Route Path | Exported Methods | Classification | Status | Required Permission(s) | Auth Runs Before Gate | Consumer / Caller Status |
|---|------------|------------------|----------------|--------|------------------------|-----------------------|--------------------------|
| 20 | `/api/seo/providers/gsc/connect` | `POST` | Admin OAuth | Disabled (`503`) | `canManageProviders` | Yes | None |
| 21 | `/api/seo/providers/gsc/callback` | `GET` | Admin OAuth | Disabled (`503`) | `canManageProviders` | Yes | Default callback URI string only (`lib/seo-intelligence/providers/gsc.ts:88`) |
| 22 | `/api/seo/providers/gsc/disconnect` | `POST` | Admin OAuth | Disabled (`503`) | `canManageProviders` | Yes | None |
| 23 | `/api/seo/providers/gsc/properties` | `GET`, `POST` | Admin OAuth | Disabled (`503`) | `canManageProviders` | Yes | None |
| 24 | `/api/seo/providers/bing/connect` | `POST` | Admin OAuth | Disabled (`503`) | `canManageProviders` | Yes | None |
| 25 | `/api/seo/providers/bing/disconnect` | `POST` | Admin OAuth | Disabled (`503`) | `canManageProviders` | Yes | None |

### 3C. Retained Protected `/api/seo/**` Endpoints (10 Routes)

None of the 10 retained routes import or call `isAdminPanelEnabled()`. All 9 internal governance/SEO routes retain `authenticateSeoAdmin(...)`, and `/api/seo/cron/[job]` retains independent `verifyCronSecret(request)` validation.

| # | Route Path | Exported Methods | Classification | Status | Auth & Role / Secret Gate | Governance / Extra Protections |
|---|------------|------------------|----------------|--------|---------------------------|--------------------------------|
| 26 | `/api/seo/cron/[job]` | `GET`, `POST` | Scheduled / Cron | Retained (Active) | `verifyCronSecret(request)` (`401 CRON_UNAUTHORIZED`) | Constant-time SHA-256 `timingSafeEqual` on `Authorization: Bearer`; rejects `x-cron-secret`; `400` invalid job; `503` unconfigured DB |
| 27 | `/api/seo/expansion` | `GET`, `POST`, `PATCH`, `PUT` (`405`), `DELETE` (`405`) | Internal SEO Governance | Retained (Active) | `authenticateSeoAdmin`: `canViewDashboard` (`GET`), `canGenerateProposals` (`POST`), `canApproveChanges` (`PATCH`) | Strict Zod `.strict()`, 6 `CREATE` preconditions, fails `503` when DB unconfigured for mutations (`NC-07`, `NC-08` noted) |
| 28 | `/api/seo/expansion/adjudication` | `GET`, `PATCH`, `POST` (`405`), `PUT` (`405`), `DELETE` (`405`) | Internal Legal Adjudication | Retained (Active) | `authenticateSeoAdmin`: `canViewDashboard` (`GET`), `canApproveChanges` (`PATCH`) | Strict Zod `.strict()`, `32 KiB` body cap (`413`), rate limit (`429`), `owner`-only enforcement on owner/publish steps (`403`), anti-self-approval (`409`), hash locking (`409`), atomic PG RPCs (`503` fail-closed outside `NODE_ENV=test`) |
| 29 | `/api/seo/growth/diffs` | `GET`, `POST`, `PATCH` | Internal SEO Growth | Retained (Active) | `authenticateSeoAdmin`: `canViewDashboard`, `canGenerateProposals`, `canApproveChanges` | Optimistic concurrency (`version` + `expectedCurrentState` -> `409 CONCURRENT_STATE_CONFLICT`), explicit DB update error check, rollback snapshots (`NC-07` noted) |
| 30 | `/api/seo/growth/sources` | `GET`, `POST` | Internal SEO Sources | Retained (Active) | `authenticateSeoAdmin`: `canViewDashboard`, `canGenerateProposals` | Source URL/authority tier validation, `503` on unconfigured DB (`POST`), `seo_audit_logs` write |
| 31 | `/api/seo/authority/actions` | `GET`, `POST`, `PATCH` | Internal Authority Governance | Retained (Active) | `authenticateSeoAdmin`: `canViewDashboard`, `canGenerateProposals`, `canApproveChanges` | BCI screening via `buildScreenedExternalReviewAction`, state machine validation (`NC-07`, `NC-08` noted) |
| 32 | `/api/seo/authority/mentions` | `GET`, `POST` | Internal Authority Mentions | Retained (Active) | `authenticateSeoAdmin`: `canViewDashboard`, `canGenerateProposals` | Sanitization (`createSanitizedBrandMention` / `assessBacklinkQuality`), `503` on unconfigured DB (`POST`) (`NC-08` noted) |
| 33 | `/api/seo/authority/nap` | `GET`, `POST` | Internal Authority NAP | Retained (Active) | `authenticateSeoAdmin`: `canViewDashboard`, `canGenerateProposals` | Canonical Pimpalner NAP comparison via `auditNapDirectoryListing`, `503` on unconfigured DB (`POST`) (`NC-08` noted) |
| 34 | `/api/seo/workers` | `GET`, `POST` | Internal SEO Workers | Retained (Active) | `authenticateSeoAdmin`: `canViewDashboard` (`GET`), `canRunWorkers` (`POST`) | `idempotencyKey` deduplication, `503` on unconfigured DB (`POST`), audited via `executeSeoWorkerJob` |
| 35 | `/api/seo/workers/[runId]/cancel` | `POST` | Internal SEO Workers | Retained (Active) | `authenticateSeoAdmin`: `canRunWorkers` (`POST`) | UUID param validation (`400`), `503` on unconfigured DB, `404` if run missing, atomic cancel via `requestWorkerRunCancellation` |

### 3D. Public & Operational Core Endpoints (3 Routes)

| # | Route Path | Exported Methods | Classification | Status | Safeguards & Behavior |
|---|------------|------------------|----------------|--------|-----------------------|
| 36 | `/api/contact` | `POST` | Public Enquiry API | Retained (Active) | Origin/Referer check (`403 FORBIDDEN_ORIGIN`), `application/json` required (`415`), `16 KiB` cap (`413`), Zod + XSS/HTML sanitization (`400`), IP rate limit (`429`), PostgreSQL consent persistence + duplicate suppression, Resend notification tracking |
| 37 | `/api/health` | `GET` | Liveness Probe | Retained (Active) | Returns `200`, `{ ok: true, status: 'healthy', requestId, environment }`, `Cache-Control: no-store, max-age=0`, `X-Robots-Tag: noindex, nofollow` |
| 38 | `/api/ready` | `GET` | Readiness Probe | Retained (Active) | Checks `isEmailConfigured()` and `isSupabaseConfigured()`; returns `200 ready` if both configured or `503 degraded` reporting exact check flags without leaking credentials |

---

## 4. Detailed Findings by Focus Area

### 4.1 Disabled Admin UI / OAuth Endpoints (25/25 Confirmed Non-Operational)

Inspecting `lib/seo-intelligence/auth.ts` (`lines 357-371`) confirms:
- `isAdminPanelEnabled()` returns `false`.
- `buildAdminPanelDisabledResponse(requestId)` returns HTTP `503` with `{ ok: false, errorCode: 'ADMIN_PANEL_DISABLED', message: 'The Admin Panel and associated administrative APIs are temporarily disabled.' }` and `Cache-Control: no-store, max-age=0`, `X-Robots-Tag: noindex, nofollow`.

In all **25** disabled route files, `if (!isAdminPanelEnabled()) return buildAdminPanelDisabledResponse(auth.requestId);` executes **after** `const auth = await authenticateSeoAdmin(...)` succeeds (`gateRunsAfterFirstAuth: true` across all 25 routes). Consequently:
- Unauthenticated or forged-cookie callers fail at `401 UNAUTHENTICATED` without revealing whether an endpoint is disabled or exists (`admin-panel-removal.test.ts` verified all 19 GET handlers + 1 dynamic `/api/seo/pages/root` + 9 mutation methods).
- Forged-origin mutation calls (`Origin: https://evil.example`) fail at `403 FORBIDDEN_ORIGIN` before any session or toggle check (`admin-panel-removal.test.ts` lines 215-224).
- Even with an active `owner` session, every one of the 25 routes returns `503 ADMIN_PANEL_DISABLED` before any SEO query, worker invocation, OAuth token handling, or table mutation occurs (enforced in test by throwing on any non-`seo_admin_users` `.from(table)` access).

### 4.2 Retained Protected Endpoints Authentication, CSRF, & Role Checks

Inspection of `lib/seo-intelligence/auth.ts` (`lines 61-351`) confirms `authenticateSeoAdmin` executes a strict fail-closed sequence:
1. **`verifyAdminOrigin(request)` (`403 FORBIDDEN_ORIGIN`):** Executed unconditionally for non-safe HTTP methods (`POST`, `PUT`, `PATCH`, `DELETE`). Cross-checks `Origin` (or fallback `Referer`) against `getSiteUrl()`, `request.url` origin, and `host`/`x-forwarded-host`. Rejects malformed URLs and cross-origin browser requests (`sec-fetch-site: cross-site` blocked even when `Origin`/`Referer` omitted). Note: server-to-server programmatic requests with neither `Origin`/`Referer` nor `sec-fetch-site: cross-site` still require valid Supabase JWT authentication on step 3.
2. **Environment Configuration (`503 CONFIGURATION_ERROR`):** Fails closed if `isSupabaseAuthConfigured()` or `isSupabaseConfigured()` is false.
3. **Authoritative Supabase User Verification (`401 UNAUTHENTICATED`):** Calls `await supabase.auth.getUser()`, checking `user.id`, confirmed email (`email_confirmed_at`), and rejecting missing/unconfirmed/forged sessions. Cookies alone never grant access.
4. **Server-Side Allowlist & RBAC (`403 FORBIDDEN_ADMIN` / `403 FORBIDDEN_ROLE`):** Resolves `seo_admin_users` by `auth_user_id` or `email` (`active === true` required), derives `ROLE_PERMISSIONS_MAP[role]` strictly from the server-side DB row (`owner`, `admin`, `reviewer`, `analyst`), and rejects client-supplied actor IDs or roles.

All **9** retained internal `/api/seo/**` endpoints use `authenticateSeoAdmin`, and none call `isAdminPanelEnabled()`. Therefore, disabling the Admin UI **did not** accidentally disable any retained governance, worker, or SEO endpoint.

### 4.3 Reviewer vs Owner Separation & Anti-Self-Approval (`PASS` on Legal Adjudication; `NC-07` on 3 Secondary Internal Routes)

#### A. `/api/seo/expansion/adjudication` (`lib/seo/expansion-governance.ts` + PG RPCs) — **PASS**
- **Server-side identity & role:** Both `PATCH` adjudication branches derive `actorUserId`, `actorEmail`, and `actorRole` exclusively from `auth.user` (`authenticateSeoAdmin`). Client-supplied reviewer identifiers are ignored or rejected by Zod `.strict()` (`phase18-auth-tx-security.test.ts`, `phase17-adjudication-gates.test.ts`).
- **Owner-only steps:** `transitionBilingualDraftWorkflow` (`lines 512-808`) explicitly blocks non-`owner` roles (`reviewer`, `admin`, `analyst`) from transitioning to `OWNER_REVIEW_PENDING`, `OWNER_CHANGES_REQUIRED`, `OWNER_APPROVED`, `READY_FOR_PUBLICATION`, `PUBLISHED`, or recording `ownerDecision`, returning `403 OWNER_ROLE_REQUIRED`.
- **Anti-self-approval:** Both `transitionBilingualDraftWorkflow` and `adjudicateLegalFinding` (`lines 865-1090`), alongside PostgreSQL RPCs `rpc_transition_bilingual_draft_workflow` and `rpc_adjudicate_legal_finding`, enforce:
  - Draft author cannot act as advocate reviewer (`SELF_APPROVAL_FORBIDDEN`, `409`).
  - Advocate approver cannot perform owner approval (`SELF_APPROVAL_FORBIDDEN`, `409`).
  - Findings cannot be approved by the finding author/proposer (`409`).
- **Revision hash, replay, & explicit confirmation:** Stale `reviewedRevisionHash` is rejected (`409 STALE_CONTENT_REVISION`), duplicate `requestId` submission is caught atomically, and `READY_FOR_PUBLICATION`/`PUBLISHED` requires `explicitConfirmation === true` plus all 7 Phase 16 preconditions and blocker clearance (`P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS` and `P9_2-EXP-MARATHI-GLOSSARY` remain blocked).
- **Transaction atomicity:** Production (`NODE_ENV !== 'test'`) fails closed `503` if RPC calls return a function error rather than falling back to non-atomic sequential table writes. *(Informational observation: in `adjudication/route.ts:677-682`, when seeding an unpersisted draft workflow row for the first time, `authorUserId` is initialized to `auth.user.id`, preventing that initiator from immediately self-approving as advocate while requiring a distinct `reviewer` and distinct `owner`—confirmed passing in `phase18-disposable-postgres.test.ts`.)*

#### B. Retained Secondary Workflow Routes (`NC-07 — Medium`)
Three retained internal SEO `PATCH` handlers check `authenticateSeoAdmin({ request, requiredPermission: 'canApproveChanges' })`:
- `/api/seo/expansion` (`applyClusterApprovalTransition` in `lib/seo/expansion-governance.ts`)
- `/api/seo/growth/diffs` (`transitionGrowthDiffState` in `lib/seo-intelligence/growth/diff-workflow.ts`)
- `/api/seo/authority/actions` (`transitionExternalReviewAction` in `lib/seo-intelligence/authority/review-workflow.ts`)

Because `ROLE_PERMISSIONS_MAP` assigns `canApproveChanges: true` to **`reviewer`, `admin`, and `owner`**, and these three pure state-transition helpers do not check `actorRole === 'owner'` or anti-self-approval (`proposedBy !== actorId`), a `reviewer` could approve/publish records inside those three internal SEO tracking tables (`seo_expansion_opportunities`, `seo_recommendation_diffs`, `seo_external_review_actions`). **Impact bound:** None of these tables auto-publish Next.js routes, public pages, sitemap entries, or Phase 9.2 bilingual drafts (`app/sitemap.ts` remains fixed at 742 public URLs, and `/api/seo/expansion/route.ts` explicitly returns `publicPageAutoPublished: false`). Risk is thus limited to internal admin-table state consistency and was preserved unchanged per the scope boundary of the Admin removal task.

### 4.4 Independent Cron Authentication Check (`/api/seo/cron/[job]`)

Inspection of `app/api/seo/cron/[job]/route.ts` (`lines 1-70`) and `lib/seo-intelligence/auth.ts` (`lines 108-128`) confirms:
- Both `GET` and `POST` invoke `verifyCronSecret(request)` independently of Supabase session auth and independently of `isAdminPanelEnabled()`.
- `verifyCronSecret` trims `process.env.CRON_SECRET`, requires length `>= 16`, verifies an exact `Authorization: Bearer <token>` header, and compares SHA-256 digests using `crypto.timingSafeEqual`. Legacy `x-cron-secret` headers are ignored (`401`).
- Auth runs **before** validating `[job]` via `isValidWorkerJobName(job)` (`400`) and **before** `isSupabaseConfigured()` (`503`), ensuring unauthenticated callers cannot probe valid job names or DB readiness (`401 CRON_UNAUTHORIZED` observed verbatim on live `next start` for both `sync_inventory` and invalid job names, with `Cache-Control: no-store, max-age=0`, `X-Robots-Tag: noindex, nofollow`).
- **Low-severity note (`NC-06`):** The `401` JSON `message` field contains `"Valid CRON_SECRET bearer token is required."`, naming the internal environment variable key (non-secret identifier).

### 4.5 Public & Operational Endpoints (`/api/contact`, `/api/health`, `/api/ready`)

- **`/api/health` (`GET`):** Returns `200`, `{ ok: true, status: 'healthy', requestId, environment, ...commit }`, `no-store`, `noindex, nofollow`. No dependencies on disabled Admin routes or Supabase.
- **`/api/ready` (`GET`):** Evaluates `isEmailConfigured()` and `isSupabaseConfigured()`. Returns `200 ready` when both are set and `503 degraded` when either is missing. Live local `next start` probe accurately returned `503` with `checks: { emailTransport: 'configured', databasePersistence: 'unconfigured' }` without exposing any key strings.
- **`/api/contact` (`POST`):** Completely decoupled from `lib/seo-intelligence/auth.ts` and `isAdminPanelEnabled()`. Enforces `isAllowedRequestOrigin` (`403 FORBIDDEN_ORIGIN`), `application/json` (`415 UNSUPPORTED_MEDIA_TYPE`), `16 KiB` size limit (`413 PAYLOAD_TOO_LARGE`), Zod + sanitization (`400 VALIDATION_ERROR`), IP rate limiting (`429`), PostgreSQL enquiry+consent persistence, and Resend delivery status updates (`tests/integration/contact-api.test.ts`: 10/10 passed; `tests/unit/contact-reliability.test.ts`: 6/6 passed; live `next start` probes: `415`, `403`, `400` passed).

### 4.6 Dependency & Consumer Audit (Frontend, Workers, Cron, Build Scripts)

A full repository search across `app/`, `components/`, `lib/`, `scripts/`, `vercel.json`, and `package.json` for `/api/seo/` found **zero** references to disabled Admin UI or OAuth APIs except:
- **`lib/seo-intelligence/providers/gsc.ts:88`:** `const redirectUri = gscRedirectUri || \`${getSiteUrl()}/api/seo/providers/gsc/callback\`;` inside `getGscOAuthConfig()`.

Analysis of all runtime callers:
- **Public UI (`app/`, `components/`):** All `/admin/**`, `components/admin/**`, and `DraftBilingualPreview.tsx` were deleted; `Header`, `Footer`, `DesktopNav`, and `MobileMenu` retain zero links or fetches to `/admin` or `/api/seo/**`.
- **Background Workers (`lib/seo-intelligence/workers/runner.ts`):** `sync_inventory`, `gsc_sync`, `bing_sync`, and all Phase 4/5/10 jobs invoke library modules (`gsc.ts`, `bing.ts`, `inventory.ts`) directly rather than making HTTP requests to `/api/seo/providers/**` or other disabled routes.
- **Operational Impact of Disabling OAuth APIs:** Fresh OAuth token enrollment/disconnection for Google Search Console or Bing Webmaster via HTTP (`/api/seo/providers/{gsc,bing}/connect`) is intentionally unavailable (`503 ADMIN_PANEL_DISABLED`) while the Admin Panel is removed. Already-stored encrypted GSC refresh tokens can still be used by `gsc_sync` via `loadEncryptedGscCredentials` and `refreshGscAccessToken`.

---

## 5. Verification Evidence: Local Unconfigured vs Mocked vs Disposable PG 19

To avoid conflating unconfigured local server responses with live Supabase authentication, all verification results are strictly separated into three evidence tiers:

| Evidence Tier | Target Environment | What It Proves | What It Does **Not** Prove | Result |
|---------------|--------------------|----------------|-----------------------------|--------|
| **1. Live HTTP Probe (`next start` @ `127.0.0.1:3203`)** | Production Next.js build running locally with unconfigured `SUPABASE_SERVICE_ROLE_KEY` and `CRON_SECRET` | Removed `/admin*` routes return HTML `404 noindex, no-store` from `proxy.ts`; `/api/seo/cron/*` returns `401` on missing/bad bearer & `x-cron-secret` before job/DB checks; `/api/health` returns `200`; `/api/ready` returns `503 degraded` (`emailTransport: configured`, `databasePersistence: unconfigured`); `/api/contact` enforces `415`/`403`/`400`; protected `/api/seo/**` fail closed `503 CONFIGURATION_ERROR` / `403 FORBIDDEN_ORIGIN` | Does not verify live Supabase GoTrue JWT issuance, real `seo_admin_users` lookup, or Resend live send | **PASS (for local runtime boundary)** |
| **2. Mocked Vitest API & Security Suites (`11` test files, `54` tests)** | Vitest v5.1.2 with mocked Supabase Auth / DB / Resend clients | Proves all `25` disabled endpoints return `401` unauth, `403` cross-origin CSRF, and `503 ADMIN_PANEL_DISABLED` even for an active `owner` without touching downstream SEO DB tables; proves `/api/seo/expansion/adjudication` rejects role spoofing, self-approval, stale hashes, `415`/`413`/`429`, and RPC failures; proves `/api/contact`, workers, and audit logging contracts | Does not execute real PostgreSQL SQL or live Supabase GoTrue authentication | **PASS (`54/54` tests across `11` files)** |
| **3. Disposable PostgreSQL 19 Suite (`1` test file, `1` test, `7817ms`)** | Live local PostgreSQL 19 instance executing all `7` SQL migrations | Proves clean/idempotent schema creation, RLS & role denials, immutable audit trigger enforcement, transactional `rpc_adjudicate_legal_finding` & `rpc_transition_bilingual_draft_workflow`, and clean transaction rollback on failure | Does not include hosted Supabase GoTrue HTTP Auth service | **PASS (`1/1` test, `12/12` Vitest total = `55/55` tests passed in `8.20s`, `0` skipped)** |

### Executed Regression Subset Summary (`vitest run`, 12 Files / 55 Tests Passed in 8.20s)

- `tests/unit/admin-panel-removal.test.ts` — `3/3` passed (UI/link/sitemap/robots removal, `proxy.ts` `/admin*` `404` non-indexable with forged cookies, all `25` disabled routes `401` unauth / `403` CSRF / `503 ADMIN_PANEL_DISABLED` as mocked `owner`).
- `tests/unit/phase17-adjudication-gates.test.ts` — `5/5` passed (adjudication auth, Zod validation, concurrency/replay/hash checks, 7 preconditions, audit logs).
- `tests/unit/phase18-auth-tx-security.test.ts` — `3/3` passed (role spoofing/anti-self-approval, `415`/`413`/`429`, atomic RPC routing, fail-closed outside test mode, rollback on partial failure).
- `tests/unit/phase18-disposable-postgres.test.ts` — `1/1` passed (`7817ms`, all 7 SQL migrations on live PG 19, RLS, grants, triggers, atomic RPCs).
- `tests/unit/search-expansion-stage10.test.ts` — `3/3` passed (workbook import idempotency, 6 `CREATE` preconditions, audit logging).
- `tests/unit/seo-intelligence-stage1.test.ts` — `4/4` passed (schema, crypto, RBAC, 742-page canonical sync).
- `tests/unit/seo-intelligence-stage9.test.ts` — `5/5` passed (worker idempotency, retries/cancellation, unconfigured `gsc_sync`/`bing_sync` skip, cron integration).
- `tests/unit/seo-growth-engine.test.ts` — `5/5` passed (growth diffs, optimistic version locking, worker checkpoint recovery).
- `tests/unit/seo-authority-intelligence.test.ts` — `6/6` passed (authority actions/mentions/NAP, workers, exports).
- `tests/integration/contact-api.test.ts` — `10/10` passed (EN/MR contact flow, validation errors, Resend degradation without DB loss, duplicate suppression).
- `tests/unit/contact-reliability.test.ts` — `6/6` passed (`415`, `403` Origin CSRF, `413`, config vs persistence vs delivery error differentiation).
- `tests/unit/observability.test.ts` — `4/4` passed (`requestId`, structured JSON error codes & redaction).

---

## 6. Remaining Issues & Severity Register

| ID | Severity | Affected Files / Surface | Finding & Observed Impact | Recommended Action (Future Governance Cycle) |
|----|----------|--------------------------|-------------------------|-----------------------------------------------|
| `NC-07` | **Medium** | `app/api/seo/expansion/route.ts` (`PATCH`), `app/api/seo/growth/diffs/route.ts` (`PATCH`), `app/api/seo/authority/actions/route.ts` (`PATCH`) | Enforce `requiredPermission: 'canApproveChanges'` (granted to `reviewer`, `admin`, `owner`) without checking `role === 'owner'` or anti-self-approval inside `applyClusterApprovalTransition`, `transitionGrowthDiffState`, and `transitionExternalReviewAction`. Cannot publish Next.js public pages or Phase 9.2 legal drafts (`phase9-2` stays strictly gated in `adjudication`). | Require `actorRole === 'owner'` + `actorId !== proposerId` on terminal `approved`/`scheduled`/`published` states if these retained endpoints are exposed to multi-user reviewers. |
| `NC-08` | **Low** | `app/api/seo/expansion/route.ts` (`POST`, `PATCH`), `app/api/seo/authority/actions/route.ts` (`POST`, `PATCH`), `app/api/seo/authority/mentions/route.ts` (`POST`), `app/api/seo/authority/nap/route.ts` (`POST`) | Await Supabase `.upsert(...)` / `.update(...)` without inspecting `{ error }` before calling `recordSeoAuditLog(...)` and returning `200`/`201` (unlike `adjudication/route.ts` and `growth/diffs` `PATCH`, which explicitly return `500`/`409` on DB failure). | Destructure `{ error }` on all Supabase writes and fail closed (`500 DB_ERROR`) before emitting audit logs or success responses. |
| `NC-06` | **Low** | `app/api/seo/cron/[job]/route.ts` | `401 CRON_UNAUTHORIZED` error message string includes literal `"Valid CRON_SECRET bearer token is required."` (names internal env var without leaking its value). | Optionally generalize message to `"Valid cron bearer token is required."` during the next maintenance pass. |
| `OPS-01` | **Info / Operational** | `lib/seo-intelligence/providers/gsc.ts:88` & Disabled OAuth APIs | While the Admin Panel is removed, new GSC/Bing OAuth tokens cannot be interactively connected via `/api/seo/providers/*/connect` (`503`). Existing stored encrypted tokens continue working for background workers. | Expected behavior of temporary Admin UI removal; re-enable via `isAdminPanelEnabled()` when Admin UI returns. |
| `ENV-01` | **External Blocker** | Production Supabase / Cron Secrets | `SUPABASE_SERVICE_ROLE_KEY` and `CRON_SECRET` are absent locally, so live remote JWT issuance and production Postgres RPC calls were not tested against hosted Supabase. | Validate `/api/ready` (`200`), real Supabase GoTrue JWT auth, and cron triggers in staging/production only after authorized secret provisioning and SQL migrations. |

---

## 7. Final Recommendation

1. **Public & Retained API Surface Status:** **`APPROVED FOR CURRENT TEMPORARY NO-ADMIN STATE (LOCAL CODE COMPLETE)`**. All **25** Admin UI and OAuth APIs fail closed safely (`401`/`403` prior to auth, `503 ADMIN_PANEL_DISABLED` post-auth), all **10** retained `/api/seo/**` APIs remain unblocked and strictly protected, `/api/seo/cron/[job]` authenticates independently via `CRON_SECRET`, and `/api/contact`, `/api/health`, and `/api/ready` are unaffected.
2. **Next Non-Read-Only Steps (Awaiting Explicit Owner Authorization Only):**
   - Review/stage/commit the existing Admin Panel removal changes and Sprint review documents separately when ready.
   - Address `NC-07` (`owner`/anti-self-approval checks on the 3 secondary internal workflow `PATCH` routes) and `NC-08` (Supabase write `{ error }` checks) before granting multi-reviewer access to the retained internal APIs.
   - Keep `isAdminPanelEnabled()` returning `false` and `app/admin/**` absent until a verified deployment + production Supabase migration + live Supabase Auth smoke check is explicitly authorized.
