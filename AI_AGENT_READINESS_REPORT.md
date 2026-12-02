# Shirsath & Associates — AI-Agent Readiness & Discovery Report

- **Generated:** 2026-12-02
- **Workspace Root:** `f:\Chandansite`
- **Workspace Status:** **PASS Locally** — **Production Live Parity Pending Deployment** (`f8f4e54` currently serves `HTTP 404` on `/llms.txt`)

---

## 1. AI Crawler Policy (`app/robots.ts`)

Production builds (`isIndexingAllowed() === true`) explicitly grant read access (`Allow: /`, `Disallow: ['/api/']`) while shielding non-indexable API routes and linking `sitemap.xml` for:

- `*` (general web crawlers)
- `Googlebot`, `Bingbot`, `Applebot`
- `OAI-SearchBot`, `GPTBot`, `ChatGPT-User`
- `PerplexityBot`, `ClaudeBot`

Non-production preview environments automatically fall back to `{ userAgent: '*', disallow: '/' }` alongside `X-Robots-Tag: noindex, nofollow` in `proxy.ts`.

---

## 2. Optional AI-Agent Discovery Layer (`public/llms.txt` & `public/llms-full.txt`)

- **`public/llms.txt`:** `7,349` bytes (`7.18 KB`, well below `100 KB` budget) — concise curated summary of Shirsath & Associates (`Advocates & Legal Associates`), Pimpalner office facts, `24/7` enquiry vs `08:00 AM – 7:00 PM` office hours, non-branch disclosure, BCI non-solicitation rules, top canonical EN/MR hubs, regional advocate assignments (`Dhule`/`Nandurbar`, `Nashik`, `Pune`), practice domains, and links to `/llms-full.txt`, `/sitemap.xml`, and `/robots.txt`.
- **`public/llms-full.txt`:** `11,959` bytes (`11.68 KB`) — extended machine-readable factual reference.
- **Middleware Exclusion (`proxy.ts`):** `llms\.txt|llms-full\.txt` excluded from locale rewrite matcher so both `GET` and `HEAD` requests return direct `HTTP 200` plain text without redirects.
- **Important Technical Caveat:** Explicitly framed inside the manifest and project documentation as an **optional AI-agent discovery layer**, **not** a Google Search ranking signal.

---

## 3. Machine-Readable URL Inventory (`docs/SEO_URL_INVENTORY.csv`)

- **Rows Generated:** `700` data rows (`701` lines including CSV header) covering canonical URL, alternate URL, locale (`en-IN`/`mr-IN`), route type, indexation state, mapped advocate, practice domain, district/location slug, title/meta character checks, and internal link metrics.

---

## 4. Production Deployment Gap Observed

Live probe against `https://shirsath-and-advocates.vercel.app` (running commit `f8f4e54`):
- `GET /robots.txt` -> `HTTP 200` (pre-revamp `robots.txt` rules)
- `GET /llms.txt` -> **`HTTP 404`** (because the SEO/GEO/AI-Agent workspace changes have not yet been committed and pushed to `origin/main`)
