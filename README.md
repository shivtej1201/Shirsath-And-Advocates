# Shirsath & Advocates

Informational legal-professional website for **Shirsath & Advocates**, led by Principal Advocate **Adv. Chandan D. Shirsath** in **Dhule, Maharashtra, India**.

> **Production Status:** Production deployment is pending final chamber content approval and production configuration.

---

## Project

This repository implements the V1 bilingual legal chamber website designed for factual discoverability, restrained editorial typography, accessibility, SEO hygiene, and zero-database maintenance.

## Technology Stack

- **Framework:** Next.js 16 (App Router, TypeScript)
- **UI & Styling:** React 19, Tailwind CSS v4, Lucide React, Framer Motion (`MobileMenu`)
- **Typography:** `Cormorant Garamond`, `Inter`, `Noto Serif Devanagari`, and `Noto Sans Devanagari` via `next/font/google`
- **Forms & Validation:** React Hook Form + Zod v4
- **Email Delivery:** Next.js Route Handler (`app/api/contact/route.ts`) + Resend + `@react-email/render`
- **Testing:** Vitest (unit & API integration) + Playwright (E2E, responsive, 404 & SEO crawl)

## Features

- Home, About, Principal Advocate Profile, Areas of Practice (`civil-law`, `criminal-law`, `family-law`, `property-law`, `legal-drafting`, `banking-finance`), Office, Written Enquiry Contact Page, Declaration Notice, and localized/global 404 pages
- Shared component architecture driven by typed content dictionaries ([content/en.ts](content/en.ts), [content/mr.ts](content/mr.ts))
- Content approval tracking in [content/approval-matrix.json](content/approval-matrix.json)

## Bilingual Support

- Language-prefixed routes under `/en/` (`en-IN`) and `/mr/` (`mr-IN`)
- Root `/` locale negotiation in [proxy.ts](proxy.ts)
- Reciprocal `hreflang` (`en-IN`, `mr-IN`, `x-default`) and route-preserving `EN | मराठी` switcher

## SEO Architecture

- Centralized metadata builder in [lib/seo.ts](lib/seo.ts) with self-referencing canonicals and Open Graph metadata
- Factual JSON-LD schemas (`WebSite`, `Organization`, `LegalService`, `Person`, `BreadcrumbList`)
- Programmatic [app/sitemap.ts](app/sitemap.ts) (26 indexable routes) and [app/robots.ts](app/robots.ts)
- Automatic preview indexing protection (`X-Robots-Tag: noindex, nofollow`, `<meta name="robots" content="noindex, nofollow">`, and `Disallow: /` in `robots.txt` when `VERCEL_ENV === 'preview'` or `NEXT_PUBLIC_ALLOW_INDEXING === 'false'`)

## Contact Architecture

- `React Hook Form` → client Zod validation → `POST /api/contact/` → server Zod validation → input sanitization → 16 KB payload limit → honeypot trap → sliding-window IP rate limiter → Resend admin notification + localized visitor acknowledgement ([emails/ContactAdminEmail.tsx](emails/ContactAdminEmail.tsx), [emails/ContactAcknowledgementEmail.tsx](emails/ContactAcknowledgementEmail.tsx))

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000/en/` or `http://localhost:3000/mr/`.

## Environment Variables

See [.env.example](.env.example):

```text
NEXT_PUBLIC_SITE_URL=http://localhost:3000
RESEND_API_KEY=
CONTACT_EMAIL=shirsathassociates@gmail.com
CONTACT_FROM_EMAIL=
NEXT_PUBLIC_VERIFIED_OFFICE_EMAIL=shirsathassociates@gmail.com
NEXT_PUBLIC_GA_MEASUREMENT_ID=
NEXT_PUBLIC_GOOGLE_MAPS_URL=https://www.google.com/maps/search/?api=1&query=Dhule,+Maharashtra
```

Never commit `.env` or `.env.*` secret files.

## Testing

```bash
npm run typecheck    # TypeScript compiler check
npm run lint         # ESLint check
npm run test         # Vitest unit & integration suite
npm run build        # Production Next.js build
npm audit --omit=dev # Production dependency vulnerability audit
npm run test:e2e     # Playwright E2E, responsive & SEO verification
```

## Deployment Architecture

- **Preview (Stage 18):** `Local Git → GitHub (main) → Vercel Free Preview HTTPS URL` (with indexing disabled)
- **Production (Stage 19, Future):** `GitHub → Vercel → Custom Domain → Cloudflare DNS → HTTPS → Resend Domain Verification → Google Search Console`

## Production Status & Pending Chamber Approvals

Production deployment is pending final chamber content approval and production configuration. Tracked items in [content/approval-matrix.json](content/approval-matrix.json):

- [ ] Full professional name spelling & initials (English & Marathi)
- [ ] Bar Council enrolment number, enrolment date, Bar Council, and Bar Association
- [ ] Verified qualifications, LL.M. status, and working languages
- [ ] Confirmed Dhule chamber street address, phone, email, timings, and Google Maps pin
- [ ] Approved Marathi copy & formal statutory declaration text (English & Marathi)
- [ ] Final advocate portrait, chamber photography, and final logo confirmation
- [ ] Live Resend domain verification and production Vercel environment variables
