# Phase 11 — AI Crawler, Sitemap & Machine-Readable Manifest Validation

**Firm:** Shirsath & Associates  
**Canonical Origin Audited Locally:** `https://shirsath-and-advocates.vercel.app` (`NEXT_PUBLIC_SITE_URL`, `VERCEL_ENV=production`)  
**Audit Date:** 2026-12-14  
**Source Modules:** [`app/robots.ts`](file:///f:/Chandansite/app/robots.ts) · [`lib/seo/ai-crawler-policy.ts`](file:///f:/Chandansite/lib/seo/ai-crawler-policy.ts) · [`lib/seo/llms-manifests.ts`](file:///f:/Chandansite/lib/seo/llms-manifests.ts) · [`app/sitemap.ts`](file:///f:/Chandansite/app/sitemap.ts) · [`next.config.ts`](file:///f:/Chandansite/next.config.ts)

---

## 1. Search vs. Training Crawler Policy Verification (`/robots.txt`)

Built `.next/server/app/robots.txt.body` (`1,080` bytes) validates cleanly:
- **Sitemap declaration:** `Sitemap: https://shirsath-and-advocates.vercel.app/sitemap.xml` (`742` canonical URLs).
- **Standard & AI Search Retrieval Bots Explicitly Allowed on `/` (`Disallow: /api/`, `/admin/`):**
  - `*`, `Googlebot`, `Bingbot`
  - `OAI-SearchBot`, `ChatGPT-User` (OpenAI search indexing & user-triggered retrieval)
  - `Claude-SearchBot`, `Claude-User` (Anthropic search indexing & user retrieval)
  - `PerplexityBot`, `Perplexity-User`, `Applebot`
- **Foundation-Model Training Crawlers Isolated (`AI_TRAINING_CRAWLERS`):**
  - `GPTBot`, `ClaudeBot`, `Claude-Web`, `Google-Extended`, `Applebot-Extended` are emitted in independent rule blocks controlled by `BLOCK_AI_TRAINING_CRAWLERS`. Setting `BLOCK_AI_TRAINING_CRAWLERS=true` disallows `/` for training crawlers without blocking `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `Googlebot`, or `Bingbot` (`tests/unit/phase11-aeo-geo-discoverability.test.ts` verified).
- **Non-Production Preview Fail-Closed Rule:** When `isIndexingAllowed()` is `false` (`VERCEL_ENV=preview` or `NEXT_PUBLIC_ALLOW_INDEXING=false`), `robots.txt` emits `Disallow: /` across `*`, and both `/llms.txt` and `/llms-full.txt` return HTTP `404` with `X-Robots-Tag: noindex, nofollow`.

---

## 2. Machine-Readable Discovery Files Validation

| Endpoint | Local Build Size | Validated Content & Constraints | Production Deployment Note |
|---|---|---|---|
| `/sitemap.xml` | `742` URLs | Symmetric `371` EN + `371` MR canonical URLs; `0` held drafts, `0` excluded sub-localities, `0` admin/API URLs; clean `hreflang` pairs (`audit:seo-production` `0` errors). | Active live origin matches Vercel URL; deploy latest local build to synchronize post-Phase-2..11 content. |
| `/llms.txt` | `32,275` bytes (`214` unique URLs) | Under `100 KB` limit; `0` legacy `shirsathadvocates.in`/`shirsathassociates.in` references; qualifies `24/7` enquiry intake vs `08:00 AM–7:00 PM` Pimpalner office hours; states explicitly `"not a Google Search ranking signal"` and documents `Editorial & Factual Review: December 2026`. | **Live Drift Alert:** Deployed `b9b927b` `/llms.txt` on Vercel still serves pre-fix host strings until current local commits are authorized & deployed. |
| `/llms-full.txt` | `48,692` bytes (`278` unique URLs) | Extends `/llms.txt` with selective topic×location links + `6` EN/MR factual Q&As (`Q1` single Pimpalner office & intake hours, `Q2` 4-district & Aurangabad HC advocates, `Q3` 7/12 & Ferfar vs civil title, `Q4` service×location URLs, `Q5` zero branch offices, `Q6` offline `13` pending findings & excluded sub-localities). | **Live Drift Alert:** Same live deployment lag until owner authorizes release. |
| HTTP Security & Cache Headers (`next.config.ts`) | Verified in config | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, CSP (`upgrade-insecure-requests`), `Strict-Transport-Security`, and `llms*.txt` `Cache-Control: public, max-age=0, must-revalidate`. Does **not** block search/AI crawlers via response headers. | External Vercel firewall/bot protection rules (`Bot Fight Mode`) must keep `OAI-SearchBot`, `Claude-SearchBot`, and `PerplexityBot` permitted after deployment. |

---

## 3. Non-Guarantee & Schema Integrity Statement

- No proprietary or misleading AI-only schema types (`@type: "LLMContext"`, fake `Dataset` claims, or promotional `Review`/`AggregateRating`) were added.
- `llms.txt`, `llms-full.txt`, structured JSON-LD (`Organization`, `Person`, `WebSite`, `WebPage`, `LegalService`, `FAQPage`, `BreadcrumbList`, `Service`), and open `robots.txt` policies establish clean crawlability and factual provenance only—they do **not** guarantee AI citation or search ranking outcomes.
