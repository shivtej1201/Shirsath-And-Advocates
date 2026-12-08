# Phase 20 — Vercel Production Deployment Runbook

**Target Canonical Domain:** `https://shirsathassociates.in`  
**Execution Status:** **READY AS RUNBOOK ONLY (`NOT_EXECUTED` — awaiting Git Push, Supabase DB, DNS, and Vercel Production authorizations)**  
**Local Project State:** `.vercel/` absent locally; `vercel` CLI absent locally; zero deployment triggered.

---

## 1. Vercel Project Configuration & Build Contract

| Setting | Required Production Value | Source / Rationale |
|---|---|---|
| **Git Repository** | `shivtej1201/Shirsath-And-Advocates` (`main`) | Remote checked in [PHASE_20_GIT_RELEASE_VERIFICATION.md](./PHASE_20_GIT_RELEASE_VERIFICATION.md) |
| **Framework Preset** | `Next.js` (`next` `^16.4.6`) | [package.json](../../../package.json) |
| **Node.js Runtime** | Pin `22.x` in Vercel Project Settings | Aligned with Phase 19 deployment plan |
| **Install Command** | `npm ci` | Deterministic lockfile install |
| **Build Command** | `npx next build --webpack` *(or validated `npm run build` with webpack)* | Matches local Phase 19/20 verified build (`webpack` verified cleanly; see [next.config.ts](../../../next.config.ts)) |
| **Output Directory** | `.next` (Vercel Next.js default) | Standard Next.js App Router deployment |
| **Trailing Slash / Normalization** | `trailingSlash: false`, `skipTrailingSlashRedirect: true`, `skipProxyUrlNormalize: true`, `poweredByHeader: false` | Enforced in [next.config.ts](../../../next.config.ts) & [proxy.ts](../../../proxy.ts) |
| **Preview Indexability Guard** | `NEXT_PUBLIC_ALLOW_INDEXING=false` on Vercel Preview (`VERCEL_ENV=preview` also forces noindex in code) | Prevents search indexation of preview URLs |
| **Production Canonical Origin** | `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in` + `NEXT_PUBLIC_ALLOW_INDEXING=true` | Required **prior** to Production build so generated sitemaps & metadata emit apex origin |

---

## 2. Redirects, Headers & Generated Machine Endpoints

1. **Domain Redirect Normalization (`308`):**
   - Configure `shirsathassociates.in` as Primary Domain in Vercel Project Domains, with `www.shirsathassociates.in` issuing single-hop `308` permanent redirect to `https://shirsathassociates.in`.
   - [proxy.ts](../../../proxy.ts) enforces single-hop `308` redirects for legacy `/en/*`, trailing slashes (non-root), and `/advocate` -> `/advocates/chandan-d-shirsath`.
2. **Transport & Security Headers ([next.config.ts](../../../next.config.ts)):**
   - When `NEXT_PUBLIC_SITE_URL` begins with `https://` and non-dev mode runs, Next emits:
     - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
     - `Content-Security-Policy` including `upgrade-insecure-requests`
   - `/api/ready`, `/api/health`, `/api/seo/*`, and `/admin/*` emit `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store, max-age=0`.
3. **Generated Hostname-Locked Outputs ([app/sitemap.ts](../../../app/sitemap.ts), [app/robots.ts](../../../app/robots.ts)):**
   - `/sitemap.xml`: `742` URLs (`371` EN + `371` MR), zero `/admin/*` or withheld Phase 9.2 draft URLs.
   - `/robots.txt`: allows `/`, disallows `/api/` and `/admin/`, declares `Sitemap: https://shirsathassociates.in/sitemap.xml`.
   - `/llms.txt` (`214` unique URLs) and `/llms-full.txt` (`278` unique URLs): all `https://shirsathassociates.in/...` with zero `localhost` or `.vercel.app`.

---

## 3. Vercel Cron Endpoints (`vercel.json`)

[vercel.json](../../../vercel.json) registers **`10` Cron jobs** targeting `/api/seo/cron/[job]`:
- `sync_inventory`, `gsc_sync`, `bing_sync`, `url_inspection_batch`, `ranking_snapshot`, `technical_audit`, `cannibalization_detect`, `authority_brand_monitor`, `authority_source_freshness`, `authority_monthly_digest`

**Deployment Operator Requirements:**
1. Confirm active Vercel plan tier supports `10` Cron jobs before linking/deploying (otherwise plan limits will reject deployment).
2. Configure `CRON_SECRET` (`>= 16` chars, `32+` random bytes recommended) in Vercel Production env vars so Vercel Cron invocations pass `Authorization: Bearer <CRON_SECRET>` (`verifyCronSecret` SHA-256 `timingSafeEqual`).
3. Keep GSC & Bing provider sync credentials unconfigured or post-launch until domain ownership and `SEO_TOKEN_ENCRYPTION_KEY` are verified cleanly.

---

## 4. Ordered Deployment & Rollback Sequence

### Pre-Deploy Sequence (Requires Explicit Authorizations)
1. Confirm Gate 1 (`git push origin main`) is authorized and pushed cleanly.
2. Confirm Gate 2 (Supabase PITR/snapshot + ordered SQL migrations `001`–`007` + initial `owner` & `reviewer` allowlist) is completed cleanly.
3. Confirm [PHASE_20_DNS_AND_EMAIL_CHECKLIST.md](./PHASE_20_DNS_AND_EMAIL_CHECKLIST.md) DNS & Resend prerequisites and ALL Production env vars in [PHASE_20_ENVIRONMENT_MATRIX.md](./PHASE_20_ENVIRONMENT_MATRIX.md) are set in Vercel Production scope.
4. Trigger initial Vercel Production deployment (`main`) and wait for TLS certificate provisioning.
5. Execute every check in [PHASE_20_PRODUCTION_SMOKE_TESTS.md](./PHASE_20_PRODUCTION_SMOKE_TESTS.md) before announcing launch.

### Rollback Procedure
- **Application Rollback (Zero DB Schema Change):** In Vercel Dashboard -> Project -> **Deployments**, locate the previous last-known-good Production deployment and select **Promote to Production** (`vercel rollback`), OR temporarily set `NEXT_PUBLIC_ALLOW_INDEXING=false` and redeploy if an emergency indexation freeze is needed.
- **Database Rollback:** Covered exclusively in [PHASE_20_SUPABASE_MIGRATION_SAFETY.md](./PHASE_20_SUPABASE_MIGRATION_SAFETY.md) (restore pre-migration Supabase PITR/snapshot first if migration failure occurs).
