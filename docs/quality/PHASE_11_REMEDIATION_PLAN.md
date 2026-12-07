# Phase 11 — Full Website Remediation & Quality Closure Plan

**Project:** Shirsath & Associates (`Shirsath-And-Associates`)  
**Baseline Audited Commit:** `main` @ `5df9e2a` (Phase 10 Final Quality Certification — clean working tree prior to Phase 11 edits)  
**Baseline Prior Deliverables Reviewed:**
- Phase 10 Issue Register (`docs/quality/PHASE_10_ISSUE_REGISTER.csv`), Remediation Backlog (`docs/quality/PHASE_10_REMEDIATION_BACKLOG.csv`), and all `11` Phase 10 department audit & certification reports (`docs/quality/PHASE_10_*.md`)
- Phase 9.1 Live Environment Activation Report (`docs/seo/PHASE9_1_LIVE_ACTIVATION_REPORT.md`)
- Phase 9.2 Bilingual Expansion Validation Report (`docs/seo/PHASE_9_2_VALIDATION_REPORT.md`) & Approval Register (`docs/seo/PHASE_9_2_CONTENT_APPROVAL_REGISTER.csv`)

---

## 1. Complete Issue Traceability & Prioritized Execution Map (`12 / 12` Issues Preserved)

No Phase 10 issue was dropped, merged silently, or downgraded. Every issue maps to an explicit Phase 11 execution disposition respecting mandatory approval and security boundaries:

| Issue ID | Priority | Department | Phase 10 State | Phase 11 Execution Plan & Approval Boundary |
|---|---|---|---|---|
| **`P10-SEC-001`** | `P0 — Critical` | Security / DevOps | `OPEN_BLOCKER` | Cannot fabricate `SUPABASE_SERVICE_ROLE_KEY` or run remote SQL migrations `001`–`005` without owner credentials & PITR backup check -> Verify local fail-closed behavior (`503`) and record under `BLOCKED_EXTERNAL_DEPENDENCY`. |
| **`P10-PMO-001`** | `P0 — Critical` | Legal Content / Bilingual / PMO | `OPEN_APPROVAL_GATE` | `16` items in `PHASE_9_2_CONTENT_APPROVAL_REGISTER.csv` (`2` EN/MR drafts, `6` enrichments, `5` scope holds, `3` sub-locations) remain safely prepared off-sitemap (`742` live URLs untouched) -> Mark `FIXED_PENDING_APPROVAL` (`NEEDS_ADVOCATE_APPROVAL` + `NEEDS_OWNER_APPROVAL`). |
| **`P10-OPS-001`** | `P1 — High` | DevOps / Technical SEO / Performance | `OPEN_BLOCKER` | Cannot fabricate `CRON_SECRET`, `SEO_TOKEN_ENCRYPTION_KEY`, GSC/Bing keys, production DNS, or CrUX field data -> Verify fail-closed cron/provider tests + local Lighthouse lab checks, and record under `BLOCKED_EXTERNAL_DEPENDENCY`. |
| **`P10-OPS-002`** | `P1 — High` | DevOps / QA Automation | `DOCUMENTED_MITIGATION` | **Fix root causes in code first:** (1) `proxy.ts` anchors `NextResponse.rewrite(...)` to `request.url` (`new URL(rewritePathname + search, request.url)`) instead of `request.nextUrl.clone()` (fixing Next 16 `NextURL` loopback `127.0.0.1` -> `localhost` mismatch causing `308` loops with `-H 127.0.0.1` + `skipProxyUrlNormalize: true`); (2) `playwright.config.ts` ensures `NO_PROXY=127.0.0.1,localhost` and checks `${BASE_URL}/api/health` cleanly -> Add unit regression + run standalone Playwright suite (`FIXED_AND_RETESTED`). |
| **`P10-SEC-002`** | `P2 — Medium` | Security / UI-UX | `REMEDIATED_VERIFIED` | Add permanent unit (`tests/unit/security-hardening.test.ts`) + Playwright (`tests/e2e/accessibility.spec.ts`) regression guards asserting `/admin/login` never renders env key names or raw markdown backticks -> Re-verify & close (`FIXED_AND_RETESTED`). |
| **`P10-PERF-001`** | `P2 — Medium` | Frontend Performance | `REMEDIATED_VERIFIED` | Add permanent guard in `tests/unit/performance-budget.test.ts` barring `@/content` imports in `components/common/NotFoundView.tsx`, build, and measure Google Lighthouse (`FIXED_AND_RETESTED`). |
| **`P10-A11Y-001`** | `P2 — Medium` | Accessibility / UI-UX | `REMEDIATED_VERIFIED` | Add permanent mobile Playwright assertions in `tests/e2e/accessibility.spec.ts` verifying `/mr` district links (`>= 44×44 px`) and Hero CTA vs Floating Call non-overlap + re-run 743-route Axe (`FIXED_AND_RETESTED`). |
| **`P10-ARCH-001`** | `P2 — Medium` | Frontend Architecture | `REMEDIATED_VERIFIED` | Add permanent unit assertion in `tests/unit/performance-budget.test.ts` confirming zero-client-JS Server Component `app/admin/seo/loading.tsx` with `role="status"` and `aria-busy="true"` (`FIXED_AND_RETESTED`). |
| **`P10-ARCH-002`** | `P2 — Medium` | Architecture / Dependency Hygiene | `BACKLOG_SAFE_CLEANUP` | Uninstall unused prohibited `"framer-motion"` from `package.json`, run non-breaking `npm audit fix` (`minimatch 11.0.9 -> 11.0.11` => `0` vulnerabilities), and add regression assertion in `tests/unit/performance-budget.test.ts` (`FIXED_AND_RETESTED`). |
| **`P10-UX-001`** | `P3 — Low` | UI/UX / Bilingual | `BACKLOG_POLISH` | After all actionable P1/P2 fixes: strengthen `768px` tablet `.hero-emblem-visual` left dark scrim (`app/globals.css`), add `loading="eager"` on already-cached `Footer` logo (`components/layout/Footer.tsx`), re-verify updated tablet screenshot + `img.complete === true`; keep WCAG 2.5.8 exempt inline prose link style (`FIXED_AND_RETESTED`). |
| **`P10-SEC-003`** | `P3 — Low` | Security / Architecture | `BACKLOG_POST_LAUNCH` | Add bounded hex/digit `normalizeIpToken` validation (`<= 64` chars) in `lib/rate-limit.ts` + regression unit test (`security-hardening.test.ts`); document why external Redis & dynamic CSP nonces (breaking 742-page static SSG) stay `ACCEPTED_RISK_WITH_REASON` pre-launch without unapproved infrastructure migration. |
| **`P10-LEGAL-001`** | `P3 — Low` | Legal & Office Content | `OPEN_OWNER_ACTION` | Preserve owner-verified `en.office` copy & `office.verificationNotice` intact (`advocate-mapping.test.ts`); record proposed label improvement (`"Enquiry Availability (Phone/WhatsApp): 24/7"`) + manual Justdial PIN update (`424305 -> 424306`) under `BLOCKED_EXTERNAL_DEPENDENCY` (`NEEDS_OWNER_APPROVAL`). |

---

## 2. Execution Order & Verification Gates
1. **Priority 1 (`P10-OPS-002`):** Root-cause fix in `proxy.ts` + `playwright.config.ts` -> build & probe `-H 127.0.0.1` -> standalone Playwright verification.
2. **Priority 2 (`P10-ARCH-002` + Permanent Regression Suite):** Remove unused `framer-motion`, fix transitive `minimatch` via `npm audit fix`, add Vitest & Playwright regression checks for `P10-OPS-002`, `P10-SEC-002`, `P10-PERF-001`, `P10-A11Y-001`, `P10-ARCH-001`, `P10-ARCH-002`.
3. **Priority 3 (`P10-UX-001`, `P10-SEC-003`):** Tablet `768px` hero scrim polish (`app/globals.css`), eager cached Footer logo (`components/layout/Footer.tsx`), and bounded header IP sanitization (`lib/rate-limit.ts`).
4. **Full Re-Verification Gate:** Re-run `typecheck`, `lint`, full `vitest` suite, Webpack production build (`780` routes), all `6` SEO/hierarchy/mapping/compliance audits, full standalone Playwright E2E (`118` tests), `743`-route Axe WCAG 2.2 AA audit, updated screenshot inspection, and real Google Lighthouse (`12.8.2`) measurements.
