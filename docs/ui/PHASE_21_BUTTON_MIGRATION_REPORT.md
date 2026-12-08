# Phase 21 — Shared Button Migration & Hierarchy Report

**Shared Primitive Architecture:** [`components/common/Button.tsx`](file:///f:/Chandansite/components/common/Button.tsx)

---

## 1. Unified API Contract

| Export | Variants | Sizes | Accessibility & Layout Contract |
|---|---|---|---|
| `Button`, `LinkButton`, `buttonClasses()` | `primary`, `secondary`, `outline`, `ghost`, `light`, `destructive` | `sm` (`min-h-[44px]`), `md` (`min-h-[44px]`), `lg` (`min-h-[48px]`), `icon` (`h-11 w-11`) | Crisp `rounded-none`, `leading-snug`, direct flex `gap-2` layout (no inner span breaking spacing), `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold`, `disabled` opacity/pointer guard, and `isLoading` + `loadingLabel` (`Loader2` spinner + `aria-busy`). |

---

## 2. Migrated Public, Fallback & Admin Surfaces

| Surface / File | Previous State | Migrated Phase 21 Implementation |
|---|---|---|
| `components/home/Hero.tsx` | Full-width mobile `w-full` primary CTA overlapping bottom-right Call FAB on `360px` | `w-auto max-w-full` `LinkButton` with `min-h-[44px]` and bottom clearance on narrow viewports |
| `components/common/EntryDisclaimerGate.tsx` | `variant="secondary"` Go Back dark-surface actions | `variant="outline"` dark-compatible border/hover contrast with `min-h-[44px]` |
| `components/contact/ContactForm.tsx` | Basic disabled label during submit | `<Button isLoading={isSubmitting} loadingLabel={fields.submitting}>` |
| `components/layout/MobileMenu.tsx` | Raw `<button>` open/close menu icons | `<Button variant="outline" size="icon">` (`44×44px`) |
| `app/[locale]/error.tsx` | Raw styled `<Link>` CTA | `<LinkButton href={homeHref} variant="outline">` |
| `app/global-not-found.tsx` | Hand-coded button utility classes | `buttonClasses({ variant: 'primary', size: 'md' })` |
| `app/[locale]/advocates/page.tsx` | Three identical heavy `primary` fills on equal peer cards | `variant={member.isPrincipal ? 'primary' : 'outline'}` hierarchy |
| `app/[locale]/office/page.tsx` | Raw map `<a>` box | `<LinkButton variant="outline" external>` (`min-h-[44px]`) |
| `LegalTopicPage.tsx`, `TopicLocationPage.tsx`, `ServiceLocationPage.tsx`, `ServiceLocationMatrixPage.tsx` | Ad-hoc boxed phone `<a>` links | `<LinkButton variant="outline" size="sm">` (`min-h-[44px]`) |
| `AdminLoginClient.tsx`, `AdminShell.tsx`, `AuthorityWorkspaceClient.tsx`, `ExpansionReviewClient.tsx`, `GeoObservationsClient.tsx`, `GrowthDiffsClient.tsx`, `LegalFindingAdjudicationPanel.tsx`, `OperationsClient.tsx`, `PagesDirectoryClient.tsx`, `RecommendationsClient.tsx`, `DraftBilingualPreview.tsx`, `app/admin/seo/drafts/page.tsx`, `app/admin/seo/queries/page.tsx` | Mixed `30px–40px` raw `<button>` and `rounded`/`rounded-md` links | Unified `<Button size="sm\|md">` and `<LinkButton size="sm">` with `min-h-[44px]` and `rounded-none` |

---

## 3. Verification Check on Residual `<button>` Elements

Static scan across `components/` and `app/` confirms `0` unmigrated rounded CTA buttons and `0` `focus:outline-none` declarations; remaining native `<button>` tags exist strictly inside `components/common/Button.tsx` (`Button` primitive), `components/home/FaqSection.tsx` (semantic accordion disclosure button), and `app/global-error.tsx` (root fallback rendered when styling bundles fail to load).
