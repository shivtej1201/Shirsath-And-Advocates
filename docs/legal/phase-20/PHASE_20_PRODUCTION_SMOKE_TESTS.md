# Phase 20 — Authorized Post-Deployment Production Verification Plan

**Execution Status:** **`NOT_EXECUTED`** (`0` live production checks executed — domain `shirsathassociates.in` DNS does not resolve and no deployment has been triggered)  
**Prerequisite:** Execute **strictly after** Gate 1 (`git push`), Gate 2 (Supabase PITR/snapshot + migrations `001`–`007` + reviewer/owner allowlist), and Gate 3 (DNS + TLS + Resend + Vercel Production deployment) receive explicit human authorization and complete cleanly.

---

## Live Smoke Verification Protocol (Zero Destructive Actions)

| # | Target / Endpoint | Authorized Verification Command / Action | Expected Pass Criteria | Status |
|---:|---|---|---|---|
| **1** | **Health Endpoint** (`GET /api/health`) | `curl -sSi https://shirsathassociates.in/api/health` | HTTP `200`, `{ ok: true, status: "healthy" }`, `X-Request-Id`, `Cache-Control: no-store, max-age=0`, `X-Robots-Tag: noindex, nofollow` | `NOT_EXECUTED` |
| **2** | **Readiness Endpoint** (`GET /api/ready`) | `curl -sSi https://shirsathassociates.in/api/ready` | HTTP `200`, `{ ok: true, status: "ready", checks: { emailTransport: "configured", databasePersistence: "configured" } }`, `no-store` | `NOT_EXECUTED` |
| **3** | **Apex HTTPS, `www` Redirect & HSTS** | `curl -sI http://shirsathassociates.in/`, `curl -sI https://www.shirsathassociates.in/`, `curl -sI https://shirsathassociates.in/` | `http://` and `www` issue permanent redirect -> `https://shirsathassociates.in/`; HTTPS response includes `Strict-Transport-Security`, CSP, `X-Frame-Options: DENY` | `NOT_EXECUTED` |
| **4** | **Bilingual Core & Advocate Routes** | Inspect `/`, `/mr`, `/about`, `/practice/property-law`, `/mr/practice/criminal-law`, `/practice/criminal-law/dhule`, `/advocates/chandan-d-shirsath` | HTTP `200`; `en-IN` / `mr-IN`; Pimpalner `424306` single office; 4-district counsel preserved; zero leaked dummy advocate slugs (`/advocates/john` -> `404`) | `NOT_EXECUTED` |
| **5** | **`/sitemap.xml`** | Fetch XML & count `<loc>` entries on `https://shirsathassociates.in/sitemap.xml` | HTTP `200`; exact **`742` URLs** (`371` EN + `371` MR); `100%` prefix `https://shirsathassociates.in`; `0` `.vercel.app`/`localhost`/held draft URLs | `NOT_EXECUTED` |
| **6** | **`/robots.txt`, `/llms.txt`, `/llms-full.txt`** | Fetch all three machine files over HTTPS | All `200`; `robots.txt` declares `Sitemap: https://shirsathassociates.in/sitemap.xml` and disallows `/api/`, `/admin/`; `llms*.txt` `214`/`278` URLs cleanly branded | `NOT_EXECUTED` |
| **7** | **Admin Draft Protection & Noindex** | Request `/admin/seo/drafts`, `/admin/seo/drafts/P9_2-DRAFT-WILLS-SUCCESSION`, `/api/seo/expansion/adjudication` unauthenticated | Admin pages -> `307` redirect to `/admin/login` + `X-Robots-Tag: noindex, nofollow`; Adjudication API `GET`/`POST` -> `401` + `Cache-Control: no-store` | `NOT_EXECUTED` |
| **8** | **Cron Secret Protection** | `POST https://shirsathassociates.in/api/seo/cron/sync_inventory` unauthenticated | Unauthenticated -> `401 CRON_UNAUTHORIZED`; only scheduled Vercel Cron (`Bearer <CRON_SECRET>`) returns `200` | `NOT_EXECUTED` |
| **9** | **Controlled Contact Validation & Live Submit** | (a) Submit malformed/empty payload to `POST /api/contact`; (b) With Owner approval, submit `1` marked verification enquiry on `/contact` | (a) `400`/`415` clean JSON error; (b) `200` + `ENQ-YYYY-XXXXXX`, DB rows (`clients`, `enquiries`, `consent_events`), and Resend `SENT` status on `@shirsathassociates.in` SPF/DKIM pass | `NOT_EXECUTED` |
| **10** | **Authorized Reviewer Login Check** | Non-allowlisted test user vs provisioned `reviewer`/`owner` sign in via `/admin/login` | Non-allowlisted user receives `403`; provisioned `reviewer` accesses `/admin/seo/drafts` read/review UI cleanly without bypassing anti-self-approval | `NOT_EXECUTED` |
