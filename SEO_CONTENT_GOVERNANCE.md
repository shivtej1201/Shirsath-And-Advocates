# SEO, GEO & AI-SEARCH CONTENT GOVERNANCE POLICY — SHIRSATH & ASSOCIATES

**Effective Date:** December 2, 2026  
**Repository:** `f:\Chandansite`  
**Owner:** Principal Advocate (**Adv. Chandan D. Shirsath**) & Website Engineering Governance

---

## 1. Purpose & Core Principles

This governance framework preserves the credibility, legal compliance, and long-term search quality of the bilingual **Shirsath & Associates** website (`en-IN` and `mr-IN`) across **742 indexable canonical URLs**. Every URL must represent a genuinely distinct, factually verified resource—never a keyword-only doorway page.

---

## 2. Roles & Ownership Matrix

| Governance Function | Designated Authority | Scope & Responsibility |
| --- | --- | --- |
| Legal Substantive & BCI Approval | **Adv. Chandan D. Shirsath** (Principal Advocate) | Verifies legal accuracy, jurisdiction claims, Bar Council of India Rule 36 compliance, and District coverage attribution. |
| Regional District Content Verification | **Dhule & Nandurbar / High Court (Aurangabad Bench):** Adv. Chandan D. Shirsath<br>**Nashik:** Adv. Himanshu Sonawane<br>**Pune:** Adv. Yugandhara Gadage | Ensures district, taluka, and local court forum accuracy within strictly isolated district boundaries. |
| Bilingual English ↔ Marathi Alignment | Editorial & Legal Content QA Lead | Validates authentic Marathi legal terminology (`अटकपूर्व जामीन`, `सातबारा फेरफार`, `कलम १३८`, `करार पूर्तता`) rather than literal machine translation. |
| Technical SEO, Schema & CI Quality Gates | Next.js / Technical SEO Lead | Enforces canonical URLs, reciprocal `hreflang`, JSON-LD entity integrity, sitemaps, duplicate/thin checks, and CI failure thresholds. |

---

## 3. Source & Fact Verification Workflow (`SOURCE_REGISTRY`)

All procedural, statutory, judicial-forum, and land-record statements rely exclusively on verified primary authorities cataloged in [lib/seo/source-registry.ts](file:///f:/Chandansite/lib/seo/source-registry.ts) and [lib/content-sources.ts](file:///f:/Chandansite/lib/content-sources.ts):

- Judicial Directories: **Bombay High Court NIC** (`bombayhighcourt.nic.in`), **eCourts India** (`services.ecourts.gov.in`), and District eCourts portals for **Dhule, Nandurbar, Nashik, and Pune**.
- Statutes & Revenue Portals: **India Code** (`indiacode.nic.in`), **MahaBhulekh** (`bhulekh.mahabhumi.gov.in`), and **MSLSA** (`legalservices.maharashtra.gov.in`).
- Professional Regulatory Rules: **Bar Council of India** (`barcouncilofindia.org`) and **Bar Council of Maharashtra and Goa** (`barcouncilmahgoa.org`).
- **Source Cadence:** Primary registry entries carry explicit `dateChecked` timestamps and `relevantClaim` audits, re-verified **quarterly** and whenever statutory regimes (e.g., BNS/BNSS/BSA 2023) amend procedural timelines.

---

## 4. Six-Stage Publication & Indexation Lifecycle

No page enters `/sitemap.xml` unless it satisfies **all six stages** enforced programmatically in [lib/indexation-validator.ts](file:///f:/Chandansite/lib/indexation-validator.ts):

1. `DRAFT` → Working bilingual copy authored; excluded (`404` or `noindex`).
2. `PENDING_REVIEW` → Submitted for legal & compliance scrutiny; excluded.
3. `APPROVED` → Substantive content approved; requires factual check.
4. `PUBLISHED` → Routed with valid HTML metadata; still non-indexable until verified.
5. `VERIFIED` → Jurisdiction, advocate mapping, and statutory source citations verified.
6. `INDEXABLE` → Passes uniqueness (`maxProseSimilarity`), length bounds (`seoTitle 15–65`, `seoDescription 60–165`), word thresholds (`>= 180` EN / `>= 140` MR for topics), zero prohibited claims, and emits full entity JSON-LD + enters `/sitemap.xml`.

---

## 5. Page Priority Scoring & `PRACTICE_LOCATION_ELIGIBILITY_MATRIX` Policy

Managed in [lib/seo/page-priority.ts](file:///f:/Chandansite/lib/seo/page-priority.ts) and audited in `PRACTICE_LOCATION_ELIGIBILITY_MATRIX.csv`:

- **Priority Formula (`0–100`):** `Search Intent (20)` + `Geographic Relevance (15)` + `Practice Relevance (15)` + `Content Opportunity (15)` + `Authority Opportunity (15)` + `User Value (10)` + `AI/GEO Value (10)`.
- **Decision Rules:**
  - `INDEX` (`score >= 70` + verified coverage + unique content): Eligible for canonical indexation.
  - `MERGE`: Consolidate overlapping intents (`WITHHELD_TOPIC_CANDIDATES` such as `contract-disputes`, `inheritance-property`, or duplicate district aliases for `banking-finance` / `legal-drafting` already served at `/practice/<slug>/<district>`) to prevent cannibalization.
  - `NOINDEX`: Suppress synthetic combinations lacking legal/forum justification—specifically **`high-court-matters` × 39 talukas** (Bombay High Court, Bench at Aurangabad only) and **`legal-consultation` × 39 talukas** (central office / written consultation review only).

---

## 6. Bar Council Compliance & Non-Solicitation Standards

- Zero superlatives or ranking boasts (`best`, `top`, `#1`, `number one`, `leading`, `expert`, `trusted`, `award-winning`).
- Zero outcome assurances or fee bait (`guaranteed`, `100% success/win`, `cheapest`, `free consultation`, `hire now`).
- Zero unverified physical offices: Pimpalner (`Tal. Sakri, Dist. Dhule 424306`) remains the sole official office address.
- Zero Mumbai Principal Seat or Supreme Court practice claims; High Court scope remains strictly restricted to **Bombay High Court, Bench at Aurangabad (Chhatrapati Sambhajinagar)**.
- All informational guides and topic-location pages display non-relationship disclaimers and verifiable official sources.

---

## 7. Automated CI Quality Gates & Page Retirement Process

- **Blocking Automated Gates (`npm run typecheck`, `lint`, `vitest`, `build`, `audit:*`, Playwright):** Deployment is blocked if any check detects duplicate titles/descriptions/H1s, missing canonical or `hreflang`, `/en/` prefix or trailing-slash drift, broken internal links, orphan indexable pages (`must = 0`), thin or near-duplicate matrix pages, advocate boundary leaks, schema errors, or prohibited compliance terms.
- **Page Retirement / Consolidation (`WITHHELD` / `MERGE`):** Deprecated or overlapping candidate slugs (the `10` `WITHHELD_TOPIC_CANDIDATES`) are explicitly retained in the withholding registry to enforce deterministic `404` HTTP responses, sitemap exclusion, and canonical parent consolidation in editorial guidelines.
