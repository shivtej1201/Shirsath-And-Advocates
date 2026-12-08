# Phase 12 — Production Environment, Vercel & Domain Readiness Matrix

**Project:** Shirsath & Associates  
**Audit Method:** Direct cross-check of `.env.example` (`24` keys), `.env.local` (presence-only boolean check — **zero secrets printed or committed**), `vercel.json`, `next.config.ts`, `proxy.ts`, and `nslookup`.

---

## 1. Complete Environment Variable Readiness Matrix (`24 / 24` Variables Audited)

| Variable Name | Required / Optional | Scope (`Server` / `Public`) | Dependent Feature | `.env.local` Status | Tested Status | Owner / Provider |
|---|---|---|---|---|---|---|
| **`NEXT_PUBLIC_SITE_URL`** | **Required** | `Public` | Canonical URLs, `hreflang`, sitemap, JSON-LD, CSP `upgrade-insecure-requests`, HSTS, OAuth redirect base | Configured locally as `http://localhost:3000` (**Not production HTTPS origin**) | Local `PASS`; Live origin `BLOCKED_EXTERNAL` | Owner / DevOps (Vercel + Domain DNS) |
| **`NEXT_PUBLIC_ALLOW_INDEXING`** | Optional (`true` prod) | `Public` | Global `X-Robots-Tag` / `robots.txt` safety kill switch (`false` on staging previews) | Set (`true`) | Local `PASS` | DevOps Lead |
| **`NEXT_PUBLIC_SUPABASE_URL`** | **Required** | `Public` | Supabase SSR Auth & public project host (`pdsszcbepiqfhdpdjzln.supabase.co`) | Set (`pdsszcbepiqfhdpdjzln.supabase.co`) | SSR code `PASS`; Live project integration `NOT_TESTED` (needs service key) | Owner (Supabase Dashboard) |
| **`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`** | **Required** | `Public` | Supabase Auth cookie SSR & browser login client (`createBrowserClient`) | Set (value redacted) | Code `PASS`; Live login `NOT_TESTED` | Owner (Supabase Dashboard) |
| **`SUPABASE_SERVICE_ROLE_KEY`** | **Required** | **Server-Only** (`NEVER NEXT_PUBLIC_`) | Enquiry DB persistence, Admin allowlist RBAC, SEO Command Center DB, `/api/ready` | **NOT_CONFIGURED** (empty) | Local fail-closed `503 PASS`; Live DB `BLOCKED_EXTERNAL` | Owner (Supabase Dashboard -> API Keys -> Secret) |
| **`RESEND_API_KEY`** | **Required (for email)** | **Server-Only** | Contact form dual emails (office notification + client auto-acknowledgement) | Present (non-empty, redacted) | Mocked unit/int `PASS`; Live Resend send `NOT_TESTED` cleanly with live DB | Owner (Resend Dashboard) |
| **`CONTACT_EMAIL`** | **Required (for email)** | **Server-Only** | Office destination email receiving validated enquiries (`@`) | Present (non-empty, redacted) | Mocked `PASS`; Live prod verification pending Owner mailbox confirmation | Owner |
| **`CONTACT_FROM_EMAIL`** | **Required (for email)** | **Server-Only** | Verified sender address in Resend (`domain.in` SPF/DKIM verified for prod) | Present (non-empty, redacted) | Mocked `PASS`; Prod DNS DKIM/SPF `NOT_TESTED` | Owner / Domain DNS + Resend |
| **`CRON_SECRET`** | **Required (SEO Crons)** | **Server-Only** | Timing-safe bearer auth for `10` scheduled jobs in `vercel.json` (`/api/seo/cron/[job]`) | **MISSING / NOT_CONFIGURED** | Unauth `401` fail-closed `PASS`; Live Cron `BLOCKED_EXTERNAL` | DevOps Lead (>=32 random chars in Vercel) |
| **`SEO_TOKEN_ENCRYPTION_KEY`** | **Required (Providers)** | **Server-Only** | AES-256-GCM encryption of GSC OAuth tokens & Bing API credentials in DB | **MISSING / NOT_CONFIGURED** | Unit crypto `PASS`; Live encrypted persistence `BLOCKED_EXTERNAL` | DevOps Lead (32-byte key / 64 hex chars) |
| **`GOOGLE_CLIENT_ID`** | **Required (GSC)** | **Server-Only** | Google Search Console OAuth 2.0 Web client authentication | **MISSING / NOT_CONFIGURED** | Mocked `PASS`; Live OAuth `BLOCKED_EXTERNAL` | Owner (Google Cloud Console) |
| **`GOOGLE_CLIENT_SECRET`** | **Required (GSC)** | **Server-Only** | Google Search Console OAuth 2.0 code exchange & token refresh | **MISSING / NOT_CONFIGURED** | Mocked `PASS`; Live OAuth `BLOCKED_EXTERNAL` | Owner (Google Cloud Console) |
| **`GOOGLE_OAUTH_REDIRECT_URI`** | **Required (GSC)** | **Server-Only** | Authorized callback `https://<PROD_DOMAIN>/api/seo/providers/gsc/callback` | **MISSING / NOT_CONFIGURED** | Unit `PASS`; Live OAuth `BLOCKED_EXTERNAL` | Owner / Google Cloud Console |
| **`BING_WEBMASTER_API_KEY`** | **Required (Bing)** | **Server-Only** | Bing Webmaster JSON API telemetry sync & sitemap feed check | **MISSING / NOT_CONFIGURED** | Mocked `PASS`; Live Bing `BLOCKED_EXTERNAL` | Owner (Bing Webmaster Tools) |
| **`BING_WEBMASTER_SITE_URL`** | **Required (Bing)** | **Server-Only** | Verified Bing site URL property matching production canonical origin | **MISSING / NOT_CONFIGURED** | Mocked `PASS`; Live Bing `BLOCKED_EXTERNAL` | Owner (Bing Webmaster Tools) |
| **`NEXT_PUBLIC_GTM_ID`** | Optional | `Public` | Google Tag Manager container loading (`GTM-PB95HD25`) | Set (`GTM-PB95HD25`) | Unit + E2E (`gtm.spec.ts`) `PASS` | Owner / Analytics |
| **`NEXT_PUBLIC_GA_MEASUREMENT_ID`** | Optional | `Public` | Fallback GA4 standalone tag if GTM unset (`G-H0SN92PNJ8`) | Set (`G-H0SN92PNJ8`) | Validated cleanly (`analytics-gtm.test.ts`) | Owner / Analytics |
| **`NEXT_PUBLIC_VERIFIED_OFFICE_PHONE`** | Optional (`7887512383` default) | `Public` | Office phone CTA & `tel:+917887512383` resolution | Set (`7887512383`) | `PASS` (E2E + Unit verified) | Owner |
| **`NEXT_PUBLIC_WHATSAPP_NUMBER`** | Optional (`917887512383` default) | `Public` | Contextual `wa.me/917887512383` floating & contact links | Set (`917887512383`) | `PASS` (E2E + Unit verified) | Owner |
| **`NEXT_PUBLIC_VERIFIED_OFFICE_EMAIL`** | Optional (Intentionally withheld) | `Public` | Public email display (`mailto:` disabled while unset cleanly) | Empty (Intentional) | `PASS` (`0` unverified `mailto:` verified by E2E) | Owner |
| **`NEXT_PUBLIC_VERIFIED_SAME_AS`** | Optional (Intentionally withheld) | `Public` | Schema.org `sameAs` external social/profile array | Empty (Intentional) | `PASS` | Owner |
| **`NEXT_PUBLIC_GOOGLE_MAPS_URL`** | Optional (Intentionally withheld) | `Public` | Verified Google Maps / GBP CID link | Empty (Intentional) | `PASS` (`WITHHELD` verified) | Owner |
| **`CONTACT_RATE_LIMIT_MAX`** | Optional (`5` default) | **Server-Only** | Per-isolate `/api/contact` max submission threshold (`1..1000`) | Empty (default `5`) | `PASS` (`security-hardening.test.ts`) | DevOps |
| **`CONTACT_RATE_LIMIT_WINDOW_MS`** | Optional (`600000` default) | **Server-Only** | Per-isolate rate limit sliding window (`10s..24h`) | Empty (default `600s`) | `PASS` (`security-hardening.test.ts`) | DevOps |

*(Note: Backwards-compatible fallback names `NEXT_PUBLIC_VERIFIED_CHAMBER_PHONE` / `_EMAIL` remain read safely inside `lib/contact-directory.ts` with zero user-facing exposure.)*

---

## 2. Vercel, DNS, TLS & Canonical Origin Audit

| Infrastructure Component | Status | Exact Verification Evidence & Findings |
|---|---|---|
| **`vercel.json` Cron Schedule** | **READY (Code) / `BLOCKED_EXTERNAL` (Live)** | Defines `10` valid scheduled jobs (`/api/seo/cron/sync_inventory`, `gsc_sync`, `bing_sync`, `url_inspection_batch`, `ranking_snapshot`, `technical_audit`, `cannibalization_detect`, `authority_brand_monitor`, `authority_source_freshness`, `authority_monthly_digest`). Requires live Vercel deployment + `CRON_SECRET` matching Vercel Cron header authorization (`Bearer <CRON_SECRET>`). |
| **Security Headers (`next.config.ts`)** | **VERIFIED (Local Code)** | `Strict-Transport-Security` (`max-age=63072000; includeSubDomains; preload`) and CSP `upgrade-insecure-requests` automatically activate **only when** `NEXT_PUBLIC_SITE_URL` / `VERCEL_PROJECT_PRODUCTION_URL` starts with `https://` in non-dev runtime. Ensure `NEXT_PUBLIC_SITE_URL` uses final `https://` apex or `www` domain before deploying! |
| **Production Domain & DNS (`shirsathassociates.in`)** | **`BLOCKED_EXTERNAL` / `NOT_TESTED`** | Local check `nslookup shirsathassociates.in` returned `*** UnKnown can't find shirsathassociates.in: Non-existent domain`. Domain DNS A/CNAME records, SPF/DKIM Resend DNS records, apex-vs-www canonical redirect (`308`), and TLS certificates are unprovisioned / inaccessible here. |
| **Vercel Workspace & Deployment** | **`BLOCKED_EXTERNAL` / `NOT_TESTED`** | Vercel plugin MCP (`vercel-plugin`) is `not connected` (`list_plugin_accounts`); live Vercel preview/production project linkage, env variables, and edge logs cannot be queried or updated in this session. Zero production deployment executed. |
