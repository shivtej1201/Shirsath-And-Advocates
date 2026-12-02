# Shirsath & Associates — Final Pre-Launch & Production Acceptance Matrix

- **Updated:** 2026-12-02
- **Git Branch & Commit Verified:** `main` · `d8274d3` (`origin/main = d8274d3`, working tree clean prior to updating this matrix)
- **Live Vercel Host Audited:** `https://shirsath-and-advocates.vercel.app` (`GET /api/health` -> `200`, `commit: "d8274d3"`)
- **Final Gate Verdict:** **`NO-GO — PRODUCTION BLOCKED`**

---

| Area | Status | Live & Verified Evidence | Blocker |
|---|---|---|---|
| **Repository** | **PASS** | Branch `main` clean at `d8274d3`, synced 1-to-1 with `origin/main` (`https://github.com/shivtej1201/Shirsath-And-Advocates.git`). | — |
| **TypeScript** | **PASS** | `npm run typecheck` (`tsc --noEmit`): `0` errors on `d8274d3`. | — |
| **Lint** | **PASS** | `npm run lint` (`eslint .`): `0` errors, `0` warnings on `d8274d3`. | — |
| **Build** | **PASS** | `npm run build` (`next build`): `749/749` static pages built cleanly on `d8274d3`. | — |
| **Unit** | **PASS** | Vitest `31/31` files (`157/157` total unit + integration tests) passed on `d8274d3`. | — |
| **Integration** | **PASS** | `tests/integration/contact-api.test.ts` passed inside `31/31` Vitest suite (mocked RPC & Resend boundaries). | — |
| **E2E** | **PASS** | `npx playwright test --workers=2`: `67` passed, `43` cross-viewport skips, `0` failed on `d8274d3`. | — |
| **Contact API** | **FAIL** | Live `POST https://shirsath-and-advocates.vercel.app/api/contact` with valid payload returns `HTTP 503 CONFIGURATION_ERROR` (`requestId: 3f475955-e28a-48c8-b6b4-2e0ca8f9a007`). Negative gates pass (`405`, `403`, `415`, `400` JSON, `413`, `400` consent, `400` email, `200` honeypot). | `SUPABASE_SERVICE_ROLE_KEY` unconfigured in Vercel Production (`databasePersistence = unconfigured`). |
| **`/api/ready`** | **FAIL** | Live `GET https://shirsath-and-advocates.vercel.app/api/ready` returns `HTTP 503` (`"ok": false`, `"status": "degraded"`, `"emailTransport": "configured"`, `"databasePersistence": "unconfigured"`). | Must return `HTTP 200` (`databasePersistence: "configured"`) after setting `SUPABASE_SERVICE_ROLE_KEY` and redeploying. |
| **Supabase** | **BLOCKED** | Migration file `supabase/migrations/202612010001_contact_enquiry_consent.sql` exists in repo; `SUPABASE_SERVICE_ROLE_KEY` is **MISSING** in Vercel Production and `.env.local`; live Supabase MCP plugin not signed in. | Configure `SUPABASE_SERVICE_ROLE_KEY` in Vercel Production, confirm migration applied on `pdsszcbepiqfhdpdjzln.supabase.co`, and verify live row + RPC execution. |
| **Consent** | **BLOCKED** | Live API rejects `consent: false` (`HTTP 400 VALIDATION_ERROR`); immutable `consent_events` DB record insertion blocked until Supabase persistence works in production. | Blocked by missing `SUPABASE_SERVICE_ROLE_KEY` / live DB E2E run. |
| **Duplicate protection** | **BLOCKED** | SHA-256 `submission_hash` deduplication (`10`-minute window) implemented in `submit_website_enquiry()` and verified locally; live E2E replay blocked by `503`. | Blocked by live Supabase persistence configuration. |
| **Resend** | **BLOCKED** | `/api/ready` reports `emailTransport: "configured"`, while `.env.local` shows sandbox `CONTACT_FROM_EMAIL = Shirsath & Associates <onboarding@resend.dev>` and live emails could not fire behind `503` persistence gate. | Verify firm's custom sending domain in Resend (SPF, DKIM, DMARC), set production `CONTACT_FROM_EMAIL` to custom domain (never `onboarding@resend.dev`), and verify live office + visitor email delivery. |
| **Security** | **PASS** | Repo credential scan `0` leaked tokens/keys; `.env.local` gitignored; HTTP->HTTPS `308`; `HSTS`, `CSP`, `nosniff`, `DENY`, `strict-origin-when-cross-origin`, `Permissions-Policy`; `/api/contact` `Cache-Control: no-store, max-age=0`; negative API gates verified live. | — |
| **Accessibility** | **PASS** | Live `axe-core` WCAG 2.2 AA scan across `11` representative Vercel pages: `0` violations; full build `audit-us08-accessibility.mjs` (`743` pages): `0` violations; `0` horizontal overflow across `320–1920` px (`10` widths) live. | — |
| **Performance** | **PASS** | Live warmed static edge routes `22–62ms` TTFB / `99–167ms` load (`/mr`: `166ms` TTFB / `690ms` load; initial cold TLS `/` TTFB `4456ms` / `6515ms` load); `749` static SSG pages with no unnecessary client JS. | Advisory: re-check mobile Lighthouse/CrUX after Cloudflare & custom domain cutover. |
| **SEO** | **PASS** | Live crawl of `742` URLs on `d8274d3`: `742/742` `HTTP 200`, `0` dup titles/descriptions, `0` `localhost:3000` leaks, `5/5` single-hop `308` redirects, withheld route `404`. | Re-run live crawl on final custom domain after cutover. |
| **GEO** | **PASS** | `212/212` benchmark queries passed; live topic, practice, district, and location pages serve direct Q&A blocks and official statutory citations. | — |
| **AI readiness** | **PASS** | Live `GET /robots.txt`, `GET /llms.txt`, and `GET /llms-full.txt` all return `HTTP 200` on `https://shirsath-and-advocates.vercel.app`. | — |
| **Sitemap** | **PASS** | Live `GET /sitemap.xml` returns `HTTP 200` with `742` canonical URLs (`371` EN + `371` MR). | — |
| **Hreflang** | **PASS** | Live `742`-URL crawl confirms `0` `hreflangErrors` (`en-IN`, `mr-IN`, `x-default` present across all routes). | — |
| **Schema** | **PASS** | Live `742`-URL crawl confirms `0` missing JSON-LD scripts across `742` routes (`WebPage`, `Organization`, `Person`, `LegalService`, `Service`, `FAQPage`, `BreadcrumbList`). | — |
| **Compliance** | **PASS** | Live `742`-URL crawl & full source/HTML audits confirm `0` promotional/outcome violations, `0` court-hierarchy violations (strictly Aurangabad Bench), `0` false branch-office claims, single GTM `GTM-PB95HD25` (`gtag = 0`, `0` PII). | — |
| **Vercel** | **FAIL** | Deployment `d8274d3` built and live on `shirsath-and-advocates.vercel.app` (`GET /api/health` -> `200`), **but** Production Environment Variables lack `SUPABASE_SERVICE_ROLE_KEY`, final verified `CONTACT_FROM_EMAIL`, and final custom domain `NEXT_PUBLIC_SITE_URL` (Vercel plugin not signed in). | Add Production env vars in Vercel Dashboard / CLI and trigger redeploy. |
| **Cloudflare** | **BLOCKED** | Current Vercel host resolves directly to Vercel IPs (`64.29.17.67`, `216.198.79.67`) with no `cf-ray` header; Cloudflare plugin not signed in. | Configure custom domain DNS in Cloudflare, enable SSL/TLS `Full (strict)`, and exclude `/api/contact` & `/api/ready` from edge caching. |
| **Domain** | **BLOCKED** | Live deployment still serves on temporary Vercel subdomain `https://shirsath-and-advocates.vercel.app`; custom firm domain is not yet attached or verified. | Attach custom domain in Vercel + Cloudflare DNS and set `NEXT_PUBLIC_SITE_URL` to the final HTTPS domain. |
| **GSC** | **BLOCKED** | Deferred per Phase 8 & Phase 21 gate because `/api/ready` returns `503` and custom domain is not yet live. | Verify property & submit `/sitemap.xml` after custom domain + `/api/ready = 200` pass. |
| **Bing** | **BLOCKED** | Deferred per Phase 8 & Phase 22 gate because `/api/ready` returns `503` and custom domain is not yet live. | Verify property & submit `/sitemap.xml` after custom domain + `/api/ready = 200` pass. |
