# Shirsath & Associates — Pre-Launch Acceptance Matrix

- **Generated:** 2026-12-02
- **Target Release:** `main` (`f8f4e54` + uncommitted SEO/GEO/AI-Agent workspace changes)
- **Production URL:** `https://shirsath-and-advocates.vercel.app`
- **Overall Launch Decision:** **`PRE-LAUNCH STATUS: BLOCKED`** -> **`NO-GO — PRODUCTION BLOCKED`**

---

| Area / Audit Gate | Status | Evidence & Metrics | Blocking Action Required (if not PASS) |
|---|---|---|---|
| **1. TypeScript, Lint & Unit/Integration Suite** | **PASS** | `npm run typecheck` (`0` errors); `npm run lint` (`0` errors, `0` warnings); Vitest (`30` files, `153` tests passed). | — |
| **2. Next.js Production Build** | **PASS** | `npm run build` cleanly built `701/701` static pages. | — |
| **3. Playwright End-to-End Suite** | **PASS** | `npx playwright test --workers=2`: `67` passed, `43` intentional project-filtered skips (`0` failures). | — |
| **4. Hero Artwork Integration & Asset Budget** | **PASS** | `public/images/hero-emblem-bg.webp` = `69,962` bytes (`<= 100 KB`); live HTML copy intact; `0` overflow across `320`–`1920` px. | — |
| **5. Contact API Validation, Rate Limit & Error Hardening** | **PASS (Code / Local Negative Paths)** | `8/8` local HTTP error tests passed (`405`, `415`, `403`, `413`, `400` × 2, `503`, `429`) with `no-store` & zero internal leaks. | — |
| **6. Production Database Persistence (`/api/ready` & Supabase RPC)** | **BLOCKED** | Live `GET /api/ready` returns `HTTP 503` (`databasePersistence: "unconfigured"`); `POST /api/contact` returns `HTTP 503 CONFIGURATION_ERROR`; `SUPABASE_SERVICE_ROLE_KEY` is **MISSING** in Vercel Production and `.env.local`. | Configure server-only `SUPABASE_SERVICE_ROLE_KEY` in Vercel Production (`https://pdsszcbepiqfhdpdjzln.supabase.co`), ensure Supabase migration `202612010001_contact_enquiry_consent.sql` is applied, redeploy, and re-verify `GET /api/ready` -> `200` + real `POST /api/contact` persistence (`enquiries`, `consent_events`, `interaction_events`, dedup). |
| **7. Production Transactional Email Sender (`Resend`)** | **BLOCKED (`BLOCKER: PRODUCTION EMAIL SENDER NOT VERIFIED`)** | `.env.local` `CONTACT_FROM_EMAIL` uses `@resend.dev` sandbox (`onboarding@resend.dev`). Live Vercel `emailTransport` reports configured using preview/sandbox secrets. | Verify firm's custom sending domain in Resend (SPF + DKIM + DMARC), update `CONTACT_FROM_EMAIL` in Vercel Production to verified domain address (never Gmail/Yahoo or `@resend.dev`), redeploy, and test live email delivery to `CONTACT_EMAIL` + submitter acknowledgement. |
| **8. Technical SEO, Sitemap (`694`), Redirects (`11`) & Withheld `404` (`20`)** | **PASS (Workspace)** | `audit:seo-production`, `audit:mapping`, `audit:seo-content`, `audit:court-hierarchy` all **PASS** with `0` critical failures, `0` orphans, `0` dup titles/descriptions. | Workspace changes must be committed, pushed, and deployed to Vercel Production (`f8f4e54` is stale). |
| **9. GEO Entity Unification & `llms.txt` / `robots.txt` Discovery** | **PASS (Workspace) / PENDING DEPLOY** | `200/200` GEO benchmark queries pass; `robots.txt`, `/llms.txt` (`7,349` B), `/llms-full.txt` (`11,959` B) return `200` locally. Deployed `f8f4e54` currently serves `404` on `/llms.txt`. | Commit, push, and deploy SEO/GEO workspace commits to Vercel Production. |
| **10. GTM Single Container (`GTM-PB95HD25`) & Zero-PII Guard** | **PASS** | `gtmScriptCount: 1`, `gtagStandaloneCount: 0`, `containsPii: false`, disclaimer modal storage isolated from analytics & contact consent. | — |
| **11. Accessibility & Legal Compliance (BCI Rules)** | **PASS** | `audit-us08-accessibility.mjs`: `695` pages, `0` violations; `audit-us06-compliance.mjs`: `694` pages, `0` violations; `50/50` responsive checks zero overflow. | — |
| **12. Performance & Security Headers** | **PASS (with Advisory)** | Security headers active (`HSTS`, `CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`); throttled mobile-390 LCP advisory (`3268ms` `/`, `3772ms` `/mr`); CLS `0`. | Monitor mobile LCP in real field CrUX / Lighthouse after Cloudflare/custom domain cutover. |
| **13. Custom Domain, DNS/Cloudflare & Search Console / Bing** | **BLOCKED** | `.env.local` has `NEXT_PUBLIC_SITE_URL=http://localhost:3000`; currently live only on `*.vercel.app` (`f8f4e54`). Custom domain, DNS/Cloudflare SSL, and GSC/Bing verification are outside automated shell credentials. | Configure final custom domain, DNS/Cloudflare proxy/SSL (`Full (strict)`), set Vercel Production `NEXT_PUBLIC_SITE_URL`, redeploy, and verify/submit `sitemap.xml` in Google Search Console & Bing Webmaster Tools. |
