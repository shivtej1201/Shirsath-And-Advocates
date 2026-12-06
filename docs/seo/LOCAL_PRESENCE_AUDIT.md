# Phase 5 — Local Presence & NAP Audit

## Single-Office & Approved NAP Truth
- **Official Firm Name:** `Shirsath & Associates`
- **Single Physical Office:** `Pimpalner, Tal. Sakri, Dist. Dhule 424306`
- **Verified Telephone:** `+91 7887512383`
- **Office Hours vs Enquiries:** `08:00 AM - 7:00 PM` (general enquiry availability `24/7`)
- **Four Districts Policy (`dhule`, `nandurbar`, `nashik`, `pune`):** Jurisdictional court coverage only — never treated as four physical street offices.

## Directory Consistency Findings (`auditNapDirectoryListing`)
Detects `pin_mismatch`, `address_mismatch`, `phone_mismatch`, `name_mismatch`, `duplicate_listing`, `website_url_mismatch`, and `false_branch_claim`.

| Platform | Observed Value | Status | Queued 10-State Human Action |
| --- | --- | --- | --- |
| Official Website (`/office`) | Pimpalner, Tal. Sakri, Dist. Dhule `424306` · `+91 7887512383` | `consistent` | Canonical baseline verified. |
| Justdial (Pimpalner listing, `2026-12-03` search observation) | Displays postal PIN `424305` | `pin_mismatch` | `EXT-NAP-JUSTDIAL-424306` (`awaiting_approval`) with before/after PIN record (`424306`). Requires owner approval prior to manual ticket submission; zero fake reviews or automated directory submissions exist. |
