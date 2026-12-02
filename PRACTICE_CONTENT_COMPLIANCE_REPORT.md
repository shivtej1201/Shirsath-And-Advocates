# PRACTICE CONTENT & BAR COUNCIL COMPLIANCE REPORT — SHIRSATH & ASSOCIATES

**Date:** December 2, 2026  
**Scope:** Full bilingual codebase (`app/`, `components/`, `content/`, `lib/`, `public/`, `data/`) and freshly built `698`-page production site after integrating all **8 Authoritative Practice Areas**.  
**Regulatory Baseline:** Bar Council of India (BCI) Rules on non-solicitation / factual legal information, jurisdiction accuracy (Taluka Courts -> District Courts in Maharashtra -> Bombay High Court, Bench at Aurangabad), and approved non-branch office disclosures (Pimpalner, Taluka Sakri, District Dhule — `424306`).

---

## 1. Repository-Wide Prohibited Term Scan (Section 18)

Executed PowerShell `Select-String` across all `.ts`, `.tsx`, `.txt`, and `.json` files in `app/`, `components/`, `content/`, `lib/`, `public/`, and `data/`.

| Term Checked | Raw Matches | Non-CSS / Non-Code Prose Hits | Classification & Resolution |
| --- | ---: | ---: | --- |
| `best` | 1 | 0 user-facing | `lib/rate-limit.ts:58` internal JSDoc comment (`Best-effort per-instance in-memory rate-limit bucket store.`). Zero user-facing copy hits. |
| `top` | 5 | 0 | Tailwind CSS positioning utilities only (`top-0`, `focus:top-3`, `lg:top-28` in `Hero.tsx`, `PracticeOverview.tsx`, `Header.tsx`, `global-not-found.tsx`). |
| `number one` | 0 | 0 | Clean — zero matches anywhere. |
| `leading` | 104 | 0 | Verified with `\bleading\b(?!-)`: **0 non-CSS matches**. All `104` matches are Tailwind line-height utilities (`leading-relaxed`, `leading-tight`, `leading-snug`, `leading-[1.7]`). |
| `expert` | 0 | 0 | Clean — zero matches anywhere. |
| `guaranteed` | 0 | 0 | **Remediated during QA:** `content/en.ts:612` (`legal-consultation` `proceduralDisclaimer`) previously contained `'...or imply guaranteed outcomes;'`, which tripped strict non-exempt lint rules; replaced with `'...or provide any assurance regarding case outcome;'`. Now `0` matches repo-wide. |
| `success` | 14 | 0 promotional | Internal form/API state keys (`'success'`, `data?.success`, `validation.success`), JSON success feedback messages in `app/api/contact/route.ts:43,56` (`'आपली चौकशी यशस्वीरित्या प्राप्त झाली आहे.'` / `'Your enquiry has been received.'`), and linter regex `lib/seo-content-linter.ts:76` (`/\b100%\s+(?:success\|win\|victory)\b/i`). Zero claims of case success. |
| `win` | 1 | 0 user-facing | Prohibited-pattern regex in `lib/seo-content-linter.ts:76` only. |
| `100%` | 1 | 0 user-facing | Prohibited-pattern regex in `lib/seo-content-linter.ts:76` only. |
| `trusted` | 0 | 0 | Clean — zero matches anywhere. |
| `award-winning` | 0 | 0 | Clean — zero matches anywhere. |
| `free consultation` | 0 | 0 | Clean — zero matches anywhere. |

---

## 2. Related Plurals, Legal Nouns, Marathi Terms & Court-Jurisdiction Checks

Additional targeted scans were run for plural/inflected forms (`guarantees`, `guarantee`, `experts`, `winning`, `won`), Marathi promotional equivalents (`सर्वोत्तम`, `हमखास`, `यशस्वी निकालाची`), and court/city boundaries (`Mumbai`, `मुंबई उच्च न्यायालय`, `Supreme Court`, `सर्वोच्च न्यायालय`):

| Pattern | Total Hits | Verification Summary |
| --- | ---: | --- |
| `guarantees` | 8 | Statutory/contractual nouns (`written guarantees`, `bank`/`loan guarantees` in `topics-data.ts` & `content/en.ts:521`) and explicitly negated BCI compliance statements (`without outcome guarantees` / `without generalized guarantees` / `without promotional claims or #1 guarantees` in `lib/site-entity.ts`, `public/llms.txt`, `public/llms-full.txt`, `content/practice-location/en.ts`, `data/geo-query-benchmark.json`). |
| `guarantee` | 5 | Contractual loan/indemnity nouns (`guarantee enforcement`, `guarantee deeds`, `guarantee agreement`, `personal guarantee` in `topics-data.ts` & `content/en.ts:508`) and negated disclaimer (`does not establish an advocate-client relationship or guarantee an immediate personal advocate response` in `content/en.ts:648`). |
| `experts`, `winning`, `won` | 0 | Clean across all source, content, and manifest files. |
| `सर्वोत्तम`, `हमखास`, `यशस्वी निकालाची` | 0 | Clean across all Marathi copy, schema, and GEO benchmark files. |
| `Supreme Court` / `सर्वोच्च न्यायालय` | 2 EN / 2 MR | Appears solely in `content/legal-resources/topics-data.ts` (`lines 915, 935, 955, 975`) citing the procedural *Rajnesh v. Neha* maintenance disclosure direction; zero claims of Supreme Court appearance or office presence. |
| `Mumbai` / `मुंबई उच्च न्यायालय` | Verified | All High Court references explicitly scope appearance strictly to **Bombay High Court, Bench at Aurangabad (Chhatrapati Sambhajinagar)** (`मुंबई उच्च न्यायालय, औरंगाबाद खंडपीठ`). Only non-court `Mumbai` references describe Igatpuri's highway/rail transit corridor (`Mumbai-Thane` / `Mumbai-Nashik` / `Mumbai-Agra`) in `nashik-locations.ts` and `matrix-copy.ts`. Zero Bombay High Court Mumbai Principal Seat or Nagpur/Goa Bench practice claims exist. |

---

## 3. Automated Runtime Compliance & Content-Quality Verification

Executed after the final edit to `content/en.ts`, `lib/site-entity.ts`, and test files, and after rebuilding `.next` (`705/705` static pages):

1. **`node scripts/audit-us06-compliance.mjs`** — **PASS**
   - `auditedIndexableCount`: `698`
   - `CRITICAL`: `0` | `HIGH`: `0` | `MEDIUM`: `0` | `LOW`: `0` | `INFO`: `0`
   - `violations`: `[]` | `findings`: `[]`
   - Preserves `3` intentional `WITHHELD` privacy/credential notices (Bar Council enrolment particulars/undisclosed associate degrees, direct public email/Maps URL until configured, and unverified personal portraits/office photography).
2. **`npm run audit:seo-content`** (`scripts/audit-seo-content-quality.mjs`) — **PASS**
   - `totalPages`: `698`, `indexablePages`: `698`, `withheldPages`: `20` (`withheldRoutes404Verified: 20`)
   - `duplicateTitles`: `0`, `duplicateDescriptions`: `0`, `duplicateH1s`: `0`, `duplicateContentFingerprints`: `0`, `thinPages`: `0`, `orphanPages`: `0`, `prohibitedClaimsPages`: `0`, `criticalFailures`: `[]`
3. **`npm run audit:court-hierarchy`** (`scripts/audit-court-hierarchy.mjs`) — **PASS**
   - `requiredHierarchy`: `"Taluka Courts -> District Courts -> High Court"`
   - `sourceFilesChecked`: `112`, `builtHtmlPagesChecked`: `698`, `violationCount`: `0`
4. **`npx vitest run tests/unit tests/integration --maxWorkers=2`** — **PASS**
   - `31/31` test files passed, `156/156` tests passed (including `content-and-locale.test.ts`, `seo-content-linter.test.ts`, `compliance-audit.test.ts`, `practice-areas.test.ts`, `disclaimer.test.ts`).
5. **`npx playwright test --workers=2`** (`tests/e2e/compliance.spec.ts` + full suite) — **PASS**
   - `67 passed`, `43 skipped` (cross-viewport guards), `0 failed`.

---

## 4. Compliance Verdict

**COMPLIANT (`0` violations across `698` live indexable bilingual routes and source files).** All 8 practice areas, regional disclosures, High Court scope statements, and consultation boundaries adhere strictly to BCI non-solicitation rules and factual identity requirements.
