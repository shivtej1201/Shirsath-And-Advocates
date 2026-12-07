# Controlled Page Expansion Plan (Integration Into Existing Platform)

**Public Index Guarantee:** All **`742` canonical EN/MR routes** remain preserved and unmodified in `sitemap.xml` until authorized human legal and compliance approval promotes specific `DRAFT_AWAITING_APPROVAL` items.  
**Infrastructure Reused:** [coverage-expansion.ts](file:///f:/Chandansite/lib/seo/coverage-expansion.ts), [research-import.ts](file:///f:/Chandansite/lib/seo/research-import.ts), [route.ts](file:///f:/Chandansite/app/api/seo/expansion/route.ts), and [queries/page.tsx](file:///f:/Chandansite/app/admin/seo/queries/page.tsx).

## 1. Decision Distribution Across All Clusters
| Decision Category | Cluster Count | Release Status | Notes |
| --- | ---: | --- | --- |
| `CREATE` | 5 | `DRAFT_AWAITING_APPROVAL` | Non-indexable drafts; require EN/MR review + verified statutes + Partner approval |
| `EXPAND` | 3 | `EXPAND_EXISTING_TARGET` | Enrich existing indexed URLs in place without adding new canonical URLs |
| `MERGE` | 4 | `MERGED_INTO_CANONICAL` | Consolidate query & Hinglish variants into existing topic/area hubs |
| `HOLD FOR LEGAL REVIEW` | 5 | `HOLD_FOR_LEGAL_REVIEW` | Unconfirmed scope (Consumer/Labour/MACT/Cyber/Tax/RERA/Tribal/Malegaon Personal Law) |
| `REJECT` | 3 | `REJECTED_DO_NOT_CREATE` | Blocked 920 combos, Hindi/typo clones, Supreme Court, and BCI Rule 36 violations |

## 2. Stage 7 Priority Queue (`#1` – `#8`)
1. **Ancestral Property, Partition & Coparcenary Rights** (`CLU-P1-ANCESTRAL-PARTITION`) — Decision: **`CREATE`** (7 queries) -> Draft EN `/legal-resources/ancestral-property-partition-documents-checklist-maharashtra` / MR `/mr/legal-resources/ancestral-property-partition-documents-checklist-maharashtra` (`DRAFT_AWAITING_APPROVAL`) | Sources: https://www.indiacode.nic.in/, https://bhulekh.mahabhumi.gov.in/
1. **Maharashtra 7/12 Extract, 8A & Mutation (Ferfar) Disputes** (`CLU-P2-7-12-MUTATION-RECORDS`) — Decision: **`CREATE`** (13 queries) -> Draft EN `/legal-resources/maharashtra-7-12-extract-and-mutation-correction-procedure` / MR `/mr/legal-resources/maharashtra-7-12-extract-and-mutation-correction-procedure` (`DRAFT_AWAITING_APPROVAL`) | Sources: https://bhulekh.mahabhumi.gov.in/, https://www.indiacode.nic.in/
1. **Agricultural Land, Possession, Boundary & Sale-Deed Disputes** (`CLU-P3-AGRICULTURAL-BOUNDARY-POSSESSION`) — Decision: **`EXPAND`** (13 queries) -> Existing Canonical `/legal-resources/property-disputes, /legal-resources/sale-deed, /legal-resources/property-document-review` | Sources: https://www.indiacode.nic.in/, https://igrmaharashtra.gov.in/
1. **Wills, Succession Certificate & Legal Heir (Varas Nond) Process** (`CLU-P4-INHERITANCE-WILL-SUCCESSION`) — Decision: **`CREATE`** (9 queries) -> Draft EN `/legal-resources/wills-succession-and-legal-heir-procedure-maharashtra` / MR `/mr/legal-resources/wills-succession-and-legal-heir-procedure-maharashtra` (`DRAFT_AWAITING_APPROVAL`) | Sources: https://www.indiacode.nic.in/, https://igrmaharashtra.gov.in/
1. **Criminal Procedure, FIR, Arrest Rights & Bail Overview** (`CLU-P5-CRIMINAL-FIR-BAIL`) — Decision: **`EXPAND`** (25 queries) -> Existing Canonical `/legal-resources/bail, /legal-resources/anticipatory-bail, /legal-resources/criminal-complaints, /legal-resources/discharge-and-trial-process, /practice/high-court-matters` | Sources: https://www.indiacode.nic.in/, https://bombayhighcourt.nic.in/
1. **Family & Matrimonial Law (Divorce, Maintenance, Custody, DV)** (`CLU-P6-FAMILY-MATRIMONIAL`) — Decision: **`MERGE`** (21 queries) -> Existing Canonical `/legal-resources/divorce, /legal-resources/maintenance, /legal-resources/child-custody, /legal-resources/domestic-violence-protection` | Sources: https://www.indiacode.nic.in/
1. **Civil Litigation Jurisdiction, Money Recovery, NI 138 & Notices** (`CLU-P7-CIVIL-RECOVERY-JURISDICTION`) — Decision: **`CREATE`** (9 queries) -> Draft EN `/legal-resources/civil-litigation-stages-and-court-jurisdiction-maharashtra` / MR `/mr/legal-resources/civil-litigation-stages-and-court-jurisdiction-maharashtra` (`DRAFT_AWAITING_APPROVAL`) | Sources: https://dhule.dcourts.gov.in/, https://ecourts.gov.in/, https://www.indiacode.nic.in/
1. **Natural Marathi Legal Terminology & Devanagari Parity** (`CLU-P8-MARATHI-NATURAL-TERMINOLOGY`) — Decision: **`EXPAND`** (15 queries) -> Existing Canonical `/mr/legal-resources/property-mutation-and-land-records, /mr/legal-resources/sale-deed, /mr/legal-resources/divorce, /mr/legal-resources/maintenance, /mr/legal-resources/bail` | Sources: https://bhulekh.mahabhumi.gov.in/, https://www.indiacode.nic.in/

## 3. Out-of-Scope Practice Holds (`HOLD FOR LEGAL REVIEW`)
- **Consumer Forum, Labour/Service, PF/Gratuity & RTI Matters** (12 queries): Never assume unconfirmed practice areas; hold pending Advocate confirmation.
- **MACT Accident Claims, Cyber Crime, GST/ITR & IP/Company Law** (13 queries): Not in current 8 verified PRACTICE_SLUGS; held to protect factual accuracy.
- **RERA Builder Delay, Housing Society, Rent & Agricultural Tenancy (Kul Kayda)** (8 queries): High potential relevance under Property Law, but tribunal specialization needs explicit sign-off.
- **Dhule-Nandurbar Tribal Land / Forest Rights & Baglan Farm/APMC Dues** (13 queries): Workbook Notes explicitly state Ahirani/tribal terminology needs local legal validation.
- **Malegaon Specific (Muslim Personal Law, Wakf, Powerloom Dues, Urdu)** (7 queries): Neither Wakf/Khula specialization nor Urdu language capability is confirmed in public registry.

## 4. Approval Workflow Before Any Public Route Change
1. **Confirm Scope on `HOLD` Items:** Partners review whether Consumer/Labour, MACT/Cyber/Tax, RERA/Tenancy, Tribal/FRA, or Malegaon Wakf/Personal Law belong in firm scope.
2. **Author & Review `CREATE` Drafts Offline:** Produce deep bilingual EN + natural Marathi educational content citing IndiaCode / Bhulekh / eCourts / Bombay HC sources (no invented case outcomes, no fee tables, no superlatives).
3. **Verify Telemetry After GSC/Bing Connection:** Connect real Search Console & Bing Webmaster impressions in the Command Center before reprioritizing expansion order.
4. **Release Gate:** Only promote a draft from `DRAFT_AWAITING_APPROVAL` to `LEGAL_TOPIC_DEFINITIONS` after bilingual legal QA, compliance audit (`audit-us06-compliance.mjs`), and SEO cannibalization checks pass with zero critical issues.
