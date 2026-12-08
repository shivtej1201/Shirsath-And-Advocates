# Phase 21 — Multi-Viewport Responsive & Touch-Target Audit

**Tooling:** `phase21_visual_audit.mjs` (Playwright Chromium) across `6` viewports (`360×844`, `390×844`, `768×1024`, `1024×768`, `1280×800`, `1440×900`) covering EN, MR, dynamic/SEO routes, error/404 fallbacks, and `/admin/login`.

---

## 1. Before vs After Quantitative Matrix (`96` Route-Viewport Checks)

| Metric | Pre-Edit Baseline (`113e182`, Port `3021`) | Post-Final-Edit (`SurfaceCard.tsx` fix + Clean Build, Port `3022`) | Outcome |
|---|---|---|---|
| **Horizontal Overflow Hits (`scrollWidth > innerWidth`)** | `0` | `0` | Maintained Clean |
| **Wrapped Header Nav Items (`>` single row)** | `0` | `0` | Maintained Clean |
| **Header Bar Height (`/` & `/mr`, `360–1440px`)** | `81px` constant | `81px` constant | Locked & Consistent |
| **Sub-`44px` Interactive Touch Targets (`smallTargetCount` total)** | `152` across `5` route templates (`30` viewport hits) | `0` across all `96` audited route-viewport runs | **Fixed (`152 -> 0`)** |
| **Mobile Hero CTA Floating Control Overlap (`360px` EN/MR)** | Visual overlap under fixed Call FAB on `home-en-360.png` (`w-full`) | `0` (`w-auto max-w-full` clears fixed right FAB group) | **Verified Fixed** |

---

## 2. Remediated Sub-`44px` Touch Targets

| Route Template | Pre-Edit Deficit | Remediation Applied | Post-Edit Count |
|---|---|---|---|
| `/areas-served/dhule` (EN & MR) | `3` inline advocate links measured `16px` tall (`3` per viewport) | Applied `inline-flex min-h-[44px] items-center` (`app/[locale]/areas-served/[district]/page.tsx`) | `0` |
| `/legal-resources` (EN & MR) | `6–22` small nested topic/advocate links measured `22–24px` | Consolidated card hit area with stretched `after:absolute after:inset-0 min-h-[44px]` + `relative z-10 min-h-[44px]` links (`LegalResourcesHubPage.tsx`) | `0` |
| `/legal-resources/property-disputes` (EN & MR) | `3` links measured `24px` tall | Upgraded assigned advocate & navigation controls to `min-h-[44px]` (`LegalTopicPage.tsx`) | `0` |
| `/office` (EN & MR) | `4` inline district links measured `16px` | Enforced `min-h-[44px]` full-row link hits (`app/[locale]/office/page.tsx`) | `0` |
| `/admin/login` | Submit button measured `40px` height | Migrated onto shared `<Button size="md">` (`min-h-[44px]`, `AdminLoginClient.tsx`) | `0` |

---

## 3. Multilingual Marathi (`mr-IN`) & Mobile Verification

- Verified `html[lang='mr-IN']` line-height (`1.75` body, `1.28` headings), Devanagari letter-spacing (`0` / `0.01em`), button wrapping (`leading-snug`), and long Marathi legal compound titles across `360px`, `390px`, `768px`, and `1440px` without clipped matras/ukars, overlapping sticky controls, or horizontal scrollbars.
