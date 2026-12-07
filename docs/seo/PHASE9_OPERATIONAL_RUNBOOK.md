# PHASE 9 — PRODUCTION OPERATIONAL RUNBOOK & RECOVERY GUIDE

## 1. Pre-Go-Live Environment Checklist (Owner / DevOps Actions Required)

1. Set canonical production URL in Vercel: `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in` (never `http://localhost:3000`).
2. Configure server-only `SUPABASE_SERVICE_ROLE_KEY` matching project `pdsszcbepiqfhdpdjzln.supabase.co`. **Never expose this variable with `NEXT_PUBLIC_`.**
3. Apply migrations `001` -> `005` in chronological order:
   - `supabase/migrations/202612010001_contact_enquiry_consent.sql`
   - `supabase/migrations/202612060001_seo_command_center.sql`
   - `supabase/migrations/202612060002_seo_growth_engine.sql`
   - `supabase/migrations/202612060003_seo_digital_authority.sql`
   - `supabase/migrations/202612070001_search_research_expansion.sql`
4. Insert at least one initial `owner` row into `public.seo_admin_users` bound to the owner's Supabase Auth UUID/email.
5. Set `CRON_SECRET` (>= 32 random chars), `SEO_TOKEN_ENCRYPTION_KEY` (32-byte key), `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_OAUTH_REDIRECT_URI`, `BING_WEBMASTER_API_KEY`, and `BING_WEBMASTER_SITE_URL`.
6. Verify `GET /api/ready` returns HTTP `200`.

## 2. Connecting Live Search Console & Bing Telemetry

1. Sign in at `/admin/login` using allowlisted Supabase Auth credentials.
2. Open `/admin/seo/operations` -> initiate Google Search Console OAuth connect, then select the verified primary site property via `POST /api/seo/providers/gsc/properties`.
3. Connect Bing Webmaster Tools via `POST /api/seo/providers/bing/connect`.
4. Trigger `sync_inventory`, `gsc_sync`, and `bing_sync` once manually to verify live observations & sitemap freshness before relying on Vercel Cron.

## 3. Incident Alert Response Playbook (Stage 8 Monitors)

| Monitor Key | Alert Trigger | Immediate Verification & Recovery Steps |
| --- | --- | --- |
| `sitemap_consistency` | `healthy` | If deviant, inspect app/sitemap.ts and STAGE11_DRAFT_TOPICS flags; run npm run audit:seo-production. |
| `indexability_and_canonical_errors` | `warning` | Set NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in in production Vercel environment before live indexing. |
| `provider_failures` | `critical` | Configure Google Cloud OAuth credentials, Bing API key, and 32-byte SEO_TOKEN_ENCRYPTION_KEY on server, then authorize via /admin/seo/operations. |
| `authentication_failures` | `warning` | Provision CRON_SECRET (>= 32 random chars) in Vercel env and seed owner account in public.seo_admin_users. |
| `failed_background_jobs` | `degraded` | Inspect seo_worker_runs via /admin/seo/operations; cancel stalled runs with POST /api/seo/workers/[runId]/cancel. |
| `database_errors` | `critical` | Set valid server-only SUPABASE_SERVICE_ROLE_KEY, apply supabase/migrations/*.sql in exact timestamp order, then verify GET /api/ready returns 200. |
| `unexpected_publication_changes` | `healthy` | Execute immediate atomic rollback via simulateRollbackScenario() / git revert and verify sitemap count = 742. |
| `search_performance_data_freshness` | `degraded` | Connect GSC & Bing in /admin/seo/operations and trigger gsc_sync + bing_sync worker runs once live DB & secrets are configured. |

## 4. Safe Atomic Rollback Procedure

- **Metadata / In-Page Diff Rollback:** Execute `transitionGrowthDiffState` to `rolled_back` in Command Center to restore baseline snapshot content.
- **Draft Route / Sitemap Rollback:** Revert publication flag to `DRAFT` (`indexable: false`, `inSitemap: false`) or revert deployment commit; confirm `sitemap.xml` URL count === **742** via `npm run audit:seo-production`.
