# Phase 10 — Advocate & Legal Content Compliance Audit

**Reviewed Scope:** All `742` live HTML pages (`371` EN + `371` MR) plus held drafts (`P9_2-DRAFT-WILLS-SUCCESSION`, `P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS`), `6` in-place enrichments, and `16` approval blockers.
**Department Status:** `NEEDS_ADVOCATE_APPROVAL` (Published `742`-page baseline passes automated Bar Council Rule 36 / court-hierarchy / factual-office checks cleanly; pending expansion drafts and practice scopes require explicit Partner Advocate sign-off).

## 1. Compliance Matrix & Evidence Legend
| Check Area | Verdict | Observed Evidence | Notes |
|---|---|---|---|
| Prohibited promotional claims (`best lawyer`, `top advocate`, `no. 1`, `100%`, testimonials, star ratings, guaranteed wins) | `PASS` | `phase10_deep_static_audit.py` across `742` rendered HTML pages (`0` hits) + `audit-us06-compliance.mjs` (`CRITICAL: 0`, `HIGH: 0`, `violations: []`) | Zero solicitation CTAs across public UI and drafts |
| Single physical office factual accuracy | `PASS` | Every page references strictly **Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra 424306** (`+91 7887512383`); `0` `424305` errors on-site; `0` branch office claims across Pune/Nashik/Nandurbar | External third-party Justdial listing PIN `424305` logged (`P10-LEGAL-001`) |
| Court hierarchy accuracy (`Taluka -> District -> High Court`) | `PASS` | `npm run audit:court-hierarchy` checked `215` source files + `742` HTML pages -> `0` violations | Bombay High Court Aurangabad Bench properly framed as court practice scope |
| Advocate-to-District isolation | `PASS` | `npm run audit:mapping` + `audit:service-location` verified `dhule/nandurbar -> Chandan`, `nashik -> Himanshu`, `pune -> Yugandhara` with `0` leaks | Undisclosed enrolment IDs & portraits remain intentionally withheld (`WITHHELD`) |
| Contact Availability (`24/7` telephonic enquiry vs `08:00 AM - 7:00 PM` Office Hours) | `PASS` / `NEEDS_ADVOCATE_REVIEW` | Explicitly validated in `tests/unit/advocate-mapping.test.ts` & clarified via `office.verificationNotice` on `/contact` | Recommend owner/advocate review on clearer inline label `"Enquiry Availability: 24/7"` (`P10-LEGAL-001`) |
| Unconfirmed practice scopes (Consumer, Labour, MACT, Cyber, Tax, MahaRERA, Tribal, Malegaon Wakf) & Special POCSO/NDPS | `NEEDS_ADVOCATE_REVIEW` | `5` clusters + Special POCSO/NDPS held in `HOLD_FOR_LEGAL_REVIEW`; excluded from sitemap & public pages | Must stay unpublished until Advocate confirmation |
| Phase 9.2 Bilingual Drafts (`Wills/Succession`, `Marriage/Conjugal`) | `NEEDS_ADVOCATE_REVIEW` | Offline `DRAFT` (`noindex, nofollow`, HTTP `404`), compliant automated scan (`PASS`) | Requires formal Partner Advocate review before Owner authorization |
