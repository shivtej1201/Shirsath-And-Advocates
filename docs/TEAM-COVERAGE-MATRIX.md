# Team Coverage Matrix — Shirsath & Associates

**Organization:** `Shirsath & Associates` (`शिरसाठ अँड असोसिएट्स`)  
**Model:** Four-to-Five Advocate Team Architecture (`AdvocateTeamMember` in `lib/advocate-directory.ts` backed by `content/approval-matrix.json`)  
**Team Directory Routes:** `/advocates/` (EN) & `/mr/advocates/` (MR)

---

## 1. Advocate Roster (5 Configured Team Slots)

| ID | Role | Display Name | Slug | Published Profile Routes | Practice Areas Assigned | Verified Districts | Qualifications / Enrolment | Status | Approved |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `adv-chandan-shirsath` | Principal Advocate | Adv. Chandan D. Shirsath | `chandan-shirsath` | `/advocates/chandan-shirsath/` \| `/mr/advocates/chandan-shirsath/` | Civil Law, Criminal Law, Family Law, Property Law, Legal Drafting, Banking & Finance | `dhule` | `pending_verification` (omitted from DOM details & schema `hasCredential`) | `published` | true |
| `adv-associate-1` | Associate Advocate | Associate Advocate (Position 2 — Pending Verification) | `null` | None (`404`) | `[]` | `[]` | Unverified & unpublished | `pending_verification` | false |
| `adv-associate-2` | Associate Advocate | Associate Advocate (Position 3 — Pending Verification) | `null` | None (`404`) | `[]` | `[]` | Unverified & unpublished | `pending_verification` | false |
| `adv-associate-3` | Associate Advocate | Associate Advocate (Position 4 — Pending Verification) | `null` | None (`404`) | `[]` | `[]` | Unverified & unpublished | `pending_verification` | false |
| `adv-additional-1` | Additional Advocate | Additional Advocate (Position 5 — Pending Verification) | `null` | None (`404`) | `[]` | `[]` | Unverified & unpublished | `pending_verification` | false |

---

## 2. Routing, Redirect & Schema Governance

- **Team Directory (`/advocates/` & `/mr/advocates/`):** Renders published profiles alongside transparent pending-verification cards for slots `2..5` without inventing names, Bar Council numbers, degrees, photographs, or profile links.
- **Individual Profile Pages (`/advocates/chandan-shirsath/` & `/mr/advocates/chandan-shirsath/`):** Statically generated via `generateStaticParams()` from `getPublishedTeamMembers()` with `dynamicParams = false`; unapproved slugs return HTTP `404` with `noindex`.
- **Legacy Single-Advocate Redirects (`proxy.ts`):**
  - `/advocate/` -> `308` -> `/advocates/chandan-shirsath/`
  - `/mr/advocate/` -> `308` -> `/mr/advocates/chandan-shirsath/`
  - `/en/advocate/` -> `308` -> `/advocates/chandan-shirsath/`
- **Knowledge-Graph Attribution (`lib/entities/`):**
  - `Organization` (`@id: .../#organization`) links published team members via `member`, rather than tying the firm strictly to a single solo practitioner.
  - Only `published` and `approved` members generate `Person` JSON-LD nodes; pending positions are excluded from schema output and `sitemap.xml`.
