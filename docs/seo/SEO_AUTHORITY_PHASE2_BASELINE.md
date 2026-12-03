# Shirsath & Associates — SEO + GEO + AI Authority Phase 2 Baseline

- **Captured:** 2026-12-03
- **Git Branch & HEAD:** `main` · `6e99252` (`nothing to commit, working tree clean` before Phase 2 additions)
- **Application Code Baseline:** `d8274d3` (`feat(seo): integrate 8 practice areas and expand GEO, AI discovery, and governance (742 routes)`)
- **Production Deployment Audited:** `https://shirsath-and-advocates.vercel.app` (temporary Vercel host; final custom firm domain not yet attached)

---

## 1. Baseline URL & Page Architecture Metrics

| Metric | Baseline Value | Evidence Source |
|---|---:|---|
| **Indexable Canonical URLs (`sitemap.xml`)** | **742** | `docs/GEO_AUDIT_METRICS.json` / `SEO_PAGE_INVENTORY.csv` |
| **English Indexable URLs (`/`, `/...`)** | **371** | `SEO_PAGE_INVENTORY.csv` / `docs/SEO_URL_INVENTORY.csv` |
| **Marathi Indexable URLs (`/mr`, `/mr/...`)** | **371** | `SEO_PAGE_INVENTORY.csv` / `docs/SEO_URL_INVENTORY.csv` |
| **Static Build Pages (`next build`)** | **749** | `PRE_LAUNCH_ACCEPTANCE_MATRIX.md` |
| **Core Static Pages (Home, About, Advocates, Practice, Office, Contact, Declaration)** | **14** (`7` EN + `7` MR) | `docs/SEO_URL_INVENTORY.csv` |
| **Advocate Profiles (`/advocates/<slug>`)** | **6** (`3` EN + `3` MR) | `docs/SEO_URL_INVENTORY.csv` |
| **Practice Detail Pages (`/practice/<slug>`)** | **16** (`8` EN + `8` MR) | `docs/SEO_URL_INVENTORY.csv` |
| **Geographic Coverage Hub (`/areas`)** | **2** (`1` EN + `1` MR) | `docs/SEO_URL_INVENTORY.csv` |
| **District Hubs (`/areas-served/<district>`)** | **8** (`4` EN + `4` MR) | `docs/SEO_URL_INVENTORY.csv` |
| **City / Taluka Location Pages (`/areas-served/<district>/<location>`)** | **78** (`39` EN + `39` MR) | `docs/SEO_URL_INVENTORY.csv` |
| **Practice × District Pages (`/<practice>-lawyers-in-<district>`)** | **32** (`16` EN + `16` MR) | `docs/SEO_URL_INVENTORY.csv` |
| **Service × Location Matrix Pages (`/practice/<service>/<location>`)** | **468** (`234` EN + `234` MR) | `docs/SEO_URL_INVENTORY.csv` |
| **Legal Resources Hubs (`/legal-resources`)** | **2** (`1` EN + `1` MR) | `docs/SEO_URL_INVENTORY.csv` |
| **Legal Knowledge Topic Guides (`/legal-resources/<topic>`)** | **52** (`26` EN + `26` MR) | `docs/SEO_URL_INVENTORY.csv` |
| **Selective Topic × Location Guides (`/legal-resources/<topic>/<location>`)** | **64** (`32` EN + `32` MR) | `docs/SEO_URL_INVENTORY.csv` |

---

## 2. Technical SEO, Graph & AI Discovery Baseline

| Signal / Gate | Baseline Value | Notes |
|---|---|---|
| **Canonical Architecture** | Clean (`0` conflicts) | Non-trailing-slash lowercase URLs; `/en/...` redirects via `308` to `/` root canonicals |
| **Hreflang** | Clean (`0` errors) | Reciprocal `en-IN`, `mr-IN`, `x-default` across all 371 bilingual pairs |
| **XML Sitemap** | Clean (`742` URLs) | `GET /sitemap.xml` includes strictly verified/approved/indexable URLs |
| **Structured Data (`JSON-LD`)** | Active across all 742 pages | `WebPage`, `WebSite`, `Organization`, `LegalService`, `Service`, `Person`, `AdministrativeArea`, `FAQPage`, `BreadcrumbList`, `ItemList`; `Organization` lacks explicit `areaServed` & `knowsAbout`, and `Service_x_Location` / `Practice_x_District` lack source citations |
| **GEO Benchmark Queries (`data/geo-query-benchmark.json`)** | **212** (`106` EN + `106` MR) | Version `2026-12-01`; `212/212` local route & entity checks passing |
| **AI Discovery Manifests** | **2** (`/llms.txt`, `/llms-full.txt`) | Treated strictly as optional AI navigation manifests; `llms.txt` lacks external institutional sources list & explicit review timestamp |
| **Total Inbound Link Sum (Indexable Pages)** | **24,030** | Computed across `742` indexable rows in `docs/SEO_URL_INVENTORY.csv` |
| **Average Inbound Links per Indexable Page** | **32.39** | Computed across `742` rows |
| **Minimum Inbound Links** | **6** | Computed across `742` rows |
| **Orphan Pages** | **0** | `0` indexable URLs without inbound links |
| **Max Crawl Depth from Root** | **2** | Verified in `docs/GEO_AUDIT_METRICS.json` |

---

## 3. External Search Console & Authority Data Baseline

| Data Source | Baseline Status | Notes |
|---|---|---|
| **Google Search Console (`GSC`)** | **NOT CONNECTED** | Deferred per production NO-GO gate (`/api/ready = 503` on Vercel & final custom domain not yet attached). Real impressions, clicks, CTR, and position distributions are unavailable until property verification post-cutover. |
| **Bing Webmaster Tools** | **NOT CONNECTED** | Deferred pending final custom domain cutover. |
| **External Backlink / Authority Profile (`sameAs` / Directories)** | **NO VERIFIED EXTERNAL LINKS CONFIGURED** | `NEXT_PUBLIC_VERIFIED_SAME_AS` is unset in `.env.local`; no external profile links are fabricated. Outbound citations point strictly to verified Indian court, statutory, land-record, and Bar Council domains (`bombayhighcourt.nic.in`, `services.ecourts.gov.in`, `*.dcourts.gov.in`, `indiacode.nic.in`, `bhulekh.mahabhumi.gov.in`, `legalservices.maharashtra.gov.in`, `barcouncilofindia.org`, `barcouncilmahgoa.org`). |

---

## 4. Phase 2 Target Focus Areas (`AUTHORITY > PAGE COUNT`)

1. Preserve the **742** indexable canonical URL architecture (`0` thin/doorway page expansion).
2. Unify canonical entities (`lib/seo/entity-registry.ts`), local search intent mapping (`lib/seo/local-intent-matrix.ts`), and institutional legal source mapping (`lib/seo/legal-source-registry.ts`).
3. Enrich high-leverage existing templates (`ServiceLocationMatrixPage`, `PracticeLocationPage`, `ServiceLocationPage`, `LegalTopicPage`, `entity-jsonld.ts`) with verified `Organization.areaServed` & `Organization.knowsAbout`, schema `citation` & `lastReviewed` / `reviewedBy` provenance, visible `AuthoritativeSources` blocks, direct answer summaries, and contextual semantic links.
4. Align `robots.txt` (`Google-Extended` search/training policy clarity), `llms.txt`, and `llms-full.txt` 1-to-1 with canonical HTML & schema.
5. Upgrade `data/geo-query-benchmark.json` from **212** to **252+** EN+MR queries, run real competitor SERP sampling, generate all machine-readable audit CSVs/JSON reports, and document genuine remaining external telemetry blockers honestly.
