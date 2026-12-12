# DAY 4 — Technical SEO Verification, URL-Group Audit & Backlog Closure

**Execution Date:** 2026-12-10 (IST)  
**Target Production Origin:** `https://shirsathassociates.in` (`trailingSlash: false`, Next.js 16 `proxy.ts`)  
**Canonical Indexable Sitemap Size:** `742` (`371` EN + `371` MR; verified 1:1 against `/sitemap.xml` and live route groups; `0` orphans, `0` broken internal links, max crawl depth `2`).

---

## 1. Approved Technical SEO Backlog Review & Remediations Verified

1. **Legacy Host Fallback Cleanup (`shirsathadvocates.in` -> `shirsathassociates.in`):**
   - Verified zero accidental non-production or obsolete domain fallbacks across `scripts/audit-*.mjs` (`audit-page-coverage.mjs`, `audit-seo-content-quality.mjs`, `audit-seo-production.mjs`, `audit-service-location-pages.mjs`) and unit tests (`tests/unit/seo.test.ts`, `tests/unit/technical-seo.test.ts`), while preserving the intentional origin blocklist assertions in `lib/seo/llms-manifests.ts` and `tests/unit/phase14-production-origin.test.ts`.
2. **Turbopack Dynamic File-Tracing & Loopback Readiness Alignment:**
   - Verified `findLlmsManifestHostConflicts()` in `lib/seo/llms-manifests.ts` and local loopback wording in `lib/seo/phase9-production-readiness.ts` produce zero host-leakage findings (`hostLeakageFindings: []` in `audit-us04`, `productionOriginErrors: 0` in `audit-us07`).
3. **Structured Data & High Court Schema Parity (`audit-us04` & `audit-us07`):**
   - Verified JSON-LD matches visible, verified content strictly:
     - `LegalService` & `Organization`: single Pimpalner office (`424306`), `+91 7887512383`, `shirsathassociates@gmail.com`, `OpeningHoursSpecification` `08:00`–`19:00` Monday–Sunday, `availableLanguage: ['English', 'Hindi', 'Marathi']`, zero `AggregateRating`, zero `Review`, zero `Award`, zero `hasCredential`.
     - `Person` (`Adv. Chandan D. Shirsath`, `Adv. Himanshu Sonawane`, `Adv. Yugandhara Gadage`): omits `person.image` when only `advocate-placeholder.png` exists (`canonical-entities.ts:265-266`), omits unpublished Bar Council enrolment numbers, and maps strict district `workLocation` areas (`dhule`/`nandurbar`, `nashik`, `pune`).
     - `High Court Matters` (`/practice/high-court-matters`, `/legal-resources/writ-petitions`, `/legal-resources/high-court-appeals-and-bail`): scopes `areaServed` accurately to `Bombay High Court, Bench at Aurangabad (Chhatrapati Sambhajinagar), Maharashtra`.
4. **Live `sitemap.xml` & `robots.txt` Validation:**
   - Verified `sitemap.xml` emits exactly `742` canonical URLs without trailing slashes, without `/en/` prefixes, without held Phase 9.2 drafts (`8`), without withheld/merged routes (`20+`), without dummy advocate slugs (`8`), and without Hindi routes (`/hi/*`).
   - Verified `robots.txt` disallows `/admin/` and `/api/`, references `https://shirsathassociates.in/sitemap.xml`, and separates search crawlers (`OAI-SearchBot`, `Claude-SearchBot`, etc.) from training crawlers (`GPTBot`, `ClaudeBot`, `Google-Extended`).

---

## 2. Complete Affected URL-Group Technical SEO Report (`742` Indexed + System Boundaries)

| URL Group | Route Pattern | EN | MR | Total | Indexability / HTTP | Technical SEO Checks Verified (`U04`, `U07`, `SEO`, `SC`, `U08`) |
| --- | --- | ---: | ---: | ---: | --- | --- |
| **Core Static Pages** | `/`, `/about`, `/office`, `/contact`, `/declaration` (+ `/mr/*`) | 5 | 5 | 10 | `200`, `index, follow` | Unique `<title>`/`meta description`, self-canonical, reciprocal `en-IN`/`mr-IN`/`x-default`, OG + Twitter card, `WebPage` + `WebSite`/`LegalService`/`ContactPoint`/`BreadcrumbList` (`8` non-home pages), `H1=1`, sequential headings, verified `alt` |
| **Advocates Directory Hub** | `/advocates`, `/mr/advocates` | 1 | 1 | 2 | `200`, `index, follow` | `ItemList` + `Person` nodes (`3` verified advocates only), unique metadata, zero dummy names |
| **Advocate Profiles** | `/advocates/{slug}`, `/mr/advocates/{slug}` | 3 | 3 | 6 | `200`, `index, follow` | `Person` + `BreadcrumbList`, omitted `image` on placeholder portrait (`alt` matches disclosure), `0` district leaks |
| **Practice Hub & Areas** | `/practice`, `/practice/{8 slugs}` (+ `/mr/*`) | 9 | 9 | 18 | `200`, `index, follow` | `Service` + `BreadcrumbList`, High Court Aurangabad Bench `areaServed` on #05 |
| **Practice × District Matrix** | `/{criminal,civil,family,property}-lawyers-in-{4 districts}` (+ `/mr/*`) | 16 | 16 | 32 | `200`, `index, follow` | District-isolated advocate attribution, `LegalService` + `FAQPage` + `BreadcrumbList`, `0` doorway proliferation |
| **Areas Hub & District Hubs** | `/areas`, `/areas-served/{4 districts}` (+ `/mr/*`) | 5 | 5 | 10 | `200`, `index, follow` | Geographic hierarchy links (`depth 1`), `AdministrativeArea`, `FAQPage`, `BreadcrumbList` |
| **City / Taluka Location Pages** | `/areas-served/{district}/{39 locations}` (+ `/mr/*`) | 39 | 39 | 78 | `200`, `index, follow` | Unique local SEO metadata & H1s, `0` `"Baglan"` display leak (`Satana`), `AdministrativeArea` + `LegalService` + `FAQPage` |
| **Service × Location Matrix** | `/practice/{6 core slugs}/{39 locations}` (+ `/mr/*`) | 234 | 234 | 468 | `200`, `index, follow` | Non-doorway (`minWordCountEn: 546`, `minWordCountMr: 484`, `maxProseSimilarity <= 0.6046`), `depth 2`, parent practice/location links (`468/468`) |
| **Legal Resources Hub & Topics** | `/legal-resources`, `/legal-resources/{26 topics}` (+ `/mr/*`) | 27 | 27 | 54 | `200`, `index, follow` | `Article` + `WebPage` + `FAQPage` + `BreadcrumbList`, `citations` pointing to `.gov.in`/`.nic.in`/BCI sources |
| **Selective Topic × Location Guides** | `/legal-resources/{topic}/{location}` (`32` pairs + `/mr/*`) | 32 | 32 | 64 | `200`, `index, follow` | `Article` (`author` bound to district advocate `@id`), `0` thin pages, `depth 2` |
| **TOTAL PUBLIC SITEMAP** | **Live `sitemap.xml`** | **371** | **371** | **742** | **`200`, `index, follow`** | **`0` orphans (`depth_0: 2`, `depth_1: 62`, `depth_2: 678`), `0` broken internal links, `0` duplicate URLs/titles/descriptions/H1s** |
| **Canonical Redirects** | `/en`, `/en/*`, `/About`, trailing `/` pairs, `/advocate`, `/areas-served`, `pune-city` aliases | — | — | 26 audited (`U04`) | `308` permanent | `1`-hop clean normalization (`2` hops on raw malformed double-slash paths like `/about//` and `/en//about` due to host slash normalization before `proxy.ts`) |
| **Withheld / Rejected / Dummy `404`s** | `/hi/*`, `8` dummy advocate paths, `10` merged topics, `20+` withheld location routes | — | — | 38+ excluded | `404`, `noindex` | Verified excluded from sitemap & returning `HTTP 404` with `noindex` |
| **Protected Admin & Draft Previews** | `/admin/*` & `8` Phase 9.2 draft preview URLs | — | — | 8 drafts + admin | `307` -> `/admin/login` | Disallowed in `/robots.txt`, `X-Robots-Tag: noindex, nofollow`, `Cache-Control: no-store`, zero public leakage |

---

## 3. Verified Technical SEO Metrics & Audit Outputs (Post-Edit Run)

| Audit / Verification | Result | Observed Metrics |
| --- | :---: | --- |
| `node scripts/audit-us04-technical-seo.mjs` | **PASS (`0`)** | `totalUrlsCrawled: 817`, `indexableUrls: 742`, `noindexUrls: 0`, `notFoundUrls: 7` (all `404`), `redirectUrls: 26`, `canonicalErrorsCount: 0`, `hreflangErrorsCount: 0`, `sitemapErrorsCount: 0`, `robotsErrorsCount: 0`, `brokenInternalLinksCount: 0`, `brokenExternalLinksCount: 0`, `orphanUrlsCount: 0`, `crawlDepthDistribution: { depth_0: 2, depth_1: 62, depth_2: 678 }`, `structuredDataErrorsCount: 0`, `breadcrumbErrorsCount: 0`, `assetErrorsCount: 0`, `mobileErrorsCount: 0`, `hostLeakageFindings: []`, `criticalFailures: []` *(2 government domains `bombayhighcourt.nic.in` & `legalservices.maharashtra.gov.in` timed out locally and `services.ecourts.gov.in` returned `403` to automated bot fetch; HTTPS valid)* |
| `node scripts/audit-us07-geo-entities.mjs` | **PASS (`0`)** | `pagesAudited: 742`, `indexablePages: 742`, `noindexPages: 0`, `canonicalErrors: 0`, `entityIdentityErrors: 0`, `locationErrors: 0`, `serviceErrors: 0`, `contactEntityErrors: 0`, `sameAsErrors: 0`, `languageErrors: 0`, `productionOriginErrors: 0`, `duplicateEntityErrors: 0`, `unsupportedEntityClaims: 0`, `entityTypes: { WebPage: 742, WebSite: 2, Organization: 6, LegalService: 678, Person: 668, AdministrativeArea: 636, FAQPage: 664, BreadcrumbList: 740, ContactPoint: 2, Service: 710, ItemList: 2, Article: 116 }`, `criticalFailures: []` |
| `npm run audit:seo-production` | **PASS (`0`)** | `742` pages audited against `https://shirsathassociates.in`, `0` canonical/hreflang/OG/JSON-LD/`404` boundary failures |
| `npm run audit:seo-content` | **PASS (`0`)** | `742` indexable pages, `20` withheld `404`s verified, `0` duplicate titles/descriptions/H1s/fingerprints, `0` thin pages |
| `npm run audit:mapping` | **PASS (`0`)** | `742` sitemap URLs, `11` redirects verified, `8` dummy advocate routes `404` (checked alongside `audit:final`), `0` failures |
| `npm run audit:service-location` | **PASS (`0`)** | `468` EN/MR pages, `minWordCountEn: 546`, `minWordCountMr: 484`, `0` critical failures |
| `npm run audit:court-hierarchy` | **PASS (`0`)** | `226` source files + `742` built HTML pages, `0` violations |
| `node scripts/audit-us08-accessibility.mjs` | **PASS (`0`)** | `743` pages audited (`742` indexable + `404`): `H1=1`, zero skipped heading levels, zero bad `alt` attributes, `0` axe violations |
| `node .../day4_seo_probe.mjs` | **PASS (`0`)** | Live `sitemap.xml` (`742 === sum of 13 route groups`), `/robots.txt` flags verified, `10/10` sample routes verified (`og:title`, `og:description`, `og:url`, `og:image`, `twitter:card`, `canonical`) |
