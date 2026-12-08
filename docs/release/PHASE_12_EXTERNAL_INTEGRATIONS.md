# Phase 12 — External Integrations Readiness & Verification

**Project:** Shirsath & Associates  
**Verification Principle:** Zero simulated connections or fabricated telemetry. Mocked unit tests validate client adapters locally cleanly; **all live external provider syncs remain `NOT_TESTED` / `BLOCKED_EXTERNAL`.**

---

## 1. Google Search Console (`GSC`)

- **Implemented Repository Code:** `lib/seo-intelligence/providers/gsc.ts` + `/api/seo/providers/gsc/connect`, `/callback`, `/properties`, `/disconnect` — OAuth 2.0 PKCE/HMAC state (`10m` expiry), `webmasters.readonly` scope, AES-256-GCM encrypted token storage via `SEO_TOKEN_ENCRYPTION_KEY`, verified site list selection, paginated `searchAnalytics/query`, quota-bounded URL inspection, and transient `429`/`5xx` exponential retry.
- **Checklist Status:**
  - [ ] **OAuth configuration (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_OAUTH_REDIRECT_URI`):** `BLOCKED_EXTERNAL` (keys missing in env; requires Google Cloud Console Web OAuth setup against final production HTTPS domain).
  - [ ] **Property ownership verification:** `NOT_TESTED` (cannot list verified GSC site properties without live OAuth & Supabase token persistence).
  - [ ] **Sitemap submission (`https://<PROD_DOMAIN>/sitemap.xml`):** `NOT_TESTED` (deferred until domain live).
  - [ ] **URL inspection & indexing status visibility:** `NOT_TESTED` (`GET /api/seo/providers` fails closed `503` without Supabase).

---

## 2. Bing Webmaster Tools

- **Implemented Repository Code:** `lib/seo-intelligence/providers/bing.ts` + `/api/seo/providers/bing/connect`, `/disconnect` — API key header authentication (`BING_WEBMASTER_API_KEY`, `BING_WEBMASTER_SITE_URL`), AES-256-GCM credential encryption, `GetQueryStats`, `GetPageStats`, `GetCrawlStats`, `GetUrlInfo`, and `GetFeeds` sitemap retrieval with independent error/retry states (`NOT_CONFIGURED | CONNECTED | EXPIRED | ERROR`).
- **Checklist Status:**
  - [ ] **Site ownership verification in Bing Webmaster:** `BLOCKED_EXTERNAL` (`BING_WEBMASTER_SITE_URL` not configured; domain offline).
  - [ ] **API key authentication (`BING_WEBMASTER_API_KEY`):** `NOT_CONFIGURED` / `BLOCKED_EXTERNAL`.
  - [ ] **Sitemap submission & `GetFeeds` / `GetCrawlStats` live visibility:** `NOT_TESTED`.

---

## 3. Justdial External NAP Directory (`OBS-JUSTDIAL-PIN-424305` / `P10-LEGAL-001`)

- **Verified Issue:** Third-party directory listing on `Justdial` shows postal code **`424305`**, conflicting with the Owner-verified office address across all `742` pages of the website: **Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra `424306`** (`+91 7887512383`).
- **Website Status:** Clean — zero `424305` occurrences exist across source code, rendered HTML (`742` pages), or JSON-LD Schema.
- **Manual Correction Verification Checklist (`AWAITING_OWNER` — External Action):**
  1. [ ] Owner logs into Justdial business listing management (`+91 7887512383` verification).
  2. [ ] Edit office postal code from **`424305`** to **`424306`** and confirm street/locality (`Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra`).
  3. [ ] Ensure hours match Website (`Office Hours: 08:00 AM – 7:00 PM, All days`; telephonic enquiry availability distinct from chamber/office hours, with no misleading promotional claims).
  4. [ ] Archive screenshot / confirmation email of updated Justdial public URL before closing `P10-LEGAL-001` and optionally populating `NEXT_PUBLIC_VERIFIED_SAME_AS`.

---

## 4. Transactional Email (`Resend`) & Web Analytics (`GTM` / `GA4`)

- **Resend (`RESEND_API_KEY`, `CONTACT_EMAIL`, `CONTACT_FROM_EMAIL`):** Keys are present in `.env.local`, and `lib/email.ts` + `app/api/contact/route.ts` pass mocked unit & integration verification (`dispatchTrackedContactEmails`, resilient DB-first persistence preserving enquiries even if email fails). **Live production Resend delivery + domain SPF/DKIM verification for the final firm domain remain `NOT_TESTED` cleanly alongside live Supabase DB (`BLOCKED_EXTERNAL`).**
- **Google Tag Manager (`GTM-PB95HD25`) / GA4 (`G-H0SN92PNJ8`):** Present in `.env.local`; CSP `next.config.ts` allowlists `googletagmanager.com` and `google-analytics.com`; unit (`analytics-gtm.test.ts`) and E2E (`gtm.spec.ts`) tests verify zero PII leakage into `dataLayer`. Live production analytics container traffic awaiting live domain deploy.
