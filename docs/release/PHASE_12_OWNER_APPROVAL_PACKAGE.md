# Phase 12 — Owner & Partner Advocate Approval Package (`16` Items + External NAP)

**Project:** Shirsath & Associates  
**Source Register:** `docs/seo/PHASE_9_2_CONTENT_APPROVAL_REGISTER.csv` (`16` Phase 9.2 items) & `lib/seo/phase9-2-bilingual-expansion.ts`  
**Publication Controls Enforced:** Both drafts remain `DRAFT` (`noindex, nofollow`, `HTTP 404` live), all `6` enrichments remain `REVIEW_PENDING` (not injected), all `5` legal scopes & `3` sub-locations remain `HOLD_FOR_LEGAL_REVIEW`, and `app/sitemap.ts` remains locked at **`742` URLs (`371` EN + `371` MR)**.

> [!IMPORTANT]
> Automated compliance/SEO verification does **not** constitute legal approval. All items remain locked until explicit written Partner Advocate and Owner sign-offs are recorded cleanly via the 5-stage workflow (`editorial_review -> legal_review -> seo_technical_review -> owner_review -> final_publication_authorization`).

---

## Group 1 — Draft Bilingual Articles (`2` Items)

### 1. `P9_2-DRAFT-WILLS-SUCCESSION`
- **Page / Content Section:** Proposed new bilingual Legal Resource guide (`/legal-resources/wills-succession-and-legal-heir-procedure-maharashtra` and `/mr/legal-resources/wills-succession-and-legal-heir-procedure-maharashtra`)
- **English Content (`768` words, `4` FAQs):** Authored offline in `PHASE9_2_BILINGUAL_DRAFTS[0].en` covering execution & optional registration of Wills, Section 372 Succession Certificates for bank deposits/securities, Bombay Regulation VIII of 1827 Legal Heirship Certificates, Talathi/Circle Officer `Varas Nond` (Ferfar) on `7/12` & `8A`, and distinction from bank nomination.
- **Marathi Content (`587` words, `4` FAQs):** Authored offline in `PHASE9_2_BILINGUAL_DRAFTS[0].mr` (`मृत्युपत्र, उत्तराधिकार प्रमाणपत्र आणि कायदेशीर वारस नोंद (Varas Nond) मार्गदर्शन`) covering Indian Succession Act `१९२५`, Registration Act `१९०८`, Bombay Regulation `८/१८२७`, and MLRC `१९६६`.
- **Exact Proposed Change:** Promote dual EN/MR topic guide from `DRAFT` (`404`, `noindex`) into `legal-resources` and `sitemap.xml` (`+2` URLs -> `744`) strictly once approved.
- **Reason for Change:** Verified content gap (`0` existing pages among `26` topics dedicated to Will execution/Probate/Succession Certificates vs general property disputes; `6.1–9.1%` overlap).
- **Legal / Professional-Conduct Implications:** Educational overview only; preserves single verified office (`Pimpalner, Tal. Sakri, Dist. Dhule 424306`, `+91 7887512383`), states Taluka -> District -> Bombay High Court hierarchy factually, contains zero fee claims/guarantees/solicitation under BCI Rule 36.
- **Supporting Statutory References:** Indian Succession Act, 1925 (Ss. 63, 276–383, 372); Registration Act, 1908 (Ss. 18(e), 40–41); Bombay Regulation VIII of 1827; Maharashtra Land Revenue Code, 1966 (Ss. 149–155, Village Forms VI/VII/XII) (`indiacode.nic.in`, `igrmaharashtra.gov.in`, `bhulekh.mahabhumi.gov.in`).
- **Required Approving Role:** Partner Advocate (legal accuracy & EN/MR parity) **followed by** Owner (publication authorization).
- **Current Approval Status:** `AWAITING_ADVOCATE` (then `AWAITING_OWNER`).
- **Evidence Required to Close Item:** Signed Partner Advocate review record + Owner workflow step completion after Supabase activation + post-publish `744`-URL sitemap/accessibility verification.

### 2. `P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS`
- **Page / Content Section:** Proposed new bilingual Legal Resource guide (`/legal-resources/marriage-registration-and-conjugal-rights` and `/mr/legal-resources/marriage-registration-and-conjugal-rights`)
- **English Content (`733` words, `4` FAQs):** Authored offline in `PHASE9_2_BILINGUAL_DRAFTS[1].en` explaining Special Marriage Act 1954 30-day civil solemnization vs Maharashtra Marriage Registration Act 1998 local registration, Section 9 Restitution of Conjugal Rights petitions, void bigamous remarriage prohibition (`BNS Sec. 82`), and Article 21 liberty protection context.
- **Marathi Content (`555` words, `4` FAQs):** Authored offline in `PHASE9_2_BILINGUAL_DRAFTS[1].mr` (`विवाह नोंदणी, कायदेशीर वैधता आणि वैवाहिक हक्क पुनर्स्थापना (कलम ९)`) across Sub-Registrar/Marriage Officer, Taluka CJSD / District Family Courts, and Bombay High Court writ jurisdiction.
- **Exact Proposed Change:** Promote dual EN/MR topic guide from `DRAFT` into `legal-resources` and `sitemap.xml` (`+2` URLs) strictly once approved.
- **Reason for Change:** High family-law informational demand distinct from existing Divorce, Maintenance, Custody, and Domestic Violence guides (`7.7%` overlap).
- **Legal / Professional-Conduct Implications:** Sensitive family/protection topic (`love marriage`, second marriage legality) must be reviewed by Advocate to verify jurisdictional precision (`Family Court` in Pune/Nashik vs `CJSD` in Talukas) and strictly non-solicitation educational tone.
- **Supporting Statutory References:** Special Marriage Act, 1954 (Ss. 4–15); Hindu Marriage Act, 1955 (Ss. 5, 7, 8, 9, 11, 15, 17); Maharashtra Regulation of Marriage Bureaus and Registration of Marriages Act, 1998; Bharatiya Nyaya Sanhita (BNS) Sec. 82; Constitution of India Art. 21 (`indiacode.nic.in`, `igrmaharashtra.gov.in`, `bombayhighcourt.nic.in`).
- **Required Approving Role:** Partner Advocate **followed by** Owner.
- **Current Approval Status:** `AWAITING_ADVOCATE` (then `AWAITING_OWNER`).
- **Evidence Required to Close Item:** Signed Advocate review of sensitive protection wording & court hierarchy + Owner Command Center final authorization.

---

## Group 2 — Existing-Page Bilingual Enrichments (`6` Items, Zero New URLs)

### 3. `P9_2-EXP-ANCESTRAL-PARTITION`
- **Page / Content Section:** In-place section inside `/legal-resources/property-disputes` & `/mr/legal-resources/property-disputes`
- **English Content:** *Title:* `Ancestral Coparcenary Shares & Partition Decree Execution (CPC Sec. 54 & MLRC Sec. 85)` — Clarifies daughters' coparcenary share under HSA 2005 Amendment Sec. 6, consensual MLRC Sec. 85 Tahsildar partition vs Collector Batwara execution of Civil Court decrees under CPC Sec. 54, plus genealogy (`Vanshavali`) & Index II checklist.
- **Marathi Content:** *शीर्षक:* `वडिलोपार्जित सहहिस्सेदार हक्क व वाटप हुकूमनामा अंमलबजावणी (CPC कलम ५४ व MLRC कलम ८५)` — हिंदू वारसा सुधारणा कायदा २००५ अंतर्गत समान सहहिस्सेदार हक्क व बटवारा प्रक्रिया.
- **Exact Proposed Change:** Append single approved in-place subsection to existing Property Disputes topic page without splitting URLs.
- **Reason for Change:** Consolidate `batwara` / ancestral daughter-share search intent without cannibalizing `/legal-resources/property-disputes`.
- **Legal / Professional-Conduct Implications:** Verify exact HSA Sec. 6 phrasing with Property Law Advocate so survivorship/amendment cutoffs are accurately framed as general educational law.
- **Supporting Statutory References:** Hindu Succession Act, 1956 (Sec. 6 as amended 2005); CPC 1908 Sec. 54; MLRC 1966 Sec. 85 (`indiacode.nic.in`, `bhulekh.mahabhumi.gov.in`).
- **Required Approving Role:** Partner Advocate **followed by** Owner.
- **Current Approval Status:** `AWAITING_ADVOCATE` (then `AWAITING_OWNER`).
- **Evidence Required to Close Item:** Diff approval in `/admin/seo/queries` / written EN+MR diff sign-off.

### 4. `P9_2-EXP-7-12-FERFAR`
- **Page / Content Section:** In-place section inside `/legal-resources/property-mutation-and-land-records` & `/mr/legal-resources/property-mutation-and-land-records`
- **English Content:** *Title:* `Maharashtra Revenue Terminology Equivalency (Talathi, 7/12, 8A, Ferfar & Consolidation)` — Explains Form 8A Khata, maps cross-regional search terms (`Dakhil Kharij -> Ferfar`, `Khasra/Khatauni -> Gat/Survey 7/12 & 8A`, `Patwari -> Talathi`, `Chakbandi -> Consolidation Act`), and outlines 60-day RTS Appeal under MLRC Sec. 247 before SDO.
- **Marathi Content:** *शीर्षक:* `महाराष्ट्र महसुली अभिलेख परिभाषा — सातबारा, ८अ उतारा, फेरफार व तुकडेबंदी/एकत्रीकरण` — दाखिल खारीज, खसरा-खतौनी, पटवारी व चकबंदी शब्दांचे अचूक महसुली स्पष्टीकरण आणि ६० दिवसांची RTS अपील प्रक्रिया.
- **Exact Proposed Change:** Enrich existing Property Mutation & Land Records topic page in place.
- **Reason for Change:** Prevent creating duplicate Hindi/North-Indian land-term doorway pages while capturing legitimate regional queries.
- **Legal / Professional-Conduct Implications:** Confirm accuracy of Form 8A / RTS 60-day limitation wording and revenue hierarchy (`Talathi/Circle Officer -> Tahsildar -> SDO`).
- **Supporting Statutory References:** Maharashtra Land Revenue Code, 1966 (Ss. 149–155, 247); Maharashtra Prevention of Fragmentation and Consolidation of Holdings Act, 1947 (`bhulekh.mahabhumi.gov.in`, `indiacode.nic.in`).
- **Required Approving Role:** Partner Advocate **followed by** Owner.
- **Current Approval Status:** `AWAITING_ADVOCATE` (then `AWAITING_OWNER`).
- **Evidence Required to Close Item:** Advocate verification of RTS limitation/revenue terms + Owner sign-off.

### 5. `P9_2-EXP-AGRI-BOUNDARY`
- **Page / Content Section:** In-place additions inside `/legal-resources/property-disputes`, `/legal-resources/sale-deed`, `/legal-resources/agreements` (+ paired `/mr/*` routes)
- **English Content:** *Title:* `Agricultural Bund Disputes, Fraudulent Sale Deed Cancellation & Power of Attorney Controls` — Mamlatdar Courts Act Sec. 5 summary agricultural right-of-way/bund relief (6-month limitation) vs Civil SRA Sec. 6, SRA Sec. 31 civil court deed cancellation rule (vs Sub-Registrar), and registered PoA / revocation safeguards.
- **Marathi Content:** *शीर्षक:* `शेतजमीन बांध/रस्ता वाद, बनावट खरेदीखत रद्द प्रक्रिया आणि कुलमुखत्यारपत्र (POA) अटी` — मामलेदार न्यायालय कायदा ६ महिने मुदत, SRA कलम ३१ दस्त रद्द प्रक्रिया व POA मर्यादा.
- **Exact Proposed Change:** Add concise statutory subsections to three existing Property/Contract guides in EN & MR.
- **Reason for Change:** Address `shetrasta`, `bandh vad`, fake sale deed, and Power of Attorney demand cleanly within existing guides.
- **Legal / Professional-Conduct Implications:** Ensure non-misleading statement on PoA limits (*Suraj Lamp* principle: PoA does not convey title) and Mamlatdar vs Civil Court forum choice.
- **Supporting Statutory References:** Mamlatdar Courts Act, 1906 (Sec. 5); Specific Relief Act, 1963 (Ss. 6, 31); Powers-of-Attorney Act, 1882 & Registration Act, 1908 (`indiacode.nic.in`, `igrmaharashtra.gov.in`).
- **Required Approving Role:** Partner Advocate **followed by** Owner.
- **Current Approval Status:** `AWAITING_ADVOCATE` (then `AWAITING_OWNER`).
- **Evidence Required to Close Item:** Written approval of additions across all 3 EN+MR page pairs.

### 6. `P9_2-EXP-CRIMINAL-FIR-BAIL`
- **Page / Content Section:** In-place additions inside `/legal-resources/criminal-complaints`, `/bail`, `/anticipatory-bail`, `/discharge-and-trial-process` (+ `/mr/*`)
- **English Content:** *Title:* `BNSS Section 173 Zero FIR / CCTNS e-FIR, Police Refusal & Legacy IPC -> BNS Cross-Map` — Explains Zero FIR territorial rule, escalation (`Police Station -> SP -> Taluka JMFC under BNSS 173(4)` replacing CrPC `156(3)`), NBW recall (`BNSS 72(2)`), BNS `85`/`318`/`316`/`103` statutory alignment with legacy IPC `498A`/`420`/`406`/`302`, and Taluka JMFC vs District Sessions bail tiers.
- **Marathi Content:** *शीर्षक:* `BNSS कलम १७३ झिरो FIR, पोलीस तक्रार नकार उपाय आणि BNS कलम अद्यतन संदर्भ` — झिरो एफआयआर, पोलीस अधीक्षक व JMFC कलम १७३(४) अर्ज आणि BNS ८५/३१८/३१६/१०३ संदर्भ.
- **Exact Proposed Change:** Update existing Criminal topics with BNSS/BNS transitional statutory explanations in EN & MR. *(Includes review of `SCOPE-HOLD-SPECIAL-POCSO-NDPS` legacy guardrail ensuring District Sessions scope accuracy without creating Taluka Special-Act pages.)*
- **Reason for Change:** Users continue searching legacy IPC/CrPC numbers while new Maharashtra proceedings apply BNS/BNSS; clarifies court tier boundaries.
- **Legal / Professional-Conduct Implications:** Crucial Advocate statutory check to ensure transitional IPC/CrPC -> BNS/BNSS citations and Sessions vs High Court bail scope contain zero misstatement.
- **Supporting Statutory References:** Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023 (Ss. 72(2), 173(1)/(3)/(4)); Bharatiya Nyaya Sanhita (BNS), 2023 (Ss. 85, 103, 316, 318) (`indiacode.nic.in`, `bombayhighcourt.nic.in`).
- **Required Approving Role:** Partner Advocate (Criminal practice) **followed by** Owner.
- **Current Approval Status:** `AWAITING_ADVOCATE` (then `AWAITING_OWNER`).
- **Evidence Required to Close Item:** Signed Criminal Partner review of BNS/BNSS section citations + Owner authorization.

### 7. `P9_2-EXP-CIVIL-JURISDICTION`
- **Page / Content Section:** In-place additions inside `/legal-resources/limitation-and-jurisdiction-assessment`, `/recovery-of-money`, `/civil-disputes` (+ `/mr/*`)
- **English Content:** *Title:* `Taluka -> District -> High Court Pecuniary Tiers, Money Suits, Partnership & Defamation Notice` — Documents Maharashtra CJJD/CJSD pecuniary jurisdiction tiers, CPC Order XXXVII Summary Suits + 3-year Limitation Act period, partnership dissolution accounts, and civil defamation notice pre-requisites.
- **Marathi Content:** *शीर्षक:* `दिवाणी न्यायालयीन पायरी (तालुका -> जिल्हा -> उच्च न्यायालय), वसुली व भागीदारी वाद` — कनिष्ठ/वरिष्ठ स्तर तालुका न्यायालय, Order 37 वसुली दावे व ३ वर्षांची मुदत मर्यादा.
- **Exact Proposed Change:** Enrich existing Civil/Recovery topic pages in EN & MR.
- **Reason for Change:** Consolidate commercial recovery, partnership dispute, and defamation notice searches cleanly without fragmenting topics.
- **Legal / Professional-Conduct Implications:** Verify Maharashtra pecuniary limits and court hierarchy presentation (`Taluka Courts -> District Courts -> Bombay High Court`).
- **Supporting Statutory References:** Maharashtra Civil Courts Act, 1869; CPC 1908 Order XXXVII; Limitation Act, 1963 (`dhule.dcourts.gov.in`, `indiacode.nic.in`).
- **Required Approving Role:** Partner Advocate **followed by** Owner.
- **Current Approval Status:** `AWAITING_ADVOCATE` (then `AWAITING_OWNER`).
- **Evidence Required to Close Item:** Advocate review of civil tier descriptions + Owner approval.

### 8. `P9_2-EXP-MARATHI-GLOSSARY`
- **Page / Content Section:** Natural Marathi statutory phrasing pass inside `/mr/legal-resources/property-mutation-and-land-records`, `/mr/legal-resources/sale-deed`, `/mr/legal-resources/divorce`, `/mr/legal-resources/maintenance`, `/mr/legal-resources/bail` (and cross-terminology notes on EN equivalents)
- **English Content:** *Summary:* Integrates authentic Maharashtra Marathi/English cross-terminology bridges while rejecting Roman-Marathi/Hindi standalone URLs.
- **Marathi Content:** *शीर्षक:* `नैसर्गिक मराठी कायदेशीर परिभाषा व समानार्थी संज्ञा मार्गदर्शन` — सातबारा उतारा (७/१२), गाव नमुना ८अ, फेरफार नोंद, खरेदीखत, वारस नोंद, मृत्युपत्र, घटस्फोट, पोटगी, जामीन आणि धनादेश अनादर परिभाषा समृद्ध करणे.
- **Exact Proposed Change:** Refine natural Maharashtra revenue/court Marathi phrasing inside 5 existing `/mr/legal-resources/*` guides.
- **Reason for Change:** Capture authentic Marathi & Roman-Marathi searches without creating doorway URLs.
- **Legal / Professional-Conduct Implications:** Preserve exact Marathi statutory terminology matching Maharashtra government portals; zero literal machine-translation artifacts.
- **Supporting Statutory References:** `bhulekh.mahabhumi.gov.in`, `indiacode.nic.in`.
- **Required Approving Role:** Native Marathi Partner Advocate **followed by** Owner.
- **Current Approval Status:** `AWAITING_ADVOCATE` (then `AWAITING_OWNER`).
- **Evidence Required to Close Item:** Marathi Advocate linguistic & statutory accuracy sign-off + Owner confirmation.

---

## Group 3 — Legal-Scope Decisions (`5` Clusters Held Off-Sitemap)

### 9. `CLU-HOLD-CONSUMER-LABOUR-RTI`
- **Page / Content Section:** Held outside `PRACTICE_SLUGS`; fallback informational links only on `/practice` & `/legal-resources/legal-opinion-and-case-assessment` (`/mr/*`)
- **English & Marathi Content:** No public page created (`DRAFT: NONE`). Covers workbook demand for Consumer Commissions, Labour Courts, PF/Gratuity, wrongful termination, RTI appeals, and service/pension matters (`ग्राहक आयोग, कामगार न्यायालय व RTI प्रकरणे`).
- **Exact Proposed Change:** Explicitly decide `ACCEPT_SCOPE` (authorize future bilingual practice content) OR `REJECT_PERMANENTLY` (keep outside firm practice scope).
- **Reason for Change:** Imported workbook contained Consumer/Labour/RTI queries (`44` score) outside the firm's verified 8 practice areas.
- **Legal / Professional-Conduct Implications:** Advertising/listing tribunal appearances the firm does not actively undertake violates factual truth and BCI professional-conduct accuracy rules.
- **Supporting Statutory References:** Consumer Protection Act, 2019; Industrial Disputes Act / Payment of Gratuity Act; Right to Information Act, 2005 (awaiting confirmation if handled).
- **Required Approving Role:** Principal Advocate (`Adv. Chandan D. Shirsath`) & Partners **followed by** Owner.
- **Current Approval Status:** `AWAITING_ADVOCATE`.
- **Evidence Required to Close Item:** Written Partner confirmation of whether standalone Consumer/Labour/RTI matters are practiced (Yes/No decision recorded).

### 10. `CLU-HOLD-MACT-CYBER-TAX-CORP`
- **Page / Content Section:** Held outside `PRACTICE_SLUGS`; mapped fallback `/practice`
- **English & Marathi Content:** No public page created. Covers MACT motor accident compensation, cyber fraud/sextortion, GST/Income Tax notices, and company/trademark matters (`मोटार अपघात दावा, सायबर गुन्हे, कर व कंपनी प्रकरणे`).
- **Exact Proposed Change:** Formal scope decision (`ACCEPT_SPECIFIC_SUBSET` vs `REJECT`) prior to any drafting.
- **Reason for Change:** Imported queries exist in workbook rows `100–110, 240–241`, outside verified 8 practice domains.
- **Legal / Professional-Conduct Implications:** Specialized tax/IP/cyber tribunals must not be claimed on-site without verified counsel expertise.
- **Supporting Statutory References:** Motor Vehicles Act, 1988 (MACT); Information Technology Act, 2000; CGST/IT Acts (pending confirmation).
- **Required Approving Role:** Partner Advocates **followed by** Owner.
- **Current Approval Status:** `AWAITING_ADVOCATE`.
- **Evidence Required to Close Item:** Written Partner scope confirmation for each sub-domain (MACT / Cyber / Tax / Corporate).

### 11. `CLU-HOLD-RERA-SOCIETY-TENANCY`
- **Page / Content Section:** Held off-sitemap; related parent domain `/practice/property-law` & `/legal-resources/property-disputes`
- **English & Marathi Content:** No dedicated RERA/CHS/Rent/Kul Kayda page created (`महारेरा, सहकारी गृहनिर्माण संस्था, भाडेकरार व कुळ कायदा`).
- **Exact Proposed Change:** Review with `Adv. Yugandhara Gadage` (Pune) and `Adv. Chandan D. Shirsath` (Khandesh) whether to author future bilingual sub-guides for MahaRERA, CHS Cooperative Courts, and Maharashtra Agricultural Lands (Kul Kayda) tenancy.
- **Reason for Change:** High potential regional fit (urban Pune/Nashik flat buyers & rural Kul Kayda tenants) under Property Law, requiring Advocate confirmation of Tribunal scope.
- **Legal / Professional-Conduct Implications:** Tribunal-specific representation claims (`MahaRERA`, Cooperative Court, Mamlatdar Tenancy) require explicit Advocate verification.
- **Supporting Statutory References:** Real Estate (Regulation and Development) Act, 2016 (`maharera.maharashtra.gov.in`); Maharashtra Cooperative Societies Act, 1960; Maharashtra Rent Control Act, 1999; Maharashtra Tenancy and Agricultural Lands Act (`indiacode.nic.in`).
- **Required Approving Role:** `Adv. Yugandhara Gadage`, `Adv. Chandan D. Shirsath` **followed by** Owner.
- **Current Approval Status:** `AWAITING_ADVOCATE`.
- **Evidence Required to Close Item:** Advocate decision confirming MahaRERA/Society/Tenancy scope before authoring any draft.

### 12. `CLU-HOLD-TRIBAL-AGRI-RURAL-ECONOMY`
- **Page / Content Section:** Held off-sitemap; regional context hubs `/areas-served/dhule`, `/areas-served/nandurbar`, `/areas-served/nashik/baglan`
- **English & Marathi Content:** No standalone page published. Covers MLRC Sec. 36/36A tribal land transfer permissions/restoration, Forest Rights Act, irrigation/acquisition compensation, and Baglan APMC/sugar dues (`आदिवासी जमीन कलम ३६/३६अ, वनहक्क, भूसंपादन व बाजार समिती देणी`).
- **Exact Proposed Change:** Confirm statutory scope & local Marathi/Ahirani terminology accuracy before permitting any educational drafting.
- **Reason for Change:** Workbook Notes explicitly highlighted regional Sakri, Nandurbar, Taloda, Akkalkuwa, Dhadgaon & Satana tribal/agricultural queries (`58` score).
- **Legal / Professional-Conduct Implications:** MLRC 36/36A & PESA/FRA land protections carry strict statutory collector-permission rules; zero colloquial errors permitted.
- **Supporting Statutory References:** MLRC 1966 Ss. 36 & 36A; Maharashtra Restoration of Lands to Scheduled Tribes Act, 1974; Forest Rights Act, 2006; RFCTLARR Act, 2013 (`indiacode.nic.in`).
- **Required Approving Role:** `Adv. Chandan D. Shirsath` (Dhule/Nandurbar) & `Adv. Himanshu Sonawane` (Baglan) **followed by** Owner.
- **Current Approval Status:** `AWAITING_ADVOCATE`.
- **Evidence Required to Close Item:** Partner review confirming brief scope and approved statutory Marathi terminology.

### 13. `CLU-HOLD-MALEGAON-PERSONAL-LABOUR`
- **Page / Content Section:** Held off-sitemap; parent Malegaon page `/areas-served/nashik/malegaon`
- **English & Marathi Content:** No public page created. Covers Malegaon workbook queries on Muslim Personal Law (Khula/Mehr), Maharashtra State Wakf property matters, powerloom worker dues, and Urdu-language consultation requests (`मुस्लिम वैयक्तिक कायदा, वक्फ मंडळ व यंत्रमाग कामगार देणी`).
- **Exact Proposed Change:** Confirm or decline whether firm handles Muslim Personal Law, Wakf Tribunal, Labour Dues, and Urdu consultation in Malegaon (`Adv. Himanshu Sonawane`).
- **Reason for Change:** Workbook localized demand exists for Malegaon, yet public advocate registry confirms only EN/HI/MR languages and zero Wakf claims.
- **Legal / Professional-Conduct Implications:** Never claim Urdu consultation capability or Wakf Tribunal representation unless verified by the assigned Nashik Advocate.
- **Supporting Statutory References:** Muslim Personal Law (Shariat) Application Act, 1937; Waqf Act, 1995 (statutory framework pending firm-scope decision).
- **Required Approving Role:** `Adv. Himanshu Sonawane` & Principal Advocate **followed by** Owner.
- **Current Approval Status:** `AWAITING_ADVOCATE`.
- **Evidence Required to Close Item:** Written confirmation/declination from Nashik counsel & Owner.

---

## Group 4 — Sub-Location Publication Decisions (`3` Items Held Outside Verified `39` Locations)

### 14. `LOC-HOLD-DONDAICHA`
- **Page / Content Section:** Currently excluded from `39` approved locations & `sitemap.xml` (users resolve cleanly via `/areas-served/dhule/shindkheda` and `/mr/areas-served/dhule/shindkheda`)
- **English & Marathi Content:** No separate URL (`Dondaicha`, `दोंडाईचा`). Workbook mislabeled `Dondaicha` under `Taluka: Dhule`, whereas Dondaicha–Warwade sits administratively in **Shindkheda Taluka, Dhule District**.
- **Exact Proposed Change:** Confirm whether Dondaicha remains consolidated strictly inside existing `/areas-served/dhule/shindkheda` page copy (recommended to avoid doorway split) or warrants verified Taluka court mapping approval.
- **Reason for Change:** Prevents geographic inaccuracy (`Dhule` vs `Shindkheda` Taluka mismatch) and sub-taluka thin doorway duplication.
- **Legal / Professional-Conduct Implications:** Geographic misattribution violates factual representation and Bar Council truthfulness (`0` fake branch claims allowed).
- **Supporting Statutory References:** Maharashtra Taluka revenue & Judicial Civil Court Shindkheda notification (`dhule.dcourts.gov.in`).
- **Required Approving Role:** `Adv. Chandan D. Shirsath` & Owner.
- **Current Approval Status:** `AWAITING_ADVOCATE` (then `AWAITING_OWNER`).
- **Evidence Required to Close Item:** Written confirmation approving consolidation into Shindkheda or verified court record.

### 15. `LOC-HOLD-MANMAD`
- **Page / Content Section:** Currently excluded from `39` locations & `sitemap.xml` (canonical coverage sits on `/areas-served/nashik/nandgaon` & `/mr/areas-served/nashik/nandgaon`)
- **English & Marathi Content:** No separate URL (`Manmad`, `मनमाड`). Sub-taluka railway town inside **Nandgaon Taluka, Nashik District**.
- **Exact Proposed Change:** Decide whether Manmad stays consolidated as a verified town note inside Nandgaon Taluka page or receives separate location status after confirming local Manmad JMFC/Civil court specifics.
- **Reason for Change:** Preserves clean Taluka-anchored URL architecture across the `39` approved locations.
- **Legal / Professional-Conduct Implications:** Ensures no unverified standalone town page implies a physical branch office in Manmad.
- **Supporting Statutory References:** Nashik District Judiciary Taluka court directory (`nashik.dcourts.gov.in`).
- **Required Approving Role:** `Adv. Himanshu Sonawane` & Owner.
- **Current Approval Status:** `AWAITING_ADVOCATE` (then `AWAITING_OWNER`).
- **Evidence Required to Close Item:** Partner & Owner sign-off consolidating Manmad or approving verified court coverage.

### 16. `LOC-HOLD-PIMPRI-CHINCHWAD`
- **Page / Content Section:** Currently excluded from `39` locations & `sitemap.xml` (parent district/Haveli coverage on `/areas-served/pune/haveli` & `/areas-served/pune/pune`)
- **English & Marathi Content:** No separate URL (`Pimpri-Chinchwad`, `पिंपरी-चिंचवड`). Distinct municipal corporation & Police Commissionerate (`PCMC`) with JMFC courts (`Akurdi` / `Morwadi Pimpri`) outside Pune Taluka registry.
- **Exact Proposed Change:** Decide with `Adv. Yugandhara Gadage` & Owner whether PCMC jurisdiction (`Akurdi / Pimpri Courts`) warrants explicit verified addition or remains consolidated under Pune / Haveli guides.
- **Reason for Change:** Workbook labeled it `Pune / Haveli` (`Akurdi court (verify)`), needing explicit Advocate confirmation before creating public matrix pages (`+14` EN/MR URLs if ever added as a location).
- **Legal / Professional-Conduct Implications:** Never list Akurdi/Pimpri municipal court appearances or PCMC police-station coverage without explicit assigned Advocate sign-off (`Adv. Yugandhara Gadage`) and single-office (`Pimpalner 424306`) disclosure.
- **Supporting Statutory References:** Pune District Judiciary Pimpri-Chinchwad court notifications (`pune.dcourts.gov.in`).
- **Required Approving Role:** `Adv. Yugandhara Gadage` & Owner.
- **Current Approval Status:** `AWAITING_ADVOCATE` (then `AWAITING_OWNER`).
- **Evidence Required to Close Item:** Written Advocate court verification + Owner decision recorded in Command Center / Register.

---

### Legacy External Directory Note (`OBS-JUSTDIAL-PIN-424305`)
Separate from the `16` content/location items above, third-party listing `Justdial` still reflects unverified PIN `424305` instead of verified Pimpalner PIN `424306` (`AWAITING_OWNER` manual directory submission — see `docs/release/PHASE_12_EXTERNAL_INTEGRATIONS.md`).
