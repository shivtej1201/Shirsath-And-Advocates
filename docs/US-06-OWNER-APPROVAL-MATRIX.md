# US-06 Owner Approval & Content Traceability Matrix

**Strictly governed status legend:** `NOT PROVIDED` | `PENDING` | `VERIFIED` | `APPROVED` | `PUBLISHED`  
**Important Rule:** No `PENDING` or `NOT PROVIDED` item is marked `APPROVED` without explicit owner confirmation.

## 1. Professional Identity, Contact, Legal & Regional Approval Matrix

| Item | Status | Authoritative Source of Truth | Where Displayed / Used | Notes / Pre-Launch Requirement |
| :--- | :--- | :--- | :--- | :--- |
| Advocate identity | **PUBLISHED** | `lib/constants.ts`, `content/en.ts`, `content/mr.ts` | Header, Home, Advocate, Footer, Practice+Location, `Person` JSON-LD | `Adv. Chandan D. Shirsath` / `अ‍ॅड. चंदन डी. शिरसाठ` |
| Qualification | **PENDING** | `content/en.ts` (`advocate`), `content/mr.ts` (`advocate`) | Home particulars table, `/advocate/` | Explicitly disclosed as pending chamber confirmation (`LL.M. status` & degrees not fabricated) |
| Enrolment | **PENDING** | `content/approval-matrix.json` (`enrolmentStatus: "pending_verification"`) | Home particulars, `/advocate/`, Verified Advocate cards | Marked `Pending final chamber verification` until number & date confirmed |
| Bar Council details | **PENDING** | `content/en.ts`, `content/mr.ts` (`barCouncilValue`, `barAssociationValue`) | `/advocate/` | Marked pending chamber confirmation; not inserted into JSON-LD |
| Office address | **PENDING** | `content/en.ts`, `content/mr.ts` (`office.addressValue`), `lib/constants.ts` | `/office/`, `/contact/`, `PostalAddress` JSON-LD | City/state/country (`Dhule, Maharashtra, IN`) confirmed; exact street/suite/postal code marked **PENDING** |
| Phone | **NOT PROVIDED** | `lib/contact-directory.ts` (`NEXT_PUBLIC_VERIFIED_CHAMBER_PHONE`) | `/office/`, `/contact/`, Quick Contact modal | Displays pending placeholder text; zero `tel:` links emitted until owner supplies verified number |
| Email | **NOT PROVIDED** | `lib/contact-directory.ts` (`NEXT_PUBLIC_VERIFIED_CHAMBER_EMAIL`) | `/office/`, `/contact/`, Quick Contact modal | Displays pending placeholder text; zero `mailto:` links emitted (`CONTACT_EMAIL` used server-side only) |
| Office timings | **NOT PROVIDED** | `content/en.ts`, `content/mr.ts` (`office.timingsValue`) | `/office/`, `/contact/` | Displays `Office timings to be confirmed prior to publication`; omitted from JSON-LD |
| Declaration | **PENDING** | `content/en.ts` / `mr.ts` (`declaration`, `entryDisclaimer`), `lib/disclaimer.ts` | Entry gate modal (`shirsath_disclaimer_ack_v1`), `/declaration/`, Footer | Informational non-solicitation notice active; explicitly labeled provisional awaiting Principal Advocate text sign-off |
| Practice areas | **PUBLISHED** | `lib/constants.ts` (`PRACTICE_SLUGS`), `content/en.ts`, `content/mr.ts` | Home, `/practice/`, 6 `/practice/[slug]/` pages, `Service` JSON-LD | All 6 factual practice scopes (`Civil`, `Criminal`, `Family`, `Property`, `Legal Drafting`, `Banking & Finance`) include statutory/procedural disclaimers |
| Dhule coverage | **PUBLISHED** | `content/approval-matrix.json`, `lib/location-directory.ts`, `lib/practice-directory.ts` | `/areas-served/dhule/`, 4 Dhule Practice+Location pages (EN + MR) | District approved + published (`activeTalukas: ["dhule"]`, `LegalService` schema active) |
| Pune coverage | **PENDING** | `content/approval-matrix.json` (`editorialStatus: "pending_review"`, `approved: false`) | `/areas-served/pune/`, 4 Pune routes (`200` + `noindex`) | Excluded from `sitemap.xml`, `LegalService` JSON-LD, and Quick Contact verified advocates |
| Nashik coverage | **PENDING** | `content/approval-matrix.json` (`editorialStatus: "pending_review"`, `approved: false`) | `/areas-served/nashik/`, 4 Nashik routes (`200` + `noindex`) | Excluded from `sitemap.xml`, `LegalService` JSON-LD, and Quick Contact verified advocates |
| Nandurbar coverage | **PENDING** | `content/approval-matrix.json` (`editorialStatus: "pending_review"`, `approved: false`) | `/areas-served/nandurbar/`, 4 Nandurbar routes (`200` + `noindex`) | Excluded from `sitemap.xml`, `LegalService` JSON-LD, and Quick Contact verified advocates |
| Taluka coverage | **PENDING** | `content/approval-matrix.json` (`dhule.talukas`: `sakri`, `shirpur`, `shindkheda` inactive; Pune/Nashik/Nandurbar talukas inactive) | District tables only (`Planned — Pending Verification`), SEO URLs return `404` | Only city `dhule` active; all other taluka SEO slugs return HTTP `404` |
| EN content | **PUBLISHED** | `content/en.ts`, `content/locations/en.ts`, `content/practice-location/en.ts` | Root `/` routes (`19` indexable EN URLs) | Factual compliance verified (`0` promotional claims); pending fields explicitly disclosed |
| MR content | **PUBLISHED** | `content/mr.ts`, `content/locations/mr.ts`, `content/practice-location/mr.ts` | `/mr/` routes (`19` indexable MR URLs) | Equivalent factual meaning & tone verified alongside EN; pending particulars marked pending |
| Contact channels | **PENDING** | `lib/contact-directory.ts`, `app/api/contact/route.ts`, `components/contact/ContactForm.tsx` | `/contact/` web form + Quick Contact modal | Written enquiry form functional (`/api/contact`); direct `tel:`/`mailto:` channels gated **PENDING** owner confirmation |

## 2. Public Claim Traceability Matrix

| Claim | Source of Truth | Verified? | Approved? | Published? | Used On |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Firm name: Shirsath & Advocates / शिरसाठ अँड अ‍ॅडव्होकेट्स | `lib/constants.ts`, `content/*.ts` | Yes | Yes | Yes | All 38 pages, JSON-LD `Organization` |
| Principal Advocate: Adv. Chandan D. Shirsath | `lib/constants.ts`, `content/approval-matrix.json` | Yes | Yes | Yes | All pages, `Person` JSON-LD |
| Active Jurisdiction: Dhule District, Maharashtra | `content/approval-matrix.json` | Yes | Yes | Yes | `/areas-served/dhule/`, 4 Dhule Practice+Location pages, `LegalService` |
| 6 Practice Domains (Civil, Criminal, Family, Property, Drafting, Banking) | `content/en.ts`, `content/mr.ts` | Scope factual | Yes | Yes | `/practice/`, `/practice/[slug]/` |
| Advocate portrait & Office imagery | `public/images/advocate/`, `public/images/office/` | Placeholder graphic | Pending real photo | Yes (labeled placeholder) | `/advocate/`, `/office/` |
| Enrolment, Bar Council, Street Address, Direct Phone, Email, Hours | Owner particulars pending | No | No (**PENDING** / **NOT PROVIDED**) | Displayed as placeholder notice only | Home, `/advocate/`, `/office/`, `/contact/` |
| Reviews / Testimonials / Ratings / Awards / Case Win Rates | Prohibited (`lib/indexation-validator.ts`) | N/A (None exist) | Prohibited | **None published** | `0` pages |
