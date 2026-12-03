# Shirsath & Associates — Legal Topical Authority & Institutional Source Report

- **Generated:** 2026-12-03
- **Source Modules:** [lib/seo/legal-source-registry.ts](file:///f:/Chandansite/lib/seo/legal-source-registry.ts), [lib/content-sources.ts](file:///f:/Chandansite/lib/content-sources.ts), [lib/legal-topics.ts](file:///f:/Chandansite/lib/legal-topics.ts)
- **Machine-Readable Outputs:** [LEGAL_SOURCE_COVERAGE.csv](file:///f:/Chandansite/LEGAL_SOURCE_COVERAGE.csv) (`161` verified source-to-topic/practice/district mappings), [INTERNAL_SEMANTIC_GRAPH.csv](file:///f:/Chandansite/INTERNAL_SEMANTIC_GRAPH.csv), [MARATHI_SEARCH_INTENT_AUDIT.csv](file:///f:/Chandansite/MARATHI_SEARCH_INTENT_AUDIT.csv)

---

## 1. Eight Practice Clusters & 26 Verified Knowledge Topics (`52` EN/MR Pages + `64` Selective Local Guides)

Every practice domain links cleanly to structured statutory and procedural knowledge pages without promotional language or fabricated case outcomes:

| Practice Cluster | Core Topic Guides (`/legal-resources/<slug>`) |
|---|---|
| **Criminal Law** | `bail`, `anticipatory-bail`, `criminal-complaints`, `discharge-and-trial-process` |
| **Civil Law** | `civil-disputes`, `injunction`, `recovery-of-money`, `specific-performance` |
| **Property & Land Disputes** | `property-disputes`, `property-document-review`, `sale-deed`, `property-mutation-and-land-records` |
| **Family & Matrimonial** | `divorce`, `maintenance`, `child-custody`, `domestic-violence-protection` |
| **Banking & Finance** | `loan-documentation`, `banking-disputes`, `recovery-matters` |
| **Legal Drafting** | `legal-notice`, `agreements`, `affidavits` |
| **Legal Consultation** | `legal-opinion-and-case-assessment`, `limitation-and-jurisdiction-assessment` |
| **High Court Matters (Aurangabad Bench)** | `writ-petitions`, `high-court-appeals-and-bail` |

Withheld thin/overlapping candidates remain strictly `404` / outside sitemap (`10` withheld topics documented in `topics-data.ts`).

---

## 2. Phase 2 E-E-A-T, Citation & Semantic Linking Improvements

1. **Authoritative Source Registry Coverage (`161` mappings)**:
   - Linked every topic, practice page, and district page to primary official institutions: **Bombay High Court (NIC)**, **eCourts Services**, **Dhule / Nandurbar / Nashik / Pune District eCourts Portals**, **India Code**, **MahaBhulekh (7/12)**, **Government of Maharashtra**, **MSLSA**, **NALSA**, **Bar Council of India**, **Bar Council of Maharashtra & Goa**, and external **Supreme Court of India** constitutional precedent reference (`legal-source-registry.ts` / bail & writ topics).
2. **Expanded Visible Sources & Citations Across Existing Strategic Templates**:
   - Added visible `Official Judicial & Statutory References` + editorial review date (`Editorial & Factual Review: December 2026`) and schema `WebPage.citation` URLs across [PracticeLocationPage.tsx](file:///f:/Chandansite/components/seo/PracticeLocationPage.tsx) (`32` pages), [ServiceLocationPage.tsx](file:///f:/Chandansite/components/seo/ServiceLocationPage.tsx) (`78` pages), [ServiceLocationMatrixPage.tsx](file:///f:/Chandansite/components/seo/ServiceLocationMatrixPage.tsx) (`468` pages), and [LegalTopicPage.tsx](file:///f:/Chandansite/components/seo/LegalTopicPage.tsx) (`52` pages).
   - Added contextual `Related Legal Resources` links directly inside the `32` `Practice × District` pages (`PracticeLocationPage.tsx`), raising average inbound links across all `742` pages from `32.39` to **`48.77`** and minimum inbound links from `6` to **`7`** (`0` orphans, max crawl depth `2`, `0` generic `"click here" / "read more"` anchors).
3. **Bilingual Marathi Search Intent Audit (`371` `/mr` Pages)**:
   - Every Marathi URL in [MARATHI_SEARCH_INTENT_AUDIT.csv](file:///f:/Chandansite/MARATHI_SEARCH_INTENT_AUDIT.csv) passes `htmlLang = "mr-IN"`, JSON-LD `inLanguage = "mr-IN"`, full reciprocal `en-IN / mr-IN / x-default` hreflang parity, and substantial native Devanagari legal terminology (`>= 981` Devanagari characters even on utility/contact pages, up to `6,433` on `/mr`).
