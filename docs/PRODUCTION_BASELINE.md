# Production Baseline — Shirsath & Associates (`Phase 0 Freeze`)

- **Repository:** `Shirsath-And-Advocates` (`main`)
- **Baseline Date:** `2026-11-30`
- **Role / Positioning:** Informational professional website for **Shirsath & Associates** (*"Serving Legal Needs Across Maharashtra"*) with a bilingual enquiry and communication facility (`WhatsApp`, `tel:+917887512383`, and `/api/contact`).
- **Court Hierarchy Convention (Frozen):** **Taluka Courts → District Courts → High Court** (`तालुका न्यायालये → जिल्हा न्यायालये → उच्च न्यायालय`), preserving approved Bombay High Court, Bench at Aurangabad (Chhatrapati Sambhajinagar) coverage without expanding unapproved court claims or introducing High Court mentions into Taluka/District-only pages.

---

## 1. Architecture Summary

| Layer | Implementation Details (Verified Source of Truth) |
| --- | --- |
| **Framework** | Next.js `^16.4.6` App Router (Turbopack production build `16.4.6`) |
| **Runtime UI** | React `^19.3.1` (`react-dom ^19.3.1`), Tailwind CSS `^4.3.5` |
| **Language** | TypeScript `^6.0.3` (`strict` via `tsc --noEmit`) |
| **Routing & Trailing Slash (`Phase 0`)** | Dynamic `[locale]` root segment (`en`, `mr`) with `proxy.ts` rewriting unprefixed root/paths (`/`, `/about/`, etc.) to `/en/...`, native `/mr/.../` Marathi paths, single-hop `308` canonical normalization, and `trailingSlash: true`, `skipTrailingSlashRedirect: true`, `skipProxyUrlNormalize: true` in `next.config.ts` |
| **Localization Architecture** | Full EN (`en-IN`, default at `/`) and MR (`mr-IN` under `/mr/`) parity managed via `lib/constants.ts`, `lib/utils.ts`, `content/en.ts`, `content/mr.ts`, modular location/practice/topic dictionaries, `LanguageSwitcher`, and reciprocal `hreflang` (`en-IN`, `mr-IN`, `x-default`) |
| **Metadata & SEO** | Next.js Metadata API via `lib/seo.ts` (`buildPageMetadata`, `buildNotFoundMetadata`), dynamic `app/sitemap.ts`, `app/robots.ts`, and `lib/seo-content-linter.ts` (`titleMaxLength: 65`) |
| **Structured Data (JSON-LD)** | Canonical `@id` entity graph in `lib/entities/canonical-entities.ts` & `lib/entities/entity-jsonld.ts` (`WebSite`, `Organization`, `LegalService`, `Person`, `Service`, `AdministrativeArea`, `FAQPage`, `WebPage`, `BreadcrumbList`) rendered through `components/common/JsonLd.tsx` |
| **Compliance & Access Gate** | `EntryDisclaimerGate.tsx` non-solicitation gate (`localStorage` `shirsath_disclaimer_ack_v1`), `/declaration/` (including DPDP written enquiry handling statement), withheld unverified credentials/mailboxes/portraits |
| **Contact & Communication** | Client form `components/contact/ContactForm.tsx` + React Hook Form + Zod (`lib/validation.ts`) submitting to `POST /api/contact` (`app/api/contact/route.ts`), origin validation, `16 KB` body cap, best-effort per-instance in-memory rate limit (`lib/rate-limit.ts`), Resend mail transport (`lib/email.ts`, `emails/*`), floating bottom-right Call + contextual WhatsApp (`components/contact/FloatingContact.tsx`, `lib/whatsapp.ts`) |
| **Observability & Security** | Structured logs (`lib/observability/logger.ts`), `x-request-id` tracking, `/api/health`, `/api/ready`, CSP (`default-src 'self'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, conditional HTTPS HSTS, `poweredByHeader: false` |
| **Deployment Configuration** | Targeted for Vercel/Node deployment (`VERCEL_ENV`, `VERCEL_PROJECT_PRODUCTION_URL`, `VERCEL_URL` handling in `next.config.ts` and `lib/constants.ts`); preview indexing suppressed when `VERCEL_ENV=preview` or `NEXT_PUBLIC_ALLOW_INDEXING=false` |

---

## 2. Live Route & Page Inventory (`694` Indexable Pages)

*(Note: `docs/MASTER-PAGE-INVENTORY.md` reflects an earlier historical 70-page snapshot; `lib/page-inventory.ts`, `content/approval-matrix.json`, and `app/sitemap.ts` define the current live 694-page Production Release Candidate below.)*

| Category | Route Pattern (`EN` / `MR`) | EN | MR | Total | Indexable & In Sitemap |
| --- | --- | ---: | ---: | ---: | --- |
| **Core Static Pages** (`STATIC_PAGE_PATHS`) | `/`, `/about/`, `/advocates/`, `/practice/`, `/office/`, `/contact/`, `/declaration/` & `/mr/...` | 7 | 7 | **14** | Yes (`200`) |
| **Advocate Profiles** | `/advocates/[slug]/` & `/mr/advocates/[slug]/` (`chandan-d-shirsath`, `himanshu-sonawane`, `yugandhara-gadage`) | 3 | 3 | **6** | Yes (`200`) |
| **Practice Detail Pages** | `/practice/[slug]/` & `/mr/practice/[slug]/` (6 domains) | 6 | 6 | **12** | Yes (`200`) |
| **Areas Hub** | `/areas/` & `/mr/areas/` | 1 | 1 | **2** | Yes (`200`) |
| **District Coverage Hubs** | `/areas-served/[district]/` & `/mr/areas-served/[district]/` (`dhule`, `nashik`, `pune`, `nandurbar`) | 4 | 4 | **8** | Yes (`200`) |
| **City / Taluka Location Pages** | `/areas-served/[district]/[location]/` & `/mr/areas-served/[district]/[location]/` (Dhule 4, Nandurbar 6, Nashik 15, Pune 14) | 39 | 39 | **78** | Yes (`200`) |
| **Practice × District Landing Pages** | `/[seoSlug]/` & `/mr/[seoSlug]/` (`{criminal,civil,family,property}-lawyers-in-{dhule,pune,nashik,nandurbar}`) | 16 | 16 | **32** | Yes (`200`) |
| **Service × Location Matrix Pages** | `/practice/[slug]/[location]/` & `/mr/practice/[slug]/[location]/` (6 practices × 39 locations; 0 exclusions) | 234 | 234 | **468** | Yes (`200`) |
| **Legal Resources Hub** | `/legal-resources/` & `/mr/legal-resources/` | 1 | 1 | **2** | Yes (`200`) |
| **Legal Topic Guides (Published)** | `/legal-resources/[topic]/` & `/mr/legal-resources/[topic]/` (18 approved topics; 10 withheld candidates return `404`) | 18 | 18 | **36** | Yes (`200`) |
| **Selective Topic × Location Guides** | `/legal-resources/[topic]/[location]/` & `/mr/legal-resources/[topic]/[location]/` (18 selective pairs) | 18 | 18 | **36** | Yes (`200`) |
| **Total Indexable Bilingual Pages** | **Sitemap & SEO Canonical Parity (`1:1`)** | **347** | **347** | **694** | **694 in `sitemap.xml`** |

### Non-Indexable, Redirect & System Routes
- **Withheld Candidate Topic Routes (`404`, excluded from sitemap):** `20` localized URLs (`10` withheld topics × EN/MR) verified returning HTTP `404`.
- **Legacy Permanent `308` Redirects (via `proxy.ts`, verified single-hop):**
  - Locale/format normalization: `/en/*` → `/*`, uppercase → lowercase, `//` collapse, missing trailing slash → `/.../` (`Phase 0` behavior pending Phase 1 non-slash normalization)
  - `/advocate/`, `/advocates/chandan-shirsath/` → `/advocates/chandan-d-shirsath/` (and `/mr/` equivalents)
  - `/areas-served/`, `/mr/areas-served/` → `/areas/`, `/mr/areas/`
  - `/areas-served/pune/pune-city/`, `/mr/areas-served/pune/pune-city/` → `/areas-served/pune/pune/`, `/mr/areas-served/pune/pune/`
  - `/(mr/)?practice/[slug]/pune-city/` → `/(mr/)?practice/[slug]/pune/`
- **System / API Endpoints (`5`):** `/robots.txt`, `/sitemap.xml`, `POST /api/contact`, `GET /api/health`, `GET /api/ready`.

---

## 3. Baseline Verification Results (Recorded at Freeze)

| Check / Suite | Command | Result | Observed Details |
| --- | --- | --- | --- |
| **TypeScript** | `npm run typecheck` | **PASS** | `tsc --noEmit` exited `0` |
| **ESLint** | `npm run lint` | **PASS** | `eslint .` exited `0` |
| **Unit Tests** | `npx vitest run tests/unit --maxWorkers=2` | **PASS** | `26` test files passed, `119` tests passed, `0` failed |
| **Integration Tests** | `npm run test:integration` (`tests/integration/contact-api.test.ts`) | **PASS** | `1` test file passed, `8` tests passed, `0` failed |
| **Production Build** | `npm run build` | **PASS** | `Next.js 16.4.6 (Turbopack)` exited `0`; `701` static pages generated |
| **Playwright E2E + A11y** | `npx playwright test --workers=2` | **PASS** | `65` passed, `41` viewport-conditional desktop/mobile skips (`106` total cases across suites including `accessibility.spec.ts` WCAG 2.2 AA axe-core scan, `compliance.spec.ts`, `direct-connect.spec.ts`, `entity-schema.spec.ts`, `site.spec.ts`, `team.spec.ts`, `citywise-locations.spec.ts`, `district-coverage.spec.ts`, `legal-resources.spec.ts`, `service-location-matrix.spec.ts`), `0` failed |
| **Court Hierarchy Audit** | `npm run audit:court-hierarchy` | **PASS** | `103` source files & `694` built HTML pages + JSON-LD checked; `0` violations |
| **SEO & Content Audit** | `npm run audit:seo-content` | **PASS** | `694` indexable pages, `20` withheld `404` routes, `0` duplicate titles/descriptions/H1s/fingerprints, `0` critical failures |
| **Advocate/Location Mapping** | `npm run audit:mapping` | **PASS** | `694` sitemap URLs, `11` redirects verified, `6` advocate profiles, `86` location URLs, `32` practice-district URLs, `0` failures |
| **Service × Location Matrix** | `npm run audit:service-location` | **PASS** | `468` pages (`234` EN / `234` MR), `0` duplicate fingerprints (`maxProseSimilarityEn: 0.6059`, `maxProseSimilarityMr: 0.6087`), `0` broken links, `0` responsive overflow |
| **Security & Reliability** | `node scripts/audit-us09-reliability.mjs` | **PASS** | Security headers (`CSP`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`), `/api/health`, `x-request-id`, PII log redaction, bounded timeouts, and API validation (`400`/`403`/`413`/`415`/`429`/`500`/`503`) verified; local warning for unset Resend env vars (`/api/ready` HTTP `503`) and `HTTP`-only local HSTS |
| **Compliance & Secret Scan** | `node scripts/audit-us06-compliance.mjs` | **PASS** | `694` indexable routes scanned; `0` CRITICAL/HIGH/MEDIUM/LOW violations; `3` expected `WITHHELD` owner-pending disclosure warnings |
| **Dependency Vulnerability Audit** | `npm audit` | **PASS** | `0` vulnerabilities across `516` dependencies (`53` prod, `427` dev, `105` optional, `22` peer) |

---

## 4. Frozen Production Scope

From this baseline onward, the website remains **strictly an informational professional website for Shirsath & Associates with a communication facility**.

Excluded from scope (must not be introduced):
- New unapproved practice areas or speculative SEO landing-page expansion
- Client testimonials, star ratings, rankings, superlatives (*Best Lawyer*, *Top Lawyer*, *No. 1*), guaranteed outcomes, or promotional advertising
- CMS, CRM, client login/portal, payment gateways, chatbots, or legal case-management systems
- Fabricated Bar Council enrolment numbers, academic degrees, unverified emails, physical branch claims, or reversed court-hierarchy sequences

---

## 5. Genuine Remaining Work & Production Blockers

1. **Production Environment Configuration (Deployment Blocker for Email & Canonical Host):**
   - No `.env` / `.env.local` exists locally; `RESEND_API_KEY`, `CONTACT_EMAIL`, `CONTACT_FROM_EMAIL`, and production `NEXT_PUBLIC_SITE_URL` must be configured in the hosting environment so `/api/ready` reports `200 ready` and live enquiries deliver email.
   - Optional owner variables (`NEXT_PUBLIC_GOOGLE_MAPS_URL`, `NEXT_PUBLIC_VERIFIED_SAME_AS`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_VERIFIED_OFFICE_EMAIL`) remain unset until verified owner values are supplied.
2. **Planned Phase 1 — Non-Trailing-Slash URL & Canonical Normalization:**
   - Application currently runs `trailingSlash: true` with `/.../` canonicals, internal links, redirects, and sitemap URLs; Phase 1 normalizes HTML/page canonical URLs to non-trailing-slash paths (`/about`, `/mr/about`, `/areas`, `/practice/civil-law`, keeping root `/`).
3. **Planned Phase 2 — Durable Database Enquiry, Consent & Interaction Persistence (Database Blocker Locally):**
   - Current runtime uses stateless Resend delivery (`app/api/contact/route.ts`) and per-instance in-memory rate limiting (`lib/rate-limit.ts`). No PostgreSQL / Supabase instance, credentials (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`), or local DB CLI are currently provisioned in this environment.
4. **Pending Owner Content Sign-Off (Intentional Disclosures Preserved):**
   - Bar Council enrolment particulars, associate law degrees (`Adv. Himanshu Sonawane`, `Adv. Yugandhara Gadage`), verified portraits/office photographs, and Legal Resources advocate review sign-off dates (`Pending Advocate Sign-Off Review Date`).
   - Final indexation decision if non-HQ `Service × Location` matrix combinations should later shift from `INDEXABLE` to `200_NOINDEX` in `content/approval-matrix.json`.
