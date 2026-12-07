# Search Demand Research & Opportunity Database Summary

**Project:** Shirsath & Associates — Bilingual EN/MR Legal Platform  
**Verified Primary Office:** Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra 424306 (`+91 7887512383`)  
**Scope Analyzed:** 742 canonical public pages (371 EN + 371 MR) & 970 Unified Search Opportunity Database rows.

## 1. Data Honesty & Provider Status Disclosure

> **No fabricated search volume, keyword difficulty, impressions, clicks, or rankings are reported.**  
> Google Search Console (`google_search_console`) and Bing Webmaster Tools (`bing_webmaster`) are currently disconnected/unconfigured in this workspace. Consequently, `currentRanking`, `impressions`, `clicks`, `ctr`, `searchVolume`, and `competition` remain strictly `null` across all 970 rows of [QUERY_TO_URL_MAPPING.csv](./QUERY_TO_URL_MAPPING.csv) until operator credentials are supplied.

## 2. Unified Query Inventory Breakdown (970 Rows)

### By Language
| Language | Row Count | Share |
| --- | ---: | ---: |
| `en` | 488 | 50.3% |
| `mr` | 482 | 49.7% |

### By Search Intent Category
| Intent Category | Row Count |
| --- | ---: |
| `practice_area` | 517 |
| `informational` | 150 |
| `local` | 134 |
| `navigational` | 124 |
| `legal_topic` | 45 |

### By Coverage Status
| Coverage Status | Row Count | Notes |
| --- | ---: | --- |
| `covered_dedicated` | 964 | Derived from 742-page canonical sync + 10-criteria eligibility engine |
| `expand_existing` | 5 | Derived from 742-page canonical sync + 10-criteria eligibility engine |
| `draft_candidate` | 1 | Derived from 742-page canonical sync + 10-criteria eligibility engine |

### By Geographic Scope (4 Approved Districts)
| District Key | Query Rows |
| --- | ---: |
| `nashik` | 270 |
| `pan_maharashtra_or_hub` | 266 |
| `pune` | 252 |
| `nandurbar` | 108 |
| `dhule` | 74 |

### By Practice Area
| Practice Area | Query Rows |
| --- | ---: |
| `cross_practice` | 416 |
| `property-law` | 82 |
| `civil-law` | 79 |
| `criminal-law` | 79 |
| `banking-finance` | 78 |
| `legal-consultation` | 78 |
| `family-law` | 78 |
| `legal-drafting` | 78 |
| `high-court-matters` | 2 |

## 3. Research Conclusions Without Over-Fabrication
1. **Bilingual EN/MR Coverage Baseline:** Both English and Marathi intent variations are tracked in `buildTrackedQuerySeedCatalog()` across Dhule, Nashik, Nandurbar, and Pune.
2. **Procedure & Evidence Checklists Lead Distinct Gaps:** Live statutory procedures (such as MLRC 7/12 mutation entry corrections and civil court jurisdiction hierarchies) represent high-value informational intent not already owned cleanly by broad `/practice/*` hub pages.
3. **Out-of-Scope Demand Rejected:** Hindi clone generation and standalone Pune/Nashik office claims fail scope and compliance verification and remain barred (`DO NOT CREATE`).
