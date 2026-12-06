# Google Search Console & Bing Webmaster Setup Guide

## Required Environment Variables (`.env.local` / Vercel Production)
Never commit credentials or encryption keys to Git. Configure these server-side environment variables in Vercel Project Settings -> Environment Variables:

| Variable | Purpose | Scope |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Public/Server |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase anon/publishable key | Public/Server |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key for isolated `seo_*` server writes | Server only |
| `SEO_TOKEN_ENCRYPTION_KEY` | 32-byte base64 or 64-hex key for AES-256-GCM token encryption | Server only |
| `CRON_SECRET` | Bearer secret validating Vercel Cron calls to `/api/seo/cron/[job]` | Server only |
| `GOOGLE_CLIENT_ID` | Google Cloud OAuth 2.0 Client ID | Server only |
| `GOOGLE_CLIENT_SECRET` | Google Cloud OAuth 2.0 Client Secret | Server only |
| `GOOGLE_REDIRECT_URI` | Exact callback URL (`https://<domain>/api/seo/providers/gsc/callback`) | Server only |
| `BING_WEBMASTER_API_KEY` | Verified Bing Webmaster API Key (optional until connected in UI) | Server only |
| `BING_WEBMASTER_SITE_URL` | Primary verified Bing Webmaster property URL | Server only |

## Step-by-Step Activation
1. **Apply Database Migrations:** Run Supabase SQL migrations in order (`202612010001_contact_enquiry_consent.sql`, `202612060001_seo_command_center.sql`, and later Phase 4/5 migrations).
2. **Allowlist Initial Owner:** Create a user in Supabase Auth (with public signups disabled in Supabase Auth settings), then insert that user's email with `role = 'owner'` and `active = true` into `public.seo_admin_users`.
3. **Google Search Console OAuth:**
   - Enable the Google Search Console API in Google Cloud Console.
   - Add redirect URI `https://shirsathassociates.in/api/seo/providers/gsc/callback` (and local dev URL if testing locally).
   - Sign into `/admin/login`, navigate to `/admin/seo/operations`, and click **Connect GSC OAuth**.
   - Scopes are limited strictly to read-only `https://www.googleapis.com/auth/webmasters.readonly`.
4. **Bing Webmaster API:**
   - Generate an API key in Bing Webmaster Tools for the verified property.
   - Connect inside `/admin/seo/operations`. Bing observations remain stored under `provider_code = 'bing_webmaster'` without mixing into Google metrics.
5. **Cron Automation:**
   - `vercel.json` defines daily/weekly schedules calling `/api/seo/cron/*`. Vercel injects `Authorization: Bearer <CRON_SECRET>` automatically.
