# Phase 20 — Formal Controlled Release Decision

**Project:** Shirsath & Associates (`https://shirsathassociates.in`)  
**Phase:** 20 — Controlled Release Execution & Production Verification  
**Decision Date:** `2026-12-08` (IST)

---

## Formal Release Decision: `READY_FOR_GIT_PUSH_AUTHORIZATION`

**Why This Decision (and Strict Gate Separation):**
- Local codebase engineering, fail-closed security hardening, migration safety verification, and post-edit automated QA (`typecheck`, `lint`, `54/54` Vitest suites including disposable PostgreSQL `19`, `781/781` production build, all `7` audits across `742` public pages, and `76/76` executed Playwright E2E checks with `46` viewport-scoped skips and `0` failures) are **100% complete and verified**.
- Every external production dependency (domain DNS, Vercel linkage, Production env vars, Resend SPF/DKIM, GSC/Bing, live Supabase PITR/migrations) remains **unexecuted locally by policy**, and legal adjudication (`13/13` pending findings, `8/8` held noindex drafts) remains **pending human review**.
- Because downstream Vercel & live infrastructure verification cannot deploy the Phase 18–20 fixes from `origin/main` until local `main` commits are pushed, **Gate 1 (`READY_FOR_GIT_PUSH_AUTHORIZATION`)** is the single immediate unlocked gate eligible for Firm Owner + Engineering Owner authorization, while all remaining gates remain explicitly separated and unapproved.

---

## 1. Independent Release Gate Status Matrix *(No Combined Sign-Offs)*

| Gate | Release Scope | Independent Decision Status | Exact Blocker / Prerequisite Before Execution |
|---|---|---|---|
| **Gate 1 — Git Repository Push** | Push local `main` (`87be8fc`, `248b2a4`, Phase 20 commit) atop `origin/main` (`0a672d2`) | **`READY_FOR_GIT_PUSH_AUTHORIZATION`** | Clean history verified; `0` secrets/conflicts. Awaiting explicit Owner authorization to run `git push origin main`. |
| **Gate 2 — Production Supabase Database** | Live inspection, PITR/snapshot check, ordered SQL `001`–`007`, provisioning `owner` + `reviewer` allowlist | **`PENDING_OWNER_AND_DBA_AUTHORIZATION`** | Requires Gate 1 complete + remote Supabase PITR/backup verified + live `schema_migrations` checksum inspection (`NOT_VERIFIED` locally). |
| **Gate 3 — DNS, Email & Vercel Deployment** | DNS `A`/`CNAME`/Resend `SPF`+`DKIM`+`DMARC`, Vercel Production env vars, Prod deploy & smoke checks (`742` URLs only) | **`BLOCKED_BY_EXTERNAL_DEPENDENCIES`** | `shirsathassociates.in` returns `Non-existent domain`; Vercel project/env & Resend sender `NOT_CONFIGURED`; `CRON_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `SEO_TOKEN_ENCRYPTION_KEY` unset; `0/10` live smoke checks executed. |
| **Gate 4 — Legal Content Adjudication & Publication** | Adjudicate `13` pending findings & review `8` held Phase 9.2 EN/MR drafts via `/admin/seo/drafts/[draftId]` | **`BLOCKED_PENDING_ADVOCATE_AND_OWNER_ADJUDICATION`** | `13/13` findings remain `PENDING`; `P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS` & `P9_2-EXP-MARATHI-GLOSSARY` parity blockers active; `8/8` drafts stay `noindex` and off-sitemap (`742` URLs fixed). |

---

## 2. Human Authorization & Execution Order

1. **Step 1 (Unlocked Now — Gate 1):** Firm Owner & Engineering Owner authorize `git push origin main` (see exact commands in [PHASE_20_GIT_RELEASE_VERIFICATION.md](./PHASE_20_GIT_RELEASE_VERIFICATION.md)).
2. **Step 2 (Separate Authorization — Gate 2):** DBA & Firm Owner verify live Supabase PITR/backup + SHA-256 migration baseline and apply unapplied migrations `001`–`007` cleanly + provision separate non-author `owner` & `reviewer` accounts ([PHASE_20_SUPABASE_MIGRATION_SAFETY.md](./PHASE_20_SUPABASE_MIGRATION_SAFETY.md)).
3. **Step 3 (Separate Authorization — Gate 3):** Owner configures domain DNS, Resend SPF/DKIM/DMARC, Production env vars ([PHASE_20_ENVIRONMENT_MATRIX.md](./PHASE_20_ENVIRONMENT_MATRIX.md)), deploys `742`-URL public site to Vercel ([PHASE_20_DEPLOYMENT_RUNBOOK.md](./PHASE_20_DEPLOYMENT_RUNBOOK.md)), and records live results across all `10` checks in [PHASE_20_PRODUCTION_SMOKE_TESTS.md](./PHASE_20_PRODUCTION_SMOKE_TESTS.md).
4. **Step 4 (Separate Legal Workflow — Gate 4):** Reviewing Advocate and Firm Owner independently adjudicate all `13` findings inside `/admin/seo/drafts/[draftId]`; only after code remediation, `8/8` parity pass, and fresh dual sign-off on the new content hash may any preview leave `noindex` ([PHASE_20_LEGAL_PUBLICATION_GATES.md](./PHASE_20_LEGAL_PUBLICATION_GATES.md)).

---

## 3. Unassigned Approval Ledger *(Zero Fabricated Approvals)*

| Authority Role | Authorization Scope | Identity | Status | Date |
|---|---|---|---|---|
| **Firm Owner** | Gates 1, 2, 3, and 4 (Owner decisions) | `UNASSIGNED_PENDING` | `PENDING_OWNER_AUTHORIZATION` | `—` |
| **Database Operator / DBA** | Gate 2 (Backup, checksums, ordered SQL `001`–`007`) | `UNASSIGNED_PENDING` | `PENDING_AUTHORIZATION` | `—` |
| **Deployment Operator** | Gate 3 (DNS, Vercel env vars, Production deploy & smoke tests) | `UNASSIGNED_PENDING` | `PENDING_AUTHORIZATION` | `—` |
| **Reviewing Advocate** | Gate 4 (Statutory & Marathi accuracy across `13` pending findings) | `UNASSIGNED_PENDING` | `PENDING_ADVOCATE_REVIEW` | `—` |
