# Phase 10 — NAP & Local Entity Consistency Report

**Firm:** Shirsath & Associates  
**Repository:** `F:\Chandansite` (`Shirsath-And-Associates`)  
**Baseline Commit:** `b9b927be9f9b569987ecd766624b6690afa007a1` (`main`)  
**Canonical Origin Evaluated:** `https://shirsath-and-advocates.vercel.app`  
**Audit Date:** 2026-12-14  
**Classification Ledger:** [`PHASE_10_LOCAL_ENTITY_VALIDATION.csv`](file:///f:/Chandansite/docs/seo/PHASE_10_LOCAL_ENTITY_VALIDATION.csv)

---

## 1. Canonical Business Identity (Single Physical Office Model)

The website preserves strictly **one physical office** and distinguishes **practice geography** (four districts / thirty-nine towns and talukas) from physical office presence:

| Entity Attribute | Canonical Verified Value | Verification Result |
|---|---|---|
| Firm Name | **Shirsath & Associates** / **शिरसाठ अँड असोसिएट्स** | **PASS** (`oldBrandHits = 0` across 742 HTML pages) |
| Physical Office Address | **Pimpalner, Tal. Sakri, Dist. Dhule 424306** (`Maharashtra`, `IN`) | **PASS** (`legacyPinHits = 0` for `424305` / `424001`) |
| Standalone Branch Offices Outside Pimpalner | **None** (`hasStandaloneBranchOfficesOutsideMainOffice = false`) | **PASS** (`branchClaims = 0` across 78 location hubs) |
| Verified Telephone | **+91 7887512383** (`tel:+917887512383`) | **PASS** (Present on `742/742` built HTML pages) |
| Official WhatsApp Intake | `https://wa.me/917887512383` | **PASS** (Active on Home, Contact, Office, District/Area hubs) |
| Public Email & Enquiry Recipient | `shirsathassociates@gmail.com` (`mailto:shirsathassociates@gmail.com`) | **PASS** (Present on `742/742` built HTML pages; `CONTACT_EMAIL`) |
| Physical Office Hours | **08:00 AM – 7:00 PM, All days** (`08:00–19:00` Mon–Sun) | **PASS** (Aligned across UI & `OpeningHoursSpecification`) |
| Enquiry Availability Qualification | `24/7` (`२४/७`) qualified in UI as **enquiry intake only — personal consultations by appointment via Pimpalner office** | **PASS** (Qualified on Contact, Office, Home Preview & Advocate Profiles) |
| Languages | **English, Hindi and Marathi** | **PASS** (Aligned across UI & `ContactPoint.availableLanguage`) |

---

## 2. On-Site NAP, Structured Data & UI Verification

A full post-edit audit over the freshly rebuilt `.next/server/app` bundle (`783` static pages built, all `742` canonical sitemap HTML pages swept) established:

1. **PostalAddress JSON-LD Sweep (`1,352` blocks / `742` pages):**
   - Every `PostalAddress` JSON-LD node across `Organization`, `LegalService`, and `Place` schemas on every EN and Marathi route—including distant approved service hubs such as Pune, Baramati, Nashik, Malegaon, and Shahada—declares strictly:
     - `addressLocality`: `"Pimpalner"`
     - `addressRegion`: `"Maharashtra"`
     - `postalCode`: `"424306"`
     - `addressCountry`: `"IN"`
   - `badPostalNodes = 0`.
2. **Footer, Contact Page, Office Page, Home Preview & Advocate Profiles:**
   - All `742/742` rendered sitemap HTML pages include verified `+91 7887512383` and `shirsathassociates@gmail.com`.
   - Zero occurrences of deprecated firm names (`Shirsath & Advocates`, `chamber`, `चेंबर`) or legacy PIN codes (`424305`, `424001`) appear anywhere in built HTML.
   - `you@example.com` appears **only** as a benign form `<input placeholder="you@example.com">` on the 4 enquiry form routes (`/`, `/mr`, `/contact`, `/mr/contact`), never as firm contact data.
3. **Phase 10 Non-Misrepresentation Qualification (`formatEnquiryAvailabilityDisplay`):**
   - [`lib/contact-directory.ts`](file:///f:/Chandansite/lib/contact-directory.ts) exports `formatEnquiryAvailabilityDisplay(locale, rawValue)` so rendering `24/7` / `२४/७` in [`ContactDetails.tsx`](file:///f:/Chandansite/components/contact/ContactDetails.tsx), [`app/[locale]/office/page.tsx`](file:///f:/Chandansite/app/%5Blocale%5D/office/page.tsx), [`OfficePreview.tsx`](file:///f:/Chandansite/components/home/OfficePreview.tsx), and [`AdvocateProfile.tsx`](file:///f:/Chandansite/components/advocate/AdvocateProfile.tsx) explicitly clarifies:
     - **EN:** `24/7 (Enquiry intake only — personal consultations by appointment via Pimpalner office)`
     - **MR:** `२४/७ (फक्त चौकशी समन्वय — प्रत्यक्ष भेट पिंपळनेर कार्यालयात पूर्वनियोजित वेळेनुसार)`
   - Preserves `OFFICE_CONFIG.availabilityEn === '24/7'` and `content/en.ts` dictionary tokens so physical office hours (`08:00 AM – 7:00 PM, All days`), written enquiry availability, and in-person appointment requirements remain legally accurate and unambiguous across all `12/12` checked EN+MR routes (`Home`, `Contact`, `Office`, and `Advocate` profiles).

---

## 3. External Citations, Google Business Profile & Conflicting Live Records

Live `search_web` grounding on `2026-12-14` identified concrete external NAP conflicts that cannot be fixed from the repository alone:

| External Channel / Source | Observed Finding | Classification | Owner Action Required |
|---|---|---|---|
| **Justdial** (`justdial.com`) | Live web results list *Adv. Chandan D. Shirsath (Shirsath & Associates)* at *Karasut Nivas, Pimpalner, Tal. Sakri, Dist. Dhule* with stale PIN **424305** (and Marathi grounding summary **४२४ २०४ / 424204**) instead of canonical **424306**, plus unverified categories (such as *करविषयक कायदे* / tax law). | **BLOCKED_EXTERNAL** | Claim and correct PIN (`424306`), legal name (`Shirsath & Associates`), and verified practice areas on Justdial, or request removal of stale entries. |
| **Live Website Citations (`site:shirsath-and-advocates.vercel.app`)** | `0` indexed search citations returned in live web grounding (`search_web`); domain confusion noted with unrelated namesakes (`vml.in`, `ecourtsindia.com`). | **BLOCKED_EXTERNAL** | Deploy updated build, verify site in GSC & Bing Webmaster Tools, and submit `sitemap.xml`. |
| **Google Business Profile (`GBP`)** | No GBP owner account/API access in session; live grounding did not surface an authoritative firm Knowledge Panel or official website link. | **NOT_VERIFIED** | Owner must audit the genuine Pimpalner HQ GBP listing manually (verify `424306`, `+91 7887512383`, hours `08:00–19:00`, website URL). **Never** create branch GBPs in Nashik, Pune, or Nandurbar. |
| **Bing Places / Apple / Official Bar Directories** | Not accessible or verifiable via workspace tooling. | **NOT_VERIFIED** | Verify consistently using only `Pimpalner, Tal. Sakri, Dist. Dhule 424306` HQ NAP if owner opts in. |

---

## 4. Guardrails Preserved

- Single physical office (`Pimpalner, Tal. Sakri, Dist. Dhule 424306`) unchanged.
- Deferred domain `shirsathassociates.in` untouched; zero DNS/domain migration changes.
- Resend external key rotation remains an external release blocker before live transactional email delivery tests (`CONTACT_EMAIL=shirsathassociates@gmail.com`).
- Zero fake offices, zero fabricated GBP/map-pack claims, zero invented credentials, and zero Phase 11 work started.
