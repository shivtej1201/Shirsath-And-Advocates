# Phase 10 — Senior Bilingual English–Marathi Content Quality Audit

**Department Status:** `NEEDS_ADVOCATE_APPROVAL` (Technical & parity metrics `PASS` across all `371` EN/`371` MR pairs; newly authored Phase 9.2 drafts & enrichments await native legal advocate sign-off)

## 1. Automated & Manual Bilingual Parity Across All 742 Pages
- **1:1 Bilingual Coverage:** `371` English URLs paired reciprocally with exact `371` `/mr/*` canonical URLs via `en-IN`, `mr-IN`, and `x-default` (`audit:seo-production` `hreflangErrors: 0`).
- **Devanagari Depth & Script Integrity:** Across all `371` rendered `/mr/*` HTML pages (`phase10_deep_static_audit.py`):
  - Pages with insufficient Devanagari (`< 600` characters): **`0`** (`minWordCountMr` on matrix pages = `484` words).
  - Untranslated raw English UI label leaks (`Home`, `Practices`, `Submit Enquiry`, etc.): **`0`**.
  - Obsolete typoed Devanagari (`विकलाशी`) or Hindi script (`वकील की फीस`): **`0`** in live templates and `0` in authored drafts (`Phase 9.2` cleanly reclassified Marathi fee/woman-advocate queries to `REJECT`).
- **Language Switcher & Typography:** Interactive round-trip (`/practice/property-law` <-> `/mr/practice/property-law`) verified `PASS` in desktop Playwright run; `html[lang="mr-IN"]` cleanly loads `Noto Serif Devanagari` + `Noto Sans Devanagari` with elevated line height `1.75` preventing shirorekha/matra clipping.
- **Draft Readiness (`P9_2-DRAFT-WILLS-SUCCESSION` & `P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS`):** Full idiomatic Marathi prose (`587` & `555` words respectively, `4/4` FAQs) using authentic Maharashtra legal terminology (`मृत्युपत्र`, `वारस नोंद`, `उत्तराधिकार प्रमाणपत्र`, `फेरफार`, `विशेष विवाह अधिनियम`, `कलम ९ वैवाहिक हक्क पुनर्स्थापना`), pending Advocate final review.
