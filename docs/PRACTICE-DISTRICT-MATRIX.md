# Practice × District Coverage Matrix — Shirsath & Associates

**Organization:** `Shirsath & Associates` (`शिरसाठ अँड असोसिएट्स`)  
**Four-District Service Framework:** `dhule`, `nashik`, `pune`, `nandurbar` (Maharashtra, India)  
**Authoritative Source:** `content/approval-matrix.json`, `lib/location-directory.ts` (`getServiceDistricts()`), and `lib/page-inventory.ts` (`getPracticeDistrictMatrix()`, `getFullPracticeLocationMatrix()`).

---

## 1. District Governance Summary (4 Districts)

| District Slug | District Name | Editorial Status | Approved | Verified Coverage | Indexation State | Active Practice Slugs | Verified Team Members | District Hub Routes (EN / MR) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `dhule` | Dhule | `published` | true | true | `INDEXABLE` | `civil-law`, `criminal-law`, `family-law`, `property-law`, `legal-drafting`, `banking-finance` | `adv-chandan-shirsath` | `/areas-served/dhule/` \| `/mr/areas-served/dhule/` |
| `nashik` | Nashik | `pending_review` | false | false | `PENDING_REVIEW` (`200 noindex`) | `[]` | `[]` | `/areas-served/nashik/` \| `/mr/areas-served/nashik/` |
| `pune` | Pune | `pending_review` | false | false | `PENDING_REVIEW` (`200 noindex`) | `[]` | `[]` | `/areas-served/pune/` \| `/mr/areas-served/pune/` |
| `nandurbar` | Nandurbar | `pending_review` | false | false | `PENDING_REVIEW` (`200 noindex`) | `[]` | `[]` | `/areas-served/nandurbar/` \| `/mr/areas-served/nandurbar/` |

> [!IMPORTANT]
> Multi-district framework structure does not assert separate physical branch offices in every district. Only Dhule currently carries verified operational publication; Nashik, Pune, and Nandurbar remain `200 noindex` with `LegalService` and `areaServed` schema nodes strictly suppressed. Unapproved taluka doorway URLs (e.g., `/criminal-lawyers-in-haveli/`, `/criminal-lawyers-in-sakri/`, `/criminal-lawyers-in-shirpur/`) return HTTP `404`.

---

## 2. Practice × District Coverage Matrix (6 Practices × 4 Districts = 24 Combinations)

| Practice Area | District | EN Dedicated Route | MR Dedicated Route | Coverage Verified | Content Ready | Approved | Published | Indexable | Schema Nodes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `civil-law` | `dhule` | `/civil-lawyers-in-dhule/` | `/mr/civil-lawyers-in-dhule/` | true | true | true | true | true | `WebPage, LegalService, BreadcrumbList` |
| `civil-law` | `nashik` | `/civil-lawyers-in-nashik/` | `/mr/civil-lawyers-in-nashik/` | false | false | false | false | false | `WebPage, BreadcrumbList` (`LegalService` suppressed) |
| `civil-law` | `pune` | `/civil-lawyers-in-pune/` | `/mr/civil-lawyers-in-pune/` | false | false | false | false | false | `WebPage, BreadcrumbList` (`LegalService` suppressed) |
| `civil-law` | `nandurbar` | `/civil-lawyers-in-nandurbar/` | `/mr/civil-lawyers-in-nandurbar/` | false | false | false | false | false | `WebPage, BreadcrumbList` (`LegalService` suppressed) |
| `criminal-law` | `dhule` | `/criminal-lawyers-in-dhule/` | `/mr/criminal-lawyers-in-dhule/` | true | true | true | true | true | `WebPage, LegalService, BreadcrumbList` |
| `criminal-law` | `nashik` | `/criminal-lawyers-in-nashik/` | `/mr/criminal-lawyers-in-nashik/` | false | false | false | false | false | `WebPage, BreadcrumbList` (`LegalService` suppressed) |
| `criminal-law` | `pune` | `/criminal-lawyers-in-pune/` | `/mr/criminal-lawyers-in-pune/` | false | false | false | false | false | `WebPage, BreadcrumbList` (`LegalService` suppressed) |
| `criminal-law` | `nandurbar` | `/criminal-lawyers-in-nandurbar/` | `/mr/criminal-lawyers-in-nandurbar/` | false | false | false | false | false | `WebPage, BreadcrumbList` (`LegalService` suppressed) |
| `family-law` | `dhule` | `/family-lawyers-in-dhule/` | `/mr/family-lawyers-in-dhule/` | true | true | true | true | true | `WebPage, LegalService, BreadcrumbList` |
| `family-law` | `nashik` | `/family-lawyers-in-nashik/` | `/mr/family-lawyers-in-nashik/` | false | false | false | false | false | `WebPage, BreadcrumbList` (`LegalService` suppressed) |
| `family-law` | `pune` | `/family-lawyers-in-pune/` | `/mr/family-lawyers-in-pune/` | false | false | false | false | false | `WebPage, BreadcrumbList` (`LegalService` suppressed) |
| `family-law` | `nandurbar` | `/family-lawyers-in-nandurbar/` | `/mr/family-lawyers-in-nandurbar/` | false | false | false | false | false | `WebPage, BreadcrumbList` (`LegalService` suppressed) |
| `property-law` | `dhule` | `/property-lawyers-in-dhule/` | `/mr/property-lawyers-in-dhule/` | true | true | true | true | true | `WebPage, LegalService, BreadcrumbList` |
| `property-law` | `nashik` | `/property-lawyers-in-nashik/` | `/mr/property-lawyers-in-nashik/` | false | false | false | false | false | `WebPage, BreadcrumbList` (`LegalService` suppressed) |
| `property-law` | `pune` | `/property-lawyers-in-pune/` | `/mr/property-lawyers-in-pune/` | false | false | false | false | false | `WebPage, BreadcrumbList` (`LegalService` suppressed) |
| `property-law` | `nandurbar` | `/property-lawyers-in-nandurbar/` | `/mr/property-lawyers-in-nandurbar/` | false | false | false | false | false | `WebPage, BreadcrumbList` (`LegalService` suppressed) |
| `legal-drafting` | `dhule` | `NONE` (handled on `/practice/legal-drafting/` & `/areas-served/dhule/`) | `NONE` | true | false | false | false | false | N/A (No standalone route; `404`) |
| `legal-drafting` | `nashik` | `NONE` | `NONE` | false | false | false | false | false | N/A (`404`) |
| `legal-drafting` | `pune` | `NONE` | `NONE` | false | false | false | false | false | N/A (`404`) |
| `legal-drafting` | `nandurbar` | `NONE` | `NONE` | false | false | false | false | false | N/A (`404`) |
| `banking-finance` | `dhule` | `NONE` (handled on `/practice/banking-finance/` & `/areas-served/dhule/`) | `NONE` | true | false | false | false | false | N/A (No standalone route; `404`) |
| `banking-finance` | `nashik` | `NONE` | `NONE` | false | false | false | false | false | N/A (`404`) |
| `banking-finance` | `pune` | `NONE` | `NONE` | false | false | false | false | false | N/A (`404`) |
| `banking-finance` | `nandurbar` | `NONE` | `NONE` | false | false | false | false | false | N/A (`404`) |

---

## 3. Full Practice × Location Granularity (`getFullPracticeLocationMatrix()`)

- Total tracked geographic nodes (4 districts + sub-talukas): **39** nodes across **6** practice areas = **234** combinations evaluated programmatically.
- Indexable combinations in production build/sitemap: **4** EN + **4** MR = **8** localized URLs (all strictly in Dhule District where standalone `practiceLocationPages` are approved and published).
- Non-indexable `200 noindex` combinations: **12** EN + **12** MR = **24** localized URLs (Nashik, Pune, Nandurbar).
- Remaining unapproved sub-district/taluka doorway slugs return HTTP **404** and `noindex`.
