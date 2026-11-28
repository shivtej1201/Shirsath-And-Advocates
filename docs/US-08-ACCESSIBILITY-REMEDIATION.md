# US-08 Accessibility & UX Remediation Log

All defects identified during component review and live `@axe-core/playwright` scanning were resolved without altering the site's visual palette, routing architecture, SEO/entity behavior, or runtime performance budgets.

---

## Remediated Issues

1. **Form Control Focus Indicator Suppression & Placeholder Contrast (`components/contact/ContactForm.tsx`)**
   - **Finding:** Six form controls (`#contact-name`, `#contact-email`, `#contact-phone`, `#contact-preferred-language`, `#contact-subject`, `#contact-message`) applied Tailwind `focus:outline-none`, overriding the base `:focus-visible` indicator due to higher CSS layer specificity, and used `placeholder:text-muted/70` (`< 4.5:1` contrast).
   - **Fix:** Extracted shared `inputControlClasses`, `selectControlClasses`, and `textareaControlClasses` helpers replacing `focus:outline-none` with crisp `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold focus:border-charcoal focus:bg-white`, strengthened borders to `border-charcoal/30`, updated placeholders to `placeholder:text-muted`, and added `aria-busy={isSubmitting}` on `<form>`.

2. **Invalid Nested `<div>` Markup Inside Description Lists (`<dl>`)**
   - **Finding:** `@axe-core/playwright` flagged `serious` `definition-list` and `dlitem` WCAG 1.3.1 violations on [`components/contact/ContactDetails.tsx`](../components/contact/ContactDetails.tsx), [`components/contact/QuickContactModal.tsx`](../components/contact/QuickContactModal.tsx), and [`app/[locale]/office/page.tsx`](../app/[locale]/office/page.tsx) where decorative `<Icon>` siblings wrapped `<dt>`/`<dd>` in an extra `<div>`, alongside an empty divider `<div>` inside `<dl>` in [`components/home/Hero.tsx`](../components/home/Hero.tsx).
   - **Fix:** Refactored each item wrapper to direct `div > dt + dd` containing `<Icon aria-hidden="true">` inside `<dt>` while preserving horizontal text alignment, and replaced the bare separator `<div>` in `Hero.tsx` with border spacing on the item wrapper.

3. **Background Assistive-Tech Isolation in Modals & Mobile Drawer (`components/contact/QuickContactModal.tsx`, `components/layout/MobileMenu.tsx`, `components/layout/Header.tsx`)**
   - **Finding:** `QuickContactModal` trapped keyboard `Tab` events but did not apply `inert` and `aria-hidden="true"` to background landmarks (`header`, `#main-content`, `footer`, `[data-quick-contact="true"]`), and `MobileMenu` omitted header brand links from its `inert` backdrop set.
   - **Fix:** Added synchronized `inert` / `aria-hidden` management in `QuickContactModal` (restoring `inert` attributes before returning focus to the trigger button), marked `[data-header-brand="true"]` inert while `MobileMenu` is open, and added iOS safe-area bottom padding in the drawer container.

4. **Navigation Landmark Disambiguation (`components/layout/Header.tsx`, `components/layout/MobileMenu.tsx`, `components/layout/Footer.tsx`)**
   - **Finding:** Desktop and mobile navigation regions shared identical `aria-label={brandName}` attributes, and footer navigation/language links lacked landmark/group semantics.
   - **Fix:** Gave desktop primary `<nav>`, mobile drawer `<nav>`, and footer `<nav>` distinct localized `aria-label` values and wrapped footer language switch links in `role="group"`.

5. **Skip Link Target Focusability & Root 404 Accessibility (`app/[locale]/layout.tsx`, `components/layout/Header.tsx`, `app/global-not-found.tsx`)**
   - **Finding:** `<main id="main-content">` lacked `tabIndex={-1}` for reliable cross-browser skip-link focus transfer, skip link lacked `min-h-[44px]`, and root `global-not-found.tsx` lacked skip navigation and a `role="group"` language wrapper.
   - **Fix:** Added `tabIndex={-1}` on `<main id="main-content">`, `focus:min-h-[44px]` + visible border on the skip link, skip navigation in `global-not-found.tsx`, and strengthened footer/hero small dark-surface muted opacity classes (`/60` → `/75`, `/65` → `/75`, `/70` → `/80`).

6. **District Coverage Aside Heading Structure (`app/[locale]/areas-served/[district]/page.tsx`)**
   - **Finding:** Aside card rendered `<h3>` without a scoped `<section>` `<h2>` heading matching `PracticeLocationPage`.
   - **Fix:** Wrapped `AdvocateCoverageCard` inside `<section aria-labelledby="district-advocate-heading">` with a screen-reader `<h2 id="district-advocate-heading" className="sr-only">`.
