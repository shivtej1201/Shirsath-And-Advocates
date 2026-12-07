# Search Coverage Gap Report

**Baseline Verified Public Index:** 742 canonical URLs (371 EN + 371 MR)

## 1. Existing Canonical Page Distribution
| Canonical Page Type | Count (EN + MR Combined) |
| --- | ---: |
| Service × Location | 468 |
| Location Page | 78 |
| Topic × Location | 64 |
| Legal Topic | 52 |
| Practice × District | 32 |
| Practice Detail | 16 |
| Core | 8 |
| District Page | 8 |
| Advocate Profile | 6 |
| Team Hub | 2 |
| Practice Hub | 2 |
| Legal / Utility | 2 |
| Geographic Hub | 2 |
| Legal Resource Hub | 2 |

## 2. Summary of Expansion Evaluation (18 Candidates)
| Eligibility Decision | Count | Release Gate Status |
| --- | ---: | --- |
| `CREATE` | 4 | `DRAFT_AWAITING_APPROVAL` (non-indexable, excluded from `sitemap.xml`) |
| `EXPAND` | 2 | `EXPAND_EXISTING_TARGET` (enrich existing indexed URL in place) |
| `MERGE` | 10 | `MERGED_INTO_CANONICAL` (10 existing `WITHHELD_TOPIC_CANDIDATES`) |
| `DO NOT CREATE` | 2 | `WITHHELD_DO_NOT_CREATE` (Hindi clone / fake office landings) |

## 3. Identified `CREATE` Coverage Gaps (Awaiting Owner Approval)
| Candidate Key | Practice Area | Proposed EN Path | Score / 100 | Summary Rationale |
| --- | --- | --- | ---: | --- |
| `EXP-PROC-MAHARASHTRA-7-12-CORRECTIONS` | `property-law` | `/legal-resources/maharashtra-7-12-extract-and-mutation-correction-procedure` | 87 | Distinct step-by-step Maharashtra Land Revenue Code (MLRC Sections 149-155 & 247) procedural walkthrough distinguishing fiscal revenue extracts from civil title adjudication. |
| `EXP-DOC-ANCESTRAL-PROPERTY-CHECKLIST` | `property-law` | `/legal-resources/ancestral-property-partition-documents-checklist-maharashtra` | 86 | Distinguishes universally needed genealogy/extract records (7/12, Form 6D, Form 8A, Death Certificates, Genealogy Affidavit) from case-specific partition deeds or prior wills. |
| `EXP-PROC-CIVIL-JURISDICTION-FORUM-GUIDE` | `civil-law` | `/legal-resources/civil-litigation-stages-and-court-jurisdiction-maharashtra` | 86 | Fills procedural educational gap explaining pecuniary/territorial jurisdiction from Civil Judge Junior/Senior Division (Taluka) -> District Court -> Bombay High Court (Bench at Aurangabad). |
| `EXP-DOC-MATRIMONIAL-AND-BANKING-EVIDENCE` | `banking-finance` | `/legal-resources/banking-dispute-and-recovery-documentation-guide` | 82 | Clarifies NI Act Sec. 138 cheque return memos, bank demand notices, postal receipts, loan sanction letters vs statutory DRT thresholds. |

## 4. Existing Pages Selected for In-Place Expansion (`EXPAND`)
| Candidate Key | Target Canonical URL | Score / 100 | Expansion Plan |
| --- | --- | ---: | --- |
| `EXP-EXPAND-PROPERTY-DISPUTES` | `/legal-resources/property-disputes` | 72 | Existing /legal-resources/property-disputes already captures general intent; expand in place with deeper Hindu Succession Amendment 2005 notes and Marathi natural legal phrasing rather than splitting URL. |
| `EXP-EXPAND-BAIL-PROCEDURE` | `/legal-resources/bail` | 73 | Existing /legal-resources/bail and /legal-resources/anticipatory-bail already own bail search intent; enrich both in place instead of creating redundant criminal-bail-process URLs. |

## 5. Governance & Publication Guardrail
No new `CREATE` draft URLs are injected into public routes or `sitemap.xml` (which stays locked at 742 verified URLs) until an authorized reviewer approves content publication and Bar Council Rule 36 compliance sign-off.
