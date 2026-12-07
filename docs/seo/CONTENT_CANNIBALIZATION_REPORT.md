# Content Cannibalization & Semantic Overlap Report

## 1. Live Multi-URL Search Impression Split Status
- **GSC / Bing Live Cannibalization Groups:** `0` (live query impression splits remain unmeasured while Google Search Console and Bing Webmaster credentials are disconnected in [queries/page.tsx](file:///f:/Chandansite/app/admin/seo/queries/page.tsx)).

## 2. Pre-Publication 742-Page Semantic Overlap Matrix (19 Candidates)
Every expansion proposal is compared via stopword-filtered Jaccard token overlap against all 371 EN canonical routes (mirrored 1:1 to 371 MR routes = 742 total pages) in `compareCandidateAgainst742Pages()`.

| Candidate Key | Decision | Closest Existing URL | Title Token Overlap | Semantic Overlap | Competing / Related Canonical URLs |
| --- | --- | --- | ---: | ---: | --- |
| `EXP-CREATE-WILLS-SUCCESSION-LEGAL-HEIR` | `CREATE` | `/practice` | 8.3% | 8.3% | Distinct / No >=30% conflict |
| `EXP-PROC-MAHARASHTRA-7-12-CORRECTIONS` | `EXPAND` | `/legal-resources/property-mutation-and-land-records` | 50.0% | 50.0% | Distinct / No >=30% conflict |
| `EXP-DOC-ANCESTRAL-PROPERTY-CHECKLIST` | `EXPAND` | `/legal-resources/property-disputes` | 18.2% | 22.2% | Distinct / No >=30% conflict |
| `EXP-PROC-CIVIL-JURISDICTION-FORUM-GUIDE` | `EXPAND` | `/legal-resources/limitation-and-jurisdiction-assessment` | 16.7% | 29.2% | Distinct / No >=30% conflict |
| `EXP-DOC-MATRIMONIAL-AND-BANKING-EVIDENCE` | `MERGE` | `/legal-resources/banking-disputes` | 54.5% | 54.5% | `/legal-resources/banking-disputes/dhule`, `/legal-resources/banking-disputes/nashik`, `/legal-resources/banking-disputes/pune` |
| `EXP-EXPAND-PROPERTY-DISPUTES` | `EXPAND` | `/legal-resources/property-disputes` | 23.1% | 33.3% | `/practice/property-law` |
| `EXP-EXPAND-BAIL-PROCEDURE` | `EXPAND` | `/legal-resources/bail` | 18.8% | 21.7% | Distinct / No >=30% conflict |
| `EXP-REJECT-HINDI-LOCAL-CLONES` | `DO NOT CREATE` | `/areas-served/dhule/dhule` | 11.1% | 22.2% | Distinct / No >=30% conflict |
| `EXP-REJECT-UNVERIFIED-BRANCH-LANDINGS` | `DO NOT CREATE` | `/family-lawyers-in-pune` | 20.0% | 20.0% | Distinct / No >=30% conflict |
| `WITHHELD-MERGE-CONTRACT-DISPUTES` | `MERGE` | `/legal-resources/civil-disputes` | 20.0% | 20.0% | `/legal-resources/civil-disputes` |
| `WITHHELD-MERGE-DECLARATION-SUITS` | `MERGE` | `/legal-resources/civil-disputes` | 25.0% | 25.0% | `/legal-resources/civil-disputes` |
| `WITHHELD-MERGE-CRIMINAL-PROCEEDINGS` | `MERGE` | `/legal-resources/bail` | 25.0% | 25.0% | `/legal-resources/bail` |
| `WITHHELD-MERGE-MUTUAL-CONSENT-DIVORCE` | `MERGE` | `/legal-resources/divorce` | 40.0% | 40.0% | `/legal-resources/divorce` |
| `WITHHELD-MERGE-FAMILY-DISPUTES` | `MERGE` | `/legal-resources/maintenance` | 25.0% | 25.0% | `/legal-resources/maintenance` |
| `WITHHELD-MERGE-TITLE-RELATED-MATTERS` | `MERGE` | `/legal-resources/property-document-review` | 20.0% | 20.0% | `/legal-resources/property-document-review` |
| `WITHHELD-MERGE-INHERITANCE-PROPERTY` | `MERGE` | `/legal-resources/property-disputes` | 25.0% | 25.0% | `/legal-resources/property-disputes` |
| `WITHHELD-MERGE-CONTRACTS` | `MERGE` | `/legal-resources/agreements` | 20.0% | 20.0% | `/legal-resources/agreements` |
| `WITHHELD-MERGE-LEGAL-DOCUMENT-REVIEW` | `MERGE` | `/legal-resources/property-document-review` | 50.0% | 50.0% | `/legal-resources/property-document-review`, `/legal-resources/property-document-review/sinnar` |
| `WITHHELD-MERGE-FINANCIAL-DOCUMENT-REVIEW` | `MERGE` | `/legal-resources/loan-documentation` | 40.0% | 40.0% | `/legal-resources/loan-documentation`, `/practice/legal-consultation`, `/legal-resources/property-document-review` |

## 3. Cannibalization Prevention Controls Enforced
1. `WITHHELD_TOPIC_CANDIDATES` (11 items) are consolidated into existing parent topics (`MERGE`), preventing near-duplicate legal resource URLs.
2. High-overlap bail and ancestral partition refinements (`EXP-EXPAND-BAIL-PROCEDURE`, `EXP-EXPAND-PROPERTY-DISPUTES`) route directly to existing canonical URLs (`EXPAND`) rather than creating competing slugs.
3. Doorway/out-of-scope requests (`EXP-REJECT-HINDI-LOCAL-CLONES`, `EXP-REJECT-UNVERIFIED-BRANCH-LANDINGS`) are permanently blocked (`DO NOT CREATE`).
