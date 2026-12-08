# Phase 21 — UI Consistency Baseline & Surface Inventory

**Repository:** `Shirsath-And-Advocates` | **Branch:** `main` | **Pushed Baseline Commit:** `113e182`  
**Audit Date:** `2026-12-08` (IST)

---

## 1. Design Documentation & Tooling Baseline

| Item | Inspected Status | Notes |
|---|---|---|
| **Git State Pre-Edit** | `main` synced cleanly at `113e182` (`origin/main: 113e182`) | Clean working tree verified before editing |
| **`PRODUCT.md` / `DESIGN.md` / Surface Briefs** | Not present in repository | Brand identity tokens live directly in `tailwind.config.ts` and `app/globals.css` |
| **Impeccable Skill / CLI** | Not installed locally (`where.exe` / plugin scan confirmed absent) | Audit and polish performed via direct Playwright pixel inspection + multi-viewport DOM audits + custom design-token consolidation |
| **Approved Visual Identity Preserved** | Charcoal (`#171717`), Ivory (`#F7F3EA`), Antique Gold (`#B08D57`), Accessible Gold (`#7D5F32`), Muted (`#6F6A62`), White (`#FFFFFF`) | Display serif `Cormorant Garamond` / `Noto Serif Devanagari`; UI sans `Inter` / `Noto Sans Devanagari` |

---

## 2. Complete Application UI Inventory

### A. Shared Component Inventory (`47` Existing Files in `components/` -> `48` With `SurfaceCard.tsx`)
- **`components/layout/` (`5`):** `Container.tsx`, `Header.tsx`, `DesktopNav.tsx`, `MobileMenu.tsx`, `Footer.tsx`
- **`components/common/` (`9` pre-edit, `10` post-edit):** `Breadcrumb.tsx`, `Button.tsx` (`Button`, `LinkButton`, `buttonClasses`), `Divider.tsx`, `EntryDisclaimerGate.tsx`, `JsonLd.tsx`, `LanguageSwitcher.tsx`, `NotFoundView.tsx`, `Section.tsx`, `SectionHeading.tsx`, plus new `SurfaceCard.tsx` (`SurfaceCard`, `NoticeCallout`, `StatusBadge`)
- **`components/home/` (`5`):** `Hero.tsx`, `IntroSection.tsx`, `PracticeOverview.tsx`, `OfficePreview.tsx`, `FaqSection.tsx`
- **`components/practice/` (`1`):** `PracticeCard.tsx`
- **`components/advocate/` (`2`):** `AdvocateProfile.tsx`, `AdvocateCoverageCard.tsx`
- **`components/contact/` (`3`):** `ContactDetails.tsx`, `ContactForm.tsx`, `FloatingContact.tsx`
- **`components/seo/` (`10`):** `DraftBilingualPreview.tsx`, `EntitySummaryAndSources.tsx` (`EntityQuickFacts`, `AuthoritativeSources`), `LegalResourcesHubPage.tsx`, `LegalTopicPage.tsx`, `LocationBreadcrumb.tsx`, `LocationJsonLd.tsx`, `PracticeLocationPage.tsx`, `ServiceLocationMatrixPage.tsx`, `ServiceLocationPage.tsx`, `TopicLocationPage.tsx`
- **`components/analytics/` (`1`):** `GoogleTagManager.tsx`
- **`components/admin/` (`11`):** `AdminCharts.tsx`, `AdminLoginClient.tsx`, `AdminShell.tsx`, `AuthorityWorkspaceClient.tsx`, `ExpansionReviewClient.tsx`, `GeoObservationsClient.tsx`, `GrowthDiffsClient.tsx`, `LegalFindingAdjudicationPanel.tsx`, `OperationsClient.tsx`, `PagesDirectoryClient.tsx`, `RecommendationsClient.tsx`

### B. Route Family Inventory
- **Public Localized Route Modules (`16` App Router page modules generating `742` canonical EN + MR URLs + `4` error/404 templates):** Home (`/` & `/mr`), About, Advocates Directory, Advocate Profile (`/advocates/[slug]`), Practice Index, Practice Detail (`/practice/[slug]`), Areas Hub, District Hub (`/areas-served/[district]`), Location Page (`/areas-served/[district]/[location]`), Practice × Location (`/practice/[slug]/[location]`), SEO Slug Guides (`/[seoSlug]`), Legal Resources Hub, Legal Topic (`/legal-resources/[topic]`), Selective Topic × Location (`/legal-resources/[topic]/[location]`), Office, Contact, Declaration, `locale/error.tsx`, `locale/not-found.tsx`, `global-error.tsx`, `global-not-found.tsx`.
- **Internal / Auth-Protected Route Modules (`13`):** `/admin/login` + `11` `/admin/seo/*` workspace pages (including `/admin/seo/drafts` & `/admin/seo/drafts/[draftId]`) + `/admin/seo/loading.tsx`.

---

## 3. Baseline Screenshot & Quantitative Matrix (`Before`)

- Captured `49` **BEFORE** screenshots across `26` representative routes (Home EN/MR, About EN/MR, Advocates, Advocate Profile EN/MR, Practice Index, Practice Detail EN/MR, Areas, District Hub, Location EN/MR, Practice-District, Service × Location EN/MR, Legal Resources EN/MR, Legal Topic EN/MR, Selective Topic-Location, Office, Contact EN/MR, Declaration, Entry Disclaimer Modal desktop/mobile, Mobile Drawer `390px`, Admin Login, `404`) and collected DOM geometry metrics across `6` viewports (`360px`, `390px`, `768px`, `1024px`, `1280px`, `1440px`):
  - **Horizontal Overflow (`overflowHits`):** `0` across audited routes.
  - **Header Single-Line Stability (`wrappedNavHits`):** `0` wrapped nav links (`81px` header across all viewports).
  - **Touch Targets `< 44px` Detected:** `5` route templates flagged small anchor/button targets (`/areas-served/dhule`: `3` at `16px` height; `/legal-resources`: `9` sample card/advocate links at `22px–24px`; `/legal-resources/property-disputes`: `3` at `24px`; `/office`: `4` at `16px`; `/admin/login`: submit button `40px` height).
  - **Mobile Visual Inspection Defect (`home-en-360.png`):** Full-width primary hero CTA extended underneath fixed bottom-right `FloatingContactControls` Call icon at `360×844`.
