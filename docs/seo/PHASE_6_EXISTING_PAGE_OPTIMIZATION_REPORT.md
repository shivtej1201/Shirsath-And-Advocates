# Phase 6 — Existing-Page SEO, Metadata, Schema & Internal Link Optimization Report

**Firm:** Shirsath & Associates (`शिरसाठ अँड असोसिएट्स`)  
**Active Origin:** `https://shirsath-and-advocates.vercel.app`  
**Inventory Covered:** **`742`** Canonical Live URLs (`371` EN + `371` MR)  
**Target Scope:** Approved existing-page expansion & technical/AEO improvements from `PHASE_5_EXISTING_PAGE_EXPANSION_REGISTER.csv` (without altering held statutory copy)

---

## 1. Optimization Workstreams Implemented (Before vs. After)

| Workstream ID | Affected Pages | Before | After (Implemented & Verified) | Evidence |
|---|---:|---|---|---|
| **`P6-DISTRICT-HUB-*`** (`District_Hub`) | `8` *(4 EN + 4 MR)* | `390–451` words; `0` FAQs; `0` `FAQPage` JSON-LD; MR `seoDescription`s `106–121` chars (`/mr/areas-served/dhule` `106`); sparse cross-links to procedural assessment & HC appeal guides | Added **2 factual Q&As per district** (`faqs` in `content/locations/en.ts` & `mr.ts` + UI render in `app/[locale]/areas-served/[district]/page.tsx`) + matching **`FAQPage` JSON-LD** (`+8` entities site-wide); tightened all 4 MR district `seoDescription`s to **`141–147` chars**; added contextual links to `legal-opinion-and-case-assessment`, `limitation-and-jurisdiction-assessment`, and strictly on `dhule` & `nandurbar` to `high-court-appeals-and-bail` | `audit-us07` (`FAQPage: 688`, `0` errors); `audit-court-hierarchy` (`0` violations); `phase6-approved-optimizations.test.ts` |
| **`P6-PRACTICE-PILLAR-*`** (`Practice_Detail`) | `16` *(8 EN + 8 MR)* | `high-court-appeals-and-bail` & `legal-opinion-and-case-assessment` sat at lowest inbound links (`8`) due to exclusion from `6 × 39` location matrix | Added contextual links inside non-consultation / non-High-Court Practice Pillars (`app/[locale]/practice/[slug]/page.tsx`) pointing to `/legal-resources/legal-opinion-and-case-assessment` & `/legal-resources/limitation-and-jurisdiction-assessment` (preserving prior `FAQPage` JSON-LD added earlier) | `us04` `crawlDepthReport` (`legal-opinion-and-case-assessment`: `8 -> 12`; `limitation`: `-> 13`); `audit-geo-and-inventory.mjs` (`minInboundLinks: 8 -> 9`) |
| **`P6-MR-PRACTICE-DISTRICT-*`** (`Practice_x_District`) | `16` Marathi pages *(32 total matrix URLs)* | Terse Marathi `seoDescription`s **`96–122` chars** (e.g., `/mr/civil-lawyers-in-nandurbar` `96` chars; omitted advocate name on `family-lawyers-in-dhule`; two phrases reversed `कौटुंबिक व तालुका`) | Tightened all `16` Marathi descriptions in `content/practice-location/mr.ts` to **`125–134` chars** using verified court-tier wording (`तालुका व जिल्हा` / `तालुका व कौटुंबिक न्यायालयांत`) and assigned advocate names while preserving EN/MR uniqueness | `phase6-approved-optimizations.test.ts` (`16/16` unique, `125–162` chars); `audit:seo-content` (`0` duplicates); `audit:court-hierarchy` (`0` errors) |
| **`P6-MR-TOPIC-AEO-*`** (`Legal_Topic` MR) | `26` Marathi topic guides *(52 total)* | `components/seo/LegalTopicPage.tsx:78` opened EN with question `What does [Title] involve?`, while MR opened with statement `[Title] — संक्षिप्त माहिती` | Updated MR H2 to idiomatic Marathi question `${entry.title} म्हणजे काय आणि यात कोणत्या कायदेशीर बाबी येतात?`, aligning EN/MR AEO intent parity cleanly with zero changes to underlying statutory prose | `audit:final` (`marathiParityFailures: 0`); `audit-us06` (`0` findings) |

---

## 2. Internal Linking & Crawl Depth Verification (`PHASE_6_INTERNAL_LINK_AUDIT.csv`)

Inspected across all **`742`** live built routes in `steps/20134` (`audit-us04-technical-seo.mjs` & `audit-geo-and-inventory.mjs`):
- **Global Crawl Depth:** `depth_0: 2` (`/` & `/mr`), `depth_1: 62`, `depth_2: 678` -> **100% within 2 clicks of locale roots**, **`0` orphan URLs**, **`0` broken internal links**.
- **Global Minimum Inbound Links:** Raised from **`8` -> `9`** across the entire `742`-page corpus.
- **Target Uplift on Isolated Guides:**
  - `/legal-resources/high-court-appeals-and-bail` & `/mr/...`: **`8 -> 10`** inbound links (strictly linked from Dhule & Nandurbar District Hubs, `chandan-d-shirsath` profile, `practice/high-court-matters`, and `legal-resources`, with **zero** Aurangabad Bench leakage onto Nashik or Pune!).
  - `/legal-resources/legal-opinion-and-case-assessment` & `/mr/...`: **`8 -> 12`** inbound links.
  - `/legal-resources/limitation-and-jurisdiction-assessment` & `/mr/...`: **`13`** inbound links.

---

## 3. Existing-Page Proposals Intentionally Still Held (`Pending Legal / Owner Adjudication`)

The following items from `PHASE_5_EXISTING_PAGE_EXPANSION_REGISTER.csv` were **intentionally NOT merged into public pages** in Phase 6 because they alter statutory interpretations or specialty scope under Phase 16/17 holds:
- All **`6`** `P9_2-EXP-*` bilingual statutory enrichment blueprints (`P9_2-EXP-ANCESTRAL-PARTITION`, `P9_2-EXP-7-12-FERFAR`, `P9_2-EXP-AGRI-BOUNDARY`, `P9_2-EXP-CRIMINAL-FIR-BAIL`, `P9_2-EXP-CIVIL-JURISDICTION`, `P9_2-EXP-MARATHI-GLOSSARY`) blocked by **`P16-LEG-005..012`** and **`P16-PAR-001`**.
- Court detail placeholders (`requires_verification` / `missing_unverified` across workbook locations) and Pimpalner office hours (`08:00–19:00` all days) pending owner sign-off.
