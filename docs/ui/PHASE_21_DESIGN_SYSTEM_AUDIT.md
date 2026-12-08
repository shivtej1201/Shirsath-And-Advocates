# Phase 21 — Design System Audit & Token Architecture

**Brand Identity Preserved:** Editorial Legal Classicism — Deep Charcoal (`#171717`), Warm Parchment Ivory (`#F7F3EA`), Antique Gold (`#B08D57`), Accessible Gold (`#7D5F32`), Stone Muted (`#6F6A62`), Crisp White (`#FFFFFF`).

---

## 1. Consolidated Design Tokens (`app/globals.css` + `tailwind.config.ts`)

| Token Role | CSS Custom Property | Tailwind Utility Token | Verified Value | WCAG / Usage Contract |
|---|---|---|---|---|
| **Primary Ink** | `--color-charcoal` | `charcoal` | `#171717` | Primary headings, body text (`14.8:1` on ivory), dark surfaces |
| **Primary Ground** | `--color-ivory` | `ivory` | `#F7F3EA` | Default editorial background & alternating section ground |
| **Elevated White** | `--color-white` | `white` | `#FFFFFF` | Clean content sections, form surfaces, primary featured cards |
| **Soft Surface / Admin Ground** | `--color-ivory-soft` | `ivory-soft` | `#FAF7F2` | Subtle secondary cards, callouts, admin command-center ground |
| **Deep Parchment Frame** | `--color-ivory-deep` *(alias `sand`)* | `ivory-deep`, `sand` | `#EFE8DA` | Recessed visual frames (replaces broken undefined `bg-sand` slots), table headers, badges |
| **Decorative Accent Rule** | `--color-gold` | `gold` | `#B08D57` | `1px`/`2px` hairlines, focus rings, dark-surface eyebrows (`>= 5.3:1` on charcoal) |
| **Accessible Text Accent** | `--color-gold-accessible` | `gold-accessible` | `#7D5F32` | Light-surface eyebrows, metadata labels, external/action accents (`>= 4.6:1` on ivory & white) |
| **Secondary Body / Label** | `--color-muted` | `muted` | `#6F6A62` | Supporting descriptions, captions, metadata labels (`>= 4.8:1` on ivory & white) |
| **Editorial Radius** | `0px` (`rounded-none`) | Architectural square corners | `0px` (circles strictly for floating Call/WhatsApp FABs & step indicators) | Unified across public + preview + admin surfaces |

---

## 2. Typography & Bilingual (English / Marathi Devanagari) Standards

- **Display / Headings (`h1`–`h4`):** `Cormorant Garamond` (`400`, `500`, `600`) paired with `Noto Serif Devanagari` (`400`, `500`, `600`).
- **UI & Long-Form Body:** `Inter` paired with `Noto Sans Devanagari`; line length constrained to `max-w-[65ch]` across prose columns.
- **Marathi Devanagari Guards (`html[lang='mr-IN']` in `globals.css`):**
  - Body `line-height: 1.75` clears upper *matras* and lower *ukars*.
  - Heading `line-height: 1.28; letter-spacing: 0` avoids breaking consonant clusters or *shirorekha* headline bars.
  - `[class*='tracking-']:not(.brand-mark)` relaxed to `0.01em` in Marathi so uppercase-styled eyebrows remain naturally connected.
  - Button labels add `leading-snug` + responsive wrapping guard so Marathi labels remain centered and never clip ascenders.

---

## 3. Standardized Layout, Spacing & Surface Primitives

- **Content Container (`components/layout/Container.tsx`):** Single canonical width `max-w-6xl` with gutters `px-5 sm:px-8 lg:px-10`. *(Error/Not-Found/Global shells standardized to `max-w-6xl` + `px-5 sm:px-8 lg:px-10` matching public pages; Admin operational data workspace preserves `max-w-7xl` wide data-table viewport).*
- **Section Rhythm (`components/common/Section.tsx`):** `hero` (`pt-14 pb-16 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28`), `default` (`pt-20 pb-16 sm:pt-24 sm:pb-20 lg:pt-28 lg:pb-24`), `compact` (`py-10 sm:py-12`).
- **Shared Surface & Notice Components (`components/common/SurfaceCard.tsx` — implemented Stage B):** Consolidates card surfaces (`default`, `ivory`, `featured`, `ruled`), left-bordered editorial callouts (`NoticeCallout`), and status tags (`StatusBadge`), all forwarding standard HTML/ARIA attributes (`aria-labelledby`, `aria-label`, `role`, `id`) so every route family renders identical borders, padding (`p-5 sm:p-6`), and semantics.
