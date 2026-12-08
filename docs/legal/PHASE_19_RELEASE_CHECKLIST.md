# Phase 19 — Controlled Production Release Checklist & Sign-Off Gates

**Strict Separation Rule:** Authorizations are independent. Approval of one gate **never** implies approval of another gate (`Git Push != DB Migration != Production Deployment != Legal Content Publication`).

---

## Gate 1 — Git Push Authorization (`main`: `0a672d2` -> Phase 19 Local HEAD)
- [ ] Confirm clean local Git history, zero tracked `.env*` secrets, and post-edit regression `PASS` (`PHASE_19_GIT_RELEASE_AUDIT.md`).
- [ ] Obtain explicit **Engineering Owner** + **Firm Owner** authorization to execute `git push origin main` (without `--force`).

## Gate 2 — Production Database Migration Authorization (`pdsszcbepiqfhdpdjzln`)
- [ ] Confirm Gate 1 complete (or code branch synced) and Supabase Dashboard **PITR / manual pre-migration snapshot** verified (`PHASE_19_MIGRATION_EXECUTION_PLAN.md`).
- [ ] Inspect live remote tables & `supabase_migrations.schema_migrations` first (`ON_ERROR_STOP=1` planned).
- [ ] Obtain explicit **Database Operator** + **Firm Owner** authorization to execute migrations `202612010001` through `202612080002` in timestamp order.
- [ ] Run post-migration SQL check (`49` tables, `49` RLS enabled, `0` `anon`/`authenticated`/`PUBLIC` privileges, RPC privilege check) and provision distinct `owner` & `reviewer` rows in `seo_admin_users` (`PHASE_19_AUTHORIZATION_READINESS.md`).

## Gate 3 — Production Infrastructure & Vercel Deployment Authorization (`https://shirsathassociates.in`)
- [ ] Confirm DNS `A`/ALIAS, `www` CNAME, Resend SPF/DKIM/DMARC, and GSC TXT configured (`PHASE_19_EXTERNAL_DEPENDENCIES.md`).
- [ ] Configure Vercel Project Link (`Shirsath-And-Advocates`, Node `22.x`), verify ALL Production & Preview env vars (`NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in`, `SUPABASE_SERVICE_ROLE_KEY`, verified `@shirsathassociates.in` `CONTACT_FROM_EMAIL`, `CONTACT_EMAIL`, `CRON_SECRET`, `SEO_TOKEN_ENCRYPTION_KEY`) (`PHASE_19_PRODUCTION_ENVIRONMENT_MATRIX.md`).
- [ ] Obtain explicit **Deployment Operator** + **Firm Owner** authorization to run production deployment.
- [ ] Run post-deploy smoke checks (`/api/ready === 200`, `https://www.` -> apex `308`, `/sitemap.xml` = `742` URLs, `/admin/seo/drafts` -> `307`, `/contact` controlled DB + email test).

## Gate 4 — Legal Content Publication Authorization (Held Drafts & Enrichments)
- [ ] Confirm Gates 1–3 operational and authorized reviewers provisioned cleanly.
- [ ] **Reviewing Advocate** adjudicates all `13` pending findings (`P16-LEG-001`–`012`, `P16-PAR-001`) via `/admin/seo/drafts/[draftId]` with exact approved EN/MR wording (`PHASE_18_REVIEWER_UX_REPORT.md`).
- [ ] Distinct **Firm Owner** confirms all `13` findings cleanly.
- [ ] Approved wording edits applied to code -> semantic parity passes `8 / 8` -> `REMEDIATION_APPLIED` verified -> dual Advocate + Owner approvals re-recorded on new revision hash + `explicitConfirmation: true` across all `7` preconditions before any draft ever transitions to `PUBLISHED`.

---

## Formal Human Sign-Off Ledger (Unassigned — Zero Fabricated Approvals)

| Role | Scope Authorized | Signer Name / Identity | Status | Timestamp |
|---|---|---|---|---|
| **Engineering Owner** | Gate 1 (Git hygiene & local QA) | `UNASSIGNED_PENDING` | `PENDING_SIGN_OFF` | `—` |
| **Database Operator** | Gate 2 (Backup + ordered SQL migrations) | `UNASSIGNED_PENDING` | `PENDING_SIGN_OFF` | `—` |
| **Deployment Operator** | Gate 3 (DNS, Vercel env, prod deploy) | `UNASSIGNED_PENDING` | `PENDING_SIGN_OFF` | `—` |
| **Reviewing Advocate** | Gate 4a (Legal accuracy & EN/MR adjudication) | `UNASSIGNED_PENDING` | `PENDING_SIGN_OFF` | `—` |
| **Firm Owner** | Gates 1, 2, 3 & 4b (Final release & publication authority) | `UNASSIGNED_PENDING` | `PENDING_SIGN_OFF` | `—` |
