# PHASE 4 — PRODUCTION REMEDIATION PLAN & DEPLOYMENT READINESS

**Project:** Shirsath & Associates (`Shirsath-And-Advocates`)  
**Repository:** `F:\Chandansite`  
**Branch / Remote Baseline (`HEAD` & `origin/main`):** `main` @ `b9b927be9f9b569987ecd766624b6690afa007a1` (`b9b927b`)  
**Authoring Date:** `2026-12-13` (IST)  
**Baseline Evidence Consumed:**
- [`docs/sprint/PHASE_3_PRODUCTION_READINESS.md`](./PHASE_3_PRODUCTION_READINESS.md)
- [`docs/sprint/POST_PUSH_SECURITY_REVIEW.md`](./POST_PUSH_SECURITY_REVIEW.md)
- [`docs/sprint/ADMIN_PANEL_REMOVAL_REVIEW.md`](./ADMIN_PANEL_REMOVAL_REVIEW.md)
- [`docs/sprint/ADMIN_REMOVAL_API_REGRESSION_REVIEW.md`](./ADMIN_REMOVAL_API_REGRESSION_REVIEW.md)
- [`docs/sprint/PHASE_2_BACKEND_SECURITY_HARDENING.md`](./PHASE_2_BACKEND_SECURITY_HARDENING.md)

**Execution Policy:** Strictly planning and verification. Zero files staged/committed/pushed, zero production secrets or `.env.local` changed, zero SQL executed against hosted Supabase, zero Vercel/DNS modifications, zero emails sent, and zero legal drafts published.

---

## 1. Executive Summary

Application code, local Next.js build (`781/781` SSG pages), full automated test suites (`58/58` Vitest files / `274/274` tests + Playwright `74 passed`), `7/7` SEO/compliance/mapping audits, Admin UI removal, and Phase 2 backend hardening (`NC-06`, `NC-07`, `NC-08`) are complete locally (`PASS`).

**However, the system remains `NO-GO / BLOCKED` for production deployment** until six mandatory external/release-control blockers are remediated cleanly in sequence:

1. **P0 — Compromised Resend API Key Revocation & Replacement:** Revoke the conversation-exposed `re_` key in Resend Dashboard and generate a fresh key strictly for Vercel Production.
2. **P0 — `shirsathassociates.in` Resend Domain & Email DNS Setup:** Configure provider-issued SPF, DKIM, and DMARC records on `shirsathassociates.in` DNS; switch `CONTACT_FROM_EMAIL` away from sandbox `onboarding@resend.dev` to a verified firm-domain sender (`no-reply@shirsathassociates.in`), keeping recipient `CONTACT_EMAIL=shirsathassociates@gmail.com`.
3. **P0 — Supabase Backup/PITR, Hosted Migrations `001`–`007` & `SUPABASE_SERVICE_ROLE_KEY`:** Snapshot production Supabase, apply all 7 migrations in timestamp order, confirm RLS/triggers/RPC grants remotely, and configure `SUPABASE_SERVICE_ROLE_KEY` in Vercel (`proves /api/ready === 200`).
4. **P0 — Authorized Git Diff Review, Commit & Push:** Review the `85` uncommitted working-tree entries (including this plan), stage into logical commit boundaries, and push authorized commits to `origin/main` so Vercel does not deploy stale commit `b9b927b`.
5. **P1 — Vercel Environment, Apex Domain, `www -> apex` Redirect, TLS & Cron Plan Check:** Provision required production environment variables (`NEXT_PUBLIC_SITE_URL`, `CRON_SECRET`, etc.), configure apex + `www` `308` redirect in Vercel Domains (not implemented in app code), verify TLS + HSTS, and verify Vercel plan support for the `10` crons in `vercel.json`.
6. **P1 — Search Console, Bing Webmaster & CDN/WAF Crawler Verification:** Complete external Search Console/Bing ownership verification, submit `https://shirsathassociates.in/sitemap.xml`, and confirm WAF rules never challenge `Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, or `Claude-User`.

*Legal Content Boundary:* Regardless of production deployment of the `742`-URL public website, the `8` held Phase 9.2 previews and `15` Phase 16–20 review items (`13` findings + `2` mapping items) remain **strictly unpublished (`BLOCKED` awaiting Advocate + Owner adjudication)** (`Workstream F`).

---

## 2. Current Baseline & Complete Git State (Workstream A)

### 2.1 Repository Baseline (`git status --porcelain=v1 --untracked-files=all`)
- **Branch:** `main`
- **Local `HEAD`:** `b9b927be9f9b569987ecd766624b6690afa007a1`
- **Remote `origin/main` Divergence:** `0` ahead, `0` behind *(all Admin removal, Phase 2 hardening, and Sprint reports remain uncommitted locally)*
- **Staged Files:** **`0`**
- **Deleted Files (`D`):** **`28`**
- **Modified Tracked Files (`M`):** **`48`**
- **Untracked Files (`??`):** **`9`** *(8 prior + this Phase 4 plan)*
- **Total Working Tree Entries:** **`85`** *(Note: before writing this plan, `git status` reported `84` entries = `28 D + 48 M + 8 ??`.)*

### 2.2 Categorized File Inventory (`85` Total Working-Tree Entries = `28 D` + `48 M` + `9 ??`)

1. **Admin Panel Removal (`63` working-tree entries):**
   - **Deleted (`28`):** `16` routes under `app/admin/**`, `11` UI clients under `components/admin/**`, and `components/seo/DraftBilingualPreview.tsx`.
   - **Modified (`33`, including `1` shared file with Phase 2):** `25` disabled Admin UI/OAuth route handlers under `app/api/seo/**`, [`proxy.ts`](../../proxy.ts), [`lib/seo-intelligence/auth.ts`](../../lib/seo-intelligence/auth.ts) *(Admin session removal + Phase 2 `bindRes?.error` guard)*, and `7` updated regression specs (`tests/e2e/accessibility.spec.ts`, `tests/e2e/admin-command-center.spec.ts`, `tests/e2e/indexation-activation.spec.ts`, `tests/unit/performance-budget.test.ts`, `tests/unit/phase16-legal-qa-workflow.test.ts`, `tests/unit/phase18-auth-tx-security.test.ts`, `tests/unit/security-hardening.test.ts`).
   - **Added (`2`):** [`lib/seo/preview-security.ts`](../../lib/seo/preview-security.ts), [`tests/unit/admin-panel-removal.test.ts`](../../tests/unit/admin-panel-removal.test.ts).
2. **Phase 2 Backend Security Hardening (`15` modified source files + `1` test file):**
   - **Phase 2-Only Modified (`14` = `7` route handlers + `7` libraries):** [`app/api/seo/cron/[job]/route.ts`](../../app/api/seo/cron/%5Bjob%5D/route.ts) (`NC-06`), [`app/api/seo/expansion/route.ts`](../../app/api/seo/expansion/route.ts), [`app/api/seo/growth/diffs/route.ts`](../../app/api/seo/growth/diffs/route.ts), [`app/api/seo/growth/sources/route.ts`](../../app/api/seo/growth/sources/route.ts), [`app/api/seo/authority/actions/route.ts`](../../app/api/seo/authority/actions/route.ts), [`app/api/seo/authority/mentions/route.ts`](../../app/api/seo/authority/mentions/route.ts), [`app/api/seo/authority/nap/route.ts`](../../app/api/seo/authority/nap/route.ts), [`lib/seo/expansion-governance.ts`](../../lib/seo/expansion-governance.ts), [`lib/seo-intelligence/growth/diff-workflow.ts`](../../lib/seo-intelligence/growth/diff-workflow.ts), [`lib/seo-intelligence/authority/review-workflow.ts`](../../lib/seo-intelligence/authority/review-workflow.ts), [`lib/seo-intelligence/workers/runner.ts`](../../lib/seo-intelligence/workers/runner.ts), [`lib/seo-intelligence/db.ts`](../../lib/seo-intelligence/db.ts), [`lib/seo-intelligence/providers/gsc.ts`](../../lib/seo-intelligence/providers/gsc.ts), and [`lib/seo-intelligence/providers/bing.ts`](../../lib/seo-intelligence/providers/bing.ts). *(Plus shared modification to `lib/seo-intelligence/auth.ts`.)*
   - **Added (`1`):** [`tests/unit/phase2-backend-hardening.test.ts`](../../tests/unit/phase2-backend-hardening.test.ts).
3. **Security, Regression & Readiness Documentation (`6` untracked reports):**
   - `docs/sprint/POST_PUSH_SECURITY_REVIEW.md`
   - `docs/sprint/ADMIN_PANEL_REMOVAL_REVIEW.md`
   - `docs/sprint/ADMIN_REMOVAL_API_REGRESSION_REVIEW.md`
   - `docs/sprint/PHASE_2_BACKEND_SECURITY_HARDENING.md`
   - `docs/sprint/PHASE_3_PRODUCTION_READINESS.md`
   - `docs/sprint/PHASE_4_PRODUCTION_REMEDIATION_PLAN.md` *(this document)*
4. **Disjoint Accounting Check (`48` `M`):** `25` disabled routes + `1` `proxy.ts` + `1` shared `auth.ts` + `7` modified tests + `14` Phase 2-only source files = **`48` `M`**. **Zero unexpected or off-scope files exist.**

### 2.3 Secret Exposure Risks & Files Requiring Manual Diff Review Before Commit
- **Compromised Key Isolation:** `.env.local` (untracked) currently holds the chat-exposed `RESEND_API_KEY` (`len: 36`) and sandbox `CONTACT_FROM_EMAIL`. Confirm `.gitignore` continues ignoring `.env.local` via `git check-ignore -v .env.local` before `git add`. Never run `git add -A` without reviewing `git status`.
- **Manual Pre-Commit Review Checklist:**
  1. [`proxy.ts`](../../proxy.ts) — verify `/admin*` `404` non-indexable rule does not break any public EN/MR path.
  2. [`lib/seo-intelligence/auth.ts`](../../lib/seo-intelligence/auth.ts) — verify `isAdminPanelEnabled() === false` remains intact and overlaps cleanly between Admin removal and Phase 2 `bindRes?.error`.
  3. [`lib/seo/expansion-governance.ts`](../../lib/seo/expansion-governance.ts), [`lib/seo-intelligence/growth/diff-workflow.ts`](../../lib/seo-intelligence/growth/diff-workflow.ts), [`lib/seo-intelligence/authority/review-workflow.ts`](../../lib/seo-intelligence/authority/review-workflow.ts), [`app/api/seo/cron/[job]/route.ts`](../../app/api/seo/cron/%5Bjob%5D/route.ts), and all `NC-08` route handlers.
  4. All `28` `D` Admin UI files and updated E2E/unit specs (`admin-panel-removal.test.ts`, `phase2-backend-hardening.test.ts`).

### 2.4 Proposed Logical Future Commit Plan *(Do Not Execute Yet)*

| Future Commit Order | Proposed Commit Message | Included Scope / File Boundaries | Notes |
|---:|---|---|---|
| **Commit 1** | `feat(security): temporarily remove Admin UI and disable Admin/OAuth APIs` | `28` deleted Admin UI files, `proxy.ts`, `lib/seo/preview-security.ts`, `25` disabled `/api/seo/**` routes, `lib/seo-intelligence/auth.ts` *(Admin removal + safe bind guard or split via `git add -p`)*, `tests/unit/admin-panel-removal.test.ts`, and the `7` modified regression specs | Ensures clean revertability (`git revert` / `git checkout b9b927b -- app/admin ...`) if the Admin UI is reintroduced later. Note: `lib/seo-intelligence/auth.ts` spans Admin removal & `NC-08`; include `auth.ts` cleanly in Commit 1 (`git diff` hunk review) or split hunks with `git add -p`. |
| **Commit 2** | `fix(security): harden retained SEO PATCH RBAC, DB write checks, and cron responses (NC-06..NC-08)` | `app/api/seo/cron/[job]/route.ts`, `expansion/route.ts`, `growth/diffs/route.ts`, `growth/sources/route.ts`, `authority/{actions,mentions,nap}/route.ts`, `lib/seo/expansion-governance.ts`, `lib/seo-intelligence/{growth/diff-workflow,authority/review-workflow,workers/runner,db,providers/gsc,providers/bing}.ts`, `tests/unit/phase2-backend-hardening.test.ts` | Self-contained backend hardening commit verified by `phase2-backend-hardening.test.ts` (`6/6`) and full `58/58` Vitest suite. |
| **Commit 3** | `docs(sprint): add post-push security, API regression, and Phases 2-4 readiness reports` | All `6` sprint reports under `docs/sprint/` (`POST_PUSH_SECURITY_REVIEW.md`, `ADMIN_PANEL_REMOVAL_REVIEW.md`, `ADMIN_REMOVAL_API_REGRESSION_REVIEW.md`, `PHASE_2_BACKEND_SECURITY_HARDENING.md`, `PHASE_3_PRODUCTION_READINESS.md`, `PHASE_4_PRODUCTION_REMEDIATION_PLAN.md`) | Separates audit/readiness documentation cleanly from code commits. |

---

## 3. Workstream B — Resend Email Remediation & Setup Checklist

Evidence Baseline: [`lib/email.ts`](../../lib/email.ts), [`app/api/contact/route.ts`](../../app/api/contact/route.ts), [`lib/rate-limit.ts`](../../lib/rate-limit.ts), [`lib/office.ts`](../../lib/office.ts), [`PHASE_3_PRODUCTION_READINESS.md`](./PHASE_3_PRODUCTION_READINESS.md#4-email-readiness-resend).

| Step | Action | Where Performed | Evidence Required | Responsible Role | Completion Criteria | Risk If Incomplete |
|---:|---|---|---|---|---|---|
| **B1** | **Revoke compromised Resend API key** *(never print, copy, or reuse local exposed key)* | Resend Dashboard -> API Keys | Screenshot / audit log entry showing exposed key status `Revoked / Deleted` | Firm Owner / Ops | Exposed key returns `401` on any external attempt; completely deleted from Resend | Unauthorized third parties holding exposed key could send emails or exhaust quota |
| **B2** | **Add and initiate verification of domain `shirsathassociates.in`** | Resend Dashboard -> Domains | Domain entry created in Resend displaying provider-generated DNS records | Firm Owner / Ops | Resend shows exact **DKIM** (`TXT`/`CNAME` value retrieved directly from Resend) and **SPF/return-path** (`MX`/`TXT` value retrieved directly from Resend) — *do not invent record values* | Domain remains unverified; production acknowledgements cannot send to public visitors |
| **B3** | **Configure SPF & DKIM DNS records** | Domain Registrar / DNS Provider for `shirsathassociates.in` | Exported DNS zone records matching Resend-issued DKIM & SPF values verbatim | DNS Admin / Owner | Resend Domain status changes from `Pending` to **`Verified`** (both SPF and DKIM green) | Email spoofing failure, bounce, or hard rejection of visitor acknowledgements |
| **B4** | **Review and configure DMARC policy + aggregate reporting (`rua`)** | Domain Registrar / DNS Provider (`_dmarc.shirsathassociates.in`) | `TXT` record for `_dmarc.shirsathassociates.in` retrieved/validated externally (start `p=quarantine` or `p=none` while monitoring `rua`, escalating once verified) | DNS Admin / Owner | External DMARC lookup passes syntax and alignment checks against Resend DKIM/SPF | Poor inbox placement or phishing impersonation of `shirsathassociates.in` |
| **B5** | **Mint replacement production Resend API key** *(domain-scoped to `shirsathassociates.in`, sending access)* | Resend Dashboard -> API Keys -> Create API Key | Confirmation of new key name & creation date (never store key in repo or chat logs) | Firm Owner / Ops | New `re_` key created solely in Resend and entered directly into Vercel Production secrets | Local key leak repeats in production or key lacks sending permission |
| **B6** | **Configure verified sender `CONTACT_FROM_EMAIL` & recipient `CONTACT_EMAIL`** | Vercel Project Settings -> Environment Variables (Production) | Env var settings showing `CONTACT_EMAIL=shirsathassociates@gmail.com` and custom verified `CONTACT_FROM_EMAIL` (e.g. `Shirsath & Associates <no-reply@shirsathassociates.in>`) | Deployment Operator | `isValidResendSenderAddress()` passes (non-freemail) AND sender domain is Verified in Resend; **never** reuse `onboarding@resend.dev` in production | Public visitors fail to receive acknowledgements if sandbox `onboarding@resend.dev` remains set (`FAIL` finding in Phase 3) |
| **B7** | **Store rotated `RESEND_API_KEY` only in authorized Vercel env** | Vercel Project Settings -> Environment Variables | Vercel UI confirmation (`RESEND_API_KEY` masked & encrypted, bound cleanly to Production/authorized environments) | Deployment Operator | Live `GET /api/ready` reports `"emailTransport": "configured"` | `/api/contact` fails email dispatch cleanly as `EMAIL_PARTIAL` (`client/office = FAILED`) |
| **B8** | **Confirm privacy, timeout & rate-limit behavior** | Application Code + Vercel WAF / Env | Verified `10_000ms` Resend abort timeout (`lib/email.ts:8`), DB-first persistence preserving `enquiries` with explicit `consent_events` even if Resend fails, `16 KiB` JSON body cap, Origin CSRF (`403`), and default `5` req / `600s` per-IP limit (`lib/rate-limit.ts`) | Application Security Engineer | Confirmed optional Vercel WAF / `CONTACT_RATE_LIMIT_*` posture if burst abuse occurs | Cold-start resets of in-memory IP limiter under distributed spam |
| **B9** | **Controlled live-delivery smoke test *(requires explicit post-deploy owner approval)*** | Live `https://shirsathassociates.in/contact` *(ONLY after owner authorizes cutover)* | Single test submission producing `ENQ-YYYY-XXXXXX` in Supabase `enquiries` + `consent_events` (`GRANTED`), `office_email_status = SENT` at `shirsathassociates@gmail.com`, and `client_email_status = SENT` at controlled test address | Firm Owner / QA Lead | Both office and visitor emails arrive with valid SPF/DKIM/DMARC `PASS` headers | Undetected misconfiguration between Resend key, sender domain, and DB status update |

---

## 4. Workstream C — Supabase Production Readiness & Ordered Migration Plan

Evidence Baseline: `supabase/migrations/202612010001`–`202612080002`, [`tests/unit/phase18-disposable-postgres.test.ts`](../../tests/unit/phase18-disposable-postgres.test.ts), [`lib/supabase/server.ts`](../../lib/supabase/server.ts).

### 4.1 Ordered Migration Execution Inventory (`7` Additive SQL Files)

| Seq | Filename | SHA-256 Checksum | Dependencies | Idempotency Signals in SQL | Destructive / Irreversible Ops? |
|---:|---|---|---|---|---|
| `1` | `202612010001_contact_enquiry_consent.sql` | `32edfa418c8b5042994a23b9cbd6627281418ab6ea10538dd081c20cdab6d2e0` | Base (`public` schema + `pgcrypto`/`gen_random_uuid()`) | `CREATE TABLE IF NOT EXISTS`, `CREATE UNIQUE INDEX IF NOT EXISTS`, `DROP TRIGGER IF EXISTS`, `CREATE OR REPLACE FUNCTION`, `ON CONFLICT DO UPDATE` (in RPC) | Zero `DROP TABLE`/`TRUNCATE`/`DELETE`; `DROP TRIGGER IF EXISTS` immediately recreates `trg_consent_events_immutable`. Additive & safe. |
| `2` | `202612060001_seo_command_center.sql` | `549c0e143db81bb8120d70f8005255150a1fe2313a1aac6df7860cc1533d44ca` | Logical base (`seo_admin_users`, providers) | `CREATE TABLE IF NOT EXISTS`, `ON CONFLICT (code) DO NOTHING`, `DROP TRIGGER IF EXISTS`, `CREATE OR REPLACE FUNCTION` | Zero destructive ops; seeds 3 provider metadata rows safely without overwriting existing rows. |
| `3` | `202612060002_seo_growth_engine.sql` | `fa01531e63079cd526fc2a1e68756b078e1b17ee3a6358efd0c7ffebd6c95e05` | Migration #2 (`seo_admin_users`, `seo_optimization_recommendations`) | `CREATE TABLE IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS` | Zero destructive ops. |
| `4` | `202612060003_seo_digital_authority.sql` | `02141c500baeebe1491d46dee08a5ff6750147276ab4099f174c111af6655e8c` | Migration #2 (`seo_admin_users`) & #3 | `CREATE TABLE IF NOT EXISTS` | Zero destructive ops. |
| `5` | `202612070001_search_research_expansion.sql` | `5b515bff13f64eef36e754d2ba0b5a6f44979342c3e0e68dc6281ea1ef91843e` | Migration #2 (`seo_admin_users`) | `CREATE TABLE IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS` | Zero destructive ops. |
| `6` | `202612080001_bilingual_adjudication_and_workflow.sql` | `54519ee9f55caf1c488812db1aa9fbe74847cf7efdeadbcce7741f0c96cba537` | Migrations #2, #5 | `CREATE TABLE IF NOT EXISTS`, `DROP TRIGGER IF EXISTS`, `CREATE OR REPLACE FUNCTION` *(rollback comment only, commented out)* | Zero destructive ops. |
| `7` | `202612080002_adjudication_transactions_and_locks.sql` | `e51ca2fb7b415d1e2c92cbadbd7c64184df0f2a3783ebf2bfd4bf9b30ce203ee` | Migrations #2, #6 | `CREATE TABLE IF NOT EXISTS`, `DROP TRIGGER IF EXISTS`, `CREATE OR REPLACE FUNCTION`, `REVOKE`/`GRANT` idempotent | Additive `SECURITY DEFINER` RPCs + workflow history table & trigger; zero destructive ops. |

### 4.2 Security, Integrity & Verification Scope Separation

| Safeguard | Verified From Source Code | Verified Against Local PostgreSQL 19 (`phase18-disposable-postgres.test.ts`) | Verified Against Hosted Supabase (`pdsszcbepiqfhdpdjzln`) |
|---|---|---|---|
| **Strict RLS & `service_role` Only Grants** | Yes (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY; REVOKE ALL ... FROM PUBLIC, anon, authenticated; GRANT ALL ... TO service_role` across all tables in #1–#7) | Yes (verified non-privileged role denial & `service_role` operation) | **`NOT VERIFIED`** (`SUPABASE_SERVICE_ROLE_KEY` unset locally) |
| **`SECURITY DEFINER` Functions & Grants** | Yes (`rpc_adjudicate_legal_finding`, `rpc_transition_bilingual_draft_workflow` use `SET search_path = ''`, `REVOKE ALL FROM PUBLIC, anon, authenticated`, `GRANT EXECUTE TO service_role`; `submit_website_enquiry` restricts `EXECUTE TO service_role`) | Yes (verified RPC atomic commits, `FOR UPDATE` locks, `409` replay/hash rejections, and rollback on failure) | **`NOT VERIFIED`** |
| **Audit / History Immutability** | Yes (`BEFORE UPDATE OR DELETE` triggers on `consent_events`, `seo_audit_logs`, `seo_legal_finding_adjudication_history`, `seo_bilingual_workflow_history`) | Yes (`UPDATE` and `DELETE` raise trigger exceptions) | **`NOT VERIFIED`** |
| **Legal Publication Constraints** | Yes (`seo_bilingual_draft_workflows`: `is_public_indexable = false OR current_state = 'PUBLISHED'`, `in_sitemap = false OR current_state = 'PUBLISHED'`; `seo_legal_finding_adjudications`: `advocate_reviewer_user_id <> owner_reviewer_user_id`, `owner_decision <> 'APPROVED' OR advocate_decision = 'APPROVED'`) | Yes | **`NOT VERIFIED`** |
| **Backup / PITR Prerequisites** | Mandatory pre-migration policy | N/A (disposable container) | **`BLOCKED` / `NOT VERIFIED`** (must confirm PITR / manual snapshot in Supabase Dashboard before applying #1–#7) |
| **`seo_admin_users` Owner / Reviewer Seeding** | Migrations intentionally insert **`0`** human admin rows | Synthetic IDs inserted only during PG19 test | **`BLOCKED`** *(optional for initial public-only launch while Admin UI is disabled; mandatory before any authenticated `/api/seo/**` API or future Admin Panel operation)* |

### 4.3 Future Authorized Supabase Execution & Post-Migration Verification Queries
*(Do NOT run without explicit owner authorization + confirmed backup/PITR snapshot):*
1. Compare local file SHA-256 hashes against Section 4.1 before running migrations `1 -> 7` strictly in timestamp order.
2. Run post-migration read-only SQL checks against hosted Supabase SQL Editor / CLI:
   - **Table & RLS check:** confirm `relrowsecurity = true` on all `49` expected tables across `public` (`5` contact PII/counter tables + `44` `seo_*` tables).
   - **Trigger & Function check:** confirm all 4 immutability triggers (`trg_consent_events_immutable`, `trg_seo_audit_logs_immutable`, `trg_finding_adjudication_history_immutable`, `trg_bilingual_workflow_history_immutable`) and both RPCs exist with `prosecdef = true` and `proconfig` containing `search_path=""`.
   - **Privilege check:** confirm `anon` and `authenticated` have **zero** `SELECT`/`INSERT`/`UPDATE`/`DELETE` privileges on PII & `seo_*` tables and zero `EXECUTE` on RPCs.
   - **Legal lock check:** confirm `seo_bilingual_draft_workflows` has `0` rows with `current_state = 'PUBLISHED'`, `is_public_indexable = true`, or `in_sitemap = true`.

---

## 5. Workstream D — Vercel, Environment & Domain Readiness

Evidence Baseline: [`.env.example`](../../.env.example), [`next.config.ts`](../../next.config.ts), [`vercel.json`](../../vercel.json), [`proxy.ts`](../../proxy.ts), [`lib/constants.ts`](../../lib/constants.ts), [`lib/supabase/server.ts`](../../lib/supabase/server.ts), [`lib/email.ts`](../../lib/email.ts), [`lib/seo-intelligence/crypto.ts`](../../lib/seo-intelligence/crypto.ts).

### 5.1 Environment Variable Matrix *(No Secret Values Printed)*

| Variable Name | Environments | Visibility | Purpose | Safe Validation Method | Current Evidence (`2026-12-13`) | Status |
|---|---|---|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Production *(explicit)* | Public | Canonical origin, sitemap host, Origin CSRF base, robots sitemap URL (`https://shirsathassociates.in`) | Exact string check (`https://shirsathassociates.in`, no trailing `/`); verify `<link rel="canonical">` & `/sitemap.xml` | `.env.local` has `http://localhost:3000`; Vercel Prod **`NOT VERIFIED`** | **`BLOCKED`** *(set in Vercel Prod)* |
| `NEXT_PUBLIC_ALLOW_INDEXING` | Production (`true`), Preview (`false` auto via `VERCEL_ENV`) | Public | Controls `isIndexingAllowed()` & `robots.ts` | Inspect `robots.txt` (`Allow: /` in Prod, `Disallow: /` in Preview) | `.env.local` = `true`; Preview auto-disabled by `VERCEL_ENV === 'preview'` | **`PASS` (Code)** / **`NOT VERIFIED` (Vercel)** |
| `NEXT_PUBLIC_SUPABASE_URL` | Production, Preview, Dev | Public | Hosted Supabase project URL | HTTPS URL validation (`getSupabaseUrl()`) | Set in `.env.local`; Vercel **`NOT VERIFIED`** | **`NOT VERIFIED` (Vercel)** |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Production, Preview, Dev | Public | SSR anon/publishable key (`authenticateSeoAdmin` SSR cookie verify) | Non-empty length check | Set in `.env.local` (`len: 46`); Vercel **`NOT VERIFIED`** | **`NOT VERIFIED` (Vercel)** |
| `SUPABASE_SERVICE_ROLE_KEY` | Production *(Server-only)* | **Secret** | Enquiries/consent RPC writes, `seo_*` tables, `/api/ready` DB readiness | `GET /api/ready` checks `databasePersistence === 'configured'` without revealing key | Missing locally (`set: false` -> `/api/ready` returns `503`); Vercel **`NOT VERIFIED`** | **`BLOCKED`** *(required for `/api/contact` & `/api/ready`)* |
| `RESEND_API_KEY` *(Replacement Only)* | Production *(Server-only)* | **Secret** | Sends office notification & visitor acknowledgement via Resend SDK | `GET /api/ready` (`emailTransport === 'configured'`) + controlled live test | `.env.local` contains compromised exposed key (`set: true`, must NOT be reused); Vercel **`NOT VERIFIED`** | **`BLOCKED`** *(P0 rotate & set new key)* |
| `CONTACT_EMAIL` | Production, Preview, Dev *(Server-only)* | Server Config | Enquiry destination inbox (`shirsathassociates@gmail.com`) | Regex validation (`extractEmailAddress()`) | Set to `shirsathassociates@gmail.com` locally & `.env.example`; matches `OFFICE_CONFIG` | **`PASS` (Local Config)** / **`NOT VERIFIED` (Vercel)** |
| `CONTACT_FROM_EMAIL` | Production *(Server-only)* | Server Config | Sender identity in Resend (`Shirsath & Associates <no-reply@shirsathassociates.in>`) | `isValidResendSenderAddress()` (rejects `@gmail.com` etc.) + Resend Verified Domain check | `.env.local` uses sandbox `<onboarding@resend.dev>` (**`FAIL`** for public prod sends) | **`BLOCKED`** *(P0 DNS verify + replace sandbox sender)* |
| `CRON_SECRET` | Production *(Server-only)* | **Secret** | Authenticates Vercel Cron `Authorization: Bearer` requests to `/api/seo/cron/[job]` (`timingSafeEqual`) | `verifyCronSecret()` requires `length >= 16`; verify `401` unauth vs `200` authorized cron | Missing locally (`set: false`, `len: 0`); Vercel **`NOT VERIFIED`** | **`BLOCKED`** *(required for `vercel.json` crons)* |
| `SEO_TOKEN_ENCRYPTION_KEY` | Production *(Optional while OAuth disabled; Server-only)* | **Secret** | AES-256-GCM key (`64` hex / `32`-byte base64) for stored GSC/Bing tokens | `isEncryptionConfigured()` (`normalizeEncryptionKey`) | Missing locally (`set: false`); only needed if GSC/Bing OAuth credentials are stored | **`NOT VERIFIED`** *(optional while OAuth UI disabled)* |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `BING_WEBMASTER_API_KEY` | Production *(Optional; Server-only)* | **Secret** | Provider sync (`gsc_sync`, `bing_sync`) when tokens connected | `gsc_sync` / `bing_sync` skip cleanly as `skipped_not_configured` when absent | Missing locally; Admin OAuth connect endpoints cleanly disabled (`503`) | **`NOT VERIFIED`** *(optional; workers skip safely)* |
| `NEXT_PUBLIC_VERIFIED_OFFICE_PHONE`, `NEXT_PUBLIC_VERIFIED_OFFICE_EMAIL`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Production, Preview, Dev | Public | Office phone (`7887512383`), email (`shirsathassociates@gmail.com`), WhatsApp (`917887512383`), analytics tags | Verify rendered Contact/Footer + CSP GTM allowlist | Verified set in `.env.local` (`NEXT_PUBLIC_VERIFIED_SAME_AS` & `NEXT_PUBLIC_GOOGLE_MAPS_URL` intentionally empty unless verified) | **`PASS` (Local Config)** / **`NOT VERIFIED` (Vercel)** |

### 5.2 Vercel & Domain Readiness Checklist

| Item | Current Status | Requirement & External Action |
|---|---|---|
| **Apex Domain (`shirsathassociates.in`) & DNS** | **`BLOCKED` / `NOT VERIFIED`** | Configure apex `A` / `ALIAS` DNS record to Vercel and verify binding under Project -> Domains. |
| **`www` -> Apex Redirect (`www.shirsathassociates.in`)** | **`BLOCKED` / `NOT VERIFIED`** | [`proxy.ts`](../../proxy.ts) and [`next.config.ts`](../../next.config.ts) do **not** implement host-level `www` -> apex redirection in code; bind `www.shirsathassociates.in` in Vercel Domains with permanent `308`/`301` redirect to `shirsathassociates.in` + DNS `CNAME`. |
| **TLS Certificate & HSTS** | **`BLOCKED` / `NOT VERIFIED`** | Verify Vercel issues valid TLS cert for apex + `www` and live response serves `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`. |
| **Production Build Configuration** | **`PASS`** | `next.config.ts` sets `trailingSlash: false`, `skipTrailingSlashRedirect: true`, `skipProxyUrlNormalize: true`, `poweredByHeader: false`, AVIF/WebP image optimization, `globalNotFound: true`; `npx next build --webpack` compiles `781/781` SSG pages cleanly. |
| **Security Headers** | **`PASS` (Local HTTPS Probe)** | Live `next start` (`VERCEL_ENV=production`, `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in`) emits `CSP` (`object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, `upgrade-insecure-requests`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `/api/*` `no-store`. *(Note: `'unsafe-inline'` retained for script/style hydration/GTM.)* |
| **Cron Schedules (`vercel.json`)** | **`BLOCKED`** | `vercel.json` defines `10` schedules across `/api/seo/cron/*` including `:30` minute crons (`30 2 * * *`, `30 4 * * *`, `30 6 * * 1`). Verify Vercel plan compatibility (multiple/custom-minute crons require Pro vs Hobby limits) and provision `CRON_SECRET` (`>=16` chars). |
| **Function Runtime & Timeouts** | **`NOT VERIFIED` (Code Observation)** | None of the `38` `app/api/**/route.ts` files export `maxDuration`. Default Vercel Node serverless timeouts (`10s` Hobby / higher configurable on Pro) could constrain heavy crons (`sync_inventory` 742 upserts, `gsc_sync` / `url_inspection_batch`). Verify execution latency live post-deploy. |
| **Environment Parity (Local vs Prod)** | **`BLOCKED`** | `.env.local` uses `http://localhost:3000`, unset `SUPABASE_SERVICE_ROLE_KEY`, unset `CRON_SECRET`, and sandbox `CONTACT_FROM_EMAIL`; never copy `.env.local` to Vercel. |

---

## 6. Workstream E — Search & AI Crawler Verification Plan

Evidence Baseline: [`app/robots.ts`](../../app/robots.ts), [`lib/seo/ai-crawler-policy.ts`](../../lib/seo/ai-crawler-policy.ts), [`app/sitemap.ts`](../../app/sitemap.ts), [`public/llms.txt`](../../public/llms.txt), `public/llms-full.txt`. *(Zero live crawling claims made until verified against live production host `https://shirsathassociates.in`.)*

| Check | External Verification Procedure (Post-Deploy Only) | Expected Passing Evidence | Status |
|---|---|---|---|
| **Google Search Console Ownership** | Verify apex domain property `sc-domain:shirsathassociates.in` via DNS `TXT` record at registrar | Verified property badge in GSC | **`BLOCKED`** *(Post-deploy owner action)* |
| **Bing Webmaster Tools Ownership** | Import from verified GSC or add Bing DNS `CNAME`/XML verification | Verified property in Bing Webmaster Portal | **`BLOCKED`** *(Post-deploy owner action)* |
| **Sitemap Submission & Live Fetch** | Fetch live `https://shirsathassociates.in/sitemap.xml` and submit in GSC & Bing | HTTP `200`, XML `urlset` with `742` `https://shirsathassociates.in/...` URLs, `0` `/admin` or draft URLs, valid ingestion status in GSC/Bing | **`PASS` (Local)** / **`BLOCKED` (Live Host)** |
| **Robots Policy Live Verification** | Fetch live `https://shirsathassociates.in/robots.txt` | HTTP `200`, `Sitemap: https://shirsathassociates.in/sitemap.xml`, `Allow: /` & `Disallow: /api/, /admin/` for `*`, `Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, `Applebot`; independent training-bot block toggle intact | **`PASS` (Local)** / **`BLOCKED` (Live Host)** |
| **Live Canonical, Hreflang & Public Indexability** | Inspect live HTML & HTTP headers on `/`, `/mr`, `/advocates/chandan-d-shirsath`, `/practice/criminal-law/dhule`, `/contact`, `/office` | Self-referencing `https://shirsathassociates.in` canonicals, reciprocal `en-IN` / `mr-IN` / `x-default`, `0` accidental `X-Robots-Tag: noindex` on prod (`VERCEL_ENV=production`), `/admin*` returns `404 noindex, nofollow` | **`PASS` (Local)** / **`BLOCKED` (Live Host)** |
| **`llms.txt` & `llms-full.txt` Live Fetch** | Fetch `https://shirsathassociates.in/llms.txt` and `/llms-full.txt` | HTTP `200`, verified facts, Pimpalner 424306 single office, `shirsathassociates@gmail.com` | **`PASS` (Local)** / **`BLOCKED` (Live Host)** |
| **CDN / WAF Search & AI Retrieval Bot Treatment** | Test live HTTP `GET` with representative search/AI retrieval User-Agents (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`) & inspect Vercel Security / Cloudflare WAF firewall logs | HTTP `200` unchallenged (no CAPTCHA, Turnstile, JS challenge, or 403 block on legitimate bots) | **`NOT VERIFIED`** *(Cannot test live CDN/WAF locally)* |

---

## 7. Workstream F — Legal & Publication Governance Gates

Evidence Baseline: [`lib/seo/phase9-2-bilingual-expansion.ts`](../../lib/seo/phase9-2-bilingual-expansion.ts), [`docs/legal/PHASE_16_CONTENT_ISSUE_REGISTER.csv`](../legal/PHASE_16_CONTENT_ISSUE_REGISTER.csv), [`docs/legal/PHASE_17_FINDING_ADJUDICATION_REGISTER.csv`](../legal/PHASE_17_FINDING_ADJUDICATION_REGISTER.csv).

1. **Unpublished Phase 9.2 Bilingual Previews (`8` Total — Strictly Locked):**
   - `2` Bilingual Drafts (`publicationState: 'DRAFT'`, `indexable: false`, `inSitemap: false`, `robotsDirective: 'noindex, nofollow'`): `P9_2-DRAFT-WILLS-SUCCESSION`, `P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS`.
   - `6` Enrichment Blueprints (`workflowState: 'REVIEW_PENDING'`, `indexableAdditionPendingApproval: false`): `P9_2-EXP-ANCESTRAL-PARTITION`, `P9_2-EXP-7-12-FERFAR`, `P9_2-EXP-AGRI-BOUNDARY`, `P9_2-EXP-CRIMINAL-FIR-BAIL`, `P9_2-EXP-CIVIL-JURISDICTION`, `P9_2-EXP-MARATHI-GLOSSARY`.
2. **Pending Phase 16–20 Adjudication Findings (`13` Statutory/Parity + `2` Mapping Items):**
   - **`P16-LEG-001` through `P16-LEG-012`** (including `P0` `P16-LEG-003` witness-count statutory fix under Maharashtra Marriage Registration Act Sec. 6, `P16-LEG-001` Sec. 213 repeal clarification, `P16-LEG-006` MLRC Sec. 250 limitation, `P16-LEG-008` Mamlatdar Revision Collector vs SDO, `P16-LEG-009` BNSS Ss. 173(4)+175(3), `P16-LEG-011` Maharashtra Civil Courts Act title & ₹5L/₹3L thresholds, plus remaining wording/precisions): **`PENDING` / `OPEN_FOR_ADVOCATE_REVIEW`**.
   - **`P16-PAR-001`** (`P9_2-EXP-MARATHI-GLOSSARY` EN/MR Cheque Dishonour parity mismatch): **`PENDING` / `OPEN_FOR_ADVOCATE_REVIEW`**.
   - **`P16-MAP-001` & `P16-MAP-002`** (`DISTRICT_FORUM_MATRIX` outlying-taluka appearance scheduling note & district portal link symmetry in `PHASE_16_CONTENT_ISSUE_REGISTER.csv`): **`OPEN_FOR_ADVOCATE_REVIEW`**.
3. **Hard Publication Release Gate (Required Before Any Future Legal Content Expansion):**
   - Zero Advocate decisions and zero Owner approvals exist today.
   - Deploying the clean **`742`-URL public website** keeps all `8` Phase 9.2 items completely unpublished and outside Next.js routes and `/sitemap.xml`.
   - **Mandatory Gate to Publish Any Future Phase 9.2 Item:**
     1. Provision separate authenticated `reviewer` (advocate) and `owner` accounts in `seo_admin_users`.
     2. Re-enable Admin UI (or use authenticated server tooling) strictly over HTTPS + MFA/Supabase Auth.
     3. Record distinct Advocate `APPROVED` + exact EN/MR wording + matching content hash for every affected finding (`P16-LEG-001`..`012`, `P16-PAR-001`).
     4. Record distinct non-self-approving `owner` `APPROVED` decision + `READY_FOR_PUBLICATION` with `explicitConfirmation === true`, passing semantic parity & 7 preconditions.
     5. Apply approved copy via an explicit audited PR/build authorizing sitemap update beyond `742` URLs.

---

## 8. Workstream G — Dependency-Aware Deployment & Release Sequence

*Steps marked **(Parallel Eligible)** may occur concurrently prior to **Step 8 (Git Push)** or **Step 9 (Deployment)**, but zero deployment step may proceed until its hard prerequisites pass.*

| Step | Stage & Action | Dependencies / Prereqs | Owner / Role | Required Evidence of Completion | Rollback / Recovery | Explicit Owner Auth Required? |
|---:|---|---|---|---|---|---|
| **1** | **Full Local Git Diff Review & Commit Authorization** | Complete (`git status` reviewed cleanly) | Repository Owner + Lead Eng | Owner confirms commit grouping & diff acceptance (`git diff` across 85 items) | Do not commit; adjust staging boundaries cleanly | **Yes** |
| **2** | **Revoke Compromised Resend Key & Create New Key** *(Parallel Eligible)* | None | Firm Owner / Ops | Old key `Revoked` in Resend Dashboard; fresh replacement key stored privately outside Git | Immediately re-revoke new key if leaked; enquiries still save safely to Supabase (`EMAIL_PARTIAL`) | **Yes** |
| **3** | **Resend Domain DNS (`shirsathassociates.in` SPF/DKIM/DMARC)** *(Parallel Eligible)* | Access to DNS registrar | DNS Admin / Owner | Resend shows `shirsathassociates.in` `Verified`; external DMARC record valid | Temporarily disable email sending or fix DNS TXT/CNAME records; DB enquiry persistence continues working | **Yes** |
| **4** | **Hosted Supabase Backup/PITR Confirmation** *(Parallel Eligible)* | Supabase project dashboard access | DB Operator / Owner | Confirmed PITR status or fresh pre-migration manual backup snapshot timestamp | Restore directly from pre-migration backup snapshot | **Yes** |
| **5** | **Execute Ordered Supabase Migrations `001`–`007` & Verify** | **Step 4** (backup confirmed) | DB Operator | All 7 SHA-256 files applied in order; post-migration RLS/trigger/RPC/privilege verification queries pass (`0` public draft rows) | Restore snapshot (`001`–`007` are additive; pre-prod rollback guidance exists on #6/#7) | **Yes** |
| **6** | **Configure Vercel Production Environment Variables** | **Step 2** (new Resend key), **Step 3** (verified `CONTACT_FROM_EMAIL`), **Step 5** (Supabase keys) | Deployment Operator | Verified presence of `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in`, `NEXT_PUBLIC_ALLOW_INDEXING=true`, Supabase keys, new `RESEND_API_KEY`, `CONTACT_EMAIL=shirsathassociates@gmail.com`, verified `CONTACT_FROM_EMAIL`, `CRON_SECRET` (`>=16` chars); `VERCEL_ENV=preview` keeps `ALLOW_INDEXING=false` | Revert Vercel env var snapshot and trigger redeploy | **Yes** |
| **7** | **Configure Vercel Domains (`shirsathassociates.in` apex + `www` `308` redirect) & Cron Plan Check** *(Parallel with Step 6)* | Access to Vercel Project + Registrar DNS | Deployment Operator + DNS Admin | `shirsathassociates.in` primary apex bound, `www.shirsathassociates.in` set to 1-hop `308` redirect, TLS pending/active; Vercel plan confirmed compatible with 10 `vercel.json` crons | Adjust `www` redirect/DNS A/CNAME or remove/consolidate crons cleanly | **Yes** |
| **8** | **Authorized Stage, Commit & Push to `origin/main`** | **Step 1** (owner diff review) | Repository Owner | `git log -n 3` + `git status` clean (`0` untracked secrets), pushed to `origin/main` | `git revert <commit>` (never force-push `main`) | **Yes** |
| **9** | **Controlled Vercel Production Deployment** | **Steps 5, 6, 7, 8** | Deployment Operator | Vercel build completes `Ready` on `https://shirsathassociates.in` cleanly from pushed commit | **Instant Rollback** in Vercel Dashboard to previous healthy deployment *(or revert commit if first deploy)* | **Yes** |
| **10** | **Post-Deployment Live Smoke Verification** *(Health, Security, Headers, Contact, Cron)* | **Step 9** | QA / Security Engineer + Owner (for live email test) | Live checks pass: `/api/health` (`200`), `/api/ready` (`200` both `configured`), `https://www.shirsathassociates.in` (`308 ->` apex), HSTS/CSP headers, `/admin` & `/admin/login` (`404 noindex`), `/api/seo/cron/sync_inventory` (`401` unauth, `200` Bearer), and **1 owner-approved Contact test** delivering both emails + cleaning test enquiry or marking test reference | Toggle maintenance/rollback deployment in Vercel if `/api/ready !== 200` or `/admin` unexpectedly renders | **Yes** (especially live test email) |
| **11** | **Search Console, Bing & AI/WAF Live Crawler Verification** | **Step 10** | SEO / Owner | GSC & Bing verified; live `/sitemap.xml` (`742` URLs), `/robots.txt`, `/llms.txt`, `/llms-full.txt` return `200`; `Googlebot`, `Bingbot`, `OAI-SearchBot`, `Claude-SearchBot`, `Claude-User` receive unchallenged `200` | Adjust Vercel/Cloudflare WAF bot rules immediately if search bots hit challenge pages | **Yes** |
| **12** | **Future Legal Publication Gate *(Separate Phase / Held Independently)*** | **Steps 5, 10** + separate Advocate/Owner account seeding + future UI/PR authorization | Advocates + Firm Owner | All 13 findings adjudicated cleanly by distinct human Advocate + Owner (`READY_FOR_PUBLICATION`) before any PR adds Phase 9.2 routes | Keep `app/admin/**` disabled and sitemap strictly at `742` URLs indefinitely | **Yes** (separate legal sign-off) |

---

## 9. Risk Register

| Risk ID | Severity | Description | Supporting Evidence | Mitigation |
|---|---|---|---|---|
| **R-01** | **Critical** | Reusing chat-exposed Resend API key allows unauthorized email sending/quota abuse | Phase 3 `.env.local` inspection (`RESEND_API_KEY` populated); [`POST_PUSH_SECURITY_REVIEW.md` §6](./POST_PUSH_SECURITY_REVIEW.md#6-secret-exposure-findings-no-values-reproduced) | **Mandatory P0:** Revoke exposed key in Resend Dashboard before go-live; provision new key solely in Vercel Production. |
| **R-02** | **High** | Sandbox `CONTACT_FROM_EMAIL` (`onboarding@resend.dev`) fails public visitor acknowledgements in production | Phase 3 `.env.local` audit; [`lib/email.ts:297-304`](../../lib/email.ts#L297-L304) | **Mandatory P0:** Verify `shirsathassociates.in` with SPF/DKIM/DMARC in Resend and set custom `@shirsathassociates.in` sender. |
| **R-03** | **High** | Deploying directly from stale remote commit `b9b927b` instead of local working tree would ship old Admin Panel & unhardened `NC-06..08` routes | `git rev-list --left-right --count HEAD...origin/main` = `0 0` while `85` working-tree entries remain uncommitted locally | Enforce **Step 8** (commit + push local changes) as hard prereq before Vercel production build (**Step 9**). |
| **R-04** | **Medium** | `www.shirsathassociates.in` will not redirect cleanly to apex unless configured in Vercel Domains | Direct inspection of [`proxy.ts`](../../proxy.ts) and [`next.config.ts`](../../next.config.ts) confirms no host-header redirect | Configure `www` `308` redirect in Vercel Domains + DNS `CNAME` (**Step 7**) and verify live (**Step 10**). |
| **R-05** | **Medium** | `10` scheduled crons + minute schedules (`30 ...`) in `vercel.json` and lack of explicit `maxDuration` may conflict with Vercel Hobby plan limits or `10s` timeouts | [`vercel.json`](../../vercel.json); `Select-String` confirms `0` `maxDuration` exports in `app/api/**`; [`runner.ts`](../../lib/seo-intelligence/workers/runner.ts) retries/chunks 742 rows | Verify Vercel plan tier cleanly supports 10 crons & serverless duration before deploy (**Step 7**), or defer non-critical cron jobs cleanly later. |
| **R-06** | **Medium** | In-memory IP rate limit in [`lib/rate-limit.ts`](../../lib/rate-limit.ts) resets per serverless cold start / isolate | [`lib/rate-limit.ts:57-61`](../../lib/rate-limit.ts#L57-L61) comment explicitly notes per-instance behavior | Rely on `16 KiB` body cap + Origin CSRF + honeypot + 10-min Supabase deduplication + Vercel WAF edge throttling. |
| **R-07** | **Medium** | CDN/WAF anti-bot challenges may silently block `OAI-SearchBot` / `Claude-SearchBot` / `Googlebot` despite permissive `robots.txt` | [`lib/seo/ai-crawler-policy.ts`](../../lib/seo/ai-crawler-policy.ts) vs external CDN behavior (`NOT VERIFIED`) | Verify user-agent responses live post-deploy (**Step 11**); configure explicit CDN/WAF allow/bypass rules if challenged. |
| **R-08** | **Low** | CSP includes `'unsafe-inline'` for script/style directives | [`next.config.ts:26-27`](../../next.config.ts#L26-L27) | Documented architectural trade-off for Next.js App Router + GTM without strict nonce middleware; strong `object-src 'none'`, `frame-ancestors 'none'`, `X-Frame-Options: DENY` remain enforced. |

---

## 10. Objective GO / NO-GO Criteria

> **Anti-False-Readiness Rule:** Local build success, passing local Vitest (`58/58`), local PG 19 migrations (`phase18-disposable-postgres`), local sitemap (`742`), and local `next start` (`200`) **do NOT authorize `GO`**. Production `GO` requires external hosted verification across all mandatory gates below.

| Gate ID | Gate Name | Status (`2026-12-13`) | Objective Requirement to Transition to `PASS` |
|---|---|---|---|
| **G-01** | Application Code, Build, Audits & Security Hardening | **`PASS`** | Already verified: `typecheck` (`0`), `lint` (`0`), Vitest (`58/58`, `274/274`), Playwright (`74 passed`), `next build` (`781/781`), `7/7` project audits, `0` `/admin` routes, `NC-06`–`08` closed. |
| **G-02** | Legal & Public Scope Lock (`742` URLs; `8` Previews Held) | **`PASS`** | Already verified: sitemap fixed at `742`, all `8` Phase 9.2 items unpublished/`noindex`, `13/13` adjudication findings `PENDING`. |
| **G-03** | Git Review, Clean Staging & Authorized Push to `origin/main` | **`BLOCKED`** | Owner authorizes commit boundaries & push; `git status` clean and remote `origin/main` includes Admin removal + Phase 2 hardening. |
| **G-04** | Compromised Resend Key Revoked & Domain DNS Verified | **`BLOCKED`** | Exposed key revoked in Resend; replacement key in Vercel only; SPF/DKIM/DMARC `Verified` on `shirsathassociates.in`; verified `CONTACT_FROM_EMAIL` set. |
| **G-05** | Production Supabase Backup + Migrations `001`–`007` + Env | **`BLOCKED`** | PITR/snapshot confirmed; all 7 SQL files applied cleanly; post-migration RLS/trigger/RPC checks pass; `SUPABASE_SERVICE_ROLE_KEY` active in Vercel. |
| **G-06** | Vercel Production Env, Domain, `www` Redirect, TLS & Cron Check | **`BLOCKED`** | `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in`, `CRON_SECRET` set; `www -> apex` `308` & HTTPS/HSTS live; cron plan verified. |
| **G-07** | Post-Deploy Health (`200 /api/ready`), Live Email Test & Crawler Access | **`NOT VERIFIED`** | Live `https://shirsathassociates.in/api/ready` returns `200`; live `404` on `/admin`; controlled email test succeeds; GSC/Bing & AI search bot access confirmed unchallenged. |
| **G-08** | Legal Content Expansion (`Phase 9.2` Publication Gate) | **`BLOCKED` *(Separate Track)*** | **Not Required for `742`-URL public cutover**; mandatory **ONLY** prior to publishing any Phase 9.2 bilingual draft/enrichment (`NOT APPLICABLE` to baseline `742`-URL release provided held previews stay `DRAFT`/excluded). |

**Current Composite Decision:** **`NO-GO`** *(Wait at `G-03`–`G-07` external authorization boundary).*

---

## 10A. Owner Decisions & External Actions Required

Before moving from Phase 4 planning into execution, explicit Owner authorization is required for each decision below:

1. **Git Commit Structure & Push Authorization (`G-03`):** Approve staging and pushing the `85` local working-tree items into the 3 logical commits on `main` (or request any specific hunk/message adjustment).
2. **Resend Key Rotation & Official Sender Identity (`G-04`):** Revoke the exposed key in Resend, generate a fresh production key, confirm DNS SPF/DKIM/DMARC setup on `shirsathassociates.in`, and approve exact custom sender address (e.g., `no-reply@shirsathassociates.in`) routing replies/notifications to `shirsathassociates@gmail.com`.
3. **Production Supabase Snapshot & Migration Execution (`G-05`):** Confirm hosted backup/PITR readiness on Supabase project `pdsszcbepiqfhdpdjzln` and authorize applying migrations `001`–`007` plus setting `SUPABASE_SERVICE_ROLE_KEY` in Vercel Production.
4. **Vercel Production Plan, Domain Redirect & Cron Policy (`G-06`):** Confirm Vercel project linkage, configure `www.shirsathassociates.in -> shirsathassociates.in` (`308`), confirm `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in`, set `CRON_SECRET` (`>=16` chars), and decide whether to keep all 10 `vercel.json` crons on a Vercel Pro plan or trim crons in a separate approved change.
5. **Post-Deploy Live Smoke Contact Test & GSC/Bing Access (`G-07`):** Explicitly authorize 1 live test enquiry submission after deployment and confirm GSC/Bing verification plus CDN/WAF allowlisting for `Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, and `Claude-User`.
6. **Admin Panel & Phase 9.2 Legal Content Track (`G-08` — Separate):** Confirm keeping the Admin Panel removed (`app/admin/**` absent, `25` Admin UI/OAuth endpoints disabled) and all `8` Phase 9.2 items unpublished (`742` public URLs only) until a separate future phase provisions `seo_admin_users` (`owner` + `reviewer`) and completes human legal adjudication.

---

## 11. Commands & Verification Evidence for Future Authorized Execution *(Do Not Run Yet)*

### 11.1 Git Pre-Commit & Push Verification *(Owner Authorized Only)*
```powershell
git check-ignore -v .env.local
git status --short --untracked-files=all
git diff --stat
# After owner-approved staging & commits per Section 2.4:
git log -n 4 --oneline
git push origin main
git rev-list --left-right --count HEAD...origin/main
```

### 11.2 Post-Migration Hosted Supabase Read-Only Verification SQL
```sql
-- 1. Confirm RLS is enabled on all PII & seo_* tables
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND (tablename IN ('clients', 'enquiries', 'consent_events', 'interaction_events', 'enquiry_reference_counters')
       OR tablename LIKE 'seo_%')
ORDER BY tablename;

-- 2. Confirm zero privileges remain for anon / authenticated / PUBLIC on protected tables
SELECT table_name, grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND grantee IN ('PUBLIC', 'anon', 'authenticated')
  AND (table_name IN ('clients', 'enquiries', 'consent_events', 'interaction_events', 'enquiry_reference_counters')
       OR table_name LIKE 'seo_%');

-- 3. Confirm all 4 immutability triggers and both SECURITY DEFINER RPCs exist cleanly
SELECT trigger_name, event_object_table
FROM information_schema.triggers
WHERE trigger_schema = 'public'
  AND trigger_name IN (
    'trg_consent_events_immutable',
    'trg_seo_audit_logs_immutable',
    'trg_finding_adjudication_history_immutable',
    'trg_bilingual_workflow_history_immutable'
  );

SELECT proname, prosecdef, proconfig
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND proname IN ('submit_website_enquiry', 'rpc_adjudicate_legal_finding', 'rpc_transition_bilingual_draft_workflow');
```

### 11.3 Post-Deployment Live Production Smoke Verification *(Owner Authorized Only)*
```powershell
# Readiness & Liveness
Invoke-RestMethod -Uri 'https://shirsathassociates.in/api/health'
Invoke-RestMethod -Uri 'https://shirsathassociates.in/api/ready'

# www -> apex 308 redirect, security headers & removed /admin 404 verification
curl.exe -sSI https://www.shirsathassociates.in/
curl.exe -sSI https://shirsathassociates.in/
curl.exe -sSI https://shirsathassociates.in/admin
curl.exe -sSI https://shirsathassociates.in/admin/login

# Machine-readable SEO & AI bot access probes (non-destructive GETs)
curl.exe -sS https://shirsathassociates.in/robots.txt | Select-String -Pattern 'OAI-SearchBot|Claude-SearchBot|Sitemap'
(Invoke-WebRequest -Uri 'https://shirsathassociates.in/sitemap.xml' -UseBasicParsing).Content | Select-String -Pattern '<loc>' -AllMatches | ForEach-Object { $_.Matches.Count }
curl.exe -sSI -A 'OAI-SearchBot/1.0' https://shirsathassociates.in/
curl.exe -sSI -A 'Claude-SearchBot/1.0' https://shirsathassociates.in/

# Cron endpoint fail-closed check (expects 401 without revealing secret env name)
curl.exe -sS -i https://shirsathassociates.in/api/seo/cron/sync_inventory
```
