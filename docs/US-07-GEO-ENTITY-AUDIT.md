# US-07 GEO / Entity / Knowledge-Graph Readiness Audit

**Audit Date:** 2026-11-28  
**Project:** Shirsath & Advocates (`f:\Chandansite`, Next.js `16.4.6` App Router, EN `/` + MR `/mr/`)  
**Automated Status:** `PASS` (`0` critical/semantic entity errors across `46` live audited pages; `5` owner-pending approval warnings preserved cleanly)

---

## 1. Executive Summary

US-07 established an authoritative, single-source-of-truth **Canonical Entity & Knowledge-Graph layer** across [`lib/entities/canonical-entities.ts`](../lib/entities/canonical-entities.ts), [`lib/entities/entity-jsonld.ts`](../lib/entities/entity-jsonld.ts), and [`lib/entities/entity-consistency.ts`](../lib/entities/entity-consistency.ts) without altering URL structure, activating unapproved locations, or exposing pending credentials or contact details.

All public JSON-LD builders in [`lib/seo.ts`](../lib/seo.ts), [`components/seo/LocationJsonLd.tsx`](../components/seo/LocationJsonLd.tsx), and App Router routes now emit unified cross-language `@id` graph nodes (`#website`, `#organization`, `#legal-service`, `#principal-advocate`, `#place-dhule`) grounded exclusively in `content/approval-matrix.json`, verified Dhule coverage, and approved written-enquiry channels.

---

## 2. Live Crawl & Entity Graph Totals (`scripts/audit-us07-geo-entities.mjs`)

- **Status:** `PASS`
- **Pages Audited:** `46` live pages (`38` indexable routes + `8` pending-review `noindex` regional district/practice-location routes), plus approved `404` checks
- **Schema Types Verified:**
  - `WebPage`: `38`
  - `WebSite`: `2`
  - `Organization`: `4`
  - `LegalService`: `18`
  - `Person`: `4`
  - `AdministrativeArea`: `8`
  - `BreadcrumbList`: `36`
  - `ContactPoint`: `2`
  - `Service`: `12`
- **Error Counts:**
  - `canonicalErrors`: `0`
  - `entityIdentityErrors`: `0`
  - `locationErrors`: `0`
  - `serviceErrors`: `0`
  - `contactEntityErrors`: `0`
  - `sameAsErrors`: `0`
  - `languageErrors`: `0`
  - `productionOriginErrors`: `0`
  - `duplicateEntityErrors`: `0`
  - `unsupportedEntityClaims`: `0`
  - `criticalFailures`: `[]`

---

## 3. Semantic Entity Coverage & Relationships

- **Person (`#principal-advocate`):** Resolves consistently in EN (`Adv. Chandan D. Shirsath`) and MR (`अ‍ॅड. चंदन डी. शिरसाठ`) with `worksFor -> #organization`, `knowsAbout` restricted to the `6` published `PRACTICE_SLUGS` domains, and `workLocation` bound to `#place-dhule`. `hasCredential`, Bar Council particulars, placeholder photography, `telephone`, and `email` remain omitted while pending verification.
- **Organization (`#organization`) & LegalService (`#legal-service`):** Distinguishes the chamber entity (`Organization`) from its legal practice scope (`LegalService`), binding verified `serviceType` values (`6` approved areas), `provider`, `parentOrganization`, `availableChannel` (`/contact/`), and **Dhule-only** `areaServed`.
- **Geographic Gating:**
  - **Dhule (`AdministrativeArea` `#place-dhule`):** Published and emitted only across verified Dhule routes (`/`, `/office/`, `/areas-served/`, `/areas-served/dhule/`, and Dhule Practice+Location pages).
  - **Pune, Nashik, Nandurbar (`noindex`):** `LegalService` and `areaServed` are strictly suppressed (emitting only `[WebPage, BreadcrumbList]`). Unapproved regional practice-location and taluka doorway URLs remain HTTP `404`.
- **`sameAs` Governance:** `getApprovedSameAsProfiles` rejects unverified social profiles and third-party directories; because no official external profile is confirmed in owner data, `sameAs` is omitted cleanly across all nodes.
- **`WebPage` Semantic Links:** Every page links `isPartOf -> #website`, localized `inLanguage` (`en-IN` / `mr-IN`), `breadcrumb -> #breadcrumb` on subpages, and contextually scoped `about` / `mainEntity` identifiers.

---

## 4. Full Verification & Regression Results

All verification checks executed cleanly after the final edit (`task-1627`, exit code `0`):
- **`npm run typecheck` (`tsc --noEmit`):** PASS (`0` errors)
- **`npm run lint` (`eslint .`):** PASS (`0` errors)
- **`npm run test` (`vitest run`):** `13 passed (13)` test files, `72 passed (72)` tests (`1.68s`), including `tests/unit/entity-consistency.test.ts` (`6` tests)
- **`npm run build` (`next build`):** Next.js `16.4.6` (Turbopack) generated `73/73` static pages cleanly
- **`npx playwright test`:** `28 passed`, `18 skipped` (explicit desktop/mobile project scoping via `isMobile`), `0 failed` (`54.5s`), including `tests/e2e/entity-schema.spec.ts`
- **`npm audit --omit=dev`:** `found 0 vulnerabilities`
- **US-04 Regression (`node scripts/audit-us04-technical-seo.mjs`):** `92` URLs crawled, `38` indexable, `8` `noindex`, `7` `404`, `17` redirect chains, `38` sitemap URLs; `0` canonical, hreflang, sitemap, robots, link, orphan, structured-data, breadcrumb, asset, mobile, or host-leakage errors
- **US-05 Regression (`node scripts/audit-us05-performance.mjs`):** `0` failures, `0` responsive issues, `pendingStaysNoindex: true`, `0` third-party requests; desktop LCP `116ms`–`224ms`, INP `16ms`–`40ms`, CLS `0`; mobile throttled LCP `880ms`–`1696ms`, INP `56ms`–`224ms` (`1` warning on `/mr/` under throttling), CLS `0`–`0.0017`; client JS bundle unchanged
- **US-06 Regression (`node scripts/audit-us06-compliance.mjs`):** `38` indexable + `8` pending regional routes audited; `CRITICAL: 0`, `HIGH: 0`, `MEDIUM: 0`, `LOW: 0`, `INFO: 0`; `5` expected pending-approval warnings
- **US-07 Audit (`node scripts/audit-us07-geo-entities.mjs`):** `PASS` (`46` live pages audited, `0` errors across all metrics)

---

## 5. Preserved Owner-Pending Items (`warnings: 5`)

The following items remain `PENDING` / `NOT PROVIDED` awaiting explicit owner sign-off (see [`docs/US-06-OWNER-APPROVAL-MATRIX.md`](./US-06-OWNER-APPROVAL-MATRIX.md) and [`docs/US-07-ENTITY-SOURCE-OF-TRUTH.md`](./US-07-ENTITY-SOURCE-OF-TRUTH.md)):
1. Advocate enrolment number, Bar Council particulars & qualifications (`PENDING`)
2. Chamber street address, direct telephone, official email & timings (`PENDING` / `NOT PROVIDED`)
3. Final binding Professional Declaration wording (`PENDING`)
4. Advocate portrait & office photography — placeholders currently active (`PENDING`)
5. Pune, Nashik, Nandurbar & inactive Dhule taluka regional approvals (`PENDING`)
