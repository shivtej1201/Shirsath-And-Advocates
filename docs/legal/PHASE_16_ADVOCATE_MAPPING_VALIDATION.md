# Phase 16 — Advocate Mapping, District Isolation & Single-Office Validation

**Project:** Shirsath & Associates  
**Verification Date:** `2026-12-08` (IST)  
**Centralized Mapping Authority Verified:** [advocate-mapping.ts](file:///f:/Chandansite/lib/advocate-mapping.ts) (`getAdvocateForDistrict`, `ADVOCATE_COVERAGE_DEFINITIONS`) & [location-directory.ts](file:///f:/Chandansite/lib/location-directory.ts)

---

## 1. Approved Four-District & Single-Office Governance Audit

| Governance Dimension | Verified Expected Standard | Observed Implementation Across 8 Previews (`PHASE9_2_*` & `DraftBilingualPreview.tsx`) | Verdict |
|---|---|---|---|
| **Single Physical Office** | Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra `424306` (`+91 7887512383`) | `officeAttributionNote` & `DraftBilingualPreview` footer cite **Pimpalner 424306** exclusively; `buildDraftSchemaBundle` emits exact Pimpalner `PostalAddress` & zero city branches. | **PASS** |
| **Dhule & Nandurbar Counsel** | `Adv. Chandan D. Shirsath` (`chandan-d-shirsath`) | `buildDistrictForumMatrix()` calls `getAdvocateForDistrict('dhule')` & `('nandurbar')` -> `Adv. Chandan D. Shirsath`. Zero cross-advocate bleed. | **PASS** |
| **Nashik Counsel** | `Adv. Himanshu Sonawane` (`himanshu-sonawane`) | `buildDistrictForumMatrix()` calls `getAdvocateForDistrict('nashik')` -> `Adv. Himanshu Sonawane` across all 15 talukas/cities. | **PASS** |
| **Pune Counsel** | `Adv. Yugandhara Gadage` (`yugandhara-gadage`) | `buildDistrictForumMatrix()` calls `getAdvocateForDistrict('pune')` -> `Adv. Yugandhara Gadage` across all 14 talukas/cities. | **PASS** |
| **Centralized Mapping Reuse** | Single source of truth (`getAdvocateForDistrict`) without parallel map | `buildDistrictForumMatrix()` delegates strictly to `getAdvocateForDistrict()` & `getAreasServedCopy()`; zero duplicate advocate lookup map exists. | **PASS** |
| **Court Hierarchy Sequence** | Bottom-up `Taluka Courts -> District Courts -> Bombay High Court` | `audit:court-hierarchy` (`220` source files, `742` HTML pages) reports `0` violations across all EN/MR copy and UI components. | **PASS** |
| **No Fabricated Credentials/Bar Claims** | No invented qualifications, no Bar Council enrolment badges, no fake fees/ratings | Zero unverified years, case counts, ratings, fee tables, or `Bar Council verified` badges appear in any draft or preview UI. | **PASS** |

---

## 2. Advocate & Jurisdiction Clarification Notes for Counsel Sign-Off

1. **Multi-Taluka Presence Clarification (`P16-MAP-001` — Low Severity):**
   - `SHARED_DISTRICT_FORUM_MATRIX` lists `15` Nashik and `14` Pune talukas/forums alongside the single district advocate card and states *"Single verified physical office: Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra 424306"*. To avoid any implication that the named associate sits physically at every sub-taluka forum daily, add an explicit operational line clarifying that **all court appearances across regional talukas/districts are coordinated on a matter-specific basis from the firm's verified central office at Pimpalner**.
2. **District Court Portal Symmetry (`P16-MAP-002` — Low Severity):**
   - `P9_2-EXP-CIVIL-JURISDICTION` (`verifiedLegalSources`) lists `https://dhule.dcourts.gov.in/` alongside `https://www.indiacode.nic.in/`, whereas it applies across Dhule, Nandurbar, Nashik, and Pune Civil Courts. Add the official Nandurbar, Nashik, and Pune eCourts portals (`nandurbar.dcourts.gov.in`, `nashik.dcourts.gov.in`, `pune.dcourts.gov.in`) alongside Dhule for complete 4-district symmetry.
3. **Excluded Talukas / Cities Preserved:**
   - Unapproved sub-locations from the workbook (`Dondaicha`, `Manmad`, `Pimpri-Chinchwad`, plus 15 sub-town entries) remain strictly excluded from public routes and `sitemap.xml` (`742` baseline preserved).
