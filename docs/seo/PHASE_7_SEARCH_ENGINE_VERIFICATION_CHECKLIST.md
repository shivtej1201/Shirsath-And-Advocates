# Phase 7 — Search Engine & External Verification Checklist

**Target Property (Current Preserved Host):** `https://shirsath-and-advocates.vercel.app`  
**External Indexation Baseline at Phase 7 Close:** **`NOT VERIFIED`**  
**Note:** Local `.next/` build checks, `742` sitemap entries, and local `next start` HTTP `200` responses prove *technical crawlability and eligibility* only — they do NOT prove live search-engine indexation, impressions, or rankings. Complete each step below after authorized production push/deployment.

---

## 1. Google Search Console (GSC) Verification

| # | Action | Exact Check / Target | Expected Verification State | Current Status |
| --- | --- | --- | --- | :---: |
| **GSC-1** | **Property Access & Ownership** | Confirm URL-prefix property `https://shirsath-and-advocates.vercel.app/` is verified via HTML tag or meta verification (`google-site-verification` env var if used) without custom-domain DNS edits. | Ownership `Verified` in GSC for exact HTTPS origin. | **NOT VERIFIED** *(requires external GSC console)* |
| **GSC-2** | **Sitemap Submission** | Submit `https://shirsath-and-advocates.vercel.app/sitemap.xml` under *Sitemaps*. | Status `Success`, `Discovered pages = 742` (or exact canonical count), `0` fetch errors. | **NOT VERIFIED** |
| **GSC-3** | **Canonical URL Inspection (Home & MR)** | Inspect `/` and `/mr` via *URL Inspection -> Test Live URL*. | `Page fetch: Successful`, `Google-selected canonical == User-declared canonical`, `en-IN`/`mr-IN` hreflang recognized. | **NOT VERIFIED** |
| **GSC-4** | **Representative Leaf Inspections** | Inspect samples across all 10 route groups (`/advocates/chandan-d-shirsath`, `/practice/criminal-law`, `/areas-served/dhule`, `/areas-served/pune/pune`, `/criminal-lawyers-in-dhule`, `/practice/criminal-law/sakri`, `/legal-resources/bail`, `/legal-resources/bail/dhule`, `/mr/office`, `/mr/contact`). | Live fetch `200`, `Indexing allowed: Yes`, valid mobile usability, valid breadcrumb/schema parse with `0` Rich Result critical errors. | **NOT VERIFIED** |
| **GSC-5** | **Negative Exclusion Verification** | Inspect `/admin/login`, `/en/about`, and `/legal-resources/wills-succession-and-legal-heir-procedure-maharashtra`. | `/admin/login` and held draft report `404` / not indexed; `/en/about` follows single `308` to `/about`. | **NOT VERIFIED** |
| **GSC-6** | **Index Coverage Report** | Review *Indexing -> Pages* after initial crawl wave. | No widespread `Crawled - currently not indexed` or `Duplicate without user-selected canonical` spikes on core hubs. | **NOT VERIFIED** |
| **GSC-7** | **Performance (Impressions, Clicks, CTR)** | Export *Search results* baseline (`28d` after crawl). | Real impressions, clicks, average position, and CTR logged factually (never fabricated). | **NOT VERIFIED** |
| **GSC-8** | **CrUX Field Core Web Vitals** | Inspect *Experience -> Core Web Vitals* in GSC / PageSpeed Insights field view. | Separate real-user CrUX Good/Needs Improvement URL counts from local Chromium lab scores. | **NOT VERIFIED** |

---

## 2. Bing Webmaster Tools Verification

| # | Action | Exact Check / Target | Expected Verification State | Current Status |
| --- | --- | --- | --- | :---: |
| **BING-1** | **Site Verification** | Verify `https://shirsath-and-advocates.vercel.app/` (via GSC import or Bing meta verification). | Ownership verified in Bing Webmaster Tools. | **NOT VERIFIED** *(requires external Bing account)* |
| **BING-2** | **Sitemap Submission** | Submit `https://shirsath-and-advocates.vercel.app/sitemap.xml` under *Sitemaps*. | Status `Success`, `742` URLs parsed without XML schema errors. | **NOT VERIFIED** |
| **BING-3** | **Bing URL Inspection & Live Fetch** | Run *URL Inspection* on `/`, `/mr`, `/advocates/chandan-d-shirsath`, and `/practice/property-law/pimpalner`. | Bingbot fetches HTTP `200`, respects `<link rel="canonical">`, detects no `noindex` blockers. | **NOT VERIFIED** |
| **BING-4** | **Site Scan & SEO Reports** | Trigger *Site Scan* and review *SEO Reports* for HTTP errors or duplicate metadata. | Zero missing titles, zero duplicate meta descriptions, zero internal `404` links. | **NOT VERIFIED** |
| **BING-5** | **Search Performance Baseline** | Check *Search Performance* for impressions, clicks, and CTR after crawl stabilization. | Real Bing/Copilot impressions & clicks recorded without guesswork. | **NOT VERIFIED** |

---

## 3. Production Edge, Robots & AI Search Accessibility Checks (Post-Deployment)

| # | Action | Exact Command / Endpoint | Expected Result | Current Status |
| --- | --- | --- | --- | :---: |
| **EDGE-1** | **Live `robots.txt` Check** | `curl -s https://shirsath-and-advocates.vercel.app/robots.txt` | HTTP `200`; `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Googlebot`, `Bingbot` allowed on `/`; `/api/` and `/admin/` disallowed; `Sitemap: https://shirsath-and-advocates.vercel.app/sitemap.xml`. | **READY LOCALLY; LIVE PROD PENDING** |
| **EDGE-2** | **Preview Deployment `noindex` Check** | Fetch any Vercel Preview URL (`VERCEL_ENV=preview`) `/robots.txt` and headers on `/`. | Preview `/robots.txt` returns `Disallow: /` and `X-Robots-Tag: noindex, nofollow`. | **READY LOCALLY; LIVE PREVIEW PENDING** |
| **EDGE-3** | **Vercel WAF / Bot Challenge Audit** | Inspect Vercel Dashboard -> *Firewall / Security* and test non-browser User-Agents (`OAI-SearchBot`, `Claude-SearchBot`, `Googlebot`). | Ensure no edge challenge / Bot Fight block returns `403`/CAPTCHA to approved search crawlers. | **NOT VERIFIED** *(external Vercel edge config)* |
| **EDGE-4** | **Live `llms.txt` & `llms-full.txt`** | `curl -sI https://shirsath-and-advocates.vercel.app/llms.txt` & `/llms-full.txt` | HTTP `200`, `text/plain; charset=utf-8`, `0` occurrences of unlaunched `shirsathassociates.in`. | **READY LOCALLY; LIVE PROD PENDING** |
| **EDGE-5** | **External Portal Accessibility Spot-Check** | Verify `bombayhighcourt.nic.in`, `services.ecourts.gov.in`, `legalservices.maharashtra.gov.in` in interactive browser. | Links load for human visitors (automated Phase 7 `US04` fetch received gov WAF `403`/timeout). | **MANUAL BROWSER CHECK** |
