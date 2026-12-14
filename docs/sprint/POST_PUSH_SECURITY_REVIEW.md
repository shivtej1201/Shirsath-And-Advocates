# Shirsath & Associates — Post-Push Security and Release Verification (`b9b927b`)

**Review Date:** `2026-12-13` (IST, re-verified)  
**Branch:** `main`  
**Verified Commit (`HEAD`):** `b9b927be9f9b569987ecd766624b6690afa007a1` (`b9b927b`)  
**Parent Commit (`HEAD^`):** `b34d708f95d902a882a589b2b046acd87bc78c15` (`b34d708`)  
**Remote (`origin/main`):** `https://github.com/shivtej1201/Shirsath-And-Advocates.git`  
**Verification Mode:** Strictly read-only post-push verification against pushed commit `b9b927b`, live `next start` server, Vitest security suites, and complete Git history.

---

## 1. Git and Remote Verification

All repository state checks ran directly against `F:\Chandansite` and `origin`:

| Check | Command | Observed Result | Status |
|---|---|---|---|
| Local `HEAD` | `git rev-parse HEAD` | `b9b927be9f9b569987ecd766624b6690afa007a1` | **PASS** |
| Parent commit | `git rev-parse HEAD^` | `b34d708f95d902a882a589b2b046acd87bc78c15` | **PASS** |
| Remote branch head | `git ls-remote origin refs/heads/main` | `b9b927be9f9b569987ecd766624b6690afa007a1` | **PASS** |
| Divergence vs remote | `git rev-list --left-right --count origin/main...main` | `0	0` (`0` ahead, `0` behind) | **PASS** |
| Commit diff inventory | `git show --stat --oneline b9b927b` | `82 files changed, 2585 insertions(+), 567 deletions(-)` (`app/`, `components/`, `content/mr.ts`, `data/ai-visibility-benchmark.json`, `docs/sprint/*`, `lib/`, `playwright.config.ts`, `proxy.ts`, `scripts/audit-*.mjs`, `tests/`, `vitest.config.mts`) | **PASS** |
| Server Actions check | `git grep -n "use server"` | **`0` matches** (`exit 1` on empty result — no Next.js Server Actions exist) | **PASS** |
| Tracked env/key files | `git ls-files .env* *.pem *.key *.p12` | Only `.env.example` is tracked; `.gitignore` ignores `.env` and `.env.*` (`!.env.example`), `*.pem`, `*.key` | **PASS** |
| Pre-report working tree | `git status --short --untracked-files=all` | Clean (`0` modified tracked files, `0` untracked files before creating this report) | **PASS** |
| Post-push TypeScript & ESLint | `npm run typecheck` & `npm run lint` | Both passed cleanly (`exit 0`, zero errors/warnings on `b9b927b`) | **PASS** |

---

## 2. Files and Routes Reviewed

### Security, Routing, and Data-Access Layer
- Request proxy & Supabase SSR middleware: [`proxy.ts`](../../proxy.ts), [`lib/supabase/middleware.ts`](../../lib/supabase/middleware.ts)
- Admin auth & RBAC: [`lib/seo-intelligence/auth.ts`](../../lib/seo-intelligence/auth.ts), [`lib/seo-intelligence/db.ts`](../../lib/seo-intelligence/db.ts)
- Legal governance, diffs, recommendations, & authority workflows: [`lib/seo/expansion-governance.ts`](../../lib/seo/expansion-governance.ts), [`lib/seo-intelligence/growth/diff-workflow.ts`](../../lib/seo-intelligence/growth/diff-workflow.ts), [`lib/seo-intelligence/recommendations.ts`](../../lib/seo-intelligence/recommendations.ts), [`lib/seo-intelligence/authority/review-workflow.ts`](../../lib/seo-intelligence/authority/review-workflow.ts)
- Bilingual expansion & sitemap control: [`lib/seo/phase9-2-bilingual-expansion.ts`](../../lib/seo/phase9-2-bilingual-expansion.ts), [`lib/seo/sitemap-inventory.ts`](../../lib/seo/sitemap-inventory.ts), [`app/sitemap.ts`](../../app/sitemap.ts), [`app/robots.ts`](../../app/robots.ts)
- Public layout navigation: [`components/layout/Header.tsx`](../../components/layout/Header.tsx), [`components/layout/Footer.tsx`](../../components/layout/Footer.tsx)
- Environment & ignore config: [`.env.example`](../../.env.example), [`.gitignore`](../../.gitignore)

### Admin Pages & API Route Handlers
- Admin shell & auth pages (`4`): [`app/admin/layout.tsx`](../../app/admin/layout.tsx), [`app/admin/login/page.tsx`](../../app/admin/login/page.tsx), [`app/admin/seo/layout.tsx`](../../app/admin/seo/layout.tsx), [`app/admin/seo/loading.tsx`](../../app/admin/seo/loading.tsx)
- All **`12`** Admin SEO leaf pages under `app/admin/seo/`:
  - `/admin/seo` ([`page.tsx`](../../app/admin/seo/page.tsx)), `/admin/seo/authority`, `/admin/seo/drafts`, `/admin/seo/drafts/[draftId]`, `/admin/seo/geo`, `/admin/seo/impact`, `/admin/seo/local`, `/admin/seo/operations`, `/admin/seo/opportunities`, `/admin/seo/pages`, `/admin/seo/queries`, `/admin/seo/technical`
- All **`38`** API route files under `app/api/`:
  - Core (`3`): `/api/contact`, `/api/health`, `/api/ready`
  - Cron (`1`): `/api/seo/cron/[job]`
  - Authenticated SEO / OAuth / Governance endpoints (`34`) under `app/api/seo/**` *(Note: `/api/admin/*` routes do not exist; all administrative APIs live under `/api/seo/**`)*

### Migrations & Governance Registers
- Ordered SQL migrations (`7`): `supabase/migrations/202612010001` through `202612080002`
- Legal registers & sign-off baseline: [`docs/legal/PHASE_16_CONTENT_ISSUE_REGISTER.csv`](../legal/PHASE_16_CONTENT_ISSUE_REGISTER.csv), [`docs/legal/PHASE_17_FINDING_ADJUDICATION_REGISTER.csv`](../legal/PHASE_17_FINDING_ADJUDICATION_REGISTER.csv), [`docs/sprint/FINAL_PRE_AUTHORIZATION_REVIEW.md`](./FINAL_PRE_AUTHORIZATION_REVIEW.md)

---

## 3. Authentication and Authorization Matrix

> **Runtime Note on Local `next start` Probes (`b9b927b`):** Because `SUPABASE_SERVICE_ROLE_KEY` is intentionally unset in local `.env.local`, `isSupabaseConfigured()` evaluates to `false` on the local production server. Consequently, authenticated session tokens cannot be minted locally against live Supabase Auth, and every `/api/seo/**` route protected by `authenticateSeoAdmin` **fails closed** with `HTTP 503` (`CONFIGURATION_ERROR`) on both anonymous and forged-cookie requests (and `HTTP 403` when an untrusted `Origin` header is sent on `POST`/`PATCH`). The `reviewer` vs `owner` columns below therefore reflect **verified server-side code paths + PostgreSQL/Vitest authorization tests** (`phase17-adjudication-gates.test.ts`, `phase18-auth-tx-security.test.ts`, `phase18-disposable-postgres.test.ts`, `seo-growth-engine.test.ts`, `seo-intelligence-stages6-8.test.ts`).

### 3.1 Admin Pages, Login, Callback, and System Endpoints

| Route Pattern | Anonymous (No Cookie) | Forged / Malformed Cookie (`sb-*-auth-token`, `sb-auth-token`, `__Host-*`, `__Secure-*`) | Authenticated `reviewer` (Active in `seo_admin_users`) | Authenticated `owner` (Active in `seo_admin_users`) | Evidence / Headers Verified |
|---|---|---|---|---|---|
| `/admin/login` | `200 OK` | `200 OK` (renders login; no error/leak) | `200 OK` | `200 OK` | `X-Robots-Tag: noindex, nofollow`, `Cache-Control: no-store, max-age=0` |
| `/admin` | `307 -> /admin/login` (`12 B`) | `404` (`proxy.ts` passes cookie; no `app/admin/page.tsx`) | `404` | `404` | `X-Robots-Tag: noindex, nofollow`, `0` data leaks |
| `/Admin/seo` (case variant) | `308 -> /admin/seo` (`10 B`) then `307 -> /admin/login` | `308 -> /admin/seo` then `307 -> /admin/login` | `308 -> /admin/seo` then `200 OK` | `308 -> /admin/seo` then `200 OK` | Case normalization handled safely |
| `/admin/seo` | `307 -> /admin/login` (`12 B`) | `307 -> /admin/login` (`7,048 B`) | `200 OK` (`canViewDashboard: true`) | `200 OK` | `X-Robots-Tag: noindex, nofollow`, `Cache-Control: no-store, max-age=0`, `0` leaks |
| `/admin/seo/authority` | `307 -> /admin/login` (`12 B`) | `307 -> /admin/login` (`7,543 B`) | `200 OK` | `200 OK` | `requireSeoAdminSession()` first call |
| `/admin/seo/drafts` | `307 -> /admin/login` (`12 B`) | `307 -> /admin/login` (`7,537 B`) | `200 OK` | `200 OK` | `0` leaked finding/draft payloads |
| `/admin/seo/drafts/P9_2-DRAFT-WILLS-SUCCESSION` | `307 -> /admin/login` (`12 B`) | `307 -> /admin/login` (`8,115 B`) | `200 OK` | `200 OK` | `0` leaked `WILLS_EN_*`, `P16-LEG-*`, `sha256-` |
| `/admin/seo/drafts/INVALID-DRAFT-999` | `307 -> /admin/login` (`12 B`) | `307 -> /admin/login` (`8,095 B`) | Safe missing/not-found preview view | Safe missing/not-found preview view | Auth runs before `draftId` lookup |
| `/admin/seo/geo` | `307 -> /admin/login` (`12 B`) | `307 -> /admin/login` (`7,531 B`) | `200 OK` | `200 OK` | `X-Robots-Tag: noindex, nofollow` |
| `/admin/seo/impact` | `307 -> /admin/login` (`12 B`) | `307 -> /admin/login` (`7,537 B`) | `200 OK` | `200 OK` | `X-Robots-Tag: noindex, nofollow` |
| `/admin/seo/local` | `307 -> /admin/login` (`12 B`) | `307 -> /admin/login` (`7,535 B`) | `200 OK` | `200 OK` | `X-Robots-Tag: noindex, nofollow` |
| `/admin/seo/operations` | `307 -> /admin/login` (`12 B`) | `307 -> /admin/login` (`7,545 B`) | `200 OK` | `200 OK` | `0` leaked provider/DB internals |
| `/admin/seo/opportunities` | `307 -> /admin/login` (`12 B`) | `307 -> /admin/login` (`7,551 B`) | `200 OK` | `200 OK` | `0` leaked cluster catalogs |
| `/admin/seo/pages` | `307 -> /admin/login` (`12 B`) | `307 -> /admin/login` (`7,535 B`) | `200 OK` | `200 OK` | `X-Robots-Tag: noindex, nofollow` |
| `/admin/seo/queries` | `307 -> /admin/login` (`12 B`) | `307 -> /admin/login` (`7,539 B`) | `200 OK` | `200 OK` | `X-Robots-Tag: noindex, nofollow` |
| `/admin/seo/technical` | `307 -> /admin/login` (`12 B`) | `307 -> /admin/login` (`7,543 B`) | `200 OK` | `200 OK` | `X-Robots-Tag: noindex, nofollow` |
| `/api/health` | `200 OK` | `200 OK` | `200 OK` | `200 OK` | `X-Robots-Tag: noindex, nofollow`, `Cache-Control: no-store, max-age=0` |
| `/api/ready` | `503` (local degraded) / `200` (prod configured) | `503` / `200` | `503` / `200` | `503` / `200` | No secret names or credentials leaked |
| `/api/contact` (`POST`) | `200` / `400` / `403` / `413` / `415` / `429` / `503` (public intake) | Ignored | Public intake | Public intake | `X-Robots-Tag: noindex, nofollow`, Zod v4, origin + IP rate-limit |

### 3.2 All `35` `/api/seo/**` Route Endpoints

Every `/api/seo/**` endpoint emits `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store, max-age=0` (live-verified on all `35` endpoints). When Supabase is configured in production (`isSupabaseConfigured() === true`), `authenticateSeoAdmin` returns `401 AUTHENTICATION_REQUIRED` for anonymous or invalid/forged cookies; when unconfigured locally, it fails closed with `503 CONFIGURATION_ERROR` (or `403` first on cross-site `Origin: https://evil.example`).

| Route & Methods | Required Permission / Role Rule | Anonymous / Forged Cookie (Live Local -> Prod) | `evil.example` `Origin` on Mutating Methods | Authenticated `reviewer` | Authenticated `owner` |
|---|---|---|---|---|---|
| `GET` `/api/seo/overview`, `pages`, `pages/[id]`, `queries`, `technical`, `local`, `content-gaps`, `cannibalization`, `monitoring`, `providers`, `growth/opportunities`, `growth/impact`, `authority/entity`, `workers`, `recommendations`, `expansion`, `expansion/adjudication`, `growth/diffs`, `growth/links`, `growth/sources`, `growth/competitors`, `authority/actions`, `authority/mentions`, `authority/nap`, `geo-observations` | `canViewDashboard` | `503` locally / `401` prod (`0` leaks) | N/A (`GET`) | **Allowed (`200`)** | **Allowed (`200`)** |
| `GET /api/seo/reports/export` | `canExportReports` | `503` locally / `401` prod | N/A (`GET`) | **Allowed (`200`)** | **Allowed (`200`)** |
| `POST /api/seo/geo-observations` | `canVerifyAiObservations` | `503` locally / `401` prod | **`403`** | **Allowed** | **Allowed** |
| `PATCH /api/seo/expansion/adjudication` (**`advocate` lane & advocate workflow states**) | `canApproveChanges` + NOT self (`SELF_APPROVAL_FORBIDDEN`) + matching hash/version | `503` locally / `401` prod | **`403`** | **Allowed** *(blocks `authorUserId` or own owner record)* | **Blocked if self (`409 SELF_APPROVAL_FORBIDDEN`)** |
| `PATCH /api/seo/expansion/adjudication` (**`owner` lane & `OWNER_*`, `READY_FOR_PUBLICATION`, `PUBLISHED`**) | `canApproveChanges` **AND strictly `actorUser.role === 'owner'`** + NOT self + dual sign-off + 7 gates | `503` locally / `401` prod | **`403`** | **`403 OWNER_ROLE_REQUIRED`** *(enforced in API, domain & SQL RPC)* | **Allowed** *(if distinct advocate approved)* |
| `POST / PUT / DELETE` on `/api/seo/expansion/adjudication` & `PUT / DELETE` on `/api/seo/expansion` | `Allow: GET, PATCH` / `GET, POST, PATCH` | **`405 METHOD_NOT_ALLOWED`** | **`405`** (`GET`/`PATCH`/`POST` mismatch; `PUT` -> `405`) | **`405`** | **`405`** |
| `POST /api/seo/workers` & `POST /api/seo/workers/[runId]/cancel` | `canRunWorkers` | `503` locally / `401` prod | **`403`** | **`403 INSUFFICIENT_ROLE`** | **Allowed** |
| `POST /api/seo/expansion`, `recommendations/generate`, `growth/diffs`, `growth/competitors`, `growth/sources`, `authority/actions`, `authority/mentions`, `authority/nap` | `canGenerateProposals` | `503` locally / `401` prod | **`403`** | **`403 INSUFFICIENT_ROLE`** | **Allowed** |
| `GET /api/seo/providers/gsc/callback` | `canManageProviders` + HMAC `verifySignedGscState` bound to `auth.user.id` | `503` locally / `401` prod (`?code=fake&state=fake` too) | N/A (`GET`) | **`403 INSUFFICIENT_ROLE`** | **Allowed** *(state mismatch -> `403`)* |
| `POST /api/seo/providers/gsc/{connect,disconnect}`, `GET/POST /gsc/properties`, `POST /bing/{connect,disconnect}` | `canManageProviders` | `503` locally / `401` prod | **`403`** (`POST`) | **`403 INSUFFICIENT_ROLE`** | **Allowed** |
| `GET / POST /api/seo/cron/[job]` | `verifyCronSecret` (`Authorization: Bearer <secret>`, SHA-256 + `timingSafeEqual`, min length `16`) | **`401 UNAUTHORIZED`** | **`401 UNAUTHORIZED`** | **`401` unless valid `CRON_SECRET` Bearer token** | **`401` unless valid `CRON_SECRET` Bearer token** |
| `PATCH /api/seo/expansion`, `growth/diffs`, `growth/links`, `recommendations`, `authority/actions` | `canApproveChanges` only *(see Finding **`NC-07`** below)* | `503` locally / `401` prod | **`403`** | **Allowed (`200`)** — internal SEO tables only, not live site routes | **Allowed (`200`)** |

---

## 4. `C-01` Implementation Findings

Verified directly against [`proxy.ts`](../../proxy.ts), [`lib/seo-intelligence/auth.ts`](../../lib/seo-intelligence/auth.ts), [`app/admin/seo/layout.tsx`](../../app/admin/seo/layout.tsx), [`app/admin/login/page.tsx`](../../app/admin/login/page.tsx), all `12` leaf pages, and live `next start`:

1. **Proxy Pre-Check Is Only a Fast-Path Boundary (`PASS`):**
   - `proxy.ts` inspects Supabase session cookie naming patterns (`sb-*-auth-token`, `sb-access-token`, `sb-refresh-token`, optional `__Host-`/`__Secure-` prefixes) ONLY to short-circuit clearly unauthenticated `/admin` requests with a **`12`-byte** `HTTP 307` redirect to `/admin/login` (`X-Robots-Tag: noindex, nofollow`, `Cache-Control: no-store, max-age=0`).
   - Empty session cookie values (`sb-auth-token=`) are treated as unauthenticated and rejected at the proxy (`12 B` `307`).
2. **Authoritative Server-Side DAL Authentication Enforced Everywhere (`PASS`):**
   - When a forged cookie (`sb-pdsszcbepiqfhdpdjzln-auth-token=forged-session-token`), malformed JWT (`sb-auth-token=header.payload.badsignature`), `__Host-sb-auth-token=forged`, or `__Secure-sb-refresh-token=forged` bypasses the proxy fast-path, `requireSeoAdminSession()` (first statement in `app/admin/seo/layout.tsx` and every single one of the `12` leaf pages) runs `supabase.auth.getUser()` + active `seo_admin_users` DB verification and fails closed with `HTTP 307 -> /admin/login` (`NEXT_REDIRECT`), `X-Robots-Tag: noindex, nofollow`, `Cache-Control: no-store, max-age=0`.
   - Zero protected data (`P16-LEG-*`, `sha256-`, `WILLS_EN_*`, cluster lists, internal DB errors) appeared in any forged-cookie response body across all `12` routes (including `/admin/seo/drafts/P9_2-DRAFT-WILLS-SUCCESSION` and `/admin/seo/drafts/INVALID-DRAFT-999`).
3. **Matcher Coverage, Excluded Routes, Login & Assets (`PASS`):**
   - Next.js 16 `proxy.ts` excludes `api`, `_next/static`, `_next/image`, `favicon`, `images`, `logo`, `robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, and `proxy.ts` explicitly excludes `/admin/login` from self-redirect.
   - Live HTTP verification confirmed zero unintended blocking on:
     - `/admin/login` (anonymous & forged-cookie both return `200 OK`, `noindex, nofollow`, `no-store`)
     - `/api/seo/providers/gsc/callback?code=fake&state=fake` (reaches API handler -> `503` unconfigured / `401` prod, not redirected to `/admin/login`)
     - `/api/health` (`200 OK`), `/robots.txt` (`200 OK`), `/sitemap.xml` (`200 OK`), `/llms.txt` (`200 OK`), `/llms-full.txt` (`200 OK`), `/favicon/favicon.svg` (`200 OK`).

---

## 5. API and Server-Action Protection Findings

1. **Zero Server Actions Exist (`PASS`):** `git grep -n "use server"` returned `0` files across the repository; no hidden Server Actions exist that could bypass layout/page guards.
2. **Defense-in-Depth on `/api/seo/expansion/adjudication` (`PASS`):**
   - `PATCH` validates `Content-Type: application/json`, caps request body size (`MAX_ADJUDICATION_BODY_BYTES = 32 KB`), applies IP/user rate limiting, strictly validates Zod payloads with `.strict()` (rejecting spoofed `actorUserId`, `reviewerEmail`, or `reviewerRole` fields), binds reviewer identity/role exclusively from `auth.user` + `seo_admin_users`, enforces `403 OWNER_ROLE_REQUIRED` for `'owner'` lane & owner/publication states, blocks self-approval (`409 SELF_APPROVAL_FORBIDDEN`), checks content hashes (`409 STALE_CONTENT_REVISION`), optimistic version locks (`409 CONCURRENT_MODIFICATION`), replay IDs (`409 REPLAYED_REQUEST`), and routes through PostgreSQL `SECURITY DEFINER` RPCs (`rpc_adjudicate_legal_finding`, `rpc_transition_bilingual_draft_workflow`) that fail closed outside `NODE_ENV === 'test'`.
3. **GSC OAuth Callback State Binding (`PASS`):** [`app/api/seo/providers/gsc/callback/route.ts`](../../app/api/seo/providers/gsc/callback/route.ts) requires `canManageProviders`, validates HMAC-signed OAuth `state`, and rejects cross-user OAuth session binding (`verified.userId !== auth.user.id` -> `403`).
4. **Cross-Origin CSRF & `/api/contact` Boundary Protection (`PASS`):** Live `Origin: https://evil.example` tests on all `16` mutating `/api/seo/**` handlers returned `403 FORBIDDEN_ORIGIN` immediately via `verifyAdminOrigin` inside `authenticateSeoAdmin` (and `401` on `/api/seo/cron/daily_sync`). Live `/api/contact` probes confirmed `415` on non-JSON `Content-Type`, `403` on untrusted `Origin`, and `400` on empty JSON (`X-Robots-Tag: noindex, nofollow`).
5. **Focused Vitest Security Suites Re-Verified on `b9b927b` (`PASS`):**
   - Combined 12-file security, governance, adjudication, observability, contact integration, and PostgreSQL 19 migration run (`security-hardening`, `phase16-legal-qa-workflow`, `phase17-adjudication-gates`, `phase18-auth-tx-security`, `phase18-disposable-postgres`, `phase9-2-bilingual-expansion`, `seo-intelligence-stage1`, `seo-growth-engine`, `seo-authority-intelligence`, `seo-intelligence-stages6-8`, `contact-api`, `observability`): **`12/12` files, `68/68` tests passed** in `15.40s` *(including real PostgreSQL 19 migration, RLS `REVOKE ALL`, immutability trigger, and transaction rollback validation)*.
6. **Non-Critical API/RBAC Hardening Items (`NC-06`, `NC-07`, `NC-08`):** See Section 8 for three non-critical hardening opportunities discovered in auxiliary SEO routes (`CRON_SECRET` variable name echoed in 401 message, over-broad `canApproveChanges` permission in 5 non-legal internal SEO tracking `PATCH` routes, and unchecked Supabase write `error` returns in several secondary SEO route handlers).

---

## 6. Secret Exposure Findings (No Values Reproduced)

1. **Tracked Worktree & Full Git History (`PASS`):**
   - Scanned all tracked files (`git ls-files`) and full commit history (`git log --all`) for Resend API keys, Supabase secret/publishable keys, PATs, JWTs, Google OAuth secrets (`GOCSPX-`), private keys, and 64-hex encryption keys.
   - **Zero real secrets, tokens, or `.env.local` files exist anywhere in tracked files or Git history.**
   - All anchored pattern hits (`probe_post_push_security.mjs`) resolved strictly to:
     - `tests/integration/contact-api.test.ts` (lines `262`, `280`): synthetic placeholder secret fixture verifying API response redaction.
     - `tests/unit/observability.test.ts` (lines `43`, `69`, `79`, `147`, `159`): synthetic placeholder fixtures verifying log/readiness redaction.
     - `docs/sprint/FINAL_PRE_AUTHORIZATION_REVIEW.md` (line `71`): masked prefix pointer to the externally rotated Resend warning *(non-secret reminder)*.
     - Benign snake_case CSV/SQL column/slug names (`Core_Declaration`, `tier_1_core_khandesh`, `score_breakdown`, `created_before_publish_at`) that falsely triggered an unanchored `re_` substring check (`0` hits when word-boundary anchored).
2. **Untracked Private Files:**
   - `.env.local` is untracked and excluded by `.gitignore`. Local inspection never echoes env values.
   - Because `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, and `SEO_TOKEN_ENCRYPTION_KEY` are unset locally, `/api/ready` returns `503` (`degraded`) without exposing secret names or credentials (`emailTransport: configured`, `databasePersistence: unconfigured`).
3. **Prior Compromised Resend API Key Notice (`CRITICAL OPERATIONAL BLOCKER`):**
   - The Resend API key shared previously in conversation must be treated as **permanently compromised** and revoked in the Resend Dashboard. **Do not reuse it in Vercel Preview or Production.** Replace it with a freshly generated API key bound to a domain-verified sender (`@shirsathassociates.in`).

---

## 7. Legal Publication Boundary Verification

Independently verified against [`lib/seo/phase9-2-bilingual-expansion.ts`](../../lib/seo/phase9-2-bilingual-expansion.ts), [`docs/legal/PHASE_16_CONTENT_ISSUE_REGISTER.csv`](../legal/PHASE_16_CONTENT_ISSUE_REGISTER.csv), [`docs/legal/PHASE_17_FINDING_ADJUDICATION_REGISTER.csv`](../legal/PHASE_17_FINDING_ADJUDICATION_REGISTER.csv), and live `next start`:

- **All `8` Phase 9.2 Previews Remain Unpublished (`PASS`):**
  - `2` bilingual drafts (`P9_2-DRAFT-WILLS-SUCCESSION`, `P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS`) carry strict literal locks: `publicationState: 'DRAFT'`, `approvedForPublication: false`, `approvedForIndexing: false`, `inSitemap: false`, `robotsDirective: 'noindex, nofollow'`.
  - `6` enrichment blueprints (`P9_2-EXP-ANCESTRAL-PARTITION`, `P9_2-EXP-7-12-FERFAR`, `P9_2-EXP-AGRI-BOUNDARY`, `P9_2-EXP-CRIMINAL-FIR-BAIL`, `P9_2-EXP-CIVIL-JURISDICTION`, `P9_2-EXP-MARATHI-GLOSSARY`) remain locked at `workflowState: 'REVIEW_PENDING'`, `indexableAdditionPendingApproval: false`.
- **All `15` Phase 16–20 Legal/Parity/Mapping Items Remain Pending (`PASS`):**
  - `docs/legal/PHASE_17_FINDING_ADJUDICATION_REGISTER.csv` holds all **`13`** findings (`P16-LEG-001`..`012` + `P16-PAR-001`) at `advocateDecision = PENDING`, `ownerDecision = PENDING`, `finalRemediationStatus = OPEN_FOR_ADVOCATE_REVIEW`.
  - `docs/legal/PHASE_16_CONTENT_ISSUE_REGISTER.csv` keeps all **`15`** content/mapping findings (`13` above + `P16-MAP-001`..`002`) in `OPEN_FOR_ADVOCATE_REVIEW`.
- **Zero Public Sitemap / Navigation Exposure (`PASS`):**
  - Live `GET /sitemap.xml` returned **`742`** URLs and **`0`** occurrences of `wills-succession`, `marriage-conjugal-rights`, `/admin`, `/drafts`, or `/hi/`.
  - Live `GET /` and `GET /mr` (and `Header.tsx` / `Footer.tsx`) contain **`0`** public links to held drafts or admin routes.
- **No Automated Promotion Path (`PASS`):**
  - Advancing a held bilingual item to `READY_FOR_PUBLICATION` or `PUBLISHED` requires non-self-approving Advocate (`APPROVED` with exact EN+MR wording on matching `contentHash`) + `owner` (`role === 'owner'`, `OWNER_APPROVED`), `explicitConfirmation: true`, `0` unresolved findings, and all 7 publication preconditions. Public `app/sitemap.ts` renders strictly from verified baseline builders (`buildAuthoritativeSitemapEntries()`).

---

## 8. Critical and Non-Critical Findings

### Critical Findings: **`0` Unresolved Application / Commit-Level Critical Defects**
*(Commit `b9b927b` resolved `C-01` cleanly. Note: the previously chat-exposed Resend API key remains an **external credential rotation blocker** prior to production launch — see Section 9.)*

### Non-Critical Findings (`3` New Security/Reliability Observations + Previously Documented `NC-01`/`NC-03`)

| ID | Severity | Location | Finding | Security Impact & Recommendation |
|---|---|---|---|---|
| **`NC-06`** | Low (Info Disclosure) | `/api/seo/cron/[job]` (`verifyCronSecret` in `auth.ts`) | Live `GET`/`POST /api/seo/cron/daily_sync` returned `HTTP 401` JSON (`{"ok":false,"errorCode":"CRON_UNAUTHORIZED","message":"Valid CRON_SECRET bearer token is required."}`), naming `"CRON_SECRET"` when unset/unauthenticated. *(Unlike `/api/ready`, which passes `observability.test.ts` assertions never to emit env-var names.)* | No secret value is disclosed (`401` fail-closed enforced). In a future hardening pass, generalize the `401`/`503` message to `"Cron authorization secret missing or invalid."` |
| **`NC-07`** | Medium (Least-Privilege RBAC) | `app/api/seo/growth/diffs/route.ts` (`PATCH`), `recommendations/route.ts` (`PATCH`), `authority/actions/route.ts` (`PATCH`), `growth/links/route.ts` (`PATCH`), `expansion/route.ts` (`PATCH`) | While the Phase 16–20 bilingual legal adjudication workflow strictly separates `reviewer` vs `owner` (`403 OWNER_ROLE_REQUIRED`), these 5 internal SEO operational `PATCH` routes check only `auth.permissions.canApproveChanges` (which `reviewer`, `admin`, and `owner` share in `ROLE_PERMISSIONS_MAP`), allowing a `reviewer` to transition internal `seo_recommendation_diffs` manifests (`patch_manifest` / `pending_deploy`) to `published`/`rolled_back` or mark `seo_external_review_actions` as `action_completed`, without anti-self-approval checks. | **Public site & held legal drafts cannot be published through these tables**, and no held bilingual preview is touched. However, to ensure a `reviewer` cannot perform owner-finalized SEO manifest states (`published`, `rolled_back`, `APPROVED_FOR_AUTHORING`), tighten those specific `targetState` checks to `role === 'owner'`. |
| **`NC-08`** | Low (Error Handling) | `app/api/seo/growth/links/route.ts:79-99`, `recommendations/route.ts:133-157`, `authority/actions/route.ts:146-176, 246-266`, `expansion/route.ts:383-452, 593-618`, `providers/*/disconnect/route.ts` | Several secondary SEO handlers do not destructure `{ error }` from Supabase `update`/`upsert` calls before logging an audit entry and returning `200 OK` (unlike `growth/diffs` `PATCH`, which explicitly checks `updateErr`). | Does not affect `adjudication` (`adjudication/route.ts` checks RPC errors and fails closed) and requires valid admin auth + DB config first. Check `{ error }` before returning success in a post-release cleanup batch. |

---

## 9. Production Release Blockers (Separate Owner Authorizations Required)

Commit `b9b927b` is cleanly verified on `origin/main` (`Gate 1` complete), **but production deployment, remote database writes, and legal publication remain BLOCKED on five external/human gates**:

1. **Resend Key Revocation & Sender Authentication (`BLOCKER`):** Revoke the previously chat-exposed Resend key immediately, issue a new server-only `RESEND_API_KEY`, and verify SPF/DKIM/DMARC records for a dedicated `@shirsathassociates.in` `CONTACT_FROM_EMAIL` routing enquiries to `shirsathassociates@gmail.com`.
2. **Production Supabase PITR Snapshot & Ordered Migration Execution (`Gate 2 BLOCKER`):** Take/verify remote Supabase PITR backup, execute the `7` ordered migrations (`202612010001`–`202612080002`), and confirm RPC/RLS/trigger state remotely.
3. **Production `seo_admin_users` Role Provisioning (`BLOCKER`):** Seed verified Supabase Auth UIDs for actual `owner` and `reviewer` accounts in `seo_admin_users` with separate human identities.
4. **Vercel Production Environment Variables, DNS & TLS (`Gate 3 BLOCKER`):** Configure `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in`, `SUPABASE_SERVICE_ROLE_KEY`, rotated `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_EMAIL=shirsathassociates@gmail.com`, `CRON_SECRET` (`>= 16` chars), `SEO_TOKEN_ENCRYPTION_KEY`, optional GSC/Bing OAuth credentials, apex/`www` DNS, TLS, and WAF search-bot rules; confirm live `/api/ready === 200` and `/api/seo/**` returning `401` (unauthenticated) rather than `503`.
5. **Human Advocate & Owner Legal Adjudication (`Gate 4 BLOCKER`):** Record authentic human `reviewer` (advocate) and `owner` decisions in `/admin/seo/drafts` for all `13` pending findings (`P16-LEG-001`..`012`, `P16-PAR-001`) plus `P16-MAP-001`..`002` — resolving `P16-LEG-003` (3 witnesses) and `P16-PAR-001` (Marathi glossary scope) before any future content promotion PR.

---

## 10. Explicit Actions NOT Performed

In strict compliance with authorization boundaries:

- **Did NOT** modify, stage, commit, amend, reset, stash, or push any application source, configuration, test, or SQL migration file.
- **Did NOT** connect to or mutate production Supabase, inspect `.env.local` secret values, or seed reviewer/owner accounts.
- **Did NOT** deploy to Vercel, trigger Vercel preview/production builds remotely, modify DNS records, or alter Resend/GSC/Bing dashboards.
- **Did NOT** send test or production emails via Resend.
- **Did NOT** adjudicate legal findings or publish any of the `8` held Phase 9.2 drafts/enrichments (`742`-URL public sitemap preserved untouched).
