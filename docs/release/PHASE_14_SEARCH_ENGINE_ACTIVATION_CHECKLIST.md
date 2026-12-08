# Phase 14 — Search Engine Activation & Monitoring Checklist

**Target Property:** `https://shirsathassociates.in`  
**Expected Sitemap Indexable Inventory:** `742` canonical EN/MR URLs (`371` EN + `371` MR)  
**Activation Status in Phase 14:** **`BLOCKED_EXTERNAL / NOT_STARTED`** *(Do not verify properties or submit sitemaps until DNS, TLS, live deployment, and Owner authorization are complete.)*

---

## Pre-Submission Gate (Must Pass First)

- [ ] `shirsathassociates.in` DNS resolves cleanly (`A`/`CNAME`) and HTTPS TLS certificate is valid.
- [ ] Vercel Production build uses `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in`, `NEXT_PUBLIC_ALLOW_INDEXING=true`, and `VERCEL_ENV=production`.
- [ ] `GET https://shirsathassociates.in/api/ready` returns `HTTP 200` (`databasePersistence: "configured"`, `emailTransport: "configured"`).
- [ ] `GET https://shirsathassociates.in/robots.txt` returns `HTTP 200`, allows `/` (disallows `/admin/` and `/api/`), and lists `Sitemap: https://shirsathassociates.in/sitemap.xml`.
- [ ] `GET https://shirsathassociates.in/sitemap.xml` returns `HTTP 200` (`application/xml`), exactly `742` `<loc>` URLs starting with `https://shirsathassociates.in` (`0` `localhost` or `.vercel.app` URLs).
- [ ] Optional AI manifests (`public/llms.txt` & `public/llms-full.txt`) updated cleanly to `https://shirsathassociates.in` (`P14-URL-001`).

---

## 1. Google Search Console (`GSC`) Activation Checklist

- [ ] **Verify Property Ownership:** Verify domain property (`sc-domain:shirsathassociates.in`) via DNS TXT record (recommended) or URL-prefix property (`https://shirsathassociates.in`) in GSC.
- [ ] **Authorize Command Center OAuth (`read-only`):** Provision `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_OAUTH_REDIRECT_URI=https://shirsathassociates.in/api/seo/providers/gsc/callback`, and `SEO_TOKEN_ENCRYPTION_KEY`, then connect & select verified property in `/admin/seo/operations`.
- [ ] **Submit Sitemap:** Submit `https://shirsathassociates.in/sitemap.xml` in GSC (only after Owner deployment sign-off & live `200` verification).
- [ ] **Inspect Canonical Samples via GSC URL Inspection:**
  - `/` (EN home) & `/mr` (MR home) -> confirm Google-selected canonical matches user-declared canonical & reciprocal `hreflang`.
  - `/practice/criminal-law/dhule` & `/mr/practice/criminal-law/dhule`.
  - `/areas-served/pune/pune` & `/legal-resources/property-disputes`.
  - Spot-check `308` redirects (`/en` -> `/`, `/areas-served` -> `/areas`) and withheld `404` drafts (`/legal-resources/wills-succession-and-legal-heir-procedure-maharashtra`).
- [ ] **Monitor Post-Launch Crawl & Coverage:** Watch GSC *Pages / Indexing* report for unexpected `4xx`/`5xx`, `Duplicate without user-selected canonical`, or `Alternate page with proper canonical` anomalies; **no rankings or indexing timelines are promised.**

---

## 2. Bing Webmaster Tools Activation Checklist

- [ ] **Verify Site Ownership:** Add & verify `https://shirsathassociates.in` in Bing Webmaster Tools (DNS CNAME/TXT or GSC import).
- [ ] **Provision Credentials:** Set `BING_WEBMASTER_API_KEY` and `BING_WEBMASTER_SITE_URL=https://shirsathassociates.in` on server, then connect in `/admin/seo/operations`.
- [ ] **Submit Sitemap:** Submit `https://shirsathassociates.in/sitemap.xml` in Bing Webmaster Tools and verify `GetFeeds` reports clean ingestion.
- [ ] **Robots & Crawl Monitoring:** Use Bing *Robots.txt Tester* and monitor `GetCrawlStats` / `GetPageStats` for crawl errors or blocked static assets.

---

## 3. Ongoing Automated Operational Telemetry

- [ ] Run initial manual worker checks (`sync_inventory`, `gsc_sync`, `bing_sync`) via `/admin/seo/operations`.
- [ ] Verify Vercel Cron (`vercel.json` `10` schedules) runs cleanly with `Bearer <CRON_SECRET>` without `401` or `503` errors.
- [ ] Verify Google Tag Manager (`GTM-PB95HD25`) & telemetry exclude any form PII cleanly in production.
