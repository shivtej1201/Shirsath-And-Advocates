# 10-Criteria New Page Eligibility Report

Each candidate is scored across the 10 mandatory criteria (0–10 each, total 100) in `computeTenCriteriaDecision()`, alongside an independent **Bar Council Rule 36 / Factual Entity Compliance Gate**. Any `blocked` compliance check immediately forces `DO NOT CREATE` regardless of numerical score.

## Score Key (10 Criteria × 10 Points)
`D`: Search Demand Evidence | `U`: Intent Uniqueness | `O`: Overlap Inverse | `I`: Original Info | `L`: Legal Sources | `G`: Geographic Relevance | `V`: User Usefulness | `C`: Professional Compliance | `M`: Maintenance Fit | `K`: Internal Linking

| Candidate Key | D | U | O | I | L | G | V | C | M | K | Total | Compliance | Decision | Release Gate |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | --- |
| `EXP-CREATE-WILLS-SUCCESSION-LEGAL-HEIR` | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 10 | 8 | 9 | **90** | `compliant` | **CREATE** | `DRAFT_AWAITING_APPROVAL` |
| `EXP-PROC-MAHARASHTRA-7-12-CORRECTIONS` | 9 | 4 | 3 | 7 | 9 | 9 | 9 | 10 | 7 | 8 | **75** | `compliant` | **EXPAND** | `EXPAND_EXISTING_TARGET` |
| `EXP-DOC-ANCESTRAL-PROPERTY-CHECKLIST` | 9 | 4 | 4 | 7 | 8 | 9 | 8 | 10 | 7 | 7 | **73** | `compliant` | **EXPAND** | `EXPAND_EXISTING_TARGET` |
| `EXP-PROC-CIVIL-JURISDICTION-FORUM-GUIDE` | 8 | 4 | 4 | 7 | 9 | 8 | 8 | 10 | 7 | 7 | **72** | `compliant` | **EXPAND** | `EXPAND_EXISTING_TARGET` |
| `EXP-DOC-MATRIMONIAL-AND-BANKING-EVIDENCE` | 6 | 3 | 2 | 5 | 9 | 8 | 6 | 10 | 6 | 6 | **61** | `compliant` | **MERGE** | `MERGED_INTO_CANONICAL` |
| `EXP-EXPAND-PROPERTY-DISPUTES` | 8 | 4 | 4 | 7 | 9 | 8 | 8 | 10 | 7 | 7 | **72** | `compliant` | **EXPAND** | `EXPAND_EXISTING_TARGET` |
| `EXP-EXPAND-BAIL-PROCEDURE` | 9 | 4 | 4 | 7 | 9 | 8 | 8 | 10 | 7 | 7 | **73** | `compliant` | **EXPAND** | `EXPAND_EXISTING_TARGET` |
| `EXP-REJECT-HINDI-LOCAL-CLONES` | 4 | 1 | 2 | 1 | 3 | 2 | 2 | 5 | 2 | 2 | **24** | `blocked` | **DO NOT CREATE** | `WITHHELD_DO_NOT_CREATE` |
| `EXP-REJECT-UNVERIFIED-BRANCH-LANDINGS` | 5 | 1 | 1 | 0 | 0 | 2 | 0 | 0 | 2 | 1 | **12** | `blocked` | **DO NOT CREATE** | `WITHHELD_DO_NOT_CREATE` |
| `WITHHELD-MERGE-CONTRACT-DISPUTES` | 6 | 2 | 2 | 3 | 8 | 6 | 4 | 10 | 4 | 3 | **48** | `compliant` | **MERGE** | `MERGED_INTO_CANONICAL` |
| `WITHHELD-MERGE-DECLARATION-SUITS` | 6 | 2 | 2 | 3 | 8 | 6 | 4 | 10 | 4 | 3 | **48** | `compliant` | **MERGE** | `MERGED_INTO_CANONICAL` |
| `WITHHELD-MERGE-CRIMINAL-PROCEEDINGS` | 6 | 2 | 2 | 3 | 8 | 6 | 4 | 10 | 4 | 3 | **48** | `compliant` | **MERGE** | `MERGED_INTO_CANONICAL` |
| `WITHHELD-MERGE-MUTUAL-CONSENT-DIVORCE` | 6 | 2 | 2 | 3 | 8 | 6 | 4 | 10 | 4 | 3 | **48** | `compliant` | **MERGE** | `MERGED_INTO_CANONICAL` |
| `WITHHELD-MERGE-FAMILY-DISPUTES` | 6 | 2 | 2 | 3 | 8 | 6 | 4 | 10 | 4 | 3 | **48** | `compliant` | **MERGE** | `MERGED_INTO_CANONICAL` |
| `WITHHELD-MERGE-TITLE-RELATED-MATTERS` | 6 | 2 | 2 | 3 | 8 | 6 | 4 | 10 | 4 | 3 | **48** | `compliant` | **MERGE** | `MERGED_INTO_CANONICAL` |
| `WITHHELD-MERGE-INHERITANCE-PROPERTY` | 6 | 2 | 2 | 3 | 8 | 6 | 4 | 10 | 4 | 3 | **48** | `compliant` | **MERGE** | `MERGED_INTO_CANONICAL` |
| `WITHHELD-MERGE-CONTRACTS` | 6 | 2 | 2 | 3 | 8 | 6 | 4 | 10 | 4 | 3 | **48** | `compliant` | **MERGE** | `MERGED_INTO_CANONICAL` |
| `WITHHELD-MERGE-LEGAL-DOCUMENT-REVIEW` | 6 | 2 | 2 | 3 | 8 | 6 | 4 | 10 | 4 | 3 | **48** | `compliant` | **MERGE** | `MERGED_INTO_CANONICAL` |
| `WITHHELD-MERGE-FINANCIAL-DOCUMENT-REVIEW` | 6 | 2 | 2 | 3 | 8 | 6 | 4 | 10 | 4 | 3 | **48** | `compliant` | **MERGE** | `MERGED_INTO_CANONICAL` |

## Legal Compliance & Single-Office Guardrails Verified
- **Approved Physical Office:** Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra 424306 (`+91 7887512383`). Standalone branch office pages for Pune, Nashik, or Nandurbar remain disallowed (`EXP-REJECT-UNVERIFIED-BRANCH-LANDINGS`).
- **Authorized Languages:** Strictly English and Marathi (`EXP-REJECT-HINDI-LOCAL-CLONES` blocked).
- **Bar Council Rule 36 Compliance:** All `CREATE` draft proposals use strictly educational procedural framing (`screenRecommendationCompliance` passed) with verifiable statutory references (`bhulekh.mahabhumi.gov.in`, `indiacode.nic.in`, `dhule.dcourts.gov.in`, `ecourts.gov.in`).
