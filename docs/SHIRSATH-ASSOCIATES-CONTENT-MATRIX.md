# Shirsath & Associates Content & Rebranding Matrix

**Objective:** Record the transition from single-advocate / legacy brand terminology to the **Shirsath & Associates** multi-district organization model while preserving all US-04 through US-09 compliance, entity, performance, accessibility, and observability guarantees.

---

## 1. Organization Identity Alignment

| Surface | Approved Value (English) | Approved Value (Marathi) | Location Boundary Rule |
| --- | --- | --- | --- |
| Public Organization Name | `Shirsath & Associates` | `शिरसाठ अँड असोसिएट्स` | Never uses Dhule as default org identity |
| Organization Descriptor | `Advocates & Legal Associates` | `अधिवक्ता व विधी सहयोगी` | Factual, non-promotional |
| Structural Regional Label (`SITE_CONFIG.region`) | `Maharashtra, India` | `महाराष्ट्र, भारत` | 4-district planning framework (`dhule`, `nashik`, `pune`, `nandurbar`) |
| Entity `@type` & `@id` | `Organization` (`#organization`) + `LegalService` (`#legal-service`) | Same cross-locale `@id` | `Organization.address` uses `Maharashtra, IN`; `LegalService.areaServed` lists verified `Dhule` only |
| Modal Dialog Title (`quickContact.modalTitle`) | `Contact Shirsath & Associates` | `शिरसाठ अँड असोसिएट्स संपर्क` | Context-bound to active practice/district verification |
| Visual Marks | `public/logo/logo.svg`, `public/logo/sa-monogram.svg`, `public/favicon/favicon.svg` | Same | `SHIRSATH & ASSOCIATES` / `S&A` wordmark and monogram |
| Transactional Emails | `emails/ContactAdminEmail.tsx`, `emails/ContactAcknowledgementEmail.tsx`, `lib/email.ts` | Bilingual EN / MR | Branded `Shirsath & Associates` / `शिरसाठ अँड असोसिएट्स` |

---

## 2. Core Page Content Matrix (EN & MR Parity)

| Page / Section | Route Pair | Structural & Content Coverage | Pending Owner Gate |
| --- | --- | --- | --- |
| Home Page | `/` \| `/mr/` | Multi-district `Shirsath & Associates` Hero, Practice philosophy intro, Team of Advocates summary block (5-slot framework + published profile link), 6 Practice Domains overview, 4-District Framework & Office preview, 5-item FAQ accordion (`openIndex: null`), Declaration notice | Team associate names, office street details, final declaration sign-off |
| About Page | `/about/` \| `/mr/about/` | Structured 6 sections: (1) Who We Are, (2) Professional Approach, (3) Team of Advocates, (4) Practice Areas, (5) Four-District Service Coverage, (6) Professional Standards + Identity panel + Declaration box | None blocking informative publication |
| Advocates Directory | `/advocates/` \| `/mr/advocates/` | Team overview & verification policy, verified Principal Advocate card linking to `/advocates/chandan-shirsath/`, 4 pending associate slots transparently disclosed | Names, Bar Council credentials, and biographies for slots 2–5 |
| Advocate Profile | `/advocates/chandan-shirsath/` \| `/mr/advocates/chandan-shirsath/` | Factual Principal Advocate profile (`Adv. Chandan D. Shirsath`), organization attribution (`Shirsath & Associates`), verified Dhule coverage, 6 practice links, placeholder portrait & withheld unverified enrolment fields | Bar Council enrolment particulars, degrees, portrait photo |
| Practice Overview & Details | `/practice/` + `/practice/[slug]/` (×6) | Complete EN & MR overviews, common matters, representation scope, documents reviewed, procedural context, related practices | None |
| Areas Served & Districts | `/areas-served/` + `/areas-served/[district]/` (×4) | Four-district overview separating verified active Dhule (`INDEXABLE`) from Nashik/Pune/Nandurbar (`200 noindex`), plus approved Practice × District pages | Regional expansion verification for Nashik, Pune & Nandurbar |
| Office Page | `/office/` \| `/mr/office/` | Explicit notice distinguishing 4-district planning coverage from physical branch office presence; verified channel gates | Street address, phone, email, timings, verified map URL, office photo |
| Contact Page | `/contact/` \| `/mr/contact/` | Validated written enquiry form with non-solicitation / non-confidentiality warning and conditional verified channels | Verified direct phone/email & production Resend credentials |
| Declaration Page | `/declaration/` \| `/mr/declaration/` | 4 compliance pillars (No Solicitation, Informational Purpose, No Advocate-Client Relationship, Confidentiality Caution) with provisional banner | Final legal wording approval before launch |

---

## 3. Terminology & Compliance Hygiene Results

- Obsolete organization brand occurrences in rendered DOM, HTML metadata, JSON-LD, email templates, SVGs, and production modules: **0** (audited via `scripts/audit-page-coverage.mjs` and `tests/unit/organization-model.test.ts`).
- Legacy single-practitioner room/office wording occurrences across rendered DOM, HTML metadata, email templates, SVGs, and production UI/content: **0**.
- Default organization-level Dhule leakage in `Organization` schema, header brand, or footer: **0**.
- Prohibited promotional superlatives, fake ratings, or unverified `tel:`/`mailto:` anchors: **0**.
