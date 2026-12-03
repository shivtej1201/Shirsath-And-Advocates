# Shirsath & Associates — Local Authority Strategy & Intent Mapping Report

- **Generated:** 2026-12-03
- **Source Modules:** [lib/seo/entity-registry.ts](file:///f:/Chandansite/lib/seo/entity-registry.ts), [lib/seo/local-intent-matrix.ts](file:///f:/Chandansite/lib/seo/local-intent-matrix.ts)
- **Machine-Readable Output:** [SEO_INTENT_PAGE_MAPPING.csv](file:///f:/Chandansite/SEO_INTENT_PAGE_MAPPING.csv) (`734` mapped intent rows; `new_page_needed = false` across all entries)

---

## 1. Tiered Geographic Prioritization Architecture

Zero thin doorway pages were added; authority concentrates across existing verified routes (`39` Taluka/City pages + `4` District Hubs + `16` Practice × District pages + `234` EN/MR Service × Location pairs = `468` localized service URLs):

| Priority Tier | Districts & Locations | Assigned Advocate | Mapped Indexable Location Pages (EN+MR) | Service × Location Pages (EN+MR) |
|---|---|---|---|---|
| **Tier 1 (Core Khandesh)** | **Dhule** (`Dhule`, `Sakri`, `Shirpur`, `Shindkheda`) & **Nandurbar** (`Nandurbar`, `Shahada`, `Taloda`, `Navapur`, `Akkalkuwa`, `Akrani`) | `Adv. Chandan D. Shirsath` | `20` | `120` |
| **Tier 2 (Nashik)** | `Nashik`, `Malegaon`, `Sinnar`, `Niphad`, `Yeola`, `Nandgaon`, `Chandwad`, `Deola`, `Baglan`, `Kalwan`, `Dindori`, `Peth`, `Surgana`, `Igatpuri`, `Trimbakeshwar` | `Adv. Himanshu Sonawane` | `30` | `180` |
| **Tier 3 (Pune)** | `Pune`, `Haveli`, `Maval`, `Mulshi`, `Shirur`, `Baramati`, `Daund`, `Indapur`, `Bhor`, `Velhe`, `Purandar`, `Khed`, `Junnar`, `Ambegaon` | `Adv. Yugandhara Gadage` | `28` | `168` |

---

## 2. Intent Consolidation Rules Applied (Phase 4 & Phase 5)

Instead of generating redundant keyword-swap pages, [lib/seo/local-intent-matrix.ts](file:///f:/Chandansite/lib/seo/local-intent-matrix.ts) maps every query class cleanly:

- **`advocate + location` & `lawyer + location`** → Consolidated strictly onto canonical `/areas-served/<district>/<location>` and `/mr/areas-served/<district>/<location>` (`IMPROVE_EXISTING` / `CONSOLIDATE_TO_CANONICAL`).
- **`criminal / civil / property / family / banking / legal-drafting + location`** → Mapped 1-to-1 to the `468` existing Service × Location URLs (`/practice/<service>/<location>`).
- **`legal consultation + location`** → Intentionally NOT expanded into `39` duplicate consultation doorway pages (`DO_NOT_CREATE_KEYWORD_SWAP`), resolving cleanly to canonical `/practice/legal-consultation` alongside the location's main correspondence block.
- **`high court + district/city`** → Intentionally kept `NOINDEX` at city granularity (`43` withheld/noindex matrix rows verified in [PRACTICE_LOCATION_ELIGIBILITY_MATRIX.csv](file:///f:/Chandansite/PRACTICE_LOCATION_ELIGIBILITY_MATRIX.csv)), consolidating appellate/writ authority onto `/practice/high-court-matters` and `/mr/practice/high-court-matters` strictly for **Bombay High Court, Bench at Aurangabad (Chhatrapati Sambhajinagar)**.

---

## 3. Non-Branch Office & Local Compliance Posture

- Only `Pimpalner, Tal. Sakri, Dist. Dhule 424306` is represented as a physical office location (`hasStandaloneBranchOfficesOutsideMainOffice = false`).
- All 39 location pages carry explicit non-branch disclosures clarifying court appearance & practice coverage rather than physical street branches (see [LOCAL_ENTITY_COMPLIANCE.md](file:///f:/Chandansite/LOCAL_ENTITY_COMPLIANCE.md)).
