# Phase 10 — Local SEO, Geographic Relevance & Entity Consistency Report

**Firm:** Shirsath & Associates  
**Repository:** `F:\Chandansite` (`Shirsath-And-Associates`)  
**Baseline Commit:** `b9b927be9f9b569987ecd766624b6690afa007a1` (`main`)  
**Evaluated Deployment Origin:** `https://shirsath-and-advocates.vercel.app` (deferred domain `shirsathassociates.in` untouched)  
**Audit Date:** 2026-12-14  
**Phase Status Decision:** `LOCALLY_VALIDATED_PENDING_EXTERNAL_CITATIONS_AND_TELEMETRY`

---

## 1. Executive Summary

Phase 10 audited all **39 approved locations** across the **4 approved districts** (`dhule`, `nandurbar`, `nashik`, `pune`), all **18 excluded workbook sub-localities**, site-wide **NAP and `PostalAddress` JSON-LD consistency** across all **742 canonical URLs**, official court citations, and live external local-search grounding.

Key local technical outcomes after our Phase 10 hardening edits:
- **Zero branch-office misrepresentation:** Every one of the **1,352** `PostalAddress` JSON-LD blocks across the **742** built sitemap pages points strictly to `Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra 424306`.
- **Enquiry vs. physical presence clarity fixed across UI:** Added shared [`formatEnquiryAvailabilityDisplay`](file:///f:/Chandansite/lib/contact-directory.ts) across [`ContactDetails.tsx`](file:///f:/Chandansite/components/contact/ContactDetails.tsx), [`app/[locale]/office/page.tsx`](file:///f:/Chandansite/app/%5Blocale%5D/office/page.tsx), [`OfficePreview.tsx`](file:///f:/Chandansite/components/home/OfficePreview.tsx), and [`AdvocateProfile.tsx`](file:///f:/Chandansite/components/advocate/AdvocateProfile.tsx) so `24/7` / `२४/७` explicitly reads *"Enquiry intake only — personal consultations by appointment via Pimpalner office"* (`फक्त चौकशी समन्वय — प्रत्यक्ष भेट पिंपळनेर कार्यालयात पूर्वनियोजित वेळेनुसार`) without implying continuous physical advocate availability in every town.
- **Verified external blockers documented truthfully:** Live `search_web` checks found zero indexed citations for `shirsath-and-advocates.vercel.app` and conflicting third-party Justdial PIN/practice data (`424305` / `424204` snippet vs canonical `424306`), while Google Search Console location queries, Bing location queries, GBP insights, and Local Map Pack rankings remain **NOT VERIFIED** due to absent external OAuth/API credentials.

---

## 2. Phase 10 Deliverables

| Deliverable | Path | Verification |
|---|---|---|
| Main Phase 10 Local SEO Report | [`PHASE_10_LOCAL_SEO_REPORT.md`](file:///f:/Chandansite/docs/sprint/PHASE_10_LOCAL_SEO_REPORT.md) | This document |
| 39-Location & Excluded Sub-Locality Register | [`PHASE_10_LOCATION_QUALITY_REGISTER.csv`](file:///f:/Chandansite/docs/seo/PHASE_10_LOCATION_QUALITY_REGISTER.csv) | 39 approved hubs + 18 excluded workbook rows |
| NAP & Entity Consistency Report | [`PHASE_10_NAP_CONSISTENCY_REPORT.md`](file:///f:/Chandansite/docs/seo/PHASE_10_NAP_CONSISTENCY_REPORT.md) | 742 HTML pages & 1,352 `PostalAddress` blocks swept |
| Local Entity Validation Ledger | [`PHASE_10_LOCAL_ENTITY_VALIDATION.csv`](file:///f:/Chandansite/docs/seo/PHASE_10_LOCAL_ENTITY_VALIDATION.csv) | 14 entity validation checks (11 PASS, 1 BLOCKED_EXTERNAL, 2 NOT_VERIFIED) |
| Geographic Search & Telemetry Benchmark | [`PHASE_10_GEOGRAPHIC_SEARCH_BENCHMARK.csv`](file:///f:/Chandansite/docs/seo/PHASE_10_GEOGRAPHIC_SEARCH_BENCHMARK.csv) | 5 observed `search_web` probes + 3 `NOT_VERIFIED` telemetry rows |

---

## 3. Geographic Registry, Uniqueness & Court Jurisdiction Audit

### 3.1 Approved 4-District / 39-Location Registry (`78` EN + MR Location Hubs)

| District | Approved Locations | Assigned Advocate | Official District Court Portal | Practice × Location Pages (EN+MR) |
|---|---|---|---|---|
| **Dhule** (`dhule`) | `4` (`dhule`, `sakri`, `shirpur`, `shindkheda`) | Adv. Chandan D. Shirsath | `https://dhule.dcourts.gov.in` | `48` |
| **Nandurbar** (`nandurbar`) | `6` (`nandurbar`, `shahada`, `taloda`, `navapur`, `akkalkuwa`, `akrani`) | Adv. Chandan D. Shirsath | `https://nandurbar.dcourts.gov.in` | `72` |
| **Nashik** (`nashik`) | `15` (`nashik`, `malegaon`, `sinnar`, `niphad`, `yeola`, `nandgaon`, `chandwad`, `deola`, `baglan`, `kalwan`, `dindori`, `peth`, `surgana`, `igatpuri`, `trimbakeshwar`) | Adv. Himanshu Sonawane | `https://nashik.dcourts.gov.in` | `180` |
| **Pune** (`pune`) | `14` (`pune`, `haveli`, `maval`, `mulshi`, `shirur`, `baramati`, `daund`, `indapur`, `bhor`, `velhe`, `purandar`, `khed`, `junnar`, `ambegaon`) | Adv. Yugandhara Gadage | `https://pune.dcourts.gov.in` | `168` |
| **Total** | **39** (`78` EN/MR Hubs) | **3 Advocates** (0 cross-leaks) | **4 District eCourts Portals + Bombay HC** | **468** (`12` per location) |

### 3.2 Built HTML Uniqueness & Thin-Content Metrics (Post-Edit `.next/server/app`)

Measured directly from the freshly built `78` Location Hub HTML files (`en` and `mr`) and `468` Practice × Location HTML files:
- **Location Hubs (`78` pages — `39` EN + `39` MR):**
  - Minimum `<main>` total word count: **664 words (EN)**, **637 words (MR)**.
  - Minimum location-unique editorial prose word count (excluding shared template sections appearing in >= 20 peer pages): **275 words (EN)**, **297 words (MR)**.
  - Maximum pairwise 3-word-shingle Jaccard similarity on location-unique prose: **0.2222 (EN)**, **0.3832 (MR)**.
  - Zero affirmative physical branch claims (`hubBranchClaims = 0`), `78/78` `PostalAddress` NAP compliance (`hubNapAllOk = true`).
- **Practice × Location Matrix (`468` pages — `234` EN + `234` MR via `audit:service-location`):**
  - Unique titles: `234/234` EN, `234/234` MR; unique H1s: `234/234` EN, `234/234` MR.
  - Minimum word count: **546 words (EN)**, **484 words (MR)**; `thinContentCount = 0`, `duplicateFingerprintCount = 0`, `orphanCount = 0`, `advocateLeakCount = 0`.
  - Maximum pairwise similarity: prose **0.6012 (EN)** / **0.6046 (MR)**; full page **0.6497 (EN)** / **0.6475 (MR)**.
- **Official Court Link Checks (`audit-us04-technical-seo`):**
  - `dhule.dcourts.gov.in`, `nandurbar.dcourts.gov.in`, `nashik.dcourts.gov.in`, `pune.dcourts.gov.in`, `www.indiacode.nic.in`, `bhulekh.mahabhumi.gov.in`, and `nalsa.gov.in` all returned HTTP `200`.
  - `services.ecourts.gov.in` returned HTTP `403` to automated headless fetch, and `bombayhighcourt.nic.in` / `legalservices.maharashtra.gov.in` timed out from the local test sandbox.

### 3.3 Excluded Sub-Localities & Doorway Protection (`18` Held Rows)

All **18** excluded sub-taluka / urban-locality workbook rows remain cleanly excluded from the sitemap and public route tree (returning HTTP 404 rather than generating thin doorway pages):
- **Dhule District (`2`):** `Deopur` (sub-locality of Dhule), `Dondaicha` (workbook Taluka mismatch—lies in Shindkheda Taluka, Dist. Dhule).
- **Nashik District (`6`):** `Deolali`, `Manmad`, `Lasalgaon`, `Pimpalgaon Baswant`, `Ozar`, `Vani`.
- **Pune District (`10`):** `Pimpri-Chinchwad` (held pending separate PCMC court scope review), `Hadapsar`, `Wagholi`, `Uruli Kanchan`, `Hinjewadi`, `Talegaon Dabhade`, `Lonavala`, `Chakan`, `Alandi`, `Jejuri`.
- `LOC-5 Pimpalner` resolves accurately via the single HQ `/office` and `/areas-served/dhule/sakri`; three registry-only canonical Pune talukas (`haveli`, `maval`, `mulshi`) bridge workbook rows to the canonical **39** approved locations.

---

## 4. Code Modifications & Regression Tests

1. [`lib/contact-directory.ts`](file:///f:/Chandansite/lib/contact-directory.ts) — Added exported `formatEnquiryAvailabilityDisplay(locale, rawValue?)` helper.
2. [`components/contact/ContactDetails.tsx`](file:///f:/Chandansite/components/contact/ContactDetails.tsx) — Wired `formatEnquiryAvailabilityDisplay` into availability row.
3. [`app/[locale]/office/page.tsx`](file:///f:/Chandansite/app/%5Blocale%5D/office/page.tsx) — Wired `formatEnquiryAvailabilityDisplay` into `officeRows`.
4. [`components/home/OfficePreview.tsx`](file:///f:/Chandansite/components/home/OfficePreview.tsx) — Wired `formatEnquiryAvailabilityDisplay` into homepage office preview.
5. [`components/advocate/AdvocateProfile.tsx`](file:///f:/Chandansite/components/advocate/AdvocateProfile.tsx) — Wired `formatEnquiryAvailabilityDisplay` into advocate profile particulars table.
6. [`tests/unit/phase10-local-seo-and-nap.test.ts`](file:///f:/Chandansite/tests/unit/phase10-local-seo-and-nap.test.ts) — Added 4 regression tests verifying single Pimpalner HQ NAP, qualified availability display across all 4 UI components, Pimpalner-only `PostalAddress` JSON-LD on Pune/Nashik/Nandurbar routes, `39`-location district counts, advocate assignment, excluded sub-locality absence, and official court sources.

---

## 5. Live Search Visibility & External Measurement Summary

Observed via live `search_web` grounding (`2026-12-14`) in [`PHASE_10_GEOGRAPHIC_SEARCH_BENCHMARK.csv`](file:///f:/Chandansite/docs/seo/PHASE_10_GEOGRAPHIC_SEARCH_BENCHMARK.csv):
- **Domain index check (`site:shirsath-and-advocates.vercel.app`):** Returned **0** indexed website citations; search grounding confused queries with unrelated namesake *Tanmay S. Shirsat / V-Maverick Legal*.
- **Branded Pimpalner / Dhule queries (EN & MR):** Grounded via **Justdial** only, displaying conflicting PINs (**424305** in EN, **424204 / ४२४ २०४** in MR summary vs verified **424306**), *Karasut Nivas*, and unverified category labels (*करविषयक कायदे* / tax law), with zero citations to the Vercel domain.
- **Multi-district / Counsel queries (`Nashik`, `Nandurbar`, `Pune`, `Himanshu Sonawane`, `Yugandhara Gadage`):** Returned zero firm citations and explicitly noted no widely recognized multi-district entity under *Shirsath & Associates* in public search index results yet.
- **Telemetry explicitly marked `NOT VERIFIED`:**
  - Google Search Console location queries (`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` unconfigured)
  - Bing Webmaster Tools location queries (`BING_WEBMASTER_API_KEY` unconfigured)
  - Google Business Profile (`GBP`) insights and Local Map Pack positions (no GBP owner access; zero positions fabricated)

---

## 6. Post-Edit Verification Results (All Executed After Final Code Edit)

| Check / Command | Scope | Result |
|---|---|---|
| `npm run typecheck` (`tsc --noEmit`) | Entire repository | **PASS** (`0` errors) |
| `npm run lint` (`eslint .`) | Entire repository | **PASS** (`0` errors) |
| `npm run test` (`vitest run`) | All unit/integration suites (incl. `phase10-local-seo-and-nap.test.ts`) | **PASS** (`61/61` files, `286/286` tests) |
| `next build --webpack` (`NEXT_PUBLIC_SITE_URL=https://shirsath-and-advocates.vercel.app`) | Production Next.js build | **PASS** (`783/783` static pages generated) |
| `npm run audit:mapping` | 742 sitemap URLs, 11 redirects, 6 profiles, 86 location URLs, 32 practice-district URLs | **PASS** (`0` failures) |
| `npm run audit:service-location` | All 468 Practice × Location pages | **PASS** (`0` critical failures) |
| `npm run audit:us12` | All 78 EN/MR Location Hub pages | **PASS** (`0` failures) |
| `npm run audit:seo-production` | 742 live built pages | **PASS** (`0` critical failures) |
| `npm run audit:court-hierarchy` | 201 source files, 742 HTML pages | **PASS** (`0` violations) |
| `node scripts/audit-us07-geo-entities.mjs` | 742 pages schema & entity integrity | **PASS** (`0` critical failures) |
| `node scripts/audit-geo-and-inventory.mjs` | 742 pages, 260 benchmark queries, internal crawl graph | **PASS** (`0` duplicate titles/descriptions, `0` orphans, max depth `2`, min inbound links `9`) |
| `node scripts/audit-us04-technical-seo.mjs` | Full technical crawl (`816` URLs, `742` indexable, `7` 404s, `26` redirects / `28` `308` responses) | **PASS** (`0` canonical/hreflang/sitemap/broken-link/structured-data errors) |
| Playwright E2E (`citywise-locations`, `district-coverage`, `compliance`, `entity-schema`) | Browser verification (`--workers=2`) | **13 passed**, `9 skipped` (desktop-only specs under `mobile-chromium`), `0 failed` |

---

## 7. Release Boundaries & Owner Review Handoff

- Physical office address (`Pimpalner, Tal. Sakri, Dist. Dhule 424306`), single-office identity, deferred domain status (`shirsathassociates.in`), legal holds (all 13 Phase 16–20 items & Phase 9.2 drafts), and removed Admin UI remain completely unchanged.
- Zero `git add`, `git commit`, `git push`, `merge`, `deploy`, or DNS operations were performed.
- Phase 11 has **not** started. Stopping for owner review.
