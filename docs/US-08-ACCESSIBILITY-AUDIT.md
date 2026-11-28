# US-08 Accessibility & UX Quality Audit Report

**Audit Date:** 2026-11-28  
**Project:** Shirsath & Advocates (`f:\Chandansite`, Next.js `16.4.6` App Router, EN `/` + MR `/mr/`)  
**Baseline:** WCAG 2.2 AA engineering quality baseline (project audit and remediation gate; not a formal legal compliance certification)  
**Automated Result:** `PASS` (`critical: 0`, `high: 0`, `medium: 0`, `low: 0`, `info: 0` across `40` live audited URLs)

---

## 1. Executive Summary

A full codebase inspection, deterministic static unit check ([`tests/unit/accessibility.test.ts`](../tests/unit/accessibility.test.ts)), Playwright interactive E2E accessibility verification ([`tests/e2e/accessibility.spec.ts`](../tests/e2e/accessibility.spec.ts)), and full-site `@axe-core/playwright` audit ([`scripts/audit-us08-accessibility.mjs`](../scripts/audit-us08-accessibility.mjs)) were completed across English and Marathi routes, interactive dialogs/drawers, enquiry forms, error pages, viewports (`320px`–`1440px`), `200%` / `400%` (`320px`) zoom reflow, and `prefers-reduced-motion`.

Genuine structural, keyboard-focus, and dialog-isolation gaps surfaced during testing—specifically bare `focus:outline-none` and low-contrast placeholder classes on contact form inputs, missing background `inert` / `aria-hidden` synchronization on `QuickContactModal` and header brand controls, ambiguous duplicate `<nav>` landmark labels, and nested `<div>` wrappers inside `<dl>` description lists (`definition-list` / `dlitem`)—and were cleanly resolved in [`docs/US-08-ACCESSIBILITY-REMEDIATION.md`](./US-08-ACCESSIBILITY-REMEDIATION.md).

---

## 2. Accessibility Audit Matrix (`scripts/audit-us08-accessibility.mjs`)

| Audit Area | Status | Evidence / Scope Verified |
| :--- | :---: | :--- |
| **Keyboard Navigation** | PASS | Full `Tab` / `Shift+Tab` / `Enter` / `Escape` navigation tested; Skip to Content focuses `#main-content` |
| **Visible Focus** | PASS | Global `:focus-visible` `2px` antique-gold outline active across links, buttons, controls, and form inputs |
| **Mobile Drawer** | PASS | `aria-expanded` / `aria-controls`, focus trap, `Escape` close, background `inert`, trigger focus restoration (`320px`–`414px`) |
| **Dialogs (`EntryDisclaimerGate`, `QuickContactModal`)** | PASS | `role="dialog"`, `aria-modal="true"`, `aria-labelledby`/`describedby`, full background `inert`, focus trap & restoration |
| **Forms (`ContactForm`)** | PASS | Programmatic `<label htmlFor>`, `aria-required`, `aria-invalid`, `aria-describedby`, error focus movement, `role="status"` success, `aria-busy` |
| **Images & Placeholders** | PASS | Decorative monograms use `alt=""`; portrait/office placeholders use descriptive non-generic alt text |
| **Color Contrast (AA)** | PASS | `0` `color-contrast` violations via `axe-core` + verified charcoal/ivory/gold-accessible/muted luminance unit tests |
| **Language (`en-IN` / `mr-IN`)** | PASS | Valid `html[lang]` per route, Marathi layout reflow verified (`320px`–`1440px`), switcher `hreflang`/`lang` attributes valid |
| **Touch Targets & Reflow** | PASS | Practical `>= 44×44 CSS px` interactive targets across nav, breadcrumbs, controls; zero unintended horizontal overflow across `320`–`1440px` and `200%`/`400%` zoom |
| **Reduced Motion** | PASS | `@media (prefers-reduced-motion: reduce)` neutralizes hero, drawer, modal, and transition motion (`0s`/`0.01ms`) |
| **404 / Not Found UX** | PASS | Custom localized `not-found` and `global-not-found` include skip link, clear orientation copy, and EN/MR recovery links |

---

## 3. Automated Audit Output Summary (`40` Live Pages)

- **Pages Audited:** `40` (`38` indexable EN/MR routes + `/areas-served/pune/` pending `noindex` + `/nonexistent-a11y-check/` `404`)
- **Critical:** `0`
- **High (Serious):** `0`
- **Medium (Moderate):** `0`
- **Low (Minor):** `0`
- **Info:** `0`
- **Check Flags:** `keyboard.pass: true`, `focus.pass: true`, `forms.pass: true`, `mobile.pass: true`, `zoom.pass: true`, `motion.pass: true`, `language.pass: true`, `contrast.pass: true`, `aria.pass: true`
- **Critical Failures / Warnings / Exceptions:** `[]`

---

## 4. Full Verification & Regression Gate (`task-1750`, exit code `0`)

All checks passed after the final code edit:
- **`npm run typecheck` (`tsc --noEmit`):** PASS (`0` errors)
- **`npm run lint` (`eslint .`):** PASS (`0` errors)
- **`npm run test` (`vitest run`):** `14 passed (14)` test files, `76 passed (76)` tests (`1.83s`), including `tests/unit/accessibility.test.ts` (`4` tests)
- **`npm run build` (`next build`):** Next.js `16.4.6` (Turbopack) generated `73/73` static pages cleanly
- **`npx playwright test`:** `32 passed`, `22 skipped` (desktop/mobile project-scoped specs via `isMobile`), `0 failed` (`50.4s`), including `tests/e2e/accessibility.spec.ts`
- **`npm audit --omit=dev`:** `found 0 vulnerabilities` (added only dev-time `@axe-core/playwright`)
- **US-04 Technical SEO:** PASS (`92` URLs crawled, `38` indexable, `8` `noindex`, `7` `404`, `38` sitemap URLs, `0` errors)
- **US-05 Performance:** PASS (`0` failures, `0` warnings, `0` responsive issues, `0` third-party requests; desktop LCP `124ms`–`196ms`, INP `16ms`–`24ms`, CLS `0`; mobile throttled LCP `736ms`–`1488ms`, INP `16ms`–`112ms`, CLS `0`–`0.0017`)
- **US-06 Compliance:** PASS (`CRITICAL: 0`, `HIGH: 0`, `MEDIUM: 0`, `LOW: 0`, `INFO: 0`; `5` preserved pending owner-approval warnings)
- **US-07 GEO / Entities:** PASS (`46` live audited pages, `0` errors across all metrics)
- **US-08 Accessibility:** PASS (`40` live audited pages, `critical: 0`, `high: 0`, `medium: 0`, `low: 0`)

---

## 5. Preserved Owner-Pending Approval Items

No unverified data was altered or promoted during US-08:
1. Advocate credentials (`enrolment`, `Bar Council`, `qualifications`) — `PENDING`
2. Chamber address / direct phone / official email / timings — `PENDING` / `NOT PROVIDED`
3. Final Professional Declaration wording — `PENDING`
4. Advocate portrait & office photography (labeled placeholders) — `PENDING`
5. Regional expansion (Pune, Nashik, Nandurbar, inactive talukas) — `PENDING`
