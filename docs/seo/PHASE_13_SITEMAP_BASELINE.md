# Phase 13 — Sitemap Coverage Baseline Audit (`Pre-Fix`)

**Project:** Shirsath & Associates  
**Baseline Commit Verified:** `main` @ `99db80367dd6cfa6782293f710d070991bcd82aa` (Clean working tree prior to Phase 13 changes)  
**Audit Date:** `2026-12-08` (IST)  
**Production Domain Status:** `shirsathassociates.in` DNS unresolved / offline (`NOT_TESTED` externally); local production verification executed against `next start` (`Next.js 16.4.6` Webpack build, `.env.local` origin `http://localhost:3000`).

---

## 1. Executive Baseline Reconciliation (Dataset A vs Dataset B vs Dataset C)

Instead of assuming `742` is correct, all public URLs were independently recalculated across three sources:

| Dataset | Discovery Method | Observed Count | Breakdown | Parity Result |
|---|---|---:|---|---|
| **Dataset A — Actual App Router Routes (`app/` + `.next/server/app`)** | Filesystem scan of `76` files under `app/` (`18` `app/[locale]/**/page.tsx` modules, `11` `app/admin/**/page.tsx`, `37` `app/api/**/route.ts`, `robots.ts`, `sitemap.ts`) + `744` built HTML pages in `.next/server/app` (`prerender-manifest.json`: `746`) | **742** indexable HTML (`371` EN + `371` MR) + `2` error HTML | Core hubs (`18`) + Advocates (`6`) + Practice Areas (`16`) + Districts (`8`) + Locations (`78`) + Practice×District (`32`) + Service×Location (`468`) + Topics (`52`) + Topic×Location (`64`) | `100%` rendered `200`, `index, follow` |
| **Dataset B — Approved Content & Publication Registries** | Cross-check of `approval-matrix.json`, `STATIC_PAGE_PATHS`, `advocate-directory`, `location-directory`, `practice-directory`, `service-location-matrix`, `legal-topics` | **742** approved indexable EN/MR URLs (`371` EN + `371` MR) | Exact match to every `published && approved && indexable` record (`3` advocates, `4` districts, `39` locations, `8` practices, `6` matrix services × `39` locations, `16` practice-district, `26` topics, `32` topic-locations) | Matches Dataset A `1:1` (`0` deltas) |
| **Dataset C — Live Sitemap Output (`app/sitemap.ts` / `sitemap.xml.body`)** | Direct XML parse of `.next/server/app/sitemap.xml.body` + live `npm run audit:seo-production` fetch of `/sitemap.xml` & `742` pages | **742** `<url>` entries (`371` EN + `371` MR) | Zero duplicate `<loc>`, zero trailing-slash errors, zero `/en/` prefixes, `100%` reciprocal `en-IN` / `mr-IN` / `x-default` alternates | Matches Datasets A & B `1:1` locally |

**Direct Conclusion on Public Route Coverage:** Zero (`0`) currently approved, indexable, bilingual HTML public pages built by the Next.js App Router are omitted from the local `/sitemap.xml` output (`742 / 742`).

---

## 2. Exact Breakdown of Every URL Group & Intentional Exclusions

### A. Included Approved Indexable Public Pages (`742` = `371` EN + `371` MR)

| Route Pattern (`app/[locale]/...`) | Registry Source & Approval Rule | EN | MR | Total |
|---|---|---:|---:|---:|
| `/` & static hubs (`/about`, `/advocates`, `/practice`, `/office`, `/contact`, `/declaration`) | `STATIC_PAGE_PATHS` (`7` core paths) | 7 | 7 | **14** |
| `/areas`, `/legal-resources` | `app/[locale]/areas/page.tsx`, `app/[locale]/legal-resources/page.tsx` | 2 | 2 | **4** |
| `/advocates/[slug]` | `getPublishedTeamMembers()` (`3` verified advocates in `approval-matrix.json`) | 3 | 3 | **6** |
| `/practice/[slug]` | `PRACTICE_SLUGS` (`8` approved practices in `lib/constants.ts`) | 8 | 8 | **16** |
| `/areas-served/[district]` | `getPublishedDistricts()` (`4` approved districts: Dhule, Nashik, Pune, Nandurbar) | 4 | 4 | **8** |
| `/areas-served/[district]/[location]` | `getPublishedServiceLocations()` (`39` verified locations: `4 + 15 + 14 + 6`) | 39 | 39 | **78** |
| `/[seoSlug]` (`{practice}-lawyers-in-{district}`) | `getIndexablePracticeLocationEntries()` (`16` authored pages: 4 practices × 4 districts) | 16 | 16 | **32** |
| `/practice/[slug]/[location]` | `getIndexableServiceLocationMatrixEntries()` (`6` matrix practices × `39` locations) | 234 | 234 | **468** |
| `/legal-resources/[topic]` | `getIndexableLegalTopics()` (`26` published topics in `topics-data.ts`) | 26 | 26 | **52** |
| `/legal-resources/[topic]/[location]` | `getIndexableTopicLocationEntries()` (`32` selective Topic×Location guides) | 32 | 32 | **64** |
| **Total Eligible Canonical Public Routes** | | **371** | **371** | **742** |

### B. Intentionally Excluded Routes & Non-Approved Candidates (Must Stay Out of Sitemap)

1. **Draft Bilingual Legal Topic Articles (`4` EN/MR URLs — HTTP `404` / `noindex`):**
   - `/legal-resources/wills-succession-and-legal-heir-procedure-maharashtra` (+ `/mr/...`) — `P9_2-DRAFT-WILLS-SUCCESSION` (`DRAFT`, `AWAITING_ADVOCATE` / `AWAITING_OWNER`)
   - `/legal-resources/marriage-registration-and-conjugal-rights` (+ `/mr/...`) — `P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS` (`DRAFT`, `AWAITING_ADVOCATE` / `AWAITING_OWNER`)
2. **In-Place Bilingual Content Enrichment Specs (`6` items — modify existing canonicals, not new URLs):** `STAGE11_INPLACE_EXPANSIONS` / `PHASE9_2_EXPAND_BLUEPRINTS` (`REVIEW_PENDING`).
3. **Unconfirmed Legal-Scope Proposal Clusters (`5` clusters — `0` public routes):** Consumer/Labour/RTI, MACT/Cyber/Tax/Corp, MahaRERA/CHS/Tenancy, Dhule-Nandurbar Tribal/Agri, Malegaon Personal/Wakf.
4. **Unapproved Workbook Sub-Locations (`18` locations / `36` EN/MR candidates outside the `39` locations — HTTP `404`):** `Dondaicha` (Taluka mismatch), `Manmad`, `Pimpri-Chinchwad`, plus `15` unapproved urban towns (`Deopur`, `Deolali`, `Lasalgaon`, `Pimpalgaon Baswant`, `Ozar`, `Vani`, `Hadapsar`, `Wagholi`, `Uruli Kanchan`, `Hinjewadi`, `Talegaon Dabhade`, `Lonavala`, `Chakan`, `Alandi`, `Jejuri`).
5. **Withheld Merged Legal Topics (`10` slugs / `20` EN/MR paths — HTTP `404`):** `WITHHELD_TOPIC_CANDIDATES` (`contract-disputes`, `declaration-suits`, `criminal-proceedings`, `mutual-consent-divorce`, `family-disputes`, `title-related-matters`, `inheritance-property`, `contracts`, `legal-document-review`, `financial-document-review`).
6. **Non-Matrix Practice & District Slots (no route generated — intentional):**
   - `high-court-matters` and `legal-consultation` (`PRACTICE-05`, `PRACTICE-08`) are statewide/office-scoped (`16` hub URLs included), intentionally excluded from `/practice/[slug]/[location]` (`6` district-matrix practices only).
   - `banking-finance` and `legal-drafting` have per-location pages (`/practice/[slug]/[location]`) and intentionally have no standalone `[seoSlug]` `{practice}-lawyers-in-{district}` copies (`8` non-authored pairs).
7. **Admin UI (`11` routes under `app/admin/**/page.tsx`) & API Endpoints (`37` routes under `app/api/**/route.ts`):** `noindex, nofollow`, `X-Robots-Tag: noindex, nofollow`, disallowed in `app/robots.ts`.
8. **Redirect Aliases (`308` permanent redirects in `proxy.ts`):** Legacy single/slug/district aliases (`/advocate`, `/mr/advocate`, `/advocates/chandan-shirsath`, `/areas-served`, `pune-city` aliases, trailing-slash, uppercase normalization) plus `/en/*` prefix redirects across all `371` English routes.
9. **Protocol Assets (`4`) & Error Boundaries (`3`):** `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/llms-full.txt`, `/_not-found`, `/_global-error`, `/[locale]/[...rest]`.

---

## 3. Root Causes Identified Requiring Phase 13 Remediation

Although the local build already includes all `742` currently eligible HTML pages in `.next/server/app/sitemap.xml.body`, the audit uncovered **seven genuine implementation and governance flaws** that create blind spots or break parity if routes, drafts, or deployments change:

1. **Circular Sitemap Completeness Validation (Zero Independent App Router Discovery):**
   - `buildCompleteUrlReconciliationInventory()` (`lib/seo/sitemap-inventory.ts`) and `tests/unit/sitemap-completeness.test.ts` derive expected eligible URLs from `getAuthoritativePublishedSitemapRecords()` — the exact same helper that generates `app/sitemap.ts`.
   - Neither scans actual `app/[locale]/**/page.tsx` route files nor executes `generateStaticParams()` independently. Adding a new page file under `app/[locale]/` without editing `lib/seo/sitemap-inventory.ts` would drop the page from `sitemap.xml` while tests still passed.
2. **Fragmented Static Hub Handling (`STATIC_PAGE_PATHS` vs `/areas` & `/legal-resources`):**
   - `STATIC_PAGE_PATHS` (`lib/constants.ts`) contains only `7` paths, forcing `lib/seo/sitemap-inventory.ts`, `lib/seo-intelligence/page-sync.ts`, and `lib/page-inventory.ts` to manually append `/areas` and `/legal-resources` in three places.
3. **Stale Manual Exclusion Lists in `buildCompleteUrlReconciliationInventory()` & Phase 9.1 CSVs:**
   - `buildCompleteUrlReconciliationInventory()` hardcodes a manual `apiRoutes` list annotated `// 11. Admin (11), API (31)` while actually holding `37` entries, hardcodes `adminRoutes`, lists only `2` of `371` `/en/*` prefix redirects (`/en`, `/en/about`), and tracks only `3` of `18` unapproved workbook sub-locations (`dondaicha`, `manmad`, `pimpri-chinchwad`).
   - Legacy `docs/seo/COMPLETE_ROUTE_INVENTORY.csv` (`863` rows) and `docs/seo/SITEMAP_EXCLUDED_URLS.csv` (`121` rows) predate Phase 9.2 and omit `P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS` (`/legal-resources/marriage-registration-and-conjugal-rights`).
4. **Hardcoded `742` / `371` Checks Instead of Dynamic Computation:**
   - `scripts/audit-seo-production.mjs` (lines `295`, `331`), `tests/unit/sitemap-completeness.test.ts` (circular self-check), and `lib/seo/phase9-production-readiness.ts` (line `436`) hardcode `742` or `371` rather than calculating expected coverage dynamically from routes and approved inventories.
5. **Missing `export const dynamicParams = false;` on `app/[locale]/practice/[slug]/page.tsx`:**
   - All seven other dynamic route handlers under `app/[locale]/` export `dynamicParams = false`, while `app/[locale]/practice/[slug]/page.tsx` omits it.
6. **Draft Promotion Parity Risk Between `app/sitemap.ts` and `app/[locale]/legal-resources/[topic]/page.tsx`:**
   - `getAuthoritativePublishedSitemapRecords(extraApprovedTopics)` allows promoted drafts into `sitemap.xml`, whereas `app/[locale]/legal-resources/[topic]/page.tsx` (`generateStaticParams` & `getLegalTopicBySlug`) only reads `LEGAL_TOPIC_DEFINITIONS` (`content/legal-resources/topics-data.ts`).
7. **Build-Time Static Origin Risk (`http://localhost:3000` in `.env.local`):**
   - `app/sitemap.ts` statically renders `getSiteUrl()` at build time (`prerender-manifest.json`). Building locally reads `.env.local` (`NEXT_PUBLIC_SITE_URL=http://localhost:3000`); production deployment must build cleanly with `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in` and `NEXT_PUBLIC_ALLOW_INDEXING=true` configured at build time (`shirsathassociates.in` is currently offline / `NOT_TESTED`).
