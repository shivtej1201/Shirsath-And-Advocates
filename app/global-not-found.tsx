import './globals.css';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import { en } from '@/content/en';
import { mr } from '@/content/mr';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cormorant',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: '404 — Page Not Found | Shirsath & Associates',
  description: en.notFound.description,
  robots: {
    index: false,
    follow: false,
  },
};

export default function GlobalNotFound() {
  return (
    <html lang="en-IN" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="flex min-h-screen flex-col bg-ivory font-sans text-charcoal">
        <header className="border-b border-charcoal/12 bg-ivory py-4">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:inline-flex focus:min-h-[44px] focus:items-center focus:border focus:border-gold focus:bg-charcoal focus:px-4 focus:py-2 focus:text-sm focus:text-ivory"
          >
            {en.brand.skipToContent}
          </a>
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 sm:px-8">
            <Link href="/" className="flex min-h-[44px] items-center gap-3">
              <Image
                src="/logo/shirsath-associates-logo.webp"
                alt=""
                width={44}
                height={44}
                className="h-11 w-11 border border-gold/45 bg-charcoal object-contain"
              />
              <span className="flex flex-col">
                <span className="font-serif text-lg font-semibold leading-tight text-charcoal sm:text-xl">
                  Shirsath &amp; Associates
                </span>
                <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-muted">
                  Advocates &amp; Legal Associates · Maharashtra
                </span>
              </span>
            </Link>
            <div role="group" aria-label="Language" className="flex gap-1 font-sans text-xs font-medium">
              <Link
                href="/"
                hrefLang="en-IN"
                lang="en"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 underline decoration-gold underline-offset-4"
              >
                EN
              </Link>
              <Link
                href="/mr/"
                hrefLang="mr-IN"
                lang="mr"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 underline decoration-gold underline-offset-4"
              >
                मराठी
              </Link>
            </div>
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 py-20 sm:px-8"
        >
          <div className="max-w-2xl">
            <p className="font-sans text-xs font-medium uppercase tracking-[0.22em] text-gold-accessible">
              {en.notFound.eyebrow}
            </p>
            <h1 className="mt-3 font-serif text-4xl font-medium text-charcoal sm:text-5xl">
              {en.notFound.title}
            </h1>
            <div aria-hidden="true" className="mt-5 h-px w-16 bg-gold/75" />
            <p className="mt-5 font-sans text-base leading-relaxed text-muted">
              {en.notFound.description}
            </p>
            <p className="mt-3 font-sans text-sm leading-relaxed text-muted">
              {mr.notFound.title} {mr.notFound.description}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/"
                className="inline-flex min-h-[44px] items-center border border-charcoal bg-charcoal px-6 py-2.5 font-sans text-sm font-medium text-ivory transition-colors hover:bg-charcoal/90"
              >
                {en.notFound.homeLabel}
              </Link>
              <Link
                href="/mr/"
                className="inline-flex min-h-[44px] items-center border border-charcoal/30 px-6 py-2.5 font-sans text-sm font-medium text-charcoal transition-colors hover:border-charcoal"
              >
                {mr.notFound.homeLabel}
              </Link>
            </div>
          </div>
        </main>

        <footer className="border-t border-gold/30 bg-charcoal py-6 text-ivory">
          <div className="mx-auto max-w-6xl px-5 font-sans text-xs text-ivory/80 sm:px-8">
            © {new Date().getFullYear()} Shirsath &amp; Associates · Maharashtra, India
          </div>
        </footer>
      </body>
    </html>
  );
}
