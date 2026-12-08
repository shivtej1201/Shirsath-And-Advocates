# Phase 19 — External Infrastructure Readiness Matrix

**Canonical Production Domain:** `https://shirsathassociates.in`  
**Audit Date:** `2026-12-08` (IST) — **Zero external mutations executed in Phase 19.**

---

## 1. Infrastructure Status & Required Owner Actions

| Dependency | Classification | Exact Observed Evidence | Owner / Operator Action Required |
|---|---|---|---|
| **Domain Registration & DNS** | **`NOT_CONFIGURED`** *(also `PENDING_OWNER_ACTION`)* | Live `nslookup shirsathassociates.in` and `nslookup www.shirsathassociates.in` today returned `Non-existent domain`. | Register/delegate domain DNS; configure Vercel Apex `A`/ALIAS & `www` CNAME + `TXT` records for Resend/GSC/Bing per [PHASE_15_DNS_AND_DOMAIN_RUNBOOK.md](file:///f:/Chandansite/docs/release/PHASE_15_DNS_AND_DOMAIN_RUNBOOK.md). |
| **Vercel Project Linkage** | **`NOT_CONFIGURED`** | `.vercel/` missing locally (`false`), `vercel` CLI not installed; `vercel.json` (`10` Cron jobs) ready in repo. | Owner links `Shirsath-And-Advocates` repo to Vercel team/project, pins Node `22.x`, and confirms plan Cron allowance for all `10` schedules. |
| **Production Environment Variables** | **`NOT_CONFIGURED`** | `.env.local` has `NEXT_PUBLIC_SITE_URL` set to local URL, `SUPABASE_SERVICE_ROLE_KEY` empty, `CRON_SECRET` & `SEO_TOKEN_ENCRYPTION_KEY` & GSC/Bing unset; Vercel env `NOT_VERIFIED`. | Configure exact production env values in Vercel Dashboard -> Production scope before production build (`NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in`, `NEXT_PUBLIC_ALLOW_INDEXING=true`, keys). |
| **Supabase Project Configuration** | **`PENDING_OWNER_ACTION`** *(live DB `NOT_VERIFIED`)* | Host present in `.env.local` template (`pdsszcbepiqfhdpdjzln`), `SUPABASE_SERVICE_ROLE_KEY` empty locally, Supabase MCP disconnected (`list_plugin_accounts`), migrations `001`–`007` unexecuted remotely. | Verify Supabase project ownership, confirm email confirmation / disable anonymous auth for admin, execute migrations `001`–`007`, and seed `owner` + `reviewer` allowlist rows. |
| **Database Backup / PITR** | **`NOT_VERIFIED`** | Cannot verify live Supabase plan PITR/snapshot schedule locally without credentials. | Enable PITR or capture manual pre-migration snapshot in Supabase Dashboard prior to running SQL migrations. |
| **Resend Sender Verification** | **`NOT_CONFIGURED`** | Local `.env.local` sets `RESEND_API_KEY`, personal `CONTACT_EMAIL`, and sandbox `*.resend.dev` `CONTACT_FROM_EMAIL`. | Verify `shirsathassociates.in` in Resend Domains (SPF/DKIM DNS), set verified firm `CONTACT_FROM_EMAIL` & Owner-confirmed `CONTACT_EMAIL` in Vercel Production. |
| **Google Search Console Ownership** | **`NOT_CONFIGURED`** | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_OAUTH_REDIRECT_URI` absent; DNS TXT absent. | Verify domain property (`sc-domain:shirsathassociates.in`) via DNS TXT, configure OAuth creds + `SEO_TOKEN_ENCRYPTION_KEY`, and authorize read-only OAuth post-launch. |
| **Bing Webmaster Verification** | **`NOT_CONFIGURED`** | `BING_WEBMASTER_API_KEY` & `BING_WEBMASTER_SITE_URL` absent; site offline. | Verify `https://shirsathassociates.in` in Bing Webmaster Tools and save API credentials + `SEO_TOKEN_ENCRYPTION_KEY` in Vercel Production. |
| **HTTPS & Redirect Validation** | **`PENDING_OWNER_ACTION`** *(Code `READY` / Live `NOT_VERIFIED`)* | Code (`next.config.ts`, `proxy.ts`) ready locally (`HSTS`, CSP `upgrade-insecure-requests`, single-hop `308` EN/MR redirects tested locally); live edge TLS impossible while domain is unregistered. | Re-verify `http://`, `https://www.`, apex `308`, `/sitemap.xml`, `/api/ready === 200` cleanly after DNS & Vercel TLS issuance. |
