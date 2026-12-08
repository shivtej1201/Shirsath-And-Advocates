# Phase 14 — Environment, Platform & DNS Readiness Audit

**Project:** Shirsath & Associates  
**Target Production Domain:** `https://shirsathassociates.in`  
**Security Rule:** Zero secret values are printed, logged, exported, or committed. Statuses below use strictly `CONFIGURED`, `MISSING`, `INVALID`, or `NOT_VERIFIABLE` based on `.env.local` structure, codebase consumers, local tooling, DNS lookup, and connected MCP account state.

---

## 1. Environment Variable Readiness Matrix

| Variable / Prerequisite | Code Consumer | Scope | Local (`.env.local`) Status | Production (Vercel) Status | Notes & Evidence |
|---|---|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `lib/constants.ts`, `next.config.ts` | Build + Runtime (Public) | `INVALID` *(configured as `http://localhost:3000`)* | `NOT_VERIFIABLE` *(Vercel disconnected)* | **Critical:** Build-time `.env.local` localhost origin bakes into static `/sitemap.xml` & HTML unless overridden to `https://shirsathassociates.in`. |
| `NEXT_PUBLIC_ALLOW_INDEXING` | `lib/constants.ts` | Build + Runtime (Public) | `CONFIGURED` *(`true`)* | `NOT_VERIFIABLE` | Must be `true` on Vercel Production and `false` (or `VERCEL_ENV=preview`) on previews. |
| `NEXT_PUBLIC_SUPABASE_URL` | `lib/supabase/*`, `lib/seo-intelligence/auth.ts` | Client + Server (Public) | `CONFIGURED` *(HTTPS URL matching `*.supabase.co` format)* | `NOT_VERIFIABLE` | Remote project connectivity & schema state unverified without service key. |
| Supabase Publishable Key (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) | `lib/supabase/client.ts`, `lib/supabase/middleware.ts`, `lib/supabase/server.ts`, `lib/seo-intelligence/auth.ts` | Client + Server (Public) | `CONFIGURED` *(non-empty `46`-char key)* | `NOT_VERIFIABLE` | Note: code reads `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`NEXT_PUBLIC_SUPABASE_ANON_KEY` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` are `MISSING` / unused). |
| `SUPABASE_SERVICE_ROLE_KEY` | `lib/supabase/server.ts` (`createSupabaseServiceClient`, `isSupabaseConfigured`) | **Server-Only** | **`MISSING`** | `NOT_VERIFIABLE` | Causes `/api/ready` -> `503`, `/api/contact` -> `503`, and `/admin/seo*` login/API -> `503`. |
| `CRON_SECRET` | `lib/seo-intelligence/auth.ts` (`verifyCronSecret`, min 16 chars) | **Server-Only** | **`MISSING`** | `NOT_VERIFIABLE` | Causes all `10` Vercel Cron endpoints (`/api/seo/cron/[job]`) to reject `401 CRON_UNAUTHORIZED`. |
| `SEO_TOKEN_ENCRYPTION_KEY` | `lib/seo-intelligence/crypto.ts`, `gsc.ts`, `status.ts` | **Server-Only** | **`MISSING`** | `NOT_VERIFIABLE` | Must be 32-byte key (64 hex chars, 32-byte base64, or `>=32` chars) for AES-256-GCM credential encryption. |
| `RESEND_API_KEY` | `lib/email.ts` | **Server-Only** | `CONFIGURED` *(non-empty `36`-char key)* | `NOT_VERIFIABLE` | Mocked tests pass; live Resend production dispatch `NOT_TESTED`. |
| `CONTACT_EMAIL` | `lib/email.ts` | **Server-Only** | `CONFIGURED` *(valid email format; **not** `@shirsathassociates.in` — non-firm personal address per `.env.example`)* | `NOT_VERIFIABLE` | Owner should confirm target chamber destination mailbox before production launch. |
| `CONTACT_FROM_EMAIL` | `lib/email.ts` (`isValidResendSenderAddress`) | **Server-Only** | **`INVALID`** *(set to a Resend `*.resend.dev` sandbox sender locally)* | `NOT_VERIFIABLE` | **Important finding:** `lib/email.ts` permits `*.resend.dev` locally (`emailTransport: "configured"` in `/api/ready`), but Resend sandbox senders cannot deliver acknowledgements to arbitrary public visitors in production. Requires verified firm domain sender (e.g. `Shirsath & Associates <no-reply@shirsathassociates.in>`) with Resend SPF/DKIM DNS. (`RESEND_FROM_EMAIL` is `MISSING`/unused). |
| `GOOGLE_CLIENT_ID` | `lib/seo-intelligence/providers/gsc.ts`, `status.ts` | **Server-Only** | **`MISSING`** | `NOT_VERIFIABLE` | Blocks live Google Search Console OAuth connect flow. |
| `GOOGLE_CLIENT_SECRET` | `lib/seo-intelligence/providers/gsc.ts`, `status.ts` | **Server-Only** | **`MISSING`** | `NOT_VERIFIABLE` | Blocks live GSC token exchange/refresh. |
| `GOOGLE_OAUTH_REDIRECT_URI` | `lib/seo-intelligence/providers/gsc.ts` | **Server-Only** | **`MISSING`** | `NOT_VERIFIABLE` | Must match `https://shirsathassociates.in/api/seo/providers/gsc/callback` in Google Cloud Console OAuth client. |
| `BING_WEBMASTER_API_KEY` | `lib/seo-intelligence/providers/bing.ts`, `status.ts` | **Server-Only** | **`MISSING`** | `NOT_VERIFIABLE` | Blocks live Bing Webmaster API telemetry & `GetFeeds`. |
| `BING_WEBMASTER_SITE_URL` | `lib/seo-intelligence/providers/bing.ts`, `status.ts` | **Server-Only** | **`MISSING`** | `NOT_VERIFIABLE` | Must match verified `https://shirsathassociates.in` property in Bing Webmaster Tools. |
| `NEXT_PUBLIC_GTM_ID` / `NEXT_PUBLIC_GA_MEASUREMENT_ID` | `GoogleTagManager.tsx`, `layout.tsx`, `next.config.ts` | Build + Runtime (Public) | `CONFIGURED` *(`12`-char GTM & GA IDs set)* | `NOT_VERIFIABLE` | Verified zero PII in `dataLayer`; `next.config.ts` allowlists GTM/GA in CSP. |
| `NEXT_PUBLIC_VERIFIED_OFFICE_PHONE` / `NEXT_PUBLIC_WHATSAPP_NUMBER` | `lib/office.ts`, `lib/contact-directory.ts` | Public | `CONFIGURED` | `NOT_VERIFIABLE` | Verified Pimpalner phone & WhatsApp (`7887512383` / `917887512383`). |
| `NEXT_PUBLIC_VERIFIED_OFFICE_EMAIL` / `NEXT_PUBLIC_VERIFIED_SAME_AS` / `NEXT_PUBLIC_GOOGLE_MAPS_URL` | `lib/contact-directory.ts`, `lib/entities/canonical-entities.ts`, `lib/office.ts` | Public | `MISSING` *(intentionally withheld)* | `NOT_VERIFIABLE` | Intentionally omitted until Owner verifies official firm email, social profiles, and Maps CID. |

---

## 2. Deployment Platform & Infrastructure Audit

| Check Area | Observed State | Status | Owner Action Needed |
|---|---|---|---|
| **Hosting Provider (`Vercel`)** | `vercel.json` present (`10` cron schedules); `.vercel/` absent; `vercel` CLI `NOT_INSTALLED`; `vercel-plugin` MCP not signed in | `MISSING` / `NOT_VERIFIABLE` | Link GitHub repo (`Shirsath-And-Advocates`) in Vercel Dashboard, configure Production (`main`) branch, and assign `shirsathassociates.in`. |
| **Build Command & Output** | `npm run build` (`next build`, verified locally via `npx next build --webpack` -> `780/780` static pages) | `CONFIGURED` (Repo) | Verify Vercel Build Command (`npm run build`), Framework Preset (`Next.js`), and Install Command (`npm ci`). |
| **Node.js Version** | Local `v22.17.1`; no `.nvmrc` or `package.json` `"engines"` field | `CONFIGURED` (Runtime) / Unpinned in Repo | Set Node.js `22.x` in Vercel Project Settings -> General -> Node.js Version. |
| **Build-Time vs Runtime Env Scopes** | `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_ALLOW_INDEXING`, `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_VERIFIED_*`, and `NEXT_PUBLIC_SUPABASE_*` affect static HTML/CSS/sitemap/robots & `next.config.ts` headers **at build time** | `VERIFIED` (Code) | Configure ALL `NEXT_PUBLIC_*` variables in **Production** scope before triggering production build on Vercel; ensure `.env.local` is never copied into Vercel builds. |
| **Cron Configuration (`vercel.json`)** | `10` jobs targeting `/api/seo/cron/[job]` (`sync_inventory`, `gsc_sync`, `bing_sync`, `url_inspection_batch`, `ranking_snapshot`, `technical_audit`, `cannibalization_detect`, `authority_brand_monitor`, `authority_source_freshness`, `authority_monthly_digest`) | `CONFIGURED` (Repo) / `MISSING` (Live `CRON_SECRET`) | Provision `CRON_SECRET` (`>= 32` random chars) in Vercel Production scope (note Vercel Pro/plan eligibility for daily/weekly cron frequency must match account plan). |
| **Health & Readiness Endpoints** | `GET /api/health` -> `200`; `GET /api/ready` -> `503` locally (`databasePersistence: "unconfigured"`) | `VERIFIED` (Local Code) | Verify `GET /api/ready` returns `200` (`emailTransport: "configured"`, `databasePersistence: "configured"`) post-deploy. |
| **DNS & HTTPS (`shirsathassociates.in`)** | `nslookup shirsathassociates.in` failed (`Non-existent domain`) | **`MISSING`** | Register/delegate domain DNS (`A`/`ALIAS` + `www` `CNAME` to Vercel, Resend SPF/DKIM/DMARC `TXT` records, GSC `TXT`), confirm auto-TLS cert & apex/www `308` canonical redirect. |
| **Rollback & Backup** | Git tag/commit revert + Vercel Instant Rollback for frontend; Supabase pre-migration PITR/snapshot required before DB schema changes | Documented (`NOT_VERIFIABLE` remotely) | Verify Supabase PITR/backups on `pdsszcbepiqfhdpdjzln` prior to migrations; verify Vercel deployment retention. |
