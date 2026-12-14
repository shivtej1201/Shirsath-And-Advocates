# Phase 5 — Keyword-Driven Page Expansion & SEO / GEO / AEO / LLM Optimisation Report

**Firm:** Shirsath & Associates (`शिरसाठ अँड असोसिएट्स`)  
**Repository:** `F:\Chandansite` (`main`, baseline HEAD `b9b927be9f9b569987ecd766624b6690afa007a1`, local pre-authorization workspace preserved)  
**Active Canonical Production Domain:** `https://shirsath-and-advocates.vercel.app`  
**Deferred Custom Domain (Out of Scope / Future Cutover):** `https://shirsathassociates.in`  
**Phase Release Posture:** **`DRAFT_READY_PENDING_ADVOCATE_AND_OWNER_ADJUDICATION`** (`742` public sitemap URLs preserved; `0` unapproved legal drafts promoted)

---

## 1. Executive Summary & Mandatory Source Reconciliation

This Phase 5 report re-evaluates all **`245` workbook keywords**, **`55` workbook location rows**, **`920` keyword-location combinations**, **`8` page patterns**, and **`6` workbook notes** alongside the **`39` canonical approved locations**, **`742` public bilingual URLs** (`371` EN + `371` MR), and **`13` pending legal/parity adjudication findings** (`P16-LEG-001..012`, `P16-PAR-001`).

### Source Research Audit (`Section 2` Inventory)
- **`advocate_keywords_maharashtra(1).xlsx`:** **MISSING from repository root (`F:\Chandansite`)** — documented honestly as absent rather than reconstructed. Its lossless import dataset exists in `data/search-research-import.json` (`245` keywords, `55` locations, `920` pageCombos, `8` pagePatterns, `6` notes) and typed helpers in `lib/seo/research-import.ts`.
- **Verified Present (`20/20` remaining files checked):** `data/search-research-import.json`, `lib/seo/research-import.ts`, `docs/seo/920_COMBINATION_MASTER_REGISTER.csv`, `docs/seo/PAGE_CREATION_AND_EXPANSION_PLAN.csv`, `docs/seo/KEYWORD_TO_CANONICAL_URL_MAP.csv`, `docs/seo/SEARCH_INTENT_AND_CANNIBALIZATION_REPORT.csv`, `docs/seo/NEW_PAGE_OPPORTUNITY_REGISTER.csv`, `docs/seo/KEYWORD_NORMALIZATION_REPORT.csv`, `docs/seo/KEYWORD_TO_EXISTING_URL_MAP.csv`, `docs/seo/LEGAL_CONTENT_VERIFICATION_REPORT.csv`, `docs/seo/LOCATION_PAGE_QUALITY_REPORT.csv`, `docs/seo/SEO_GEO_LLM_INTEGRATION_REPORT.md`, `docs/seo/SITEMAP_INDEXABILITY_REPORT.md`, `docs/seo/COMPETITOR_GAP_ANALYSIS.md`, `docs/seo/SEARCH_RANKING_BASELINE_AND_TRACKING.md`, `docs/seo/STAGE11_PAGE_EXPANSION_REPORT.md`, `docs/seo/STAGE11_PAGE_OPPORTUNITY_DECISIONS.csv`, `docs/seo/STAGE12_PRODUCTION_PUBLICATION_REPORT.md`, `docs/sprint/PHASE_3_PRODUCTION_READINESS.md`, `docs/sprint/PHASE_4_PRODUCTION_REMEDIATION_PLAN.md`, plus `docs/legal/PHASE_16_CONTENT_ISSUE_REGISTER.csv` & `docs/legal/PHASE_17_FINDING_ADJUDICATION_REGISTER.csv`.

### Zero-Drop Mathematical Reconciliation Across Phase 5 Deliverables
1. **`245` Workbook Keywords (100% partitioned, zero duplicates/drops):**
   - `PHASE_5_PAGE_CREATION_REGISTER.csv`: **`13`** mapped workbook keywords (`4` Marriage `CREATE` + `6` Wills `CREATE` + `3` Marathi/Roman-Marathi Wills `TRANSLATE` rows `#188, #197, #205`) backing **`2`** `Draft-ready` bilingual pages (`15` rows total).
   - `PHASE_5_EXISTING_PAGE_EXPANSION_REGISTER.csv`: **`80`** workbook keywords (`54` `EXPAND` + `26` non-Wills `TRANSLATE`) + **`6`** `P9_2-EXP-*` statutory expansion blueprints + **`4`** Phase 5 structural/AEO workstreams.
   - `PHASE_5_MERGE_AND_CANNIBALIZATION_REGISTER.csv`: **`95`** workbook keywords (`51` `MERGE` + `44` `REJECT`) + **`10`** withheld candidate topic merges (returning HTTP `404`).
   - `PHASE_5_LEGAL_REVIEW_HOLD_REGISTER.csv`: **`57`** workbook keywords (`HOLD_LEGAL_REVIEW`) + **`13`** verbatim Phase 17 finding adjudications + **`5`** held unconfirmed practice clusters.
   - **Check:** `13 + 80 + 95 + 57 = 245` (`100%` unique `workbookIndex`).
2. **`920` Keyword × Location Combos (100% partitioned, zero drops):**
   - **Creation (`0`):** Zero raw combos are cleared for immediate public creation without adjudication. *(Even the `2` raw combos `#849` & `#865` marked `CREATE NEW LOCATION PAGE` for Pimpri-Chinchwad are re-classified `HOLD_LEGAL_REVIEW` until sub-locality expansion vs `/areas-served/pune/haveli` is signed off.)*
   - **Existing Page Expansion (`228`):** `128` `EXPAND EXISTING PAGE` + `100` `NORMALIZE / TRANSLATE KEYWORD` mapped to `PHASE_5_EXISTING_PAGE_EXPANSION_REGISTER.csv`.
   - **Merge & Reject (`558`):** `255` `MERGE INTO EXISTING PAGE` + `60` `ALREADY COVERED BY EXISTING PAGE` (= `315 MERGE`) + `180` `REJECT — DUPLICATE / DOORWAY RISK` + `63` `REJECT — NO SEO OR USER VALUE` (= `243 REJECT`) in `PHASE_5_MERGE_AND_CANNIBALIZATION_REGISTER.csv`.
   - **Legal / Location Hold (`134`):** `132` `HOLD FOR LEGAL REVIEW` + `2` Pimpri-Chinchwad `CREATE NEW LOCATION PAGE -> HOLD_LEGAL_REVIEW` in `PHASE_5_LEGAL_REVIEW_HOLD_REGISTER.csv`.
   - **Check:** `0 + 228 + 558 + 134 = 920` (`100%` unique `comboIndex`).
3. **`55` Workbook Locations + `39` Canonical Approved Locations (`58` reconciled rows):**
   - `31` `existing_canonical_match` + `1` `primary_office_hq_within_taluka` (`Pimpalner -> sakri`, single verified firm office) + `1` `spelling_variant_canonical_match` (`Nawapur -> navapur`) + `4` `taluka_hq_synonym_match` (`Dhadgaon -> akrani`, `Rajgurunagar -> khed`, `Ghodegaon -> ambegaon`, `Saswad -> purandar`) + **`3` registry-only talukas** (`Haveli`, `Maval`, `Mulshi` referenced in workbook only via unapproved towns) = **`39` unique approved canonical locations (`100%`)** + **`18` unapproved urban/sub-taluka localities (`DO_NOT_AUTO_ADD`)**.

---

## 2. Re-Evaluated Defects & Fixes Applied in Source Code (This Phase)

During Phase 5 reconciliation and recovery auditing, five real code/data defects across the existing SEO infrastructure were uncovered and fixed safely without bypassing legal holds or altering public draft states:

1. **Marathi Bail & Land (`जामीन` vs `जमीन / jamin vad`) Disambiguation Fix (`lib/seo/research-import.ts`):**
   - *Defect:* Workbook row `195` (`workbookIndex 194`: `'जामीन वकील'`) initially fell through onto property mutation; an intermediate fix adding `kw.includes('jamin')` then accidentally caught land-meaning Roman Marathi `jamin` terms (`#202 jamin vad vakil`, `#212 adivasi jamin vivad vakil`, `#214 vanhakk jamin dava`), misrouting them to `/legal-resources/bail`.
   - *Fix:* Restricted bail matching to `kw.includes('bail') || kw.includes('जामीन') || /\bjamin\s+vakil\b/.test(kw)`, routed `jamin vad` (`#202`) to `/legal-resources/property-disputes` (`/mr/legal-resources/property-disputes`), and preserved `/areas-served/dhule` fallback for held tribal land queries (`#212`, `#214`), guarded in `tests/unit/search-research-import.test.ts` and `tests/unit/phase9-2-bilingual-expansion.test.ts`.
2. **Malegaon & Satana/Baglan District-Advocate Alignment (`lib/seo/research-import.ts`, `lib/seo/phase9-2-bilingual-expansion.ts`):**
   - *Defect:* `geographicRelevance` previously inspected only keyword text, not `rawCategory`, causing `Malegaon-specific` (`#222..230`) and `Satana / Baglan (agri)` (`#231..236`) keywords to default to `'pan_maharashtra_4_districts'` and inherit `chandan-d-shirsath` (`dhule`) instead of `himanshu-sonawane` (`nashik`), plus routing held Baglan agri rows (`#231, #232, #235, #236`) onto `/areas-served/dhule`. Similarly `#226 wakf property dispute lawyer` leaked into `/property-disputes` in Stage 4 mapping.
   - *Fix:* Derived `'nashik (malegaon)'` and `'nashik (baglan)'` cleanly from `rawCategory` as well as keyword text, aligned held Baglan rows (`#231, #232, #235, #236`) to `/areas-served/nashik/baglan`, moved `districtMatch` evaluation earlier in `buildPhase92KeywordCoverageMatrix()` so all Malegaon and Satana/Baglan keywords consistently assign `himanshu-sonawane`, and kept `#226` strictly on `/areas-served/nashik/malegaon`, guarded by regression assertions in both unit test files.
3. **BCI Rule 36 / Sec. 16 & Unverified-Specialty Matrix Alignment (`lib/seo/phase9-2-bilingual-expansion.ts`):**
   - *Defect:* `buildPhase92KeywordCoverageMatrix()` previously left `'senior advocate'` & `'senior advocate Pune'` as `MERGE` on `/advocates`, and `'302 case lawyer'`, `'POCSO case lawyer'`, `'NDPS case lawyer'`, `'consumer court advocate'` as `EXPAND`, conflicting with `LEGAL_CONTENT_VERIFICATION_REPORT.csv` and `920_COMBINATION_MASTER_REGISTER.csv`.
   - *Fix:* Re-aligned `'senior advocate'` / `'senior advocate Pune'` -> **`REJECT`** (Advocates Act Section 16 designation restriction & BCI Rule 36) and the 4 unverified specialty keywords -> **`HOLD_LEGAL_REVIEW`** (`/practice` fallback only), covered by new regression assertions in `tests/unit/phase9-2-bilingual-expansion.test.ts`.
4. **`FAQPage` JSON-LD Completeness on Practice Pillars (`app/[locale]/practice/[slug]/page.tsx`, `lib/entities/entity-jsonld.ts`):**
   - *Enhancement:* Added structured `FAQPage` JSON-LD matching each page's existing approved visible `area.geoQuestion` / `area.geoAnswer` across all `8` EN + `8` MR Practice Detail pages (`FAQPage` entity coverage raised from `664` to `680` across `742` pages), plus added `buildFaqPageEntity` and `buildEnquiriesContactPoint` (explicitly preserving verified single Pimpalner office + EN/HI/MR inquiry languages) and `image`/`isPartOf` properties on `116` `Article` entities.
5. **Removal of `[object Object]` Advocate Serialization Bug in Generated Registers:**
   - Normalized `advocateMapping` and inherited `combo.reason` object interpolation strings in all Phase 5 CSV outputs so zero `[object Object]` strings remain anywhere in the 6 new deliverables (`Adv. Chandan D. Shirsath`, `Himanshu Sonawane`, `Yugandhara Gadage`).
   - *(Note: `lib/seo/ai-visibility-eval.ts`, `app/llms.txt/route.ts`, and `app/llms-full.txt/route.ts` were already synchronized to `https://shirsath-and-advocates.vercel.app` cleanly, replacing stale `public/llms*.txt` from live commit `b9b927b`.)*

---

## 3. Explicit Evaluation of All Nine Subjects (`Section 5`)

| # | Subject Evaluated | Decision | Mapped / Draft URLs | Adjudication & Justification |
|---|---|---|---|---|
| 1 | **Wills, succession & legal-heir procedures (Maharashtra)** | **`CREATE` (`Draft-ready`, HELD)** | `/legal-resources/wills-succession-and-legal-heir-procedure-maharashtra` + `/mr/...` (`P9_2-DRAFT-WILLS-SUCCESSION`, `13` workbook rows: `6` EN + `3` MR + `4` related docs) | Genuine content gap in Maharashtra probate, Indian Succession Act Sec. 63/372, Bombay Reg. VIII of 1827 Heirship, and MLRC Varas Nond. Full bilingual draft exists cleanly in `PHASE9_2_BILINGUAL_DRAFTS` (`indexable: false`, `inSitemap: false`). Held pending `P16-LEG-001` & `P16-LEG-002` Advocate + Owner adjudication. |
| 2 | **Agricultural boundary, possession & encroachment** | **`EXPAND` (HELD)** | `/legal-resources/property-disputes` + `/mr/...` (`P9_2-EXP-AGRI-BOUNDARY`) | Distinct Maharashtra Mamlatdars' Courts Act Sec. 5 (6-month limitation on traditional right-of-way / bunds) vs TILR Demarcation (`Mojni`) & Civil Suits belongs inside existing Property Disputes hub rather than a fragmented URL. Held pending `P16-LEG-007` & `P16-LEG-008`. |
| 3 | **Criminal FIR, Zero FIR & police complaint procedures** | **`EXPAND` (HELD)** | `/legal-resources/criminal-complaints` + `/mr/...` (`P9_2-EXP-CRIMINAL-FIR-BAIL`) | Urgent Hinglish/MR query cluster (`FIR kaise kare`, `Zero FIR`, `police ne uthaya`) belongs directly inside `/criminal-complaints` covering BNSS Sec. 173(1)/(4) and Zero FIR e-FIR workflow. Held pending `P16-LEG-009`. |
| 4 | **Anticipatory bail & regular bail** | **`MERGE / EXPAND EXISTING` (`0` new URLs)** | `/legal-resources/anticipatory-bail` & `/legal-resources/bail` + `/mr/...` (`5` Bail keywords + `P9_2-EXP-CRIMINAL-FIR-BAIL`) | Dedicated canonical topic hubs (`anticipatory-bail` + `bail`) plus `12` topic×location pages ALREADY exist cleanly (`26`-topic matrix). Creating separate thin bail URLs would self-cannibalize. Deepen `/bail` + `/anticipatory-bail` in-place once `P16-LEG-010` (`BNSS Sec. 480 / 482`, removing unverified statutory nuances without promises) is approved; fixed Marathi `'जामीन वकील'` mapping to point here cleanly. |
| 5 | **Maharashtra 7/12, mutation, Ferfar & land records** | **`EXPAND` (HELD)** | `/legal-resources/property-mutation-and-land-records` + `/mr/...` (`P9_2-EXP-7-12-FERFAR`, `29` cluster/language queries consolidated) | High-demand Hinglish/Marathi demand (`सातबारा उतारा`, `फेरफार`, `dakhil kharij`, `8A`, `Khasra`) consolidates cleanly into existing Mutation & Land Records guide with RTS Sec. 247 appeal deadlines and Bhulekh note. Held pending `P16-LEG-005` & `P16-LEG-006`. |
| 6 | **Tribal land & Forest Rights Act matters** | **`HOLD_LEGAL_REVIEW`** | `NONE` (Held inside `CLU-HOLD-TRIBAL-AGRI-RURAL-ECONOMY`, `13` cluster rows) | Statutory sensitivity (MLRC Sec. 36/36A non-tribal transfer restrictions, PESA Act, Forest Rights Act 2006) in Dhule/Nandurbar requires Principal Advocate confirmation of active practice handling and Ahirani clarity verification (Workbook Note #6) before drafting. |
| 7 | **Farmer payment, APMC trader dues & crop-insurance disputes** | **`HOLD_LEGAL_REVIEW`** | `NONE` (Held inside `CLU-HOLD-TRIBAL-AGRI-RURAL-ECONOMY`) | APMC Market Committee mechanisms, Pradhan Mantri Fasal Bima Yojana grievances, and trader payment defaults sit outside verified general civil recovery defaults until Advocate confirms scope. |
| 8 | **Malegaon-specific legal topics** | **`MERGE (1)` / `HOLD (7)` / `REJECT (2)`** | `/areas-served/nashik/malegaon` + `/practice/[6 areas]/malegaon` (existing `14` pages) + `/legal-resources/divorce` | General `talaq vakil Malegaon` (`#221`) merges safely to existing Family/Divorce guide (`#1` MERGE). Specialised `khula`, `muslim personal law`, `powerloom labour dues`, `wakf`, `nikah nama`, `mehr` (`#222..228`) are **HELD** pending Nashik advocate `Himanshu Sonawane` scope approval. `Urdu mein vakil` & Urdu script (`#229..230`) are **REJECTED** as script-clone doorway risks. |
| 9 | **Consumer, cybercrime, employment & MACT topics** | **`HOLD_LEGAL_REVIEW`** (`26` keywords + `CLU-HOLD-*`) | `NONE` (`/practice` fallback only) | Specialized statutory forums (Consumer Commissions, Cyber Crime Cells / IT Act Sec. 66C/D, Labour Courts, Motor Accident Claims Tribunals) lack verified firm scope/case-handling confirmation in canonical registries. Re-classified strictly to `HOLD_LEGAL_REVIEW` across both keyword and combo registers. |
| *(Bonus Evaluated)* | **Marriage registration & conjugal rights** | **`CREATE` (`Draft-ready`, P0 BLOCKED)** | `/legal-resources/marriage-registration-and-conjugal-rights` + `/mr/...` (`P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS`) | Full EN/MR draft exists strictly outside sitemap; blocked at **`P0` severity (`P16-LEG-003`)** due to Maharashtra Regulation of Marriage Bureaus and Registration of Marriages Act, 1998 Section 6B witness count (`3` witnesses required in Maharashtra, whereas draft says two) plus `P16-LEG-004`. |

---

## 4. Location, Bilingual & Technical SEO / GEO / AEO / LLM Boundaries

- **Single Physical Office Preserved:** `Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra 424306, India` (`+91 7887512383`, `shirsathassociates@gmail.com`). Zero branch offices claimed across Dhule, Nandurbar, Nashik, or Pune.
- **Strict Advocate Mapping (`0` Leaks Verified):** `Adv. Chandan D. Shirsath` (Dhule + Nandurbar + Bombay HC Aurangabad Bench), `Himanshu Sonawane` (Nashik), `Yugandhara Gadage` (Pune). Never assert High Court Principal Seat Mumbai or Supreme Court practice.
- **Language Policy (`Zero Duplicate URLs`):** Publish public pages strictly in **English (`/`)** and **Marathi (`/mr`)** (`371 + 371 = 742` URLs). Capture Hindi Devanagari (`10` keywords), Roman-Marathi / Hinglish (`182` total queries), and spoken variants organically inside natural EN/MR content, `ContactPoint` metadata (`availableLanguage: ['English', 'Hindi', 'Marathi']`), and the `20`-prompt AI Visibility Benchmark without spawning thin `/hi/*` or transliterated URL trees.
- **Remaining Proposed Editorial Diffs (Pending Owner/Advocate Review):** See `PHASE_5_EXISTING_PAGE_EXPANSION_REGISTER.csv` & `docs/seo/EXISTING_PAGE_OPTIMIZATION_PLAN.md` (`P5-TECH-DISTRICT-HUB-AEO`, `P5-TECH-PRACTICE-DISTRICT-META`, Marathi `LegalTopicPage.tsx:78` question heading, and isolated-guide internal linking).
- **Legal Gate Summary:** All **`8`** Phase 9.2 previews and **`13`** findings (`P16-LEG-001..012`, `P16-PAR-001`) remain **`PENDING`** in `docs/legal/PHASE_17_FINDING_ADJUDICATION_REGISTER.csv`. Zero drafts promoted.

---

## 5. Companion Phase 5 Deliverables

1. [`PHASE_5_KEYWORD_PAGE_EXPANSION_REPORT.md`](file:///F:/Chandansite/docs/seo/PHASE_5_KEYWORD_PAGE_EXPANSION_REPORT.md) *(this report)*
2. [`PHASE_5_PAGE_CREATION_REGISTER.csv`](file:///F:/Chandansite/docs/seo/PHASE_5_PAGE_CREATION_REGISTER.csv) (`15` rows: `2` `Draft-ready` candidates + `13` workbook keywords)
3. [`PHASE_5_EXISTING_PAGE_EXPANSION_REGISTER.csv`](file:///F:/Chandansite/docs/seo/PHASE_5_EXISTING_PAGE_EXPANSION_REGISTER.csv) (`318` rows: `80` keywords + `6` blueprints + `4` Phase 5 workstreams + `228` combos)
4. [`PHASE_5_MERGE_AND_CANNIBALIZATION_REGISTER.csv`](file:///F:/Chandansite/docs/seo/PHASE_5_MERGE_AND_CANNIBALIZATION_REGISTER.csv) (`663` rows: `95` keywords + `10` withheld topics + `558` combos)
5. [`PHASE_5_LEGAL_REVIEW_HOLD_REGISTER.csv`](file:///F:/Chandansite/docs/seo/PHASE_5_LEGAL_REVIEW_HOLD_REGISTER.csv) (`209` rows: `57` keywords + `134` combos + `13` adjudication findings + `5` held clusters)
6. [`PHASE_5_LOCATION_PAGE_DECISIONS.csv`](file:///F:/Chandansite/docs/seo/PHASE_5_LOCATION_PAGE_DECISIONS.csv) (`58` rows: `55` workbook locations + `3` registry-only talukas = `39` canonical locations reconciled 100%)
7. [`PHASE_5_BILINGUAL_CONTENT_PLAN.csv`](file:///F:/Chandansite/docs/seo/PHASE_5_BILINGUAL_CONTENT_PLAN.csv) (`13` rows: `2` new drafts + `6` enrichments + `5` language-stream strategies)
8. [`PHASE_5_SEO_GEO_AEO_LLM_VALIDATION.md`](file:///F:/Chandansite/docs/seo/PHASE_5_SEO_GEO_AEO_LLM_VALIDATION.md) *(full post-edit build, Vitest, Playwright, audit, sitemap, and AI-readiness evidence)*
