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

## 2. Summary of Expansion Evaluation (19 Candidates)
| Eligibility Decision | Count | Release Gate Status |
| --- | ---: | --- |
| `CREATE` | 1 | `DRAFT_AWAITING_APPROVAL` (non-indexable, excluded from `sitemap.xml`) |
| `EXPAND` | 5 | `EXPAND_EXISTING_TARGET` (enrich existing indexed URL in place) |
| `MERGE` | 11 | `MERGED_INTO_CANONICAL` (10 existing `WITHHELD_TOPIC_CANDIDATES`) |
| `DO NOT CREATE` | 2 | `WITHHELD_DO_NOT_CREATE` (Hindi clone / fake office landings) |

## 3. Identified `CREATE` Coverage Gaps (Awaiting Owner Approval)
| Candidate Key | Practice Area | Proposed EN Path | Score / 100 | Summary Rationale |
| --- | --- | --- | ---: | --- |
| `EXP-CREATE-WILLS-SUCCESSION-LEGAL-HEIR` | `property-law` | `/legal-resources/wills-succession-and-legal-heir-procedure-maharashtra` | 90 | Stage 7 Verified CREATE Draft: None of the 26 existing topic pages covers Indian Succession Act Wills, Probate, Sec. 372 Succession Certificates, or Bombay Regulation VIII Legal Heirship. |

## 4. Existing Pages Selected for In-Place Expansion (`EXPAND`)
| Candidate Key | Target Canonical URL | Score / 100 | Expansion Plan |
| --- | --- | ---: | --- |
| `EXP-PROC-MAHARASHTRA-7-12-CORRECTIONS` | `/legal-resources/property-mutation-and-land-records` | 75 | Stage 7 Downgrade (CREATE -> EXPAND): /legal-resources/property-mutation-and-land-records already covers MLRC Sec. 149-155 Ferfar & 7/12 extracts; enrich in place with Form 8A & Talathi/Tahsildar terminology. |
| `EXP-DOC-ANCESTRAL-PROPERTY-CHECKLIST` | `/legal-resources/property-disputes` | 73 | Stage 7 Downgrade (CREATE -> EXPAND): /legal-resources/property-disputes already addresses ancestral partition shares & 7/12/genealogy documents; enrich existing section instead of duplicating. |
| `EXP-PROC-CIVIL-JURISDICTION-FORUM-GUIDE` | `/legal-resources/limitation-and-jurisdiction-assessment` | 72 | Stage 7 Downgrade (CREATE -> EXPAND): /legal-resources/limitation-and-jurisdiction-assessment already owns Taluka -> District -> High Court territorial/pecuniary jurisdiction guidance. |
| `EXP-EXPAND-PROPERTY-DISPUTES` | `/legal-resources/property-disputes` | 72 | Existing /legal-resources/property-disputes already captures general intent; expand in place with deeper Hindu Succession Amendment 2005 notes and Marathi natural legal phrasing rather than splitting URL. |
| `EXP-EXPAND-BAIL-PROCEDURE` | `/legal-resources/bail` | 73 | Existing /legal-resources/bail and /legal-resources/anticipatory-bail already own bail search intent; enrich both in place instead of creating redundant criminal-bail-process URLs. |

## 5. Governance & Publication Guardrail
No new `CREATE` draft URLs are injected into public routes or `sitemap.xml` (which stays locked at 742 verified URLs) until an authorized reviewer approves content publication and Bar Council Rule 36 compliance sign-off.
