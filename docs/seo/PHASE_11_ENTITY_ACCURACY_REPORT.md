# Phase 11 — Entity & Knowledge Consistency Report

**Firm:** Shirsath & Associates (`शिरसाठ अँड असोसिएट्स`)  
**Canonical Origin:** `https://shirsath-and-advocates.vercel.app`  
**Audit Date:** 2026-12-14  
**Supporting Registers:** [`PHASE_11_LLM_CITATION_REGISTER.csv`](file:///f:/Chandansite/docs/seo/PHASE_11_LLM_CITATION_REGISTER.csv) · [`PHASE_11_AI_QUERY_BENCHMARK.csv`](file:///f:/Chandansite/docs/seo/PHASE_11_AI_QUERY_BENCHMARK.csv)

---

## 1. Five-Part Canonical Entity Disambiguation Model

Structured data (`@graph` JSON-LD across all `742` built HTML pages), visible page prose, and `llms*.txt` separate five distinct entity concepts cleanly:

1. **Firm Entity (`Organization` + `LegalService`):** `Shirsath & Associates` (`शिरसाठ अँड असोसिएट्स`) — never `"Shirsath & Advocates"`, never `"S. D. Shirsat & Associates"`, never `"Chambers"`. Verified present with `Organization` JSON-LD on **`742 / 742`** built sitemap HTML pages.
2. **Single Physical Office (`PostalAddress` + `/office`):** Strictly **one office** at `Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra 424306` (`+91 7887512383`, `shirsathassociates@gmail.com`, Office Hours `08:00 AM – 7:00 PM, All days`; Enquiry Intake `24/7` explicitly qualified as enquiry coordination only). **`0`** branch-office claims exist on any of the `742` pages.
3. **Four-District Practice Geography (`AdministrativeArea` + `39` Locations):** Covers **Dhule** (`4`), **Nandurbar** (`6`), **Nashik** (`15`), and **Pune** (`14`), plus appellate matters before the **Bombay High Court, Bench at Aurangabad (Chhatrapati Sambhajinagar)**, following `Taluka Courts -> District Courts -> High Court` hierarchy without implying local branch offices.
4. **Advocates & Deterministic Assignments (`Person` JSON-LD on `736 / 742` pages):**
   - **Adv. Chandan D. Shirsath** (Principal Advocate) — Dhule, Nandurbar (`Khandesh`), and Bombay High Court (Aurangabad Bench).
   - **Adv. Himanshu Sonawane** — Nashik District (`15` locations).
   - **Adv. Yugandhara Gadage** — Pune District (`14` locations).
5. **Approved Practice Areas (`8` Domains):** `criminal-law`, `civil-law`, `property-law`, `family-law`, `high-court-matters`, `banking-finance`, `legal-drafting`, and `legal-consultation` (`high-court-matters` and `legal-consultation` deliberately excluded from Taluka × Practice grids).

---

## 2. Live Web Entity Collision & Ambiguity Risks Found

Live `search_web` grounding probes on `2026-12-14` confirmed four external disambiguation threats while `shirsath-and-advocates.vercel.app` remains unindexed / running `b9b927b`:

| Observed Collision / Drift | Search Trigger | Impact Without Site Deployment & Directory Cleanup |
|---|---|---|
| **`S. D. Shirsat & Associates` (MG Road, Nashik)** | `"Shirsath & Associates" Nashik criminal` | Justdial surfaced an unrelated Nashik firm, obscuring Nashik counsel **Adv. Himanshu Sonawane** and Pimpalner HQ linkage. |
| **`Advocate S. R. Shirsat` (`ecourtsindia.com`)** | Hindi Bombay HC Aurangabad + Pimpalner probe | Returned wrong advocate initial & wrong taluka spelling (`साखरे` instead of `साक्री`). |
| **`Tanmay S. Shirsat / vml.in`** | `site:shirsath-and-advocates.vercel.app` | Returned unrelated surname firm because target Vercel domain had `0` indexed pages. |
| **`Justdial` Pimpalner NAP & Scope Drift** | Pimpalner HQ EN/MR & contact hours probes | Displays conflicting PINs (`424305` / `424204` vs `424306`), wrong hours (`7:00 AM` vs `08:00 AM`), prefixed firm alias, and unverified practice tags (`करविषयक कायदे` / tax law). |

---

## 3. Compliance & Boundary Controls Verified

- **Zero unsupported knowledge-panel or external profiles created:** No fake Wikipedia, Wikidata, Justdial duplicates, social handles, or multi-district Google Business Profiles were created or claimed.
- **No promotional or invented claims:** `0` client reviews, ratings, `AggregateRating`, Bar Council enrolment numbers, case win counts, or guaranteed AI recommendation claims exist in built HTML or JSON-LD (`audit-us07-geo-entities.mjs`: `unsupportedEntityClaims = 0`).
