# Phase 5 — Backlink & Statutory Source Intelligence Report

## Backlink Telemetry Honesty
Backlink link discovery (`seo_backlinks`) starts unpopulated until live external observations or authorized provider imports are recorded; zero fabricated backlink counts, domain ratings, or synthetic link metrics are displayed.

## Risk Classification & Ethical Guardrails (`assessBacklinkQuality`)
- **SSRF-Validated HTTPS URLs:** Every logged source link must validate cleanly through `validateExternalHttpsUrl`.
- **Quality Classification:**
  - `authoritative`: `.gov.in`, `.nic.in`, bar council portals, and statutory/eCourts sources without risk flags.
  - `neutral`: Standard informational mentions cleanly passing content screens.
  - `toxic_risk`: Domain, path, or sanitized anchor matching gambling, pharma spam, PBN/link-buying (`buy-links`, `link-farm`), or prohibited Bar Council guarantee promises (`100% guarantee bail win`).
- **Strictly Prohibited Actions:** `screenExternalActionEthics` permanently blocks paid link buying, link exchanges, automated directory posting, and fake reviews.

## Baseline Authoritative Reference Registry
- Bar Council of Maharashtra & Goa (`https://barcouncilmahgoa.org/`)
- District & Sessions Court, Dhule (`https://dhule.dcourts.gov.in/`)
- India Code — Ministry of Law & Justice (`https://www.indiacode.nic.in/`)
