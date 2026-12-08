# Phase 18 — Baseline Verification Report

**Project:** Shirsath & Associates (`https://shirsathassociates.in`)  
**Phase:** 18 — Database Migration Validation & Advocate Review Readiness  
**Audit Date:** `2026-12-08` (IST)  

---

## 1. Git & Repository Baseline

| Check | Exact Observed State | Verification Notes |
|---|---|---|
| **Branch & HEAD** | `main` at `0a672d2` (`feat(legal-governance): add phase 17 adjudication workflow, semantic parity checks, migration, and gates`) | Verified via `git log -n 3 --oneline` and `git show --stat 0a672d2` (`17` files changed, `2914+`, `6-`). |
| **Remote Sync State** | `0  0` (`git rev-list --left-right --count HEAD...origin/main`) | Prompt referenced prior baseline `9ceed47` prior to explicit user `"push code"` execution; `0a672d2` was pushed cleanly to `origin/main` before Phase 18 began. All Phase 18 work stays **local-only** (not pushed). |
| **Working Tree Pre-Edit** | Clean (`0` uncommitted or untracked changes) | Verified via `git status --short`. |
| **Migration Inventory Pre-Edit** | `6` ordered SQL files (`202612010001` through `202612080001`) | All additive, non-destructive PostgreSQL migrations; `202612080001` (`P16-WFL-002`) has **NOT** been executed against production Supabase. |
| **Authentication & Role Model** | `@supabase/ssr` cookie session (`createClient().auth.getUser()`) -> server-only allowlist lookup in `public.seo_admin_users` via `service_role` | Roles: `owner`, `admin`, `analyst`, `reviewer`. Admin layout (`/admin/seo*`) and API routes fail closed (`307 -> /admin/login` or `401/403/503`). |
| **Bilingual Drafts & Sitemap Lock** | `8` previews (`2` new drafts + `6` enrichments) non-indexable (`noindex, nofollow`); `13` legal/parity findings `PENDING`; `742`-URL public sitemap (`371` EN + `371` MR) | Confirmed live SEO parity checks and zero fabricated approvals. |

---

## 2. Phase 18 Pre-Implementation Gap Analysis

Inspection prior to Phase 18 remediation identified three concrete gaps to address locally:

1. **Function Execute Hardening & Non-Atomic Multi-Call Writes:** `202612080001` lacked explicit `REVOKE ALL ON FUNCTION public.prevent_finding_adjudication_history_mutation() FROM PUBLIC, anon, authenticated`, lacked an append-only `seo_bilingual_workflow_history` table, and `app/api/seo/expansion/adjudication/route.ts` performed separate PostgREST upsert/insert calls without single-transaction DB row locking (`SELECT ... FOR UPDATE`), risking partial state on mid-request failure.
2. **Server-Side Auth Identity Hardening & Request Caps:** `lib/seo-intelligence/auth.ts` allowed `.or(auth_user_id.eq..., email.eq...)` fallback even if `auth_user_id` on `seo_admin_users` was already bound to another Supabase auth user UID, and `/api/seo/expansion/adjudication` lacked explicit `Content-Type` (`415`), byte-size (`413`), and per-actor rate-limiting (`429`) guards.
3. **Interactive Accessible Reviewer Workbench (`Section 6`):** `/admin/seo/drafts/[draftId]` displayed side-by-side EN/MR previews cleanly, but did not yet render finding-level cards (`existingWording` vs `proposedWording`, statutory source, content hash, Advocate/Owner status tracks, decision form without premature publish trigger) for authorized reviewers.
