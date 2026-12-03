# Shirsath & Associates — External Authority & Off-Site Trust Plan

- **Prepared:** 2026-12-03
- **Baseline Commit:** `6e99252` (Code baseline `d8274d3`)
- **Primary Entity:** Shirsath & Associates (`शिरसाठ अँड असोसिएट्स`), Principal Advocate **Adv. Chandan D. Shirsath** (`B.A. LL.B. | D.T.L. | LL.M.`)
- **Compliance Standard:** Bar Council of India Rule 36 (informational & professional verification only; zero bought backlinks, PBNs, automated directory blasts, paid reviews, or promotional anchors)

---

## 1. Current External Web Baseline (Observed 2026-12-03)

Live web search audit against priority Maharashtra queries showed:

1. Third-party aggregator profiles (`justdial.com`, `lawrato.com`, `freelaw.in`, `vkeel.com`) and official court directories (`*.dcourts.gov.in`) currently dominate District/Taluka SERPs across Dhule, Sakri, Nandurbar, Nashik, and Baramati.
2. Only a third-party `Justdial` listing appeared externally for `"Shirsath & Associates" OR "Chandan Shirsath"`.
3. **NAP Consistency Finding:** That `Justdial` listing displays PIN **`424305`** (`Karasut Nivas, Pimpalner... 424305`), whereas the owner-verified office address across the website is **`Pimpalner, Tal. Sakri, Dist. Dhule 424306`**. Reconciling PIN/NAP and adding `sameAs` only for owner-verified official listings is Priority 1 before external citation expansion.

---

## 2. Legitimate External Authority Targets

| Source | Authority | Relevance | Entity Consistency Requirement | Link Status | Acquisition Method | Risk |
|---|---|---|---|---|---|---|
| **Official District & Sakri Taluka Bar Association Directory** (`dhule.dcourts.gov.in` / Bar records) | High (Official Judicial / Bar) | Core Tier 1 Judicial Relevance | Exact match: `Adv. Chandan D. Shirsath`, `Shirsath & Associates`, Dhule/Sakri | Verified Practice Presence / Reference | Bar member verification & official roster confirmation | Zero (Rule 36 compliant) |
| **Bombay High Court, Bench at Aurangabad Roll / Bar Listing** | High (Constitutional Court Bar) | High Court Writ & Appellate Scope | Match: `Adv. Chandan D. Shirsath`, Bench at Aurangabad | Appearances Covered | Official advocate roll / bar membership verification | Zero |
| **Google Business Profile (Single Main Office — Pimpalner)** | High (Local Entity Grounding) | High (`Tier 1 Local Pack`) | Exact NAP: `Shirsath & Associates`, `Pimpalner, Tal. Sakri, Dist. Dhule 424306`, `+91 7887512383`, hours `08:00 AM – 7:00 PM` | Pending Owner Setup / Verification | Single verified physical office profile + Service Areas (`Dhule`, `Nandurbar`, `Nashik`, `Pune`) | Low if single main office strictly enforced; High if fake branches added |
| **Bar Council of Maharashtra & Goa / India Verified Profile (if published)** | High (Statutory Regulator) | Primary E-E-A-T Trust | Must match official Bar enrolment only when owner approves online publication | Withheld per owner preference | Owner approval of official public directory URL before adding to `NEXT_PUBLIC_VERIFIED_SAME_AS` | Zero when owner-authorized |
| **Nashik & Pune Bar Directories (Assigned Advocates)** | Medium-High | Tier 2 (`Nashik`) & Tier 3 (`Pune`) Attribution | Match: `Adv. Himanshu Sonawane` (Nashik), `Adv. Yugandhara Gadage` (Pune) | Practice Attribution Verified | Advocate confirmation of public Bar association profile URLs | Zero |
| **Existing Third-Party Directory Profile Reconciliation (`Justdial`)** | Medium (Existing Footprint) | NAP Hygiene Only | Correct PIN mismatch (`424305` vs verified `424306`) & ensure zero solicitation copy | Live (Outdated PIN Observed) | Owner record update (`NEXT_PUBLIC_VERIFIED_SAME_AS` still excludes unapproved aggregators by policy) | Low |
| **Legal Aid / Community Awareness Legal Workshops (DLSA / Academic)** | Medium-High | Regional Civic Authority | Brand attribution (`Shirsath & Associates`, factual educational notes) | Planned Post-Launch | Participation in District Legal Services Authority / educational seminars citing statutory awareness guides | Zero |

---

## 3. Prohibited Link & Authority Tactics (Strict Reject List)

- **Zero paid directory blasts** or mass submissions to unverified classified portals (`sulekha`, automated citation packages).
- **Zero PBNs, link exchanges, or exact-match anchor buying** (e.g., paid anchor text `"best criminal lawyer in Dhule"`).
- **Zero fake branch profiles** across Dhule, Nandurbar, Nashik, Pune, or Aurangabad to game local packs.
- **Zero review solicitation schemes** or incentivized client ratings; Bar Council of India Rule 36 prohibits advertising and outcome claims.

---

## 4. Schema `sameAs` Governance

`lib/entities/canonical-entities.ts` (`getApprovedSameAsProfiles`) strictly filters out social/unverified aggregators (`facebook.com`, `justdial.com`, `lawrato.com`, `sulekha.com`, etc.). Only official regulatory, institutional, or owner-verified entity URLs may populate `NEXT_PUBLIC_VERIFIED_SAME_AS` after custom-domain cutover.
