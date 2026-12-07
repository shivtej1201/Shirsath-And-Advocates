# Phase 9.2 — Bilingual SEO Baseline & Workbook Gap Audit

**Project:** Shirsath & Associates  
**Baseline Verified Public Sitemap:** **742** canonical URLs (**371** EN + **371** MR) across **865** audited routes (0 missing eligible URLs, 0 orphans).

---

## 1. Audited Research & Architecture Inputs

- **Workbook Imported (`advocate_keywords_maharashtra(1).xlsx` -> `data/search-research-import.json`):**
  - **Keywords:** **245** raw keyword rows across 15 categories and 9 language buckets.
  - **Locations:** **55** workbook rows reconciled against **39** approved canonical locations across **4** districts (dhule, nandurbar, nashik, pune), with **18** unapproved sub-locations (Dondaicha Taluka mismatch, Manmad, Pimpri-Chinchwad, etc.) isolated safely off-sitemap.
  - **Page Combinations:** **920** Hinglish city permutations (**23** cities × **40** keywords) audited individually in phase8-combinations.ts (**0** auto-published).
- **Existing Knowledge Inventory:** **26** published EN/MR legal topics (52 pages) + **64** selective topic × location guides + **10** withheld near-duplicate topics consolidated into canonical parents.

---

## 2. Reconciled Phase 9.2 Coverage Gaps vs Consolidations

Scanning every live page title, structured section, and keyword cluster confirmed exactly **two genuine uncovered English/Marathi topics** inside confirmed firm practice areas (property-law & family-law) plus **six in-place bilingual enrichments** (EXPAND / TRANSLATE):

1. **`P9_2-DRAFT-WILLS-SUCCESSION` (property-law — Verified CREATE Draft Pair):**
   - Paths: `/legal-resources/wills-succession-and-legal-heir-procedure-maharashtra` + `/mr/legal-resources/wills-succession-and-legal-heir-procedure-maharashtra`
   - Semantic Overlap: **9.1%** vs closest canonical `/practice`.
   - Captures Indian Succession Act Sec. 63/372, optional Registration Act Sec. 18(e) Wills, Bombay Regulation VIII Heirship Certificates, and MLRC 7/12 Varas Nond Ferfar.
2. **`P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS` (family-law — Newly Confirmed Phase 9.2 CREATE Draft Pair):**
   - Paths: `/legal-resources/marriage-registration-and-conjugal-rights` + `/mr/legal-resources/marriage-registration-and-conjugal-rights`
   - Semantic Overlap: **7.7%** vs closest canonical `/legal-resources/sale-deed`.
   - Zero existing live topic across the 26 published topics covers Special Marriage Act civil registration, Hindu Marriage Act validity / BNS Sec. 82 bigamy rules, Article 21 adult marriage safeguards, or Section 9 Restitution of Conjugal Rights.

---

## 3. Hard Compliance & Regulatory Boundaries Enforced

- **Caught Existing Marathi Compliance Leaks:** Three Marathi / Roman-Marathi fee-bait and unconfirmed woman-advocate queries (`वकील फी किती असते`, `vakil fees kiti`, `महिला वकील`) are now explicitly reclassified from Marathi terminology expansion to **REJECT** under Bar Council Rule 36 / verified advocate registry rules.
- **Zero Doorways, Zero Unapproved Locations, Zero Fabricated Metrics:** All **920** city combinations stay excluded (REJECT / HOLD_LEGAL_REVIEW / consolidated), single verified physical office remains **Pimpalner, Tal. Sakri, Dist. Dhule 424306**, and search volume / GSC / Bing telemetry stays `null` / `NOT_CONFIGURED`.
