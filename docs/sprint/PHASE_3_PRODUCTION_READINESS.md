# Shirsath & Associates — Phase 3 Production Readiness Assessment

**Date:** `2026-12-13` (IST)  
**Repository:** `F:\Chandansite`  
**Branch / Baseline Commit:** `main` @ `b9b927be9f9b569987ecd766624b6690afa007a1` (`b9b927b`)  
**Assessment Mode:** Strictly Read-Only (zero code/config changes, zero Git stage/commit/push, zero deployments, zero live DB migrations, zero real emails, zero secret values printed or reused)

---

## 1. Executive Decision: **NO-GO FOR IMMEDIATE PRODUCTION CUTOVER** *(Engineering Ready for `742`-URL Public Site; Blocked on External Secrets, DNS/Email Verification, Production DB Migrations & Git Push Authorization)*

After Admin Panel removal, API regression review, and Phase 2 backend security hardening (`NC-06`, `NC-07`, `NC-08`), the **application codebase, local production Next.js build (`781/781` static pages), test suites (`58/58` Vitest files / `274/274` tests + Playwright `74 passed`), and `7/7` automated SEO/compliance/mapping audits are `PASS`**.

However, live production deployment is **`NO-GO` (`BLOCKED`)** until the owner authorizes and completes the mandatory external infrastructure & governance prerequisites below—principally **revoking and rotating the compromised Resend key**, configuring a **verified non-sandbox sender on `shirsathassociates.in` with SPF/DKIM/DMARC**, provisioning **Supabase production migrations `001`–`007` + service-role/PITR**, setting **Vercel production environment variables & DNS/`www` redirect**, and authorizing **Git commit & push** of the uncommitted Admin removal and Phase 2 security hardening changes.

### Status Classification Legend
- **`PASS`** — Independently verified on disk, in test suites, in production build, or against local `next start`.
- **`BLOCKED`** — Cannot go live without explicit owner authorization and external infrastructure/key/approval action.
- **`FAIL`** — Technical or configuration defect identified locally that fails production standards until fixed/replaced.
- **`NOT VERIFIED`** — External hosted state unavailable for read-only local inspection (e.g., remote Supabase hosted tables/PITR, Cloudflare/Vercel WAF, live DNS propagation, live indexing).

---

## 2. Application Readiness

| Check | Status | Evidence & Commands Used | Files / Surfaces Inspected | Notes / Risks |
|---|---|---|---|---|
| **Public EN & Marathi Routes** | **`PASS`** | Live `next start` (`127.0.0.1:3205` via `audit_phase3_readiness.mjs`) returned `200` on all `18/18` representative EN/MR routes; production build generated `781/781` SSG pages; `audit:seo-production` crawled `742/742` pages cleanly. | [`lib/constants.ts`](../../lib/constants.ts), `.next` build output | Single office (Pimpalner 424306) & 4-district model intact. |
| **Mobile & Desktop Responsive Behavior** | **`PASS`** | Playwright E2E `npx playwright test --workers=2 --reporter=list`: `74 passed`, `46 skipped` (viewport-specific project guards), `0 failed`; `audit:service-location` & `audit:final` reported `responsiveOverflowCount: 0`. | [`tests/e2e/site.spec.ts`](../../tests/e2e/site.spec.ts), [`tests/e2e/accessibility.spec.ts`](../../tests/e2e/accessibility.spec.ts) | Verified across `320px`, `360px`, `390px`, `768px`, `1280px`, `1440px`. |
| **Contact Validation & Error Handling (Local Code)** | **`PASS`** | [`tests/integration/contact-api.test.ts`](../../tests/integration/contact-api.test.ts) (`10/10`), [`tests/unit/contact-reliability.test.ts`](../../tests/unit/contact-reliability.test.ts) (`6/6`), live HTTP probes (`415` non-JSON, `403` cross-origin, `400` invalid payload). | [`app/api/contact/route.ts`](../../app/api/contact/route.ts), [`lib/validation.ts`](../../lib/validation.ts), [`lib/rate-limit.ts`](../../lib/rate-limit.ts) | Enforces `16 KiB` cap, Origin CSRF, Zod v4 EN/MR validation, honeypot, and DB-first persistence preserving enquiries on email failure. In-memory rate limit (`5` req / `600s` per IP) resets on serverless cold starts. |
| **SEO Metadata, Canonicals & Hreflang** | **`PASS`** | `audit_phase3_readiness.mjs` (`allHaveCanonicalHttps: true`, `allHaveHreflang: true`, `allHaveJsonLd: true`, `zeroPublicNoindex: true`); `audit:seo-production` & `audit:seo-content`: `0` missing/mismatched canonicals, `0` hreflang errors across `742` URLs. | [`app/robots.ts`](../../app/robots.ts), [`lib/constants.ts`](../../lib/constants.ts) | Canonicals point strictly to `https://shirsathassociates.in` (unprefixed EN, `/mr` Marathi). |
| **Sitemap, `robots.txt`, `llms.txt`, `llms-full.txt`** | **`PASS`** | Live `/sitemap.xml` = `200` (`742` `<loc>` entries, `100%` `https://shirsathassociates.in`, `0` `/admin` or drafts); `/robots.txt` = `200`; `/llms.txt` & `/llms-full.txt` = `200` (`0` legacy domain hits, `0` `/admin` hits, verified email `shirsathassociates@gmail.com`). | [`app/sitemap.ts`](../../app/sitemap.ts), [`lib/seo/sitemap-inventory.ts`](../../lib/seo/sitemap-inventory.ts), [`public/llms.txt`](../../public/llms.txt), `public/llms-full.txt` | Authoritative `742`-URL public scope unchanged. |
| **404 & Error Boundaries** | **`PASS`** | Unknown route `/does-not-exist-phase3-probe` returned `404` (`noindex`, zero `<link rel="canonical">`); `/about/` & `/en/about` -> single-hop `308`; `audit:seo-content` verified `20/20` withheld `404`s; `audit:final` verified `8/8` dummy `404`s. | [`app/global-not-found.tsx`](../../app/global-not-found.tsx), [`app/[locale]/not-found.tsx`](../../app/[locale]/not-found.tsx), [`app/[locale]/error.tsx`](../../app/[locale]/error.tsx), [`app/global-error.tsx`](../../app/global-error.tsx), [`proxy.ts`](../../proxy.ts) | Custom bilingual 404 & global error boundaries emit noindex metadata and avoid exposing raw error traces. |
| **Admin UI Removed & Protected APIs Hardened** | **`PASS`** | Build tree has `0` `/admin*` pages; `/admin`, `/admin/login`, `/admin/seo`, `/admin/seo/drafts` return HTML `404 noindex, nofollow, no-store` even with forged cookies; `25/25` Admin/OAuth routes disabled `503` post-auth (`admin-panel-removal.test.ts` `3/3`); Phase 2 hardened retained routes pass (`phase2-backend-hardening.test.ts` `6/6`). | [`proxy.ts`](../../proxy.ts), [`lib/seo-intelligence/auth.ts`](../../lib/seo-intelligence/auth.ts), `tests/unit/admin-panel-removal.test.ts`, [`tests/unit/phase2-backend-hardening.test.ts`](../../tests/unit/phase2-backend-hardening.test.ts) | `0` private SEO metrics or draft legal texts leaked on public routes. |

---

## 3. Supabase Readiness

All seven additive SQL migrations in `supabase/migrations/` were inspected directly and hashed (`Get-FileHash -Algorithm SHA256`):

| Order | Migration Filename | SHA-256 Checksum | Dependencies & Purpose | Status |
|---:|---|---|---|---|
| `1` | `202612010001_contact_enquiry_consent.sql` | `32edfa418c8b5042994a23b9cbd6627281418ab6ea10538dd081c20cdab6d2e0` | Base contact PII tables (`clients`, `enquiry_reference_counters`, `enquiries`, `consent_events`, `interaction_events`), `submit_website_enquiry()`, immutable consent trigger, strict RLS. | **`PASS` (SQL/PG19)** / **`BLOCKED` (Prod DB)** |
| `2` | `202612060001_seo_command_center.sql` | `549c0e143db81bb8120d70f8005255150a1fe2313a1aac6df7860cc1533d44ca` | `seo_admin_users`, providers, inventory, observations, worker runs, `seo_audit_logs` immutability trigger, RLS. | **`PASS` (SQL/PG19)** / **`BLOCKED` (Prod DB)** |
| `3` | `202612060002_seo_growth_engine.sql` | `fa01531e63079cd526fc2a1e68756b078e1b17ee3a6358efd0c7ffebd6c95e05` | Depends on #2; source verifications, link recs, diffs, publications, rollback snapshots, impact, RLS. | **`PASS` (SQL/PG19)** / **`BLOCKED` (Prod DB)** |
| `4` | `202612060003_seo_digital_authority.sql` | `02141c500baeebe1491d46dee08a5ff6750147276ab4099f174c111af6655e8c` | Depends on #2, #3; entity graph nodes/edges, mentions, NAP listings, backlinks, external review actions, RLS. | **`PASS` (SQL/PG19)** / **`BLOCKED` (Prod DB)** |
| `5` | `202612070001_search_research_expansion.sql` | `5b515bff13f64eef36e754d2ba0b5a6f44979342c3e0e68dc6281ea1ef91843e` | Depends on #2; research workbook import batches, location reconciliations, expansion opportunities, RLS. | **`PASS` (SQL/PG19)** / **`BLOCKED` (Prod DB)** |
| `6` | `202612080001_bilingual_adjudication_and_workflow.sql` | `54519ee9f55caf1c488812db1aa9fbe74847cf7efdeadbcce7741f0c96cba537` | Depends on #2, #5; `seo_bilingual_draft_workflows`, `seo_legal_finding_adjudications`, append-only history & trigger, RLS. | **`PASS` (SQL/PG19)** / **`BLOCKED` (Prod DB)** |
| `7` | `202612080002_adjudication_transactions_and_locks.sql` | `e51ca2fb7b415d1e2c92cbadbd7c64184df0f2a3783ebf2bfd4bf9b30ce203ee` | Depends on #2, #6; `seo_bilingual_workflow_history`, transactional `SECURITY DEFINER` RPCs with `FOR UPDATE` locks, `service_role` execute-only grants. | **`PASS` (SQL/PG19)** / **`BLOCKED` (Prod DB)** |

| Supabase Area | Status | Details & Evidence |
|---|---|---|
| **Idempotency & Local PG 19 Execution** | **`PASS`** | All tables use `CREATE TABLE IF NOT EXISTS`, triggers use `DROP TRIGGER IF EXISTS ... CREATE TRIGGER`, functions use `CREATE OR REPLACE FUNCTION`, seed rows use `ON CONFLICT (code) DO NOTHING`. Validated clean & idempotent in `tests/unit/phase18-disposable-postgres.test.ts` (`10777ms`). |
| **RLS Policies & `service_role` Isolation** | **`PASS`** | Every PII and SEO table executes `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`, `REVOKE ALL ... FROM PUBLIC, anon, authenticated`, and `GRANT ALL ... TO service_role`. Both `SECURITY DEFINER` RPCs set `search_path = ''` and restrict execution strictly to `service_role`. |
| **Audit Log Integrity** | **`PASS`** | Immutable `BEFORE UPDATE OR DELETE` triggers enforce append-only history on `consent_events`, `seo_audit_logs`, `seo_legal_finding_adjudication_history`, and `seo_bilingual_workflow_history`. |
| **Legal Publication Safeguards in DB** | **`PASS`** | CHECK constraints prevent `is_public_indexable = true` or `in_sitemap = true` unless `current_state = 'PUBLISHED'`; distinct reviewer/owner constraint (`advocate_reviewer_user_id <> owner_reviewer_user_id`) and `rpc_transition_bilingual_draft_workflow` `UNRESOLVED_LEGAL_FINDINGS` block premature promotion. |
| **Production Migration State & `SUPABASE_SERVICE_ROLE_KEY`** | **`BLOCKED`** | `SUPABASE_SERVICE_ROLE_KEY` is unset locally (`len: 0`); live `/api/ready` returns `503 degraded` (`databasePersistence: unconfigured`). Hosted production project schema state is **`NOT VERIFIED`** and awaits authorized migration execution. |
| **Owner / Reviewer Account Provisioning** | **`BLOCKED`** | Migrations do not seed `seo_admin_users` rows. Live owner/reviewer accounts must be explicitly provisioned in production Supabase Auth + `seo_admin_users` (separate `owner` and `reviewer` accounts) prior to any authenticated API use. |
| **Production Backup / PITR Prerequisites** | **`NOT VERIFIED` / `BLOCKED`** | Cannot inspect hosted Supabase plan/Point-in-Time Recovery settings locally. Mandatory pre-migration backup/snapshot required before running SQL `001`–`007` against production. |

---

## 4. Email Readiness (Resend)

| Check | Status | Details & Evidence | External Action Required |
|---|---|---|---|
| **Recipient (`CONTACT_EMAIL`)** | **`PASS`** | Verified as `shirsathassociates@gmail.com` across `.env.example`, `.env.local`, [`lib/office.ts`](../../lib/office.ts), and `public/llms.txt`. | Confirm recipient mailbox access & monitor delivery post-cutover. |
| **Sender Configuration (`CONTACT_FROM_EMAIL`)** | **`FAIL` (Local Env) / `BLOCKED` (Prod)** | Code (`lib/email.ts:79-89`) correctly rejects freemail senders (`gmail.com`, `yahoo.com`, etc.). However, `.env.local` currently uses Resend's sandbox address **`Shirsath & Associates <onboarding@resend.dev>`** — unsuited for sending public visitor acknowledgements (`clientEmail`) in production. | Provision verified custom sender (e.g., `Shirsath & Associates <no-reply@shirsathassociates.in>`) in Vercel Production after domain verification. |
| **Compromised Resend API Key Rotation** | **`BLOCKED`** *(Mandatory Release Blocker)* | `RESEND_API_KEY` is populated in `.env.local` (`len: 36`, `startsWithResendPrefix: true`), matching the credential previously exposed in conversation text. Zero Resend literals appear in tracked application source files (`git ls-files`). | **Revoke** the exposed key immediately in Resend Dashboard, generate a fresh production API key, and store it solely in Vercel Production env vars. |
| **SPF, DKIM & DMARC DNS Records** | **`BLOCKED` / `NOT VERIFIED`** | No local DNS/domain verification exists for `shirsathassociates.in` sending via Resend. | Add Resend DKIM TXT/CNAME records, SPF include/record, and DMARC policy on `shirsathassociates.in` DNS; verify "Verified" status in Resend before setting `CONTACT_FROM_EMAIL`. |
| **Email Timeout, Sanitization, Error Tracking & Rate Limits** | **`PASS`** | [`lib/email.ts`](../../lib/email.ts) enforces `10,000ms` abort timeouts, HTML React Email escaping, separate `officeEmail`/`clientEmail` delivery tracking (`EMAIL_PARTIAL` without losing persisted DB enquiries), and IP rate limits (`5` requests / `10m` per instance). | Account for serverless per-instance rate-limit memory (or configure `CONTACT_RATE_LIMIT_*` / Vercel WAF throttling if burst traffic is expected). |

---

## 5. Vercel & Domain Readiness

| Check | Status | Observed Configuration / Evidence | Missing Action / Risk |
|---|---|---|---|
| **Build & Runtime Settings** | **`PASS`** | Next.js `16.4.6` webpack production build (`npx next build --webpack`) completes in `1m21s` (`781/781` SSG pages, `poweredByHeader: false`, `trailingSlash: false`). `git ls-files` has zero `.env*` secrets committed (`trackedDotEnvFiles: []`). | **Git blocker:** Uncommitted Admin removal + Phase 2 hardening changes on local `main` must be reviewed, committed, and pushed before Vercel builds the hardened release. |
| **Security Headers** | **`PASS`** | Live `next start` (`VERCEL_ENV=production`, `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in`) emits `Content-Security-Policy` (`object-src 'none'`, `frame-ancestors 'none'`, `upgrade-insecure-requests`), `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `Cache-Control: no-store, max-age=0` on `/api/*`. | Note: CSP retains `'unsafe-inline'` for scripts/styles required by Next.js/GTM hydration. |
| **Production Environment Variables** | **`BLOCKED` / `NOT VERIFIED`** | Local `.env.local` has `NEXT_PUBLIC_SITE_URL=http://localhost:3000`, `SUPABASE_SERVICE_ROLE_KEY` unset, `CRON_SECRET` unset, `SEO_TOKEN_ENCRYPTION_KEY` unset, GSC/Bing keys unset. Vercel dashboard env vars cannot be queried locally. | Configure Vercel Production env vars: `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in`, `NEXT_PUBLIC_ALLOW_INDEXING=true`, Supabase URL + Publishable + Service Role keys, rotated `RESEND_API_KEY`, verified `CONTACT_FROM_EMAIL`, `CONTACT_EMAIL=shirsathassociates@gmail.com`, `CRON_SECRET` (`>=16` chars). |
| **Apex Domain (`shirsathassociates.in`) & TLS** | **`BLOCKED` / `NOT VERIFIED`** | `getSiteUrl()` and HSTS/CSP assume HTTPS on `shirsathassociates.in`, but DNS records (`A` / `ALIAS`) and live TLS certificate issuance are external. | Bind `shirsathassociates.in` to Vercel project, configure DNS records, and verify Let's Encrypt TLS + HSTS response live. |
| **`www` Redirect Behavior** | **`BLOCKED` / `NOT VERIFIED`** | Inspecting [`proxy.ts`](../../proxy.ts) and [`next.config.ts`](../../next.config.ts) confirms **neither performs host-level `www.shirsathassociates.in` -> `shirsathassociates.in` redirect in application code**. | Must add `www.shirsathassociates.in` in Vercel Domains with `308`/`301` redirect to primary apex `shirsathassociates.in` + DNS `CNAME`. |
| **Cron Configuration (`vercel.json`)** | **`BLOCKED`** | [`vercel.json`](../../vercel.json) defines `10` cron endpoints under `/api/seo/cron/*` including non-zero minute schedules (`30 2 * * *`, `30 4 * * *`, `30 6 * * 1`). Local `.env.local` lacks `CRON_SECRET`. Live `next start` test with temporary `CRON_SECRET` proved `GET`/`POST` authenticate Bearer tokens cleanly and fail `503 CONFIGURATION_ERROR` only at DB absence. | Provision `CRON_SECRET` (`>=16` chars) in Vercel and verify Vercel plan tier supports 10 scheduled custom-minute cron jobs (Pro plan required vs Hobby limits). |

---

## 6. Search Engine & AI Discovery Readiness

| Check | Status | Details & Evidence |
|---|---|---|
| **Sitemap & Canonical URL Consistency** | **`PASS`** | `742/742` public URLs verified across `/sitemap.xml` and rendered HTML (`audit:seo-production`, `audit:mapping`, `audit:us12`, live HTTP probe). Zero trailing slashes, zero `/en/` canonicals. |
| **Robots Policy & AI Search vs Training Separation** | **`PASS`** | Live `/robots.txt` explicitly permits `*`, `Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, and `Applebot` on `/` while disallowing `/api/` and `/admin/`, separately from `AI_TRAINING_CRAWLERS` (`GPTBot`, `ClaudeBot`, `Claude-Web`, `Google-Extended`, `Applebot-Extended`). |
| **No Accidental `noindex` on Public Pages** | **`PASS`** | Live probe (`zeroPublicNoindex: true`), `audit:seo-production` (`unexpectedNoindex: 0`), and `isIndexingAllowed()` preview safeguard verified. |
| **CDN / WAF Bot Access Requirements** | **`NOT VERIFIED` / `BLOCKED`** | Vercel Attack Challenge Mode / Cloudflare WAF rules are external and cannot be inspected locally. Once deployed, confirm legitimate search/AI retrieval user-agents (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `Claude-SearchBot`, `Claude-User`) receive HTTP `200` without JS/CAPTCHA challenges. |
| **GSC & Bing Webmaster Verification Prerequisites** | **`BLOCKED` / `NOT VERIFIED`** | Domain ownership verification (DNS TXT/meta), sitemap submission, and live OAuth/API keys (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `BING_WEBMASTER_API_KEY`) are not configured; Admin OAuth UI routes remain intentionally disabled (`503`). Zero indexing or ranking claims are made. |

---

## 7. Legal & Content Readiness

| Check | Status | Evidence & Files Inspected | Notes |
|---|---|---|---|
| **Phase 9.2 Previews Remain Unpublished** | **`PASS`** | Direct inspection of [`lib/seo/phase9-2-bilingual-expansion.ts`](../../lib/seo/phase9-2-bilingual-expansion.ts) confirms all `8` previews (`2` drafts: `P9_2-DRAFT-WILLS-SUCCESSION`, `P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS`; `6` expansion blueprints: `P9_2-EXP-ANCESTRAL-PARTITION`, `P9_2-EXP-7-12-FERFAR`, `P9_2-EXP-AGRI-BOUNDARY`, `P9_2-EXP-CRIMINAL-FIR-BAIL`, `P9_2-EXP-CIVIL-JURISDICTION`, `P9_2-EXP-MARATHI-GLOSSARY`) have `0` `PUBLISHED` states, `0` `indexable: true`, and `0` sitemap entries. | Held previews are completely excluded from public build and sitemap. |
| **Phase 16–20 Findings Appropriately Gated** | **`PASS`** | [`docs/legal/PHASE_17_FINDING_ADJUDICATION_REGISTER.csv`](../legal/PHASE_17_FINDING_ADJUDICATION_REGISTER.csv) confirms all `13/13` legal & parity findings (`P16-LEG-001`..`012`, `P16-PAR-001`) are `PENDING` / `OPEN_FOR_ADVOCATE_REVIEW`, plus `2` mapping clarification items (`P16-MAP-001`, `P16-MAP-002`) in [`docs/legal/PHASE_16_CONTENT_ISSUE_REGISTER.csv`](../legal/PHASE_16_CONTENT_ISSUE_REGISTER.csv). DB CHECK constraints + RPCs enforce `UNRESOLVED_LEGAL_FINDINGS` lock. | Zero findings were silently modified or self-approved. |
| **Advocate & Owner Approvals Documented** | **`BLOCKED` (for held Phase 9.2 items)** | Zero Advocate or Owner signatures exist on the `13` pending findings or `8` Phase 9.2 previews (`UNASSIGNED_PENDING`). The existing **`742`** public URLs have already passed `audit:mapping`, `audit:court-hierarchy`, `audit:seo-content`, and Playwright `compliance.spec.ts`. | Do not publish any Phase 9.2 content without future human advocate + owner approval workflows. |

---

## 8. Validation Baseline Referenced (From Phase 2 Post-Edit Runs + Phase 3 Probe)

No source code, tests, configs, or migrations changed after Phase 2 verification. Summarized results:
- `npx next typegen` + `npm run typecheck`: **`PASS` (`0` errors)**
- `npm run lint`: **`PASS` (`0` errors, `0` warnings)**
- `npm run test`: **`PASS` (`58/58` files, `274/274` tests, `0` failed, `0` skipped, `23.14s`)** — includes PG 19 `phase18-disposable-postgres.test.ts` (`10777ms`) and `phase2-backend-hardening.test.ts` (`6/6`)
- `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in VERCEL_ENV=production npx next build --webpack`: **`PASS` (`781/781` SSG pages, `0` `/admin*` routes)**
- All `7/7` project audits (`audit:mapping`, `audit:service-location`, `audit:seo-content`, `audit:court-hierarchy`, `audit:seo-production`, `audit:us12`, `audit:final`): **`PASS` (`7/7`, `0` critical failures)**
- Playwright E2E (`npx playwright test --workers=2 --reporter=list`): **`PASS` (`74 passed`, `46 skipped`, `0` failed, `3.0m`)**
- Phase 3 read-only live HTTP & env audit (`audit_phase3_readiness.mjs`, executed `2026-12-13`): **`PASS` on all public HTTP/security-header/robots/sitemap/llms/404/admin-404 checks; identified `.env.local` sandbox sender, compromised Resend key, and missing prod secrets cleanly.**

---

## 9. Prioritized External Remediation Plan (Before Any Deployment)

| Priority | Blocker / Action | Owner | Verification Criterion |
|---:|---|---|---|
| **P0** | **Rotate Compromised Resend API Key** — Revoke the previously exposed `re_` key in Resend; generate a new production key and configure in Vercel Production only. | Firm Owner / Ops | Never reuse `.env.local` key; confirm single live test enquiry email arrives after cutover. |
| **P0** | **Verify `shirsathassociates.in` in Resend & Set Sender** — Configure SPF, DKIM, and DMARC DNS records; switch `CONTACT_FROM_EMAIL` away from sandbox `onboarding@resend.dev` to verified `<no-reply@shirsathassociates.in>`. | Firm Owner / DNS Admin | `isValidResendSenderAddress()` passes AND Resend domain shows `Verified`. |
| **P0** | **Stage, Commit & Push Authorized Local Changes** — Review current `main` changes (Admin removal + Phase 2 hardening + Sprint reports) and push authorized commits to `origin/main`. | Repository Owner | `git status` clean and `origin/main` updated before Vercel production build. |
| **P0** | **Supabase Backup/PITR & Ordered Migrations `001`–`007`** — Snapshot production DB, execute all 7 migrations in timestamp order, configure `SUPABASE_SERVICE_ROLE_KEY` in Vercel, verify `/api/ready` returns HTTP `200 ready`. | DB Operator / Owner | All `7` checksums match repository files; `/api/ready` `checks` show `configured` for both email and DB. |
| **P1** | **Vercel Environment Variables, Domain, TLS & `www` Redirect** — Set `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in`, `NEXT_PUBLIC_ALLOW_INDEXING=true`, `CRON_SECRET` (`>=16` chars); bind apex + `www` redirect (`308`) to `shirsathassociates.in`; verify Vercel plan compatibility for `vercel.json`'s 10 crons. | Deployment Operator | HTTPS `https://www.shirsathassociates.in` redirects 1-hop to `https://shirsathassociates.in` with valid TLS + HSTS; `/api/seo/cron/sync_inventory` authenticates with Bearer `CRON_SECRET`. |
| **P1** | **GSC, Bing & CDN/WAF Verification** — Verify domain ownership in GSC & Bing Webmaster, submit `https://shirsathassociates.in/sitemap.xml`, confirm `Googlebot`, `Bingbot`, `OAI-SearchBot`, `Claude-SearchBot`, `Claude-User` receive HTTP `200` unchallenged. | SEO / Owner | Zero WAF challenges blocking search crawlers; live sitemap ingestion confirmed. |
| **P2** | **Optional Post-Launch Provisioning (`seo_admin_users` / Legal Adjudication)** — Keep `app/admin/**` disabled and all `8` Phase 9.2 previews unpublished until distinct `owner` and `reviewer` accounts are provisioned and human approvals complete `13/13` findings. | Advocates & Firm Owner | Required only when reintroducing Admin UI or adjudicating held drafts. |

---

## 10. Final Recommendation

**Final Decision:** **`NO-GO FOR IMMEDIATE PRODUCTION DEPLOYMENT (READY FOR AUTHORIZED RELEASE SEQUENCE ONLY AFTER P0/P1 BLOCKERS ABOVE ARE RESOLVED)`**

No application code or architecture defects block public deployment of the `742`-URL Shirsath & Associates website (`0` Admin UI routes remain, `NC-06`/`NC-07`/`NC-08` are hardened and tested). Production release remains blocked strictly by external credential rotation, Resend domain DNS verification, production Supabase migrations & secret provisioning, Vercel domain/`www` configuration, and owner authorization to commit/push the hardened local workspace.
