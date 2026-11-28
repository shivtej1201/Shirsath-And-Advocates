# US-07 Entity Source of Truth & Knowledge-Graph Architecture

**Primary Governance Principle:** *Entity accuracy beats entity expansion.*  
All machine-readable JSON-LD entities consume the existing single sources of truth (`content/approval-matrix.json`, `lib/constants.ts`, `content/en.ts`, `content/mr.ts`, `lib/location-directory.ts`, `lib/practice-directory.ts`, `lib/advocate-directory.ts`, `lib/contact-directory.ts`) via [`lib/entities/canonical-entities.ts`](../lib/entities/canonical-entities.ts).

---

## 1. Entity Schema Modeling Decisions

| Canonical Concept | Schema.org Type | Canonical `@id` Pattern | Why Selected & Boundary Rules |
| :--- | :--- | :--- | :--- |
| **Website** | `WebSite` | `{origin}/#website` | Unified bilingual site container (`inLanguage: ["en-IN", "mr-IN"]`), anchored to root `/` with `publisher -> #organization`. |
| **Chambers / Firm** | `Organization` | `{origin}/#organization` | Represents `Shirsath & Advocates` / `शिरसाठ अँड अ‍ॅडव्होकेट्स` as a unified legal practice chamber rather than inventing a corporate structure. |
| **Principal Advocate** | `Person` | `{origin}/#principal-advocate` | Represents `Adv. Chandan D. Shirsath` / `अ‍ॅड. चंदन डी. शिरसाठ` with `worksFor -> #organization`, verified `knowsAbout` (6 practices), and Dhule `workLocation`. Omits pending enrolment/Bar Council/qualifications. |
| **Legal Practice Scope** | `LegalService` | `{origin}/#legal-service` | Connects the chamber (`parentOrganization`) and Principal Advocate (`provider`) strictly to approved practice domains and **Dhule-only** `areaServed`. Excluded from non-indexable regional pages. |
| **Practice Service** | `Service` / `LegalService` | `{pageUrl}#service` | Individual `/practice/[slug]/` routes emit `Service`; approved Dhule Practice+Location routes emit `LegalService` referencing `#organization` & `#principal-advocate`. |
| **Verified District** | `AdministrativeArea` | `{origin}/#place-dhule` | Strictly generated only for `dhule` (`isIndexable === true`). Emits city/state/country only; street/postal code remain omitted while pending. |
| **WebPage** | `WebPage` | `{canonicalUrl}#webpage` | Links every route via `isPartOf -> #website`, localized `inLanguage` (`en-IN` / `mr-IN`), `breadcrumb -> #breadcrumb`, and contextually scoped `about` / `mainEntity`. |
| **Navigation Trail** | `BreadcrumbList` | `{canonicalUrl}#breadcrumb` | Matches visible navigation order `1..N` with canonical self-origin URLs and zero `/en/` prefixes. |
| **Written Contact Point** | `ContactPoint` | `{contactUrl}#contact-point` | Emits written enquiry URL channel (`/contact/` or `/mr/contact/`) only; omits `telephone` and `email` while unverified. |

---

## 2. Knowledge-Graph Consistency Matrix

| Entity | Authoritative Source | Visible | JSON-LD | Metadata | Canonical | Consistent |
| :--- | :--- |---:|---:|---:|---:|---:|
| **Principal Advocate** | `content/{en,mr}.ts`, `approval-matrix.json` | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Legal Chamber (`Shirsath & Advocates`)** | `lib/constants.ts`, `content/{en,mr}.ts` | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Dhule Coverage** | `approval-matrix.json`, `lib/location-directory.ts` | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Pune / Nashik / Nandurbar** | `approval-matrix.json` (`pending_review`) | Notice only (`noindex`) | Omitted (`LegalService` suppressed) | `noindex` | ✓ | ✓ |
| **Practice Areas (6 Domains)** | `lib/constants.ts`, `lib/practice-directory.ts` | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Contact Channels** | `lib/contact-directory.ts` | Written form only (`tel:`/`mailto:` suppressed) | `ContactPoint` URL only (`telephone`/`email` omitted) | Written-enquiry aligned | N/A | ✓ |
| **Official External Profiles (`sameAs`)** | Verified env allowlist (`getApprovedSameAsProfiles`) | None published | Omitted (not empty array) | N/A | N/A | ✓ |

---

## 3. Entity Name Variant Classification

| Name String | Classification | Usage / Handling |
| :--- | :--- | :--- |
| `Adv. Chandan D. Shirsath` | **Canonical** | Official English advocate name (`lib/constants.ts`, `Person`, footer, headings) |
| `अ‍ॅड. चंदन डी. शिरसाठ` | **Canonical** | Official Marathi advocate name (`lib/constants.ts`, `Person` `alternateName`/localized, footer) |
| `Shirsath & Advocates` | **Canonical** | Official English chamber name (`Organization`, `LegalService`, `WebSite`) |
| `शिरसाठ अँड अ‍ॅडव्होकेट्स` | **Canonical** | Official Marathi chamber name |
| `Shirsath & Advocates, Dhule` | **Acceptable contextual variant** | SEO titles and geographic chamber labels |
| `Chandan D. Shirsath` | **Acceptable contextual variant** | Un-prefixed biographical reference where context already notes title |
| `Advocate Chandan D. Shirsath` / `Shirsath and Advocates` | **Needs correction** | Blocked from JSON-LD and caught by `classifyEntityNameVariant` (none present in repository) |

---

## 4. `sameAs` Governance

`getApprovedSameAsProfiles()` permits explicit HTTPS URLs from `NEXT_PUBLIC_VERIFIED_SAME_AS` only and blocks third-party aggregators/socials (`facebook.com`, `instagram.com`, `linkedin.com`, `x.com`, `twitter.com`, `youtube.com`, `justdial.com`, `indiamart.com`, `lawrato.com`, `sulekha.com`, `google.com`, `goo.gl`). Because no verified external official profile URL is approved in production data, `sameAs` is omitted entirely across all JSON-LD nodes.

---

## 5. Preserved US-06 Pending Owner Approvals

No pending item was promoted or fabricated during US-07:
1. Advocate enrolment number, Bar Council registration & qualifications — `PENDING`
2. Chamber street address, direct phone, official email & timings — `PENDING` / `NOT PROVIDED`
3. Final binding Professional Declaration text — `PENDING`
4. Advocate & chamber office photography — `PENDING` (placeholders active)
5. Pune, Nashik, Nandurbar & non-city Dhule talukas — `PENDING` (non-indexable / `404`)
