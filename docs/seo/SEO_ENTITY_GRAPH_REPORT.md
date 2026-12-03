# Shirsath & Associates — Central Entity Graph & Schema Architecture Report

- **Generated:** 2026-12-03
- **Audited Build Origin:** `https://shirsath-and-advocates.vercel.app`
- **Source Modules:** [lib/seo/entity-registry.ts](file:///f:/Chandansite/lib/seo/entity-registry.ts), [lib/entities/canonical-entities.ts](file:///f:/Chandansite/lib/entities/canonical-entities.ts), [lib/entities/entity-jsonld.ts](file:///f:/Chandansite/lib/entities/entity-jsonld.ts), [lib/entities/entity-consistency.ts](file:///f:/Chandansite/lib/entities/entity-consistency.ts)
- **Machine-Readable Outputs:** [SCHEMA_ENTITY_GRAPH_REPORT.json](file:///f:/Chandansite/SCHEMA_ENTITY_GRAPH_REPORT.json), [SEO_ENTITY_CONSISTENCY_REPORT.csv](file:///f:/Chandansite/SEO_ENTITY_CONSISTENCY_REPORT.csv), [SEO_ENTITY_CONSISTENCY.csv](file:///f:/Chandansite/SEO_ENTITY_CONSISTENCY.csv)

---

## 1. Unified Canonical Entities Represented

1. **Organization (`#organization`)**:
   - Name (EN / MR): `Shirsath & Associates` / `शिरसाठ अँड असोसिएट्स`
   - Designation: `Advocates & Legal Associates` / `अधिवक्ता व विधी सहयोगी`
   - Single Official Address: `Pimpalner, Tal. Sakri, Dist. Dhule 424306` (`पिंपळनेर, ता. साक्री, जि. धुळे ४२४३०६`)
   - Telephone & WhatsApp: `+91 7887512383` (`7887512383`)
   - Office Hours: `08:00 AM – 7:00 PM, All days` (`सकाळी ०८:०० ते सायंकाळी ०७:००, सर्व दिवस`); general enquiries `24/7`.
   - Phase 2 Enhancement: `Organization` JSON-LD now explicitly declares `knowsAbout` (`8` verified practice domains) and `areaServed` (`4` verified Maharashtra districts + Bombay High Court, Bench at Aurangabad).

2. **Verified Advocates (`Person` entities — Strictly 3 Members)**:
   - **Adv. Chandan D. Shirsath** (`#principal-advocate`) — Principal Advocate (`B.A. LL.B. | D.T.L. | LL.M.`), covering Dhule (`4` locations), Nandurbar (`6` locations), Khandesh, and appearances at **Bombay High Court, Bench at Aurangabad (Chhatrapati Sambhajinagar)**.
   - **Adv. Himanshu Sonawane** (`#advocate-himanshu-sonawane`) — Advocate, covering **Nashik District** (`15` locations).
   - **Adv. Yugandhara Gadage** (`#advocate-yugandhara-gadage`) — Advocate, covering **Pune District** (`14` locations).

3. **Places & Court Hierarchy**:
   - **39** verified `AdministrativeArea` places across **Dhule** (`4`), **Nandurbar** (`6`), **Nashik** (`15`), and **Pune** (`14`), plus `#place-aurangabad-high-court` explicitly flagged `isPhysicalBranchOffice: false` (`High Court Bench is a court appearance venue only`).
   - Bottom-up hierarchy preserved identically: **Taluka Courts → District Courts → Bombay High Court, Bench at Aurangabad**.

---

## 2. Schema Graph Metrics Across Built Pages (`742` URLs)

From [SCHEMA_ENTITY_GRAPH_REPORT.json](file:///f:/Chandansite/SCHEMA_ENTITY_GRAPH_REPORT.json):

- **Total JSON-LD Nodes Emitted:** `4,850` across `742` indexable pages (`0` critical schema violations).
- **Entity Counts:** `WebPage` (`742`), `BreadcrumbList` (`740`), `Service` (`710`), `LegalService` (`678`), `Person` (`668`), `FAQPage` (`664`), `AdministrativeArea` (`636`), `Organization` (`6`), `WebSite` (`2`), `ContactPoint` (`2`), `ItemList` (`2`).
- **Provenance & Citation Upgrades (`WebPage`):**
  - **`742 / 742`** `WebPage` nodes now declare `publisher -> #organization`, `datePublished`, and `dateModified: 2026-12-03`.
  - **`722 / 742`** indexable pages now declare verified institutional `citation` URLs (`indiacode.nic.in`, `services.ecourts.gov.in`, `bombayhighcourt.nic.in`, `*.dcourts.gov.in`, `bhulekh.mahabhumi.gov.in`, `legalservices.maharashtra.gov.in`, `nalsa.gov.in`).
- **Consistency Audit:** `742 / 742` rows in [SEO_ENTITY_CONSISTENCY_REPORT.csv](file:///f:/Chandansite/SEO_ENTITY_CONSISTENCY_REPORT.csv) report `0` critical entity contradictions (`address_ok`, `phone_ok`, `advocate_ok`, `court_hierarchy_ok`, `schema_ok`, `hreflang_ok`).

---

## 3. External Entity Hygiene Item

- External web search identified a third-party `Justdial` profile showing PIN `424305` for Pimpalner (`Karasut Nivas, Pimpalner...`), differing from the owner-verified `424306` in [lib/office.ts](file:///f:/Chandansite/lib/office.ts). Reconciling external directory PINs and maintaining strict single-office NAP is tracked in [EXTERNAL_AUTHORITY_PLAN.md](file:///f:/Chandansite/EXTERNAL_AUTHORITY_PLAN.md) and [LOCAL_ENTITY_COMPLIANCE.md](file:///f:/Chandansite/LOCAL_ENTITY_COMPLIANCE.md).
