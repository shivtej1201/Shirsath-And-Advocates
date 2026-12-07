# Phase 10 — Functional & Manual QA Execution Report

**Department Status:** `PASS_WITH_WARNINGS` (All public & SEO journeys verified passing cleanly against local build; authenticated Admin UI write journeys await live Supabase Auth/DB activation)

## 1. Visitor Journeys Verified (18 / 18)
1. **Homepage (`/` & `/mr`)**: Renders Disclaimer Gate cleanly (`role="dialog"`), blocks unacknowledged bypass, unlocks cleanly (`desktop`, `tablet`, `mobile`, `320px`).
2. **About (`/about` & `/mr/about`)**: Renders firm principles and navigation intact (`0` console/page errors).
3. **Advocate Directory & Profiles (`/advocates`, `/advocates/chandan-d-shirsath`, `himanshu-sonawane`, `yugandhara-gadage`)**: Complete profiles, `0` dummy profiles, `404` on legacy/invalid slugs.
4. **Practice Hubs & Detail Pages (`/practice`, `/practice/property-law`, etc.)**: Complete statutory guidance and contextual links (`200 OK`).
5. **Locations & Practice × Location (`/areas`, `/areas-served/dhule/sakri`, `/practice/criminal-law/dhule`)**: All `39` approved locations + `468` service-location pages pass `audit:service-location` with single assigned advocate.
6. **Language Switcher (`EN <-> MR`)**: Verified live Playwright round-trip `/practice/property-law` -> `/mr/practice/property-law` -> `/practice/property-law` (`switchedToMr: true, switchedBackEn: true`).
7. **Breadcrumbs & Direct URL Access / Refresh**: Verified hierarchical links + clean refresh on deep subpaths.
8. **Office, Contact, `tel:`, Contextual WhatsApp, Validation & Error States**: Verified `contact-validation-error-desktop.png` (`5` accessible `aria-invalid` fields), honeypot, contextual prefill, clean error banner on `503`/`429`.
9. **Unknown Routes & Mobile Drawer**: Verified custom `404` (`noindex, nofollow`), Esc/Tab focus trapping (`inert` background), and responsive `320px–1440px` layouts (`overflowPx: 0` across all viewports).

## 2. SEO Journeys Verified
- Full sitemap crawl (`742` URLs), canonical/hreflang reciprocity (`0` errors), structured data (`742/742`), `0` duplicate titles/descriptions, `0` broken links, `0` orphan pages, single-hop `308` legacy redirects (`11` verified + `26` SEO checks), and draft routes returning HTTP `404`.

## 3. Admin & Governance Journeys
- Unauthenticated `/admin/seo` -> `307 /admin/login` with `noindex, nofollow` & `no-store`.
- `PUT /api/seo/expansion` -> `405 METHOD_NOT_ALLOWED`; `POST /api/seo/cron/sync_inventory` -> `401`.
- Mocked unit/integration tests verify full RBAC (`401`/`403`), SHA-256 idempotent workbook sync, 5-stage workflow enforcement (`owner`-locked final gate), `12`-criteria eligibility block, and deterministic `742`-URL rollback.
- **Limitation (`P10-SEC-001`):** Live Supabase sign-in & DB CRUD in running Chromium browser remain `NOT_TESTED` / `BLOCKED` until `SUPABASE_SERVICE_ROLE_KEY` and migrations are active.

## 4. Re-Run Playwright E2E Suite Post-Remediation
- Command: `npx playwright test --workers=2` against `npx next start -p 3000`: **`73 passed`**, **`43 skipped`** (project-conditional desktop/mobile tests out of `116` entries), **`0 failed`**.
