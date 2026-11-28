# US-12 — Citywise Page Indexation Activation Audit Report

**Organization:** Shirsath & Associates  
**Audit Status:** PASS (`0` critical failures across all verification gates)  

---

## 1. Before vs After Indexation Architecture

| Metric | Baseline (US-11) | US-12 Activated State |
| --- | ---: | ---: |
| Total Live Public HTML Routes | 148 | 148 |
| Indexable URLs (`sitemap.xml`) | 40 (20 EN / 20 MR) | 110 (55 EN / 55 MR) |
| Non-Indexable (`200 noindex`) URLs | 108 | 38 |
| Citywise Location Pages (`Nashik 15, Pune 14, Nandurbar 6`) | 70 (`noindex`) | 70 (`INDEXABLE`) |
| Pending Citywise Location Pages | 70 | 0 |
| Pending District Hubs (`nashik`, `pune`, `nandurbar` EN/MR) | 6 (`noindex`) | 6 (`noindex`) |
| Pending Practice × District Pages (`12 × 2`) | 24 (`noindex`) | 24 (`noindex`) |
| Dummy Placeholder Advocate Profiles (`john`, `sunny`, `shiva`, `modi` EN/MR) | 8 (`noindex`) | 8 (`noindex`) |
| Broken Internal Links / Orphan Pages | 0 / 0 | 0 / 0 |
| Fake Credentials / Fake `Person` Entities | 0 / 0 | 0 / 0 |

---

## 2. Deterministic Indexation Lifecycle & Approval Governance

Every city/taluka `ServiceLocation` evaluates strictly through the 6-stage lifecycle:

```text
DRAFT -> PENDING_REVIEW -> APPROVED -> PUBLISHED -> VERIFIED -> INDEXABLE
```

- **Authoritative Evaluator:** `evaluateServiceLocationIndexability()` in `lib/indexation-validator.ts`
- **Approval Source:** `locationCoverageApprovals` in `content/approval-matrix.json` (`verified && approvedForPublication && approvedForIndexing`)
- **Quality & Uniqueness Gates:** `isSubstantiveServiceLocationSeed()` (EN >= 60 words; MR >= 150 chars + Devanagari presence), `isServiceLocationMateriallyDifferentiated()` (peer uniqueness across all 35 EN/MR records), and `PROHIBITED_SEO_PATTERNS` blocking superlatives/guarantees.
- **District-Level Independence:** `nashik`, `pune`, and `nandurbar` district hub pages remain independently governed (`PENDING_REVIEW`, `noindex, nofollow`, excluded from `sitemap.xml` and `LegalService`).
- **Placeholder Advocate Isolation:** `john`, `sunny`, `shiva`, and `modi` (`isPlaceholder: true`) remain `200 noindex`, excluded from `sitemap.xml`, excluded from `coverages`, excluded from Quick Contact, and never emitted as Schema.org `Person` entities.
- **Internal Discovery:** `/areas-served/` and `/mr/areas-served/` link directly to every activated citywise route alongside `/areas-served/[district]/` hub pages so crawl depth remains shallow (`depth_2`, zero orphans).

---

## 3. Comprehensive Verification Gate Results

| Verification Suite | Scope / Count | Result |
| --- | --- | --- |
| `npm run typecheck` | Full TypeScript strict check | PASS (`0` errors) |
| `npm run lint` | Full ESLint check | PASS (`0` errors, `0` warnings) |
| `npm run test` (`vitest run`) | 23 files, 108 unit & integration tests | PASS (`108/108`) |
| `npm run build` (`next build`) | 155 static routes compiled | PASS (`155/155`) |
| `npx playwright test --workers=2` | 84 specs (48 executed across desktop/mobile, 36 viewport-scoped skips) | PASS (`0` failed) |
| `npm run audit:us12` | All 70 EN/MR citywise URLs + district hubs + 4 placeholder advocates + 404 | PASS (`0` failed) |
| `node scripts/audit-page-coverage.mjs` | 148/148 live HTML pages, sitemap parity, internal links | PASS (`148/148`, `0` orphans) |
| `node scripts/audit-citywise-page-coverage.mjs` | 4 districts, 39 planned locations, 35 non-Dhule + 4 dummy slots | PASS (`0` failures) |
| `node scripts/audit-us04-technical-seo.mjs` | 110 indexable URLs, canonicals, hreflang, BFS crawl depth | PASS (`orphanUrlsCount: 0`, `0` errors) |
| `node scripts/audit-us05-performance.mjs` | Core Web Vitals, bundle & asset budgets | PASS (`0` failures, `0` warnings) |
| `node scripts/audit-us06-compliance.mjs` | 110 indexable + 8 pending routes | PASS (`0` violations) |
| `node scripts/audit-us07-geo-entities.mjs` | 118 audited pages (110 indexable) | PASS (`0` entity errors) |
| `node scripts/audit-us08-accessibility.mjs` | 112 audited pages (WCAG 2.2 AA axe-core) | PASS (`0` violations) |
| `node scripts/audit-us09-reliability.mjs` | Health, readiness, contact API reliability, headers | PASS (`0` critical failures; status: PASS) |
| `npm audit --omit=dev` | Production dependencies security check | PASS (`0` vulnerabilities) |

---

## 4. Complete 70-URL Citywise Activation Matrix (US-12 Live Audit)

| URL | Locale | District | State | HTTP | Robots | Sitemap | Canonical | Hreflang | Words | MR | Schema Types | Fake Adv | Orphan | Compliance | Status |
| --- | :---: | --- | --- | ---: | --- | :---: | :---: | :---: | ---: | :---: | --- | :---: | :---: | :---: | :---: |
| `/areas-served/nashik/nashik/` | EN | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 580 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/nashik/nashik/` | MR | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 514 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/nashik/malegaon/` | EN | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 556 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/nashik/malegaon/` | MR | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 496 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/nashik/sinnar/` | EN | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 527 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/nashik/sinnar/` | MR | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 483 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/nashik/niphad/` | EN | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 526 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/nashik/niphad/` | MR | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 490 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/nashik/yeola/` | EN | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 535 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/nashik/yeola/` | MR | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 485 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/nashik/nandgaon/` | EN | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 534 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/nashik/nandgaon/` | MR | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 489 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/nashik/chandwad/` | EN | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 525 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/nashik/chandwad/` | MR | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 486 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/nashik/deola/` | EN | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 527 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/nashik/deola/` | MR | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 483 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/nashik/baglan/` | EN | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 529 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/nashik/baglan/` | MR | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 482 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/nashik/kalwan/` | EN | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 523 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/nashik/kalwan/` | MR | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 479 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/nashik/dindori/` | EN | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 518 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/nashik/dindori/` | MR | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 475 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/nashik/peth/` | EN | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 538 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/nashik/peth/` | MR | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 489 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/nashik/surgana/` | EN | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 519 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/nashik/surgana/` | MR | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 482 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/nashik/igatpuri/` | EN | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 533 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/nashik/igatpuri/` | MR | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 493 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/nashik/trimbakeshwar/` | EN | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 539 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/nashik/trimbakeshwar/` | MR | nashik | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 485 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/pune/pune/` | EN | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 547 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/pune/pune/` | MR | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 488 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/pune/haveli/` | EN | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 519 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/pune/haveli/` | MR | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 478 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/pune/maval/` | EN | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 517 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/pune/maval/` | MR | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 476 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/pune/mulshi/` | EN | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 522 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/pune/mulshi/` | MR | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 480 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/pune/shirur/` | EN | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 518 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/pune/shirur/` | MR | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 480 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/pune/baramati/` | EN | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 521 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/pune/baramati/` | MR | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 473 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/pune/daund/` | EN | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 525 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/pune/daund/` | MR | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 476 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/pune/indapur/` | EN | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 512 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/pune/indapur/` | MR | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 479 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/pune/bhor/` | EN | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 522 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/pune/bhor/` | MR | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 472 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/pune/velhe/` | EN | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 524 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/pune/velhe/` | MR | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 482 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/pune/purandar/` | EN | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 521 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/pune/purandar/` | MR | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 479 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/pune/khed/` | EN | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 520 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/pune/khed/` | MR | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 477 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/pune/junnar/` | EN | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 522 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/pune/junnar/` | MR | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 479 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/pune/ambegaon/` | EN | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 520 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/pune/ambegaon/` | MR | pune | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 484 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/nandurbar/nandurbar/` | EN | nandurbar | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 492 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/nandurbar/nandurbar/` | MR | nandurbar | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 447 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/nandurbar/shahada/` | EN | nandurbar | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 491 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/nandurbar/shahada/` | MR | nandurbar | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 453 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/nandurbar/taloda/` | EN | nandurbar | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 479 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/nandurbar/taloda/` | MR | nandurbar | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 441 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/nandurbar/navapur/` | EN | nandurbar | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 487 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/nandurbar/navapur/` | MR | nandurbar | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 444 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/nandurbar/akkalkuwa/` | EN | nandurbar | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 479 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/nandurbar/akkalkuwa/` | MR | nandurbar | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 436 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/areas-served/nandurbar/akrani/` | EN | nandurbar | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 495 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |
| `/mr/areas-served/nandurbar/akrani/` | MR | nandurbar | INDEXABLE | 200 | `index, follow` | YES | PASS | PASS | 453 | YES | WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService | NO | NO | PASS | **PASS** |

---

## 5. Pending Owner Verification Items Preserved

- **PENDING:** Advocate enrolment number, Bar Council particulars & qualifications
- **PENDING:** Office street address, direct telephone, official email & timings
- **PENDING:** Final binding Professional Declaration wording
- **PENDING:** Advocate portrait & office photography (placeholders currently active)
- **PENDING:** Associate advocate team verification (4 pending slots) & Nashik, Pune, Nandurbar regional approvals
