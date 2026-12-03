# Shirsath & Associates — Local Entity & Google Business Profile Compliance Guide

- **Prepared:** 2026-12-03
- **Baseline Commit:** `6e99252`
- **Governing Rules:** Google Business Profile Guidelines (Service-Area & Legal Practitioner Rules) + Bar Council of India Rule 36 Non-Solicitation Standards

---

## 1. Authoritative Single-Office NAP (Single Source of Truth)

All local directory, Google Business Profile (GBP), website footer, schema, and `llms.txt` particulars MUST match [lib/office.ts](file:///f:/Chandansite/lib/office.ts):

| Field | Authoritative English Value | Authoritative Marathi Value |
|---|---|---|
| **Practice Name** | `Shirsath & Associates` | `शिरसाठ अँड असोसिएट्स` |
| **Principal Advocate** | `Adv. Chandan D. Shirsath` | `अ‍ॅड. चंदन डी. शिरसाठ` |
| **Official Street Address** | `Pimpalner, Tal. Sakri, Dist. Dhule 424306` | `पिंपळनेर, ता. साक्री, जि. धुळे ४२४३०६` |
| **Telephone & WhatsApp** | `+91 7887512383` (`7887512383`) | `+91 7887512383` |
| **Office Hours** | `08:00 AM – 7:00 PM, All days` | `सकाळी ०८:०० ते सायंकाळी ०७:००, सर्व दिवस` |
| **Enquiry Availability** | `24/7` (written form, phone, WhatsApp; consultations by prior appointment) | `२४/७` (पूर्वनियोजित वेळेनुसार भेट) |
| **Standalone Branch Offices** | **None (`false`)** | **कोणतीही स्वतंत्र शाखा नाही** |

---

## 2. Google Business Profile Eligibility & Structure

### Eligible Profile (1 Primary Profile Only)
- **Entity Type:** Single Main Law Office at `Pimpalner, Tal. Sakri, Dist. Dhule 424306, Maharashtra, India`.
- **Primary Category:** `Law firm` or `Legal services` (strictly factual, zero promotional modifiers in business name — NEVER `"Shirsath & Associates - Best Criminal Lawyer Dhule"`).
- **Secondary Categories:** `Criminal justice attorney`, `Real estate attorney`, `Family law attorney`, `Civil law attorney`.
- **Website Link:** Canonical final custom HTTPS domain once attached (`https://<FINAL-DOMAIN>` — **never** `https://shirsath-and-advocates.vercel.app` or `http://localhost:3000`).
- **Service Areas Declared on the Single Profile:**
  - **Tier 1:** Dhule District (`Dhule`, `Sakri`, `Shirpur`, `Shindkheda`) & Nandurbar District (`Nandurbar`, `Shahada`, `Taloda`, `Navapur`, `Akkalkuwa`, `Akrani`)
  - **Tier 2:** Nashik District (`Nashik`, `Malegaon`, `Sinnar`, `Niphad`, `Yeola`, `Nandgaon`, `Chandwad`, `Deola`, `Baglan`, `Kalwan`, `Dindori`, `Peth`, `Surgana`, `Igatpuri`, `Trimbakeshwar`)
  - **Tier 3:** Pune District (`Pune`, `Haveli`, `Maval`, `Mulshi`, `Shirur`, `Baramati`, `Daund`, `Indapur`, `Bhor`, `Velhe`, `Purandar`, `Khed`, `Junnar`, `Ambegaon`)

---

## 3. Strictly Prohibited Local SEO / GBP Actions

1. **DO NOT** create separate physical Google Business Profiles for Dhule City, Nandurbar, Shahada, Nashik, Pune, or Chhatrapati Sambhajinagar (Aurangabad High Court) unless an actual staffed physical office is opened and verified with signage and lease/utility proof.
2. **DO NOT** list the Bombay High Court, Bench at Aurangabad as a firm street address.
3. **DO NOT** fabricate testimonials, 5-star review campaigns, or paid review exchanges (violates both Google GBP spam policy and BCI Rule 36).
4. **DO NOT** stuff practice keywords or city lists into the GBP Business Name field.

---

## 4. Open External Consistency Action Item Observed & Investigated (2026-12-03/04)

- Live web check on `2026-12-03` detected an existing third-party `Justdial` listing for `Adv. Chandan D. Shirsath (Shirsath & Associates)` showing PIN **`424305`** (`Karasut Nivas, Pimpalner... 424305`), while the owner-verified office record in [lib/office.ts](file:///f:/Chandansite/lib/office.ts) is **`424306`**.
- **Postal PIN Investigation Result (Verified `2026-12-04`):** India Post records for Sakri Taluka, Dhule District show:
  - **`424306`** → **Pimpalner** (`Pimpalner Sub Office`, Sakri Taluka, Dhule).
  - **`424305`** → neighboring **Nizampur / Amkhel / Bhamer / Akhade** villages in Sakri Taluka, Dhule.
- **Conclusion & Action Required:** **`424306` is the accurate Pimpalner office PIN**. Do **not** alter `lib/office.ts` (`424306`). Instead, only when authorized by the office owner, correct the third-party `Justdial` directory entry from `424305` to `424306` prior to Google Business Profile verification so external citations agree 100% with on-site `PostalAddress` JSON-LD.
