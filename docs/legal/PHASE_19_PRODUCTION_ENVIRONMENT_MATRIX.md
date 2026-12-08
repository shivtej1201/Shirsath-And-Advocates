# Phase 19 — Production Environment Configuration Matrix

**Repository:** `Shirsath-And-Associates` | **Target Production Domain:** `https://shirsathassociates.in`  
**Security Rule:** Secret values are NEVER inspected/printed; `.env.local` values are NEVER copied blindly into production Vercel settings.

---

## 1. Environment Variable Matrix (`Vercel Production` vs `Local Dev`)

| Variable | Req / Opt | Scope | Purpose | Validation Method | Local `.env.local` | Deployment Platform (Vercel) | Rotation Policy |
|---|---|---|---|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Required | Client & Server (Build+Run) | Canonical origin (`https://shirsathassociates.in`) for sitemap, canonicals, JSON-LD, `llms*.txt`, HSTS, OAuth base | `getSiteUrl()`, prod webpack build + `audit:seo-production` | **SET** *(dev URL `http://localhost:3000` — invalid for prod)* | **NOT_CONFIGURED / NOT_VERIFIED** *(must set `https://shirsathassociates.in`)* | N/A (public origin) |
| `NEXT_PUBLIC_ALLOW_INDEXING` | Required | Client & Server (Build+Run) | Indexation switch (`true` in Prod, `false` in Preview/Staging) | `isIndexingAllowed()` + `robots.txt` check | **SET** | **NOT_VERIFIED** | N/A (boolean flag) |
| `NEXT_PUBLIC_SUPABASE_URL` | Required | Client & Server | Public Supabase SSR & browser client endpoint | `getSupabaseUrl()` | **SET** (`SET_NONEMPTY`) | **NOT_VERIFIED** | Rotate only on Supabase project migration |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Required | Client & Server | Public publishable anon key for `@supabase/ssr` | `createClient()` SSR auth check | **SET** (`SET_NONEMPTY`) | **NOT_VERIFIED** | Rotate if compromised via Supabase Dashboard |
| `SUPABASE_SERVICE_ROLE_KEY` | Required | **Server-Only** | Privileged server DB queries, admin allowlist checks, RLS-protected tables & RPC calls (`/api/ready` returns `503` if absent) | `isSupabaseConfigured()` & `/api/ready` HTTP `200` | **EMPTY / UNSET** | **NOT_VERIFIED / NOT_CONFIGURED** | Rotate immediately on leak; store strictly server-side |
| `CRON_SECRET` | Required (Prod) | **Server-Only** | Bearer token (`>=16` chars; `32+` recommended) protecting `/api/seo/cron/[job]` (`10` schedules) | `verifyCronSecret()` (`timingSafeEqual` SHA-256) | **UNSET** | **NOT_CONFIGURED** | Rotate quarterly or on operator offboarding |
| `SEO_TOKEN_ENCRYPTION_KEY` | Required (GSC/Bing) | **Server-Only** | `32`-byte key (`64` hex / `32B` base64 / `>=32` char secret) for AES-256-GCM OAuth/API token storage | `isEncryptionConfigured()` ([crypto.ts](file:///f:/Chandansite/lib/seo-intelligence/crypto.ts)) | **UNSET** | **NOT_CONFIGURED** | Re-encrypt stored tokens before key rotation |
| `RESEND_API_KEY` | Required | **Server-Only** | Server-side Resend transactional email dispatch for `/api/contact` | `isEmailConfigured()` (`lib/email.ts`) | **SET** *(dev key — do not reuse blindly)* | **NOT_VERIFIED** | Dedicated production API key; rotate quarterly/on leak |
| `CONTACT_FROM_EMAIL` | Required | **Server-Only** | Verified firm domain sender (`@shirsathassociates.in`) via Resend SPF/DKIM DNS | `isValidResendSenderAddress()` + live Resend verified domain check | **SET** *(sandbox `*.resend.dev` — invalid for prod)* | **NOT_CONFIGURED** *(requires verified domain + owner sender)* | N/A (DNS-authenticated sender) |
| `CONTACT_EMAIL` | Required | **Server-Only** | Office enquiry notification recipient mailbox | `extractEmailAddress()` | **SET** *(personal mailbox locally)* | **PENDING_OWNER_ACTION** *(Owner-confirmed mailbox needed)* | Update upon staff mailbox change |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_OAUTH_REDIRECT_URI` | Optional until GSC live | **Server-Only** | GSC OAuth2 read-only Search Analytics (`.../api/seo/providers/gsc/callback`) | `getGscOAuthConfig()` | **UNSET** | **NOT_CONFIGURED** | Rotate OAuth client secret per Google Cloud policy |
| `BING_WEBMASTER_API_KEY`, `BING_WEBMASTER_SITE_URL` | Optional until Bing live | **Server-Only** | Bing Webmaster API query/crawl metrics for `https://shirsathassociates.in` | `getBingConfig()` | **UNSET** | **NOT_CONFIGURED** | Rotate Bing Webmaster API key annually/on leak |
| `NEXT_PUBLIC_VERIFIED_OFFICE_PHONE`, `NEXT_PUBLIC_WHATSAPP_NUMBER` | Required | Client & Server | Verified consultation tel & WhatsApp links (`7887512383` / `917887512383`) | Build & E2E compliance checks | **SET** | **NOT_VERIFIED** | N/A (public firm contact) |
| `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Optional | Client | Non-PII analytics (`GTM-PB95HD25` / `G-H0SN92PNJ8`) | `gtm.spec.ts` runtime check | **SET** | **NOT_VERIFIED** | N/A |
| `NEXT_PUBLIC_VERIFIED_OFFICE_EMAIL`, `NEXT_PUBLIC_VERIFIED_SAME_AS`, `NEXT_PUBLIC_GOOGLE_MAPS_URL`, `CONTACT_RATE_LIMIT_*` | Optional (Withheld) | Public / Server | Optional public disclosures & rate-limit tuning (`5 / 600000ms` default) | `lib/rate-limit.ts` | **EMPTY** *(intentionally omitted)* | Keep empty unless Owner verifies | N/A |

**Preview Deployment Safety Rule:** Set `VERCEL_ENV=preview` -> `isIndexingAllowed()` automatically returns `false`, emitting `X-Robots-Tag: noindex, nofollow` and `Disallow: /` across preview URLs; also keep `NEXT_PUBLIC_ALLOW_INDEXING=false` explicitly on Vercel Preview environment scope.
