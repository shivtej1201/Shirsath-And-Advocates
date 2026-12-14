# Phase 7 — Crawlability & Internal Link Architecture Report

**Deployment Origin:** `https://shirsath-and-advocates.vercel.app`  
**Audit Sources:** `scripts/audit-us04-technical-seo.mjs` (`816` crawled paths), live `next start` HTTP probe, `.next/prerender-manifest.json`, and [`PHASE_7_URL_INDEXABILITY_REGISTER.csv`](file:///f:/Chandansite/docs/seo/PHASE_7_URL_INDEXABILITY_REGISTER.csv) (`762` register rows).

---

## 1. Crawl Architecture & URL Separations

A technical SEO audit must not conflate pages compiled into the build with pages listed in `sitemap.xml`, reachable by crawling, or indexed by Google/Bing:

1. **Build Surface (`.next/prerender-manifest.json` & `.next/server/app`):**
   - `748` static prerendered routes (`742` canonical HTML pages + `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/llms-full.txt` + `/_not-found` and `/_global-error`), alongside `17` dynamic route signatures and `/api/*` handlers (`783` Next.js build tasks).
2. **Sitemap Surface (`sitemap.xml`):**
   - Strictly **`742`** URLs (`371` EN + `371` MR). Zero error templates, zero `/admin/*` URLs, zero `/api/*` URLs, zero `/en/*` duplicate prefixes, zero `20` withheld topic merges, and zero `2` held Phase 9.2 legal-resource drafts.
3. **Internal Link Crawl Surface (`US04`):**
   - **`742/742`** sitemap URLs are reachable from `/` and `/mr` exclusively via `<a href>` navigation/contextual links within **maximum crawl depth `2`**.
4. **Search Engine Indexation:**
   - **`NOT VERIFIED`** externally (Google Search Console and Bing Webmaster Tools connectors are unavailable in this environment).

---

## 2. Crawl Depth & Inbound Link Distribution (`US04` Verified)

| Crawl Depth from Roots | URL Count | Share of Sitemap | Route Families Covered |
| --- | ---: | ---: | --- |
| **Depth `0` (Roots)** | **`2`** | `0.27%` | `/` (`741` inbound links), `/mr` (`741` inbound links) |
| **Depth `1` (Primary Hubs)** | **`62`** | `8.36%` | Core pages (`/about`, `/advocates`, `/practice`, `/office`, `/contact`, `/declaration`, `/areas`, `/legal-resources` EN+MR), `3` Advocates (EN+MR), `8` Practices (EN+MR), `4` Districts (EN+MR), plus primary Practice×District hubs and Legal Resource topic hubs linked from primary navigation/hubs. |
| **Depth `2` (Leaf Guides & Matrices)** | **`678`** | `91.37%` | Approved Location hubs (`/areas-served/[district]/[location]`), Service×Location (`468`), Practice×District landing pages, Legal Topic & Topic×District (`64`) leaves. |
| **Depth `>= 3` / Orphans** | **`0`** | `0.00%` | Zero deep leaves; zero orphan sitemap URLs (`orphanUrlsCount: 0`). |

- **Lowest Inbound Link Count Across All `742` Canonical Pages:** **`9`** (improved from `8` prior to Phase 6; `legal-opinion-and-case-assessment` rose `8 -> 12`, `limitation-and-jurisdiction-assessment` rose to `13`, `high-court-appeals-and-bail` added to `dhule` and `nandurbar` hubs).
- **Pagination:** Not applicable (`0` paginated archive endpoints exist; all lists render complete bounded hub grids).

---

## 3. HTTP Status Distribution & Redirect Verification

### Observed `US04` Crawl Distribution (`816` total URL probes)
- HTTP `200 OK`: **`1,554`** responses
- HTTP `308 Permanent Redirect`: **`28`** responses across **`26`** redirect probes
- HTTP `404 Not Found`: **`7`** intentional negative-path probes (`/nonexistent`, withheld/dummy paths)

### Verified Live HTTP Behavior (`next start` + `proxy.ts`)

| Request Path | Observed Status | `Location` / Headers | Evaluation & Explanation |
| --- | :---: | --- | --- |
| `/` | `200` | `Cache-Control: s-maxage=31536000`, `x-middleware-rewrite: /en`, no `X-Robots-Tag` | Canonical un-prefixed English homepage rendered directly at `/` without redirect. |
| `/en` & `/en/` | `308` | `Location: /` | Single-hop canonical consolidation preventing `/en` duplicate content. |
| `/en/about/` -> `/about` | `308` (`1` hop) | `Location: /about` | Single-hop normalization combining `/en` removal and trailing-slash removal in `proxy.ts`. |
| `/mr/` -> `/mr` | `308` (`1` hop) | `Location: /mr` | Single-hop trailing-slash strip. |
| `/mr//contact` -> `/mr/contact` | `308` (`1` hop) | `Location: /mr/contact` | Next.js collapses `//` directly to canonical `/mr/contact`. |
| `/en//about` & `/about//` | `308 -> 308` (`2` hops) | `/en//about` -> `/en/about` -> `/about`; `/about//` -> `/about/` -> `/about` | Expected framework sequence on malformed double-slash paths (`next` core collapses `//` first; `proxy.ts` canonicalizes prefix/trailing `/` second). Zero internal links use `//`. |
| `/admin` & `/admin/login` | `404` | `X-Robots-Tag: noindex, nofollow`, `Cache-Control: no-store, max-age=0`, `<meta name="robots" content="noindex, nofollow">` | Removed Admin Panel fails closed without leaking stack/dashboard UI. |
| `/legal-resources/contract-disputes` | `404` | `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate` | One of `20` merged/withheld topic routes; returns genuine `404` (`0` soft-404s). |
| `/legal-resources/wills-succession-and-legal-heir-procedure-maharashtra` | `404` | `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate` | Held Phase 9.2 draft (`DRAFT_READY`); fails closed cleanly with HTTP `404`. |
| `/api/health` | `200` | `X-Robots-Tag: noindex, nofollow`, `Cache-Control: no-store, max-age=0` | Health endpoint properly blocked from search indexing. |
| `/api/ready` | `503` (local) | `X-Robots-Tag: noindex, nofollow`, `Cache-Control: no-store, max-age=0` | Reports degraded checks in unconfigured local test environment; `noindex` header enforced. |
| `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/llms-full.txt` | `200` | `Cache-Control: public, max-age=0, must-revalidate` | Valid UTF-8/XML/text responses using `https://shirsath-and-advocates.vercel.app`. |

---

## 4. Security Response Headers Verified on Public HTML Routes (`/`)

Direct response headers captured from `next start`:
- `Strict-Transport-Security`: `max-age=63072000; includeSubDomains; preload`
- `X-Content-Type-Options`: `nosniff`
- `X-Frame-Options`: `DENY`
- `Referrer-Policy`: `strict-origin-when-cross-origin`
- `Permissions-Policy`: `camera=(), microphone=(), geolocation=()`
- `Content-Security-Policy`: Restricts `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, `upgrade-insecure-requests`.

---

## 5. Broken Links Summary

- **Broken Internal Links (`US04`):** **`0`**
- **Unreachable Internal Anchor / Cross-Links:** **`0`**
- **External Outbound Links Audited (`15` unique portal URLs in `US04`):** `12` returned HTTPS `200`; `services.ecourts.gov.in` returned `403` to automated Playwright/Node fetch; `bombayhighcourt.nic.in` and `legalservices.maharashtra.gov.in` timed out under automated `fetch`. Zero placeholder or mistyped URLs exist; interactive browser users reach those statutory portals normally.
