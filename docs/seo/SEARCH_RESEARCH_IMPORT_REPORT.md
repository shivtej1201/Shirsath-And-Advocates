# Search Research Workbook Import & Normalization Report

**Source File Imported Verbatim:** `advocate_keywords_maharashtra(1).xlsx` (archived as raw + normalized static dataset [search-research-import.json](file:///f:/Chandansite/data/search-research-import.json))  
**Existing Site Index Preserved:** `742` canonical EN/MR routes (`39` approved locations, `8` practice areas, single Pimpalner `424306` physical office)

## 1. Workbook Sheet Inventory (All 5 Sheets Preserved)
| Sheet Name | Row Count | Missing Fields / Nulls | Critical Inspection Finding |
| --- | ---: | --- | --- |
| `Keywords` | 245 | `0` | 2 exact Devanagari duplicates, 5 placeholders, 38 spelling variants |
| `Locations` | 55 | `16` missing `Local Court` | 39 marked `(verify)`; `Dondaicha` Taluka mismatch (`Dhule` vs `Shindkheda`) |
| `Page Combos` | 920 | `0` | `23` towns × `40` Hinglish keywords — **100% blocked as doorway patterns** |
| `Page Patterns` | 8 | `0` | Evaluative templates only; never deploy raw `[Problem] lawyer in [District]` doorway templates |
| `Notes` | 6 | `0` | Explicitly notes zero search volume, unverified court names, and unvalidated Ahirani phrasing |

## 2. Exact Duplicates, Placeholders & Data Quality Issues Identified
- **Exact Duplicate Keyword Rows (`Keywords` sheet):**
  - `वकील`: appears `2` times (Excel rows `159 & 184` across `Hindi script` and `Marathi`)
  - `अधिवक्ता`: appears `2` times (Excel rows `160 & 185` across `Hindi script` and `Marathi`)
- **Unresolved Location/PIN Placeholders (`5` rows):** `lawyer in [tehsil]`, `advocate in [district]`, `lawyer in [pincode]`, `best lawyer in [city]`, `top advocate in [city]`.
- **Spelling & Script Variants (`38` tagged/detected rows):** `vakil`, `vakeel`, `wakil`, `advokat`, `adwocate`, `lawer`, plus Roman-Marathi (`satbara`, `ferfar`, `kharedikhat`, `ghatsphot`, `potgi`) and location spelling `Nawapur` (canonical: `Navapur`).
- **Voice-Search Style Queries (`6` rows):** e.g., `mere paas near best vakil batao`, `zameen ke case ka vakil chahiye`, `tehsil mein achha vakil kaun hai`.
- **Compliance / Scope Risk Rows (`92` total across promo, out-of-scope language, and unconfirmed practice domains):** Blocked from automatic public page creation.

## 3. Language Breakdown Inside `Keywords` (245 Rows)
### Raw Spreadsheet Language Labels
| Raw Language | Row Count |
| --- | ---: |
| `Hinglish` | 157 |
| `Marathi` | 19 |
| `Hinglish / Marathi` | 15 |
| `Hindi script` | 10 |
| `Marathi (roman)` | 10 |
| `Hinglish / Urdu` | 10 |
| `Spelling variants` | 9 |
| `English` | 9 |
| `Voice style` | 6 |

### Normalized Language & Script Buckets
| Normalized Bucket | Row Count |
| --- | ---: |
| `hinglish` | 172 |
| `marathi_devanagari` | 19 |
| `hindi_devanagari` | 10 |
| `marathi_roman` | 10 |
| `spelling_variant` | 9 |
| `hinglish_urdu` | 9 |
| `english` | 9 |
| `voice_query` | 6 |
| `urdu_script` | 1 |

## 4. 55-to-39 Geographic Reconciliation Summary
| Reconciliation Classification | Row Count | Public Action |
| --- | ---: | --- |
| `existing_canonical_match` | 31 | Seen in [LOCATION_RECONCILIATION_REPORT.csv](./LOCATION_RECONCILIATION_REPORT.csv) |
| `sub_taluka_or_urban_area_unapproved` | 18 | Seen in [LOCATION_RECONCILIATION_REPORT.csv](./LOCATION_RECONCILIATION_REPORT.csv) |
| `taluka_hq_synonym_match` | 4 | Seen in [LOCATION_RECONCILIATION_REPORT.csv](./LOCATION_RECONCILIATION_REPORT.csv) |
| `primary_office_hq_within_taluka` | 1 | Seen in [LOCATION_RECONCILIATION_REPORT.csv](./LOCATION_RECONCILIATION_REPORT.csv) |
| `spelling_variant_canonical_match` | 1 | Seen in [LOCATION_RECONCILIATION_REPORT.csv](./LOCATION_RECONCILIATION_REPORT.csv) |

- **Approved Office Address Preserved:** Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra 424306 (`+91 7887512383`).
- **Taluka Mismatch Corrected in Intelligence Layer:** Spreadsheet row `Dondaicha` lists `Taluka: Dhule`; factual jurisdiction is **Shindkheda Taluka**, Dist. Dhule.

## 5. Preserved Workbook Notes (Verbatim)
- Scale: Keywords sheet x Locations sheet (+ modifiers) = thousands of programmatic SEO pages.
- Priority: High = high intent / rural volume, Medium = comparison / secondary, Low = research phase.
- [tehsil], [district], [pincode], [city] are placeholders - replace with real locations.
- Search volume NOT included. Validate in Google Keyword Planner / Search Console before building pages.
- Marathi, Urdu (Malegaon) and Ahirani/tribal-area keywords included. Ahirani spoken keywords need local validation.
- Locations: all talukas + key towns of Dhule, Nandurbar, Nashik, Pune. Focus: Primary = launch first (Dhule, Nandurbar, Malegaon, Satana), Secondary = next, Tertiary = later. Court details marked verify - confirm before publishing.
