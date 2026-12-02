# Shirsath & Associates — Pre-Launch Baseline Report

- **Generated:** 2026-12-02
- **Repository:** `f:\Chandansite` (`https://github.com/shivtej1201/Shirsath-And-Advocates.git`)
- **Branch:** `main`
- **Deployed Head Commit (`origin` / Vercel Production):** `f8f4e54`
- **Working-Tree State:** Uncommitted SEO + GEO + AI-Agent Discoverability implementation changes (`18` modified tracked files + `10` untracked workspace additions prior to pre-launch report authoring)
- **Live Production URL Probed:** `https://shirsath-and-advocates.vercel.app`
- **Verdict:** **BLOCKED (`NO-GO — PRODUCTION BLOCKED`)**

---

## 1. Runtime & Framework Versions

| Component | Observed Version |
|---|---|
| Node.js | `v22.17.1` |
| npm | `11.21.3` |
| `next` | `^16.4.6` |
| `react` | `^19.3.1` |
| `@supabase/supabase-js` | `^2.120.0` |
| `resend` | `^6.40.1` |
| `typescript` | `^6.0.3` |
| `vitest` | `^5.1.2` |
| `@playwright/test` | `^1.65.1` |
| Global ClIs on Shell PATH (`vercel`, `supabase`, `gh`) | Not installed globally on PATH in this environment |

---

## 2. Build & Automated Verification Baseline (Current Workspace)

| Check Command | Outcome | Observed Result |
|---|---|---|
| `npm run typecheck` | PASS | `0` errors |
| `npm run lint` | PASS | `0` errors, `0` warnings |
| `npx vitest run tests/unit tests/integration --maxWorkers=2` | PASS | `30` files passed, `153` tests passed |
| `npm run build` | PASS | `701/701` static pages generated cleanly |
| `npx playwright test --workers=2` | PASS (conditional skips) | `67` passed, `43` intentional mobile/desktop cross-project skips |
| `npm run audit:court-hierarchy` | PASS | `112` source files, `694` HTML pages, `violationCount: 0` |
| `node scripts/audit-geo-and-inventory.mjs` | PASS | `694` indexable pages, `700` CSV rows, `200/200` GEO queries passed, `failures: []` |
| `npm run audit:seo-production` | PASS | `694` pages audited, `criticalFailures: []` |
| `npm run audit:mapping` | PASS | `694` sitemap URLs, `11` redirects, `86` mapped location URLs, `32` practice-district URLs, `failures: []` |
| `npm run audit:seo-content` | PASS | `694` indexable, `20` withheld verified `404`, `0` failures |
| `node scripts/audit-us06-compliance.mjs` | PASS | `694` pages audited, `0` critical/high/medium/low violations |
| `node scripts/audit-us08-accessibility.mjs` | PASS | `695` pages audited, `0` violations |
| `node scripts/audit-us05-performance.mjs` | PASS (with throttling notes) | Exited `0`; `failures: []`; `responsiveIssues: []`; 2 throttled mobile-390 LCP warnings (`3268ms` `/`, `3772ms` `/mr`) |
| `node scripts/audit-us09-reliability.mjs` | PASS | `status: "PASS"`, `criticalFailures: []`, local `WARN_LOCAL_HTTP_ONLY` on HTTP, `stackTraceLeakage: 0`, `secretLeakage: 0` |
| Legacy `node scripts/audit-us07-geo-entities.mjs` | STALE / SUPERSEDED | Legacy assertions (`/ -> /` trailing slash & `MISSING_DHULE_IN_AREASERVED` on Nashik/Pune/Nandurbar routes) superseded by multi-district architecture; replaced by `audit:seo-production` and `geo-ai-discoverability.test.ts` |

---

## 3. Environment Configuration Audit (Redacted — Zero Secret Values Exposed)

| Variable | Scope | `.env.local` Status | Notes / Finding |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public | `CONFIGURED` (`http://localhost:3000`) | Local development URL; Vercel Production must hold final custom `https://` origin once DNS is ready. |
| `NEXT_PUBLIC_ALLOW_INDEXING` | Public | `CONFIGURED` (`true`) | Enables production indexability while preview builds default to `noindex, nofollow` in `proxy.ts` and `app/robots.ts`. |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | `CONFIGURED` | Points to `https://pdsszcbepiqfhdpdjzln.supabase.co`. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | `CONFIGURED` | Present in `sb_publishable_*` format; never privileged. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only | **`MISSING`** | **Critical Production Blocker.** Missing in `.env.local` AND missing in live Vercel Production (`GET /api/ready` reports `databasePersistence: "unconfigured"`). Not imported in any client file (`lib/supabase/client.ts` verified safe). |
| `RESEND_API_KEY` | Server-only | `CONFIGURED` | Present (`len=36`); verified configured in Vercel Production (`emailTransport: "configured"`). |
| `CONTACT_EMAIL` | Server-only | `CONFIGURED` | Present (`len=27`). |
| `CONTACT_FROM_EMAIL` | Server-only | **`INVALID` FOR PROD (`@resend.dev` SANDBOX)** | **Critical Production Blocker (`BLOCKER: PRODUCTION EMAIL SENDER NOT VERIFIED`).** Uses `onboarding@resend.dev` sandbox domain (`len=47`). Must be switched to a verified firm domain sender (e.g., `no-reply@<verified-domain>`) with SPF/DKIM/DMARC before Go-Live. |
| `NEXT_PUBLIC_GTM_ID` | Public | `CONFIGURED` (`GTM-PB95HD25`) | Single GTM container loaded cleanly via `components/analytics/GoogleTagManager.tsx`. |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Public | `CONFIGURED` (`G-H0SN92PNJ8`) | Fallback only; suppressed automatically when `NEXT_PUBLIC_GTM_ID` is present (`gtagStandaloneCount: 0`). |

---

## 4. Live Production Telemetry (`https://shirsath-and-advocates.vercel.app`)

Probed directly during pre-launch verification against deployed commit `f8f4e54`:

- `GET /api/health` -> **`HTTP 200`** (`{"ok":true,"status":"healthy","environment":"production","commit":"f8f4e54"}`)
- `GET /api/ready` -> **`HTTP 503`** (`{"ok":false,"status":"degraded","checks":{"emailTransport":"configured","databasePersistence":"unconfigured"}}`)
- `POST /api/contact` -> **`HTTP 503`** (`{"ok":false,"error":"CONFIGURATION_ERROR","message":"We could not submit your enquiry at this time. Please try again later."}`)
- `GET /` -> **`HTTP 200`** with security headers (`Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`, `Content-Security-Policy`, `Permissions-Policy`, `Referrer-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`)
- `GET /areas-served/` -> **`HTTP 308`** -> `https://shirsath-and-advocates.vercel.app/areas`
- `GET /robots.txt` -> **`HTTP 200`**
- `GET /llms.txt` -> **`HTTP 404`** (uncommitted workspace SEO/GEO files not yet deployed to Vercel Production)

---

## 5. Active Blockers Preventing Launch (`GO` Gate Closed)

1. **`SUPABASE_SERVICE_ROLE_KEY` Missing in Vercel Production (and Local Env):** Blocks `POST /api/contact` (`503 CONFIGURATION_ERROR`), `/api/ready` (`503`), and live end-to-end verification of `submit_website_enquiry` RPC, deduplication, `consent_events`, and email delivery logs.
2. **`BLOCKER: PRODUCTION EMAIL SENDER NOT VERIFIED` (`CONTACT_FROM_EMAIL` Uses `@resend.dev` Sandbox):** Violates production transactional email deliverability/domain verification requirement. Requires a verified custom domain in Resend + updating `CONTACT_FROM_EMAIL` in Vercel Production.
3. **Custom Production Domain & Edge/CDN Cutover Incomplete:** Custom production domain DNS, SSL/Cloudflare rules, `NEXT_PUBLIC_SITE_URL`, and Google Search Console / Bing Webmaster submission are pending.
4. **Workspace SEO + GEO + AI-Agent Revamp Uncommitted/Undeployed:** Live Vercel Production currently runs `f8f4e54`; the verified workspace enhancements (`lib/office.ts`, `lib/site-entity.ts`, `lib/content-sources.ts`, `app/robots.ts`, `public/llms.txt`, `public/llms-full.txt`, updated JSON-LD/SSR FAQs) are pending git commit, push, and Vercel deployment.
