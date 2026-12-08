# Phase 18 — Final Quality Assurance Report

**Project:** Shirsath & Associates (`https://shirsathassociates.in`)  
**Phase:** 18 — Database Migration Validation & Advocate Review Readiness  
**Baseline Commit:** `0a672d2` (Phase 17)  

---

## 1. Post-Final-Edit Regression Ledger

Every verification below executed strictly **after** all Phase 18 code, migration, API, UX workbench, and test changes:

| Check | Exact Observed Result | Evidence & Scope Details |
|---|---|---|
| **TypeScript (`npm run typecheck`)** | **PASS (`0` errors)** | Verified across full app, components, lib, and test suites. |
| **ESLint (`npm run lint`)** | **PASS (`0` errors, `0` warnings)** | Zero errors/warnings repository-wide. |
| **Complete Vitest Suite** | **PASS (`54 / 54` files, `256 / 256` tests passed, `0` failed, `0` skipped)** | `npx vitest run --maxWorkers=4 --testTimeout=30000`; includes `phase18-disposable-postgres.test.ts` (`1` real PG19 test), `phase18-auth-tx-security.test.ts` (`3` auth/tx/security/UX tests), `phase17-adjudication-gates.test.ts` (`5`), `phase9-production-readiness.test.ts` (`7` ordered migrations verified), and `performance-budget.test.ts` (`6`). |
| **Disposable PostgreSQL 19 Validator** | **PASS (`status: "PASS"`)** | `node scripts/test-disposable-postgres.mjs` — `7/7` ordered migrations applied, idempotent reapplication `PASS`, clean minimal DB `PASS`, `4/4` RLS tables enabled, `36/36` `anon`/`authenticated` CRUD/RPC denials, `14/14` function privilege checks, `service_role` verified, `8` FK constraints, `5/5` check constraints, `4/4` trigger immutability checks, `15/15` transactional RPC checks, `partialFailureRollbackVerified: true`, `migrationRollbackStrategyVerified: true`. |
| **Production-Origin Next.js Build** | **PASS (`781 / 781` static/SSG pages)** | `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in`, `VERCEL_ENV=production`, `npx next build --webpack`. |
| **`audit:seo-production`** | **PASS (`742` pages audited)** | `0` canonical, hreflang, sitemap, OG URL, JSON-LD, broken-link, trailing-slash, redirect, or unexpected-noindex defects. |
| **`audit:mapping`** | **PASS (`742` sitemap URLs)** | `11` redirects, `6` advocate profiles, `86` location URLs, `32` practice-district URLs, `7` Direct Connect checks, `0` failures. |
| **`audit:service-location`** | **PASS (`468` pages: `234` EN + `234` MR)** | `6` services x `39` locations, `0` orphans, `0` advocate leaks, `726` links verified, `0` overflows. |
| **`audit:court-hierarchy`** | **PASS (`222` source files, `742` HTML pages)** | Strict progression (`Taluka Courts -> District Courts -> High Court`), `0` violations. |
| **`audit:seo-content`** | **PASS (`742` indexable, `20` withheld `404`)** | `0` duplicate titles/descriptions/H1s/fingerprints, `0` critical failures. |
| **`audit-us06-compliance.mjs`** | **PASS (`742` live routes audited)** | `0` CRITICAL/HIGH/MEDIUM/LOW/INFO violations; `3` expected intentionally-withheld items only. |
| **`audit-us08-accessibility.mjs`** | **PASS (`743` routes audited)** | `0` Axe WCAG 2.2 AA violations across all accessibility dimensions. |
| **Playwright E2E (`--workers=2`)** | **PASS (`76` passed, `46` intentionally skipped, `0` failed)** | `122` total checks across `desktop-chromium` and `mobile-chromium`. |

---

## 2. Individual Skipped Playwright Tests (`46 / 46` Project-Scoped Viewport Skips)

All `46` skipped Playwright executions correspond 1:1 to explicit responsive-project deduplication (`6` mobile-only assertions skipped on `desktop-chromium`, and `40` desktop-wide or crawl assertions skipped on `mobile-chromium` where their desktop counterpart ran and passed):

### A. Skipped on `[desktop-chromium]` (`6` tests — all executed & passed on `[mobile-chromium]`)
1. `tests/e2e/accessibility.spec.ts:112` — *Mobile navigation drawer traps focus, isolates background, passes 320px/414px overflow, and restores focus* (`test.skip(!isMobile, 'Mobile drawer accessibility runs on mobile project')`)
2. `tests/e2e/accessibility.spec.ts:200` — *Phase 11 regression: Marathi district touch targets >=44px, mobile hero clears floating CTAs, and /admin/login hides internal keys* (`test.skip(!isMobile, 'Mobile touch target & hero clearance regression runs in mobile project')`)
3. `tests/e2e/direct-connect.spec.ts:177` — *Mobile Floating Call + WhatsApp and single-row clean Header render without overflow, collision, or duplicate switcher* (`test.skip(!isMobile, 'Mobile device floating controls verification')`)
4. `tests/e2e/entry-disclaimer.spec.ts:112` — *Marathi popup and mobile 320px/390px viewports render cleanly with >=44px controls and zero overflow* (`test.skip(!isMobile, 'Mobile disclaimer viewport tests run in mobile project')`)
5. `tests/e2e/seo-quick-contact.spec.ts:93` — *Marathi practice-location page and mobile Floating WhatsApp respect 44px targets and zero overflow at 320px/360px/390px* (`test.skip(!isMobile, 'Mobile Floating WhatsApp & responsive tests run in mobile project')`)
6. `tests/e2e/site.spec.ts:150` — *Test 4: Mobile header fits 320-414px EN/MR without clipping, omits contact icons, traps drawer focus, and keeps floating WhatsApp clear* (`test.skip(!isMobile, 'Mobile drawer only visible on small viewports')`)

### B. Skipped on `[mobile-chromium]` (`40` tests — all executed & passed on `[desktop-chromium]`)
7. `tests/e2e/accessibility.spec.ts:34` — *Representative EN & MR routes pass axe-core WCAG 2.2 AA scan with clean landmarks and skip link* (`test.skip(isMobile, 'Run full multi-route axe-core scan once on desktop project')`)
8. `tests/e2e/accessibility.spec.ts:68` — *Floating Call and WhatsApp controls support independent keyboard focus, aria-labels, 44px hit targets, and pass axe-core without header contact controls* (`test.skip(isMobile, 'Desktop floating contact accessibility flow')`)
9. `tests/e2e/accessibility.spec.ts:157` — *Contact forms expose visible focus, aria-invalid/describedby errors, success status, and 200% zoom resilience* (`test.skip(isMobile, 'Desktop form & zoom verification')`)
10. `tests/e2e/citywise-locations.spec.ts:113` — *Areas -> District Hub -> City/Taluka internal linking hierarchy covers all 39 locations across 4 districts cleanly* (`test.skip(isMobile, 'Desktop internal link hierarchy verification')`)
11. `tests/e2e/citywise-locations.spec.ts:146` — *Representative EN & MR city/taluka pages pass 200 status, indexability, sitemap inclusion, advocate mapping, JSON-LD, and contextual Direct Connect* (`test.skip(isMobile, 'Desktop citywise page validation')`)
12. `tests/e2e/compliance.spec.ts:10` — *Public EN & MR pages maintain factual identity, zero promotional claims, owner contact compliance, and zero unverified mailto links* (`test.skip(isMobile, 'Run compliance content check once on desktop project')`)
13. `tests/e2e/compliance.spec.ts:61` — *Advocate & Office particulars accurately reflect verified owner data without fabricated credentials or email* (`test.skip(isMobile, 'Desktop credential & office verification check')`)
14. `tests/e2e/direct-connect.spec.ts:12` — *Header omits phone/WhatsApp/Direct Connect controls and Floating Call + WhatsApp render together cleanly across EN and MR* (`test.skip(isMobile, 'Desktop header cleanliness & floating controls verification')`)
15. `tests/e2e/direct-connect.spec.ts:80` — *Floating Call + WhatsApp stay bottom-right with equal sizing, zero overflow, and Marathi localization across 320px-1440px* (`test.skip(isMobile, 'Full 9-breakpoint matrix runs once in desktop Chromium project')`)
16. `tests/e2e/district-coverage.spec.ts:10` — */areas/ and /mr/areas/ cover all four active districts with assigned advocate links* (`test.skip(isMobile, 'Desktop 4-district coverage verification')`)
17. `tests/e2e/district-coverage.spec.ts:43` — *All four District hubs emit factual LegalService, assigned advocate links/schema, and stay indexable* (`test.skip(isMobile, 'Desktop district indexation and schema governance verification')`)
18. `tests/e2e/district-coverage.spec.ts:76` — *All 16 Practice × District routes are 200 indexable with right advocate mapping while invalid doorways stay 404* (`test.skip(isMobile, 'Desktop practice-district governance verification')`)
19. `tests/e2e/entity-schema.spec.ts:10` — *EN & MR homepages resolve to unified canonical entity @ids across 3 advocates, 4 districts, and verified office details* (`test.skip(isMobile, 'Desktop entity graph verification')`)
20. `tests/e2e/entity-schema.spec.ts:61` — *Advocate, Contact, and District graphs link WebPage about/mainEntity semantically and assign the right provider* (`test.skip(isMobile, 'Desktop per-route semantic graph verification')`)
21. `tests/e2e/entry-disclaimer.spec.ts:4` — *First visit displays accessible notice in EN, validates checkbox, persists on reload, and unlocks site* (`test.skip(isMobile, 'Desktop full EN acceptance lifecycle tested in desktop project')`)
22. `tests/e2e/entry-disclaimer.spec.ts:42` — *Outdated version token does not suppress current disclaimer version* (`test.skip(isMobile, 'Versioning check runs once on desktop project')`)
23. `tests/e2e/entry-disclaimer.spec.ts:57` — *Keyboard focus remains trapped inside modal, Escape triggers decline view, and Reopen restores focus* (`test.skip(isMobile, 'Keyboard trap and Escape flow tested on desktop project')`)
24. `tests/e2e/entry-disclaimer.spec.ts:92` — *Full Declaration link is readable prior to acknowledgement without bypassing gate on home return* (`test.skip(isMobile, 'Declaration modal bypass check runs once on desktop project')`)
25. `tests/e2e/entry-disclaimer.spec.ts:160` — *Decline & Exit button displays neutral exit view in Marathi and respects reduced motion* (`test.skip(isMobile, 'Run reduced-motion and Marathi decline test on desktop')`)
26. `tests/e2e/gtm.spec.ts:23` — *loads single GTM container without console/hydration errors across EN, MR, and 404 routes* (`test.skip(isMobile, 'Run multi-route GTM container crawl once on desktop Chromium project')`)
27. `tests/e2e/gtm.spec.ts:74` — *records non-PII interaction and form events into window.dataLayer without any user PII* (`test.skip(isMobile, 'Run dataLayer PII guard test once on desktop project')`)
28. `tests/e2e/indexation-activation.spec.ts:51` — *All 78 citywise EN & MR URLs (39 locations x 2) render HTTP 200 indexable with reciprocal hreflang, LegalService JSON-LD, right advocate mapping, and sitemap parity* (`test.skip(isMobile, 'Desktop full 78-page citywise crawl')`)
29. `tests/e2e/indexation-activation.spec.ts:135` — *All four district hubs are indexable with advocate discovery, Direct Connect WhatsApp works contextually, and removed dummy routes return 404* (`test.skip(isMobile, 'Desktop discovery, WhatsApp Direct Connect, and 404 boundary test')`)
30. `tests/e2e/indexation-activation.spec.ts:202` — *Phase 13: live /sitemap.xml returns HTTP 200 XML covering all eligible EN/MR categories cleanly* (`test.skip(isMobile, 'Desktop live /sitemap.xml E2E protocol verification')`)
31. `tests/e2e/indexation-activation.spec.ts:264` — *Phase 15: live /llms.txt and /llms-full.txt serve canonical production origin cleanly* (`test.skip(isMobile, 'Desktop live /llms.txt and /llms-full.txt verification')`)
32. `tests/e2e/reliability.spec.ts:10` — *Health & Readiness APIs enforce no-store, noindex, safe payload, and request-id correlation* (`test.skip(isMobile, 'Run API reliability checks once on desktop project')`)
33. `tests/e2e/reliability.spec.ts:46` — *Contact API rejects 415, invalid JSON 400, oversized 413, and returns safe correlated responses* (`test.skip(isMobile, 'Run negative API boundary tests once on desktop')`)
34. `tests/e2e/reliability.spec.ts:86` — *Contact UI never displays false success when backend fails with 503 or 429* (`test.skip(isMobile, 'UI delivery failure state verified on desktop project')`)
35. `tests/e2e/reliability.spec.ts:120` — *API routes stay excluded from sitemap and disallowed in robots.txt* (`test.skip(isMobile, 'SEO/robots API boundary check')`)
36. `tests/e2e/seo-quick-contact.spec.ts:10` — *Verified Practice-District pages pass canonical/hreflang/JSON-LD and Header WhatsApp pre-fills contextual message without mailto* (`test.skip(isMobile, 'Desktop SEO + Header contact verification')`)
37. `tests/e2e/seo-quick-contact.spec.ts:41` — *All four districts and Practice-District routes are indexable with exact advocate mapping while unapproved taluka doorways stay 404* (`test.skip(isMobile, 'Desktop Practice-District coverage & 404 boundary verification')`)
38. `tests/e2e/service-location-matrix.spec.ts:10` — *Bidirectional internal navigation works across Practice -> District/Location -> Service × Location -> Advocate* (`test.skip(isMobile, 'Desktop matrix flow')`)
39. `tests/e2e/service-location-matrix.spec.ts:34` — *Enforces strict advocate isolation, canonical, hreflang, JSON-LD, and contextual WhatsApp prefill across all districts in EN & MR* (`test.skip(isMobile, 'Desktop EN/MR SEO & advocate verification')`)
40. `tests/e2e/site.spec.ts:120` — *Test 2 & 3: Language switching English <-> Marathi preserves unprefixed EN / /mr routes & active nav* (`test.skip(isMobile, 'Desktop language switcher tested in desktop project')`)
41. `tests/e2e/site.spec.ts:380` — *Test 8: No horizontal overflow across 320px to 1440px viewports in EN and MR* (`test.skip(isMobile, 'Full 9-breakpoint matrix runs once in desktop Chromium project')`)
42. `tests/e2e/site.spec.ts:421` — *All 40 indexable routes pass metadata, self-canonical (no /en/), reciprocal hreflang, H1, heading order, and JSON-LD* (`test.skip(isMobile, 'Run full SEO crawl once on desktop project')`)
43. `tests/e2e/site.spec.ts:567` — *Internal link crawl, sitemap.xml (approved+published only), and robots.txt are valid* (`test.skip(isMobile, 'Run link crawl once on desktop project')`)
44. `tests/e2e/team.spec.ts:10` — *Team directory (/advocates and /mr/advocates) presents all 3 advocates without placeholder slots or dummy names* (`test.skip(isMobile, 'Desktop team directory verification')`)
45. `tests/e2e/team.spec.ts:73` — *Removed dummy advocate profile paths (/advocates/john..modi EN & MR) strictly return 404 and stay out of sitemap* (`test.skip(isMobile, 'Dummy advocate route removal verification')`)
46. `tests/e2e/team.spec.ts:93` — *Legacy /advocate and /advocates/chandan-shirsath paths redirect 1-hop 308 to /advocates/chandan-d-shirsath and invalid profile slugs return 404* (`test.skip(isMobile, 'Redirect & 404 verification runs once on desktop project')`)
