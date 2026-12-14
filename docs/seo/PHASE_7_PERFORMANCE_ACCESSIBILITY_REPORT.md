# Phase 7 — Lab Performance, Asset Optimization & Accessibility Report

**Measurement Basis:** Local Chromium lab telemetry via `scripts/audit-us05-performance.mjs` (`desktop-1280` unthrottled & `mobile-390-throttled`), `scripts/audit-us08-accessibility.mjs`, and Playwright multi-viewport suite.  
**CrUX Real-User Field Core Web Vitals:** **`NOT VERIFIED`** *(External Google CrUX / PageSpeed Insights field telemetry is unavailable in this environment and cannot be inferred from local lab tests.)*

---

## 1. Static Build Payloads & Compression (`US05` Build Audit)

| Metric / Asset Layer | Observed Value | Technical Observation |
| --- | --- | --- |
| **Total Built JS Across All Chunks** | `1,426,389 B` (`~1,392.9 KB`) | Sum across client chunks in `.next/static`. Shared per-route first-load JS transfer measured **`215.9–263.2 KB`** gzipped. |
| **Largest Client Chunk** | `250,972 B` | `chunks/app/[locale]/layout-6dc46ae8fcb699ba.js` (app shell/layout + i18n navigation context). |
| **Framework & Vendor Chunks** | `241,628 B`, `218,917 B`, `203,722 B`, `132,129 B`, `126,796 B`, `112,594 B` | React/Next framework, client router, and browser polyfills. |
| **Route-Specific Contact Chunk** | `16,625 B` | `chunks/app/[locale]/contact/page-00ec7375adf2656f.js` (only loaded on `/contact`). |
| **Total Built CSS** | `79,456 B` (`~77.6 KB`) | Per-route CSS transfer measured **`12,020 B`** (`~11.7 KB`) gzipped across all `14` audited routes. |
| **Total Built Fonts** | `676,388 B` across **`18`** font files | Next/font self-hosted WOFF2 subsets (`Cormorant Garamond`, `Inter`, `Noto Serif Devanagari`). EN loads `84.6 KB` (`2` WOFF2 files); MR loads `380.6 KB` due to Devanagari Unicode glyph ranges. |
| **Gzip Compression (`Content-Encoding`)** | `gzip` on `/`, `/sitemap.xml`, `/robots.txt` | WebP logo served with `Cache-Control: public, max-age=604800, stale-while-revalidate=86400`; HTML pages carry `s-maxage=31536000`. |
| **Image Format, Dimensions & Loading** | AVIF/WebP via `next/image` | Verified `width`/`height` attributes on logo (`56x56` / `52x52`), advocate portraits (`512x640`), office frame (`614x409`); `loading="lazy"` on `/advocates` card portraits and `loading="eager"` on profile/office hero images. |

---

## 2. Desktop Lab Telemetry (`desktop-1280`, Unthrottled Chromium)

All `14` representative routes passed with **`0` horizontal overflow**, **`0` warnings**, and **`0` failures**:

| Route | Category | TTFB | FCP | LCP | CLS | INP | TBT | Transfer | JS | Fonts |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | Homepage | `6 ms` | `176 ms` | `176 ms` | `0.0001` | `24 ms` | `0 ms` | `631.3 KB` | `263.2 KB` | `84.6 KB` |
| `/mr` | Homepage (MR) | `12 ms` | `244 ms` | `244 ms` | `0.0393` | `40 ms` | `0 ms` | `960.2 KB` | `263.2 KB` | `380.6 KB` |
| `/about` | About | `6 ms` | `136 ms` | `136 ms` | `0.0001` | `16 ms` | `0 ms` | `521.2 KB` | `261.5 KB` | `84.6 KB` |
| `/advocates` | Team | `11 ms` | `180 ms` | `180 ms` | `0.0001` | `0 ms` | `0 ms` | `526.1 KB` | `262.6 KB` | `84.6 KB` |
| `/advocates/chandan-d-shirsath` | Advocate Profile | `13 ms` | `204 ms` | `204 ms` | `0.0001` | `0 ms` | `0 ms` | `543.6 KB` | `262.6 KB` | `84.6 KB` |
| `/areas-served/pune/pune` | City Location | `23 ms` | `208 ms` | `208 ms` | `0.0063` | `0 ms` | `0 ms` | `562.9 KB` | `261.5 KB` | `84.6 KB` |
| `/practice` | Practice | `12 ms` | `176 ms` | `176 ms` | `0.0001` | `0 ms` | `0 ms` | `532.8 KB` | `261.5 KB` | `84.6 KB` |
| `/practice/criminal-law` | Practice Detail | `13 ms` | `152 ms` | `152 ms` | `0.0001` | `0 ms` | `0 ms` | `563.7 KB` | `261.5 KB` | `84.6 KB` |
| `/criminal-lawyers-in-dhule` | Practice × District | `10 ms` | `184 ms` | `184 ms` | `0.0091` | `0 ms` | `0 ms` | `554.8 KB` | `261.5 KB` | `84.6 KB` |
| `/mr/criminal-lawyers-in-dhule` | Practice × District (MR) | `11 ms` | `236 ms` | `236 ms` | `0.0001` | `16 ms` | `0 ms` | `863.3 KB` | `261.5 KB` | `380.6 KB` |
| `/areas-served/dhule` | District Hub | `16 ms` | `188 ms` | `188 ms` | `0.0001` | `0 ms` | `0 ms` | `548.5 KB` | `261.5 KB` | `84.6 KB` |
| `/office` | Office | `10 ms` | `196 ms` | `196 ms` | `0.0001` | `0 ms` | `0 ms` | `529.5 KB` | `262.6 KB` | `84.6 KB` |
| `/contact` | Contact | `19 ms` | `164 ms` | `164 ms` | `0.0002` | `0 ms` | `13 ms` | `519.1 KB` | `263.2 KB` | `84.6 KB` |
| `/declaration` | Declaration | `15 ms` | `156 ms` | `156 ms` | `0.0204` | `0 ms` | `0 ms` | `516.4 KB` | `261.5 KB` | `84.6 KB` |

---

## 3. Mobile Throttled Lab Telemetry (`mobile-390-throttled`, Chromium)

All `14` throttled mobile routes passed US05 budget checks with **`0` horizontal overflow** and **`0` failures**:

| Route | TTFB | FCP | LCP | CLS | INP | TBT | Long Tasks | Transfer | Fonts |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | `100 ms` | `952 ms` | `2,328 ms` | `0` | `72 ms` | `917 ms` | `6` | `471.9 KB` | `84.6 KB` |
| `/mr` | `100 ms` | `1,332 ms` | `2,292 ms` | `0` | `72 ms` | `1,102 ms` | `5` | `777.6 KB` | `380.6 KB` |
| `/about` | `100 ms` | `772 ms` | `772 ms` | `0` | `16 ms` | `593 ms` | `3` | `428.4 KB` | `84.6 KB` |
| `/advocates` | `100 ms` | `796 ms` | `796 ms` | `0` | `16 ms` | `748 ms` | `3` | `431.0 KB` | `84.6 KB` |
| `/advocates/chandan-d-shirsath` | `100 ms` | `744 ms` | `744 ms` | `0` | `24 ms` | `834 ms` | `4` | `443.6 KB` | `84.6 KB` |
| `/areas-served/pune/pune` | `100 ms` | `844 ms` | `844 ms` | `0` | `24 ms` | `1,039 ms` | `3` | `449.0 KB` | `84.6 KB` |
| `/practice` | `100 ms` | `796 ms` | `796 ms` | `0` | `24 ms` | `831 ms` | `3` | `439.0 KB` | `84.6 KB` |
| `/practice/criminal-law` | `100 ms` | `776 ms` | `776 ms` | `0` | `32 ms` | `488 ms` | `3` | `439.3 KB` | `84.6 KB` |
| `/criminal-lawyers-in-dhule` | `100 ms` | `824 ms` | `824 ms` | `0` | `16 ms` | `669 ms` | `3` | `444.9 KB` | `84.6 KB` |
| `/mr/criminal-lawyers-in-dhule` | `100 ms` | `1,152 ms` | `1,152 ms` | `0` | `16 ms` | `661 ms` | `3` | `749.3 KB` | `380.6 KB` |
| `/areas-served/dhule` | `100 ms` | `820 ms` | `820 ms` | `0.0251` | `24 ms` | `490 ms` | `3` | `438.3 KB` | `84.6 KB` |
| `/office` | `100 ms` | `772 ms` | `772 ms` | `0` | `24 ms` | `612 ms` | `3` | `434.0 KB` | `84.6 KB` |
| `/contact` | `100 ms` | `780 ms` | `780 ms` | `0` | `16 ms` | `864 ms` | `5` | `467.6 KB` | `84.6 KB` |
| `/declaration` | `100 ms` | `788 ms` | `788 ms` | `0` | `16 ms` | `859 ms` | `3` | `422.4 KB` | `84.6 KB` |

### Lab Observations & Optimization Opportunities (Non-Blocking)
1. **Home (`/`, `/mr`) Mobile LCP vs. Leaf Routes:** Content leaves achieve mobile throttled LCP of **`744–1,152 ms`** (well below `2.5s`), whereas `/` (`2,328 ms`) and `/mr` (`2,292 ms`) approach `2.3s` due to full-viewport hero container paint and Devanagari font payload (`380.6 KB` on `/mr`). Still under the `2.5s` Good threshold in lab simulation.
2. **Throttled Mobile TBT (`488–1,102 ms`):** Hydration of the root `[locale]/layout` chunk (`250,972 B` raw) produces `3–6` throttled CPU main-thread tasks during initial boot (`INP` remains `16–72 ms`). Reducing client JS hydration scope in non-interactive layout wrappers is a viable future Phase optimization if CrUX shows mobile INP/TBT pressure after launch.

---

## 4. Accessibility & Responsive Validation

1. **`node scripts/audit-us08-accessibility.mjs` (`PASS`):**
   - `pagesAudited`: **`743`**
   - Violations by severity: `critical: 0`, `high: 0`, `medium: 0`, `low: 0`, `info: 0`, `warnings: []`, `exceptions: []`
   - Verified `true` across all 9 categories: `keyboard`, `focus`, `forms`, `mobile`, `zoom`, `motion`, `language`, `contrast`, `aria`.
2. **`.\node_modules\.bin\playwright.cmd test --workers=2 --reporter=list`:**
   - Executed post-final-edit: **`74 passed, 46 skipped` (viewport-scoped project pairs cleanly skipped by project matchers), `0 failed`**.
   - Verifies semantic landmarks, skip/nav keyboard access, language switching, form error handling, responsive mobile/tablet/desktop layout integrity, and `/admin/*` `404` / withheld `404` boundaries.
