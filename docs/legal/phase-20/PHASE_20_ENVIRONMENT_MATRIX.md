# Phase 20 — Multi-Environment Variable Matrix

**Security Rule:** Secret values are **never** printed, logged, or committed. Local `.env.local` values must **never** be blindly copied to Vercel Production.

---

## 1. Environment Matrix Across Deployment Targets & Integrations

| Variable | Req / Opt | Targets (`Vercel Prod` / `Preview` / `Local` / Integration) | Purpose | Safe Validation Method | Configured Locally? | Prod / External State | Responsible Owner |
|---|---|---|---|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Required | Vercel Prod, Preview, Local | Authoritative origin (`https://shirsathassociates.in` in Prod; preview URL / localhost in non-prod) for canonicals, sitemap, `robots.txt`, `llms*.txt`, HSTS | `getSiteUrl()` + prod build `sitemap.xml` / `robots.txt` check | Yes *(set to localhost — non-prod)* | `NOT_CONFIGURED` / `NOT_VERIFIED` | Deployment Operator / Firm Owner |
| `NEXT_PUBLIC_ALLOW_INDEXING` | Required | Vercel Prod (`true`), Preview (`false`), Local | Indexation kill-switch (`VERCEL_ENV=preview` also forces `false` in code) | `isIndexingAllowed()` + `/robots.txt` response check | Yes | `NOT_VERIFIED` | Deployment Operator |
| `NEXT_PUBLIC_SUPABASE_URL` | Required | Vercel Prod, Preview, Local, Supabase | Public Supabase project API endpoint | `getSupabaseUrl()` | Yes | `NOT_VERIFIED` | Firm Owner / DBA |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Required | Vercel Prod, Preview, Local, Supabase | Public publishable anon key for browser/SSR auth (`@supabase/ssr`) | Login page auth check | Yes | `NOT_VERIFIED` | Firm Owner / DBA |
| `SUPABASE_SERVICE_ROLE_KEY` | Required | Vercel Prod, Local (server-only), Supabase | Privileged server DB client (`createSupabaseServiceClient()`) bypassing RLS cleanly in server APIs & RPCs | `isSupabaseConfigured()` & `/api/ready` (`200` vs `503`) | **No (Empty)** | `NOT_CONFIGURED` | Firm Owner / DBA |
| `RESEND_API_KEY` | Required | Vercel Prod, Resend Production, Local | Server-side transactional contact email dispatch | `isEmailConfigured()` | Yes *(dev key)* | `NOT_VERIFIED` | Firm Owner / Deployment Operator |
| `CONTACT_FROM_EMAIL` | Required | Vercel Prod, Resend Production, Local | Verified `@shirsathassociates.in` sender identity (DKIM/SPF verified) | `isValidResendSenderAddress()` + live test send | Yes *(sandbox `*.resend.dev` — invalid for prod)* | `NOT_CONFIGURED` | Firm Owner (mailbox choice) + DNS Operator |
| `CONTACT_EMAIL` | Required | Vercel Prod, Resend Production, Local | Office destination mailbox receiving enquiries | `extractEmailAddress()` | Yes *(personal mailbox)* | `PENDING_OWNER_ACTION` | Firm Owner |
| `CRON_SECRET` | Required | Vercel Prod (`vercel.json` Crons), Local (optional) | High-entropy bearer secret (`>=16` chars; `32+` recommended) for `/api/seo/cron/[job]` | `verifyCronSecret()` (`timingSafeEqual` SHA-256) | **No (Unset)** | `NOT_CONFIGURED` | Deployment Operator / Firm Owner |
| `SEO_TOKEN_ENCRYPTION_KEY` | Required for GSC/Bing | Vercel Prod, Local (optional) | `32`-byte AES-256-GCM key (`64` hex chars / `32B` base64 / `>=32` char secret) protecting OAuth/API tokens in DB | `isEncryptionConfigured()` ([crypto.ts](../../../lib/seo-intelligence/crypto.ts)) | **No (Unset)** | `NOT_CONFIGURED` | Deployment Operator |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_OAUTH_REDIRECT_URI` | Optional (Post-Launch SEO) | Vercel Prod, GSC | Read-only OAuth2 Search Console ingestion (`https://shirsathassociates.in/api/seo/providers/gsc/callback`) | `getGscOAuthConfig()` + provider status API | **No (Unset)** | `NOT_CONFIGURED` | Firm Owner (Google Cloud / GSC owner) |
| `BING_WEBMASTER_API_KEY`, `BING_WEBMASTER_SITE_URL` | Optional (Post-Launch SEO) | Vercel Prod, Bing Webmaster | Verified Bing Webmaster ingestion for `https://shirsathassociates.in` | `getBingConfig()` | **No (Unset)** | `NOT_CONFIGURED` | Firm Owner (Bing Webmaster owner) |
| `NEXT_PUBLIC_VERIFIED_OFFICE_PHONE`, `NEXT_PUBLIC_WHATSAPP_NUMBER` | Required | Vercel Prod, Preview, Local | Verified office tel & WhatsApp links (`7887512383` / `917887512383`) | Build & E2E compliance checks | Yes | `NOT_VERIFIED` | Firm Owner |
| `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Optional | Vercel Prod, Local | Non-PII analytics (`GTM-PB95HD25` / `G-H0SN92PNJ8`) | `gtm.spec.ts` container & dataLayer checks | Yes | `NOT_VERIFIED` | Firm Owner |
| `NEXT_PUBLIC_VERIFIED_OFFICE_EMAIL`, `NEXT_PUBLIC_VERIFIED_SAME_AS`, `NEXT_PUBLIC_GOOGLE_MAPS_URL`, `CONTACT_RATE_LIMIT_*` | Optional (Withheld) | Vercel Prod, Local | Leave unset unless verified by Owner; rate limit defaults `5 / 600000ms` | `lib/rate-limit.ts` | Empty | Withheld per policy | Firm Owner |
