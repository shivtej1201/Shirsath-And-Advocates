# Phase 15 — Production Deployment Platform Runbook

**Project:** Shirsath & Associates  
**Repository Remote (`origin`):** `https://github.com/shivtej1201/Shirsath-And-Advocates.git` *(note prompt naming `Shirsath-And-Associates`; do not rename remote without authorization)*  
**Target Branch:** `main`  
**Canonical Production Origin:** `https://shirsathassociates.in`

---

## 1. Current Hosting & Platform Inspection Status

| Item | Inspected State | Status |
|---|---|---|
| Vercel config file (`vercel.json`) | Present in repo root (`$schema`, `10` cron definitions targeting `/api/seo/cron/[job]`) | `CONFIGURED` (Repo) |
| Local `.vercel/` project link | Absent (`Test-Path .vercel` -> `False`) | `MISSING` |
| `vercel` CLI / MCP Plugin | `vercel` CLI not installed; `vercel-plugin` MCP not signed in (`list_plugin_accounts`) | `NOT_VERIFIABLE` |
| Live Hosting / Preview / Prod URLs | `shirsathassociates.in` DNS `Non-existent domain`; zero deployment executed | `MISSING` / `NOT_VERIFIABLE` |
| Node.js Runtime Version | Verified locally on `v22.17.1` (no `.nvmrc` / `package.json` `engines` pin) | `CONFIGURED` (Local) — pin `22.x` in Vercel Project Settings |

*(Do not create a new Vercel project or connect accounts automatically without explicit Owner authorization.)*

---

## 2. Production vs Preview Environment Separation

- **Production Scope (`VERCEL_ENV=production` on `main`):**
  - `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in`
  - `NEXT_PUBLIC_ALLOW_INDEXING=true`
  - Enables `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`, CSP `upgrade-insecure-requests`, canonical tags on `https://shirsathassociates.in`, `robots.txt` allowlist + `Sitemap: https://shirsathassociates.in/sitemap.xml`, and `sitemap.xml` (`742` URLs).
- **Preview Scope (`VERCEL_ENV=preview` on PRs / feature branches):**
  - `lib/constants.ts` `isIndexingAllowed()` automatically evaluates `false` when `VERCEL_ENV === 'preview'`!
  - `app/robots.ts` emits `Disallow: /`, `proxy.ts` adds `X-Robots-Tag: noindex, nofollow`, `buildPageMetadata()` emits `robots: noindex, nofollow`, and `lib/seo/llms-manifests.ts` refuses manifest generation.
  - Still set `NEXT_PUBLIC_ALLOW_INDEXING=false` explicitly on Vercel Preview env as defense-in-depth, and omit/do not point Google/Bing OAuth prod redirect URI at arbitrary preview URLs.

---

## 3. Production Environment Variable Audit (Zero Secrets Printed)

| Variable | Classification (Local / Live Scope) | Required Scope | Verification & Notes |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | **Local: `INVALID` (`http://localhost:3000`) / Vercel Prod: `NOT_VERIFIABLE`** | Build + Runtime (Public) | Must be `https://shirsathassociates.in` in Vercel Production env. `.env.local` stays excluded by `.gitignore`. |
| `NEXT_PUBLIC_ALLOW_INDEXING` | **Local: `CONFIGURED` / Vercel Prod: `NOT_VERIFIABLE`** | Build + Runtime (Public) | `true` in Production, `false` on Previews. |
| `NEXT_PUBLIC_SUPABASE_URL` | **Local: `CONFIGURED` (`https://pdsszcbepiqfhdpdjzln.supabase.co`) / Vercel: `NOT_VERIFIABLE`** | Build + Runtime (Public) | Client + SSR Auth host. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | **Local: `CONFIGURED` (`46` chars) / Vercel: `NOT_VERIFIABLE`** | Build + Runtime (Public) | Code reads `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`NEXT_PUBLIC_SUPABASE_ANON_KEY` is `NOT_REQUIRED` / unused). |
| `SUPABASE_SERVICE_ROLE_KEY` | **Local: `MISSING` / Vercel: `NOT_VERIFIABLE`** | **Server-Only** (`Production` + `Preview` only if DB needed) | Critical server credential; causes `/api/ready` HTTP `503` while missing. Never prefix with `NEXT_PUBLIC_`. |
| `CRON_SECRET` | **Local: `MISSING` / Vercel: `NOT_VERIFIABLE`** | **Server-Only (`Production`)** | Must be `>= 16` chars (`>= 32` recommended random hex/base64). Causes `401` on all `10` Cron endpoints while missing. |
| `SEO_TOKEN_ENCRYPTION_KEY` | **Local: `MISSING` / Vercel: `NOT_VERIFIABLE`** | **Server-Only (`Production`)** | 32-byte key (`64` hex chars, `32`-byte base64, or `>= 32`-char secret) for AES-256-GCM provider token storage. |
| `RESEND_API_KEY` | **Local: `CONFIGURED` (`36` chars) / Vercel: `NOT_VERIFIABLE`** | **Server-Only (`Production`)** | Live API dispatch `NOT_TESTED`. |
| `CONTACT_FROM_EMAIL` | **Local: `INVALID` (`*.resend.dev` sandbox sender) / Vercel: `NOT_VERIFIABLE`** | **Server-Only (`Production`)** | Must be verified `@shirsathassociates.in` address with Resend SPF/DKIM DNS (`RESEND_FROM_EMAIL` is `NOT_REQUIRED`/unused). |
| `CONTACT_EMAIL` | **Local: `CONFIGURED` (personal non-firm address) / Vercel: `NOT_VERIFIABLE`** | **Server-Only (`Production`)** | Confirm target firm chamber mailbox with Owner before production go-live. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_OAUTH_REDIRECT_URI` | **Local: `MISSING` / Vercel: `NOT_VERIFIABLE`** | **Server-Only (`Production`)** | Callback must equal `https://shirsathassociates.in/api/seo/providers/gsc/callback`. |
| `BING_WEBMASTER_API_KEY`, `BING_WEBMASTER_SITE_URL` | **Local: `MISSING` / Vercel: `NOT_VERIFIABLE`** | **Server-Only (`Production`)** | `BING_WEBMASTER_SITE_URL=https://shirsathassociates.in`. |
| `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_GA_MEASUREMENT_ID` | **Local: `CONFIGURED` / Vercel: `NOT_VERIFIABLE`** | Build-time + Runtime (Public) | GTM `GTM-PB95HD25` / fallback GA4 `G-H0SN92PNJ8`. |
| `NEXT_PUBLIC_VERIFIED_OFFICE_PHONE`, `NEXT_PUBLIC_WHATSAPP_NUMBER` | **Local: `CONFIGURED` / Vercel: `NOT_VERIFIABLE`** | Build-time + Runtime (Public) | `7887512383` / `917887512383`. |
| `NEXT_PUBLIC_VERIFIED_OFFICE_EMAIL`, `NEXT_PUBLIC_VERIFIED_SAME_AS`, `NEXT_PUBLIC_GOOGLE_MAPS_URL` | **Local: `MISSING` (intentionally withheld) / Vercel: `NOT_VERIFIABLE`** | Build-time (Public, Optional) | Keep unset until Owner provides verified values. |
| `CONTACT_RATE_LIMIT_MAX`, `CONTACT_RATE_LIMIT_WINDOW_MS` | **Local: `MISSING` (`NOT_REQUIRED` — safe defaults `5` / `600000ms`)** | Server-Only (Optional) | Bounded in `lib/rate-limit.ts`. |

---

## 4. Build, Cron, Health & Rollback Specifications

1. **Build Settings (Vercel):**
   - Framework Preset: `Next.js`
   - Node.js Version: `22.x`
   - Install Command: `npm ci`
   - Build Command: `npm run build` *(Note: all `NEXT_PUBLIC_*` build-time variables MUST be saved in Vercel before the production build runs so static `.next/server/app/sitemap.xml.body`, `robots.txt.body`, and `742` SSG HTML files bake `https://shirsathassociates.in` and never `localhost:3000`.)*
2. **Cron Configuration (`vercel.json`):**
   - `10` schedules (`sync_inventory`, `gsc_sync`, `bing_sync`, `url_inspection_batch`, `ranking_snapshot`, `technical_audit`, `cannibalization_detect`, `authority_brand_monitor`, `authority_source_freshness`, `authority_monthly_digest`).
   - Confirm active Vercel plan supports all `10` daily/weekly cron frequencies and verify `CRON_SECRET` is injected by Vercel Cron `Authorization: Bearer <CRON_SECRET>`.
3. **Readiness Endpoint Requirement (`GET /api/ready`):**
   - Must return HTTP `200`, `ok: true`, `status: "ready"`, `checks.emailTransport: "configured"`, `checks.databasePersistence: "configured"`, `Cache-Control: no-store, max-age=0`, `X-Robots-Tag: noindex, nofollow`. (`GET /api/health` returns HTTP `200`).
4. **Deployment Rollback Procedure:**
   - Instant edge/app rollback via **Vercel Dashboard -> Deployments -> Promote previous verified Deployment** (`Instant Rollback`) or `git revert` on `main` (never `git push --force`).
   - Public static site (`742` pages) remains decoupled from admin/DB writes; database rollback relies strictly on pre-migration Supabase PITR/manual snapshots (`PHASE_15_SUPABASE_EXECUTION_RUNBOOK.md`).
