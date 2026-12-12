# DAY 3 — URL-Level Content Change Log & Approval Matrix

**Sprint Date:** 2026-12-10 (IST)  
**Baseline Public Sitemap:** `742` canonical bilingual URLs (`371` EN + `371` MR; unchanged)  
**Protected / Withheld Routes Outside Sitemap:** `8` Phase 9.2 draft previews (`/admin/seo/drafts/*`), `20` withheld/merged topic-location & district routes (`404`), `8` removed dummy advocate routes (`/advocates/{john,sunny,shiva,modi}` & `/mr/...`, `404`), and Hindi routes (`/hi/*`, `404` `noindex`).

---

## 1. URL-Level Content Change Log & Disposition Registry

| URL Pattern / Specific Public Route(s) | Locale Scope | Url Count | Day 3 Verification Result | Content Change Applied? | Approval Item ID(s) | Governance Status | Required Approver(s) |
| :--- | :--- | ---: | :--- | :--- | :--- | :--- | :--- |
| `/`, `/mr` | EN + MR | 2 | Verified firm name, `8` practices, `4` districts, `3` advocates, `English, Hindi and Marathi` (`home.particulars`), court hierarchy | UI Day 2 (`Footer`); `0` Day 3 copy edits | `C3-SCOPE-001` (scope note) | **PUBLIC_VERIFIED (EN/MR)** | Firm Owner (Hindi web route decision only) |
| `/about`, `/mr/about` | EN + MR | 2 | Verified approved firm description, `8` practice areas, Aurangabad Bench scope, Pimpalner single-office disclosure, `08:00 AM – 7:00 PM` separation | None | `—` | **PUBLIC_VERIFIED** | Already Owner-Approved |
| `/office`, `/mr/office` | EN + MR | 2 | Verified `Pimpalner, Tal. Sakri, Dist. Dhule 424306`, `+91 7887512383`, `shirsathassociates@gmail.com`, `24/7` vs `08:00 AM – 7:00 PM`, `'English, Hindi and Marathi'` | None | `C3-SCOPE-001` | **PUBLIC_VERIFIED** | Firm Owner (only if adding `/hi/*`) |
| `/contact`, `/mr/contact` | EN + MR | 2 | Verified `+91 7887512383`, `shirsathassociates@gmail.com`, non-solicitation checkbox, `preferredLanguage` `'en' \| 'mr'` aligned with email templates | Day 2 form primitives (`ContactForm`, `ContactDetails`); Day 3 phone parity in `content/mr.ts:729` (non-rendered key `directConnect.channelsPendingNote`) | `C3-MR-001` (Applied), `C3-SCOPE-001` | **PUBLIC_VERIFIED (1 Safe Format Normalization)** | Done (Non-legal format) |
| `/declaration`, `/mr/declaration` | EN + MR | 2 | Verified BCI Rule 36 non-solicitation statements, single Pimpalner office `424306`, hours clarification | None | `—` | **PUBLIC_VERIFIED** | Already Owner-Approved |
| `/advocates`, `/mr/advocates`, `/advocates/chandan-d-shirsath`, `/advocates/himanshu-sonawane`, `/advocates/yugandhara-gadage`, `/mr/advocates/*` | EN + MR | 8 | Verified exact 3-advocate mapping, qualifications `B.A. LL.B. \| D.T.L. \| LL.M.` on Principal Advocate only, no unverified enrolment/portrait, `"Khandesh"` phrasing; working languages `'English and Marathi'` preserved | None (`C3-PAR-001` held cleanly) | `C3-PAR-001` | **PUBLIC_VERIFIED / PARITY CLARIFICATION PENDING** | Individual Advocates & Firm Owner |
| `/advocates/{john,sunny,shiva,modi}`, `/mr/advocates/{john,sunny,shiva,modi}` | EN + MR (`404`) | 8 (excluded) | Live HTTP `404` verified; zero DOM or JSON-LD leaks | None (Protected `404`) | `—` | **WITHHELD_404_VERIFIED** | N/A |
| `/practice`, `/mr/practice`, `/practice/{high-court-matters,legal-consultation}` + `/mr/...` + `/practice/{6 core slugs}` + `/mr/...` | EN + MR | 18 | Verified exact `8` practice areas, Aurangabad High Court Bench scope on #05; flagged optional Marathi civil term `'समरी सूट'` | None | `C3-MR-002` | **PUBLIC_VERIFIED (Optional P3 Polish Pending)** | Native Marathi Civil Advocate (`/mr/practice/civil-law`, `banking-finance`) |
| `/criminal-lawyers-in-{dhule,nandurbar,nashik,pune}`, `/civil-lawyers-in-*`, `/family-lawyers-in-*`, `/property-lawyers-in-*` & `/mr/*` | EN + MR | 32 | Verified strict district-advocate isolation (`16` EN + `16` MR), single-office notices, zero prohibited claims | None | `—` | **PUBLIC_VERIFIED** | Already Owner-Approved |
| `/areas`, `/mr/areas`, `/areas-served/{dhule,nandurbar,nashik,pune}`, `/mr/...`, and all `39` location detail pages `/areas-served/<district>/<location>` & `/mr/...` | EN + MR | 88 | Verified all `39` approved locations (`Dhule` 4, `Nandurbar` 6, `Nashik` 15 w/ `"Satana"` display, `Pune` 14), zero advocate leaks, `100%` FAQ parity, zero branch claims | None | `P16-MAP-001` (review note) | **PUBLIC_VERIFIED** | Adv. Chandan D. Shirsath & Firm Owner (optional wording clarification) |
| `/practice/<6 core slugs>/<39 approved locations>` & `/mr/practice/<6>/<39>` | EN + MR | 468 | Verified `minWordCountEn: 546`, `minWordCountMr: 484`, `maxProseSimilarity <= 0.6046`, `0` thin/duplicate failures, `0` advocate leaks, `100%` parent links | None | `C3-DUP-001` | **PUBLIC_VERIFIED** | SEO & Content Review Complete |
| `/legal-resources`, `/mr/legal-resources` + `/legal-resources/<26 topics>` & `/mr/...` | EN + MR | 54 | Verified `26` published topics, statutory note `BNS / BNSS / BSA`; flagged EN/MR section-citation parity differences on `5` topics | **Held (No unapproved statutory edit)** | `C3-LR-001`, `C3-LR-002`, `C3-LR-003`, `C3-LR-007`, `C3-LR-008` | **PENDING_ADVOCATE_APPROVAL** (for statutory citation harmonization) | Criminal (`C3-LR-001/002/008`) & Civil/Property (`C3-LR-003/007`) Advocates |
| `/legal-resources/<topic>/<location>` & `/mr/...` (`32` selective pairs) | EN + MR | 64 | Verified advocate isolation & local focus; flagged EN/MR bullet & section-citation parity on `5` city-topic pairs (`Dhule` mutation/banking, `Nashik` banking/DV, `Pune` DV) | **Held (No unapproved statutory edit)** | `C3-LR-004`, `C3-LR-005`, `C3-LR-006` | **PENDING_ADVOCATE_APPROVAL** | Assigned District Advocates (Chandan, Himanshu, Yugandhara) |
| `/hi`, `/hi/about`, `/hi/practice/criminal-law`, `/hi/contact`, `/hi/*` | HI (`404`) | Excluded (`0` indexed) | Verified `HTTP 404` `noindex` via `proxy.ts` rewrite -> `/en/hi/*` -> `notFound()`; matches `EXP-REJECT-HINDI-LOCAL-CLONES` | None | `C3-SCOPE-001` | **HELD_DO_NOT_CREATE** | Firm Owner Decision Required before any `/hi` build |
| `/en`, `/en/*`, `/advocate`, `/areas-served`, `/areas-served/pune/pune-city` | Redirects (`308`) | Excluded | Single-hop `308` permanent redirects to canonical root-EN / `/mr` / normalized slugs verified (`audit:mapping`, `audit:seo-production`) | None | `—` | **REDIRECT_VERIFIED** | Technical SEO Complete |
| `/legal-resources/<10 withheld candidates>` & withdrawn location matrix URLs | Withheld (`404`) | 20+ (excluded) | Verified `HTTP 404` (`audit:seo-content`: `withheldRoutes404Verified: 20`) | None | `—` | **WITHHELD_404_VERIFIED** | N/A |
| `/admin/seo/drafts/P9_2-DRAFT-*` & `P9_2-EXP-*` (`8` Phase 9.2 previews) | Admin `noindex` (`307` -> `/admin/login` unauth) | 8 (private) | Remain `DRAFT`/`READY_FOR_ADVOCATE_REVIEW`, blocked from public sitemap and search engines; `15` open Phase 16–20 items preserved | None | `P16-LEG-001..012`, `P16-PAR-001`, `P16-MAP-001..002` | **HELD_UNPUBLISHED_PROTECTED** | Practising Advocates + Firm Owner |

*(Public sitemap breakdown: `2` Home + `2` About + `2` Office + `2` Contact + `2` Declaration + `2` Advocates Hub + `6` Advocate Profiles + `2` Practice Hub + `16` Practice Pages + `32` Practice×District + `2` Areas Hub + `8` District Hubs + `78` City/Taluka Location Pages + `468` Service×Location + `2` Legal Resources Hub + `52` Topic Guides + `64` Selective Topic×Location = **`742`** total public sitemap URLs, matching `/sitemap.xml` 1:1.)*

---

## 2. Gatekeeper Decision Matrix Before Any Further Public Content Publication

| Release Gate / Decision Track | Open Blocking IDs | Can Engineering Auto-Publish? | Required Sign-Off Authority |
| :--- | :--- | :---: | :--- |
| **Safe Non-Legal Identity & Contact Formatting (`+91 7887512383`, `shirsathassociates@gmail.com`)** | `C3-MR-001` (Done) | Yes (Done) | Engineering Verified |
| **Hindi Route Creation (`/hi/*`) & Hindi Contact Intake** | `C3-SCOPE-001` | **NO** | Firm Owner Scope + Qualified Legal Translator |
| **Individual Advocate Hindi Language Attribution (`advocate.languagesValue`)** | `C3-PAR-001` | **NO** | Individual Advocates & Firm Owner |
| **Published Legal-Resource Statutory Section Harmonization (`C3-LR-001..008`)** | `C3-LR-001`..`C3-LR-008` | **NO** | Subject Advocates (Chandan / Himanshu / Yugandhara) |
| **Optional Marathi Terminology Polish (`समरी सूट` -> `सारांश दावा`)** | `C3-MR-002` | **NO** | Native Marathi Civil Counsel |
| **8 Held Phase 9.2 Bilingual Drafts & Enrichments** | `P16-LEG-001..012`, `P16-PAR-001`, `P16-MAP-001..002` | **NO** | Advocate Adjudication + Separate Owner Approval (`/admin/seo/drafts`) |
