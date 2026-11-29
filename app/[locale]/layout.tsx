import '../globals.css';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import {
  Cormorant_Garamond,
  Inter,
  Noto_Sans_Devanagari,
  Noto_Serif_Devanagari,
} from 'next/font/google';
import type { ReactNode } from 'react';
import { getContent } from '@/content';
import { LOCALES, getSiteUrl } from '@/lib/constants';
import { getDirectConnectConfig } from '@/lib/contact-directory';
import { isValidLocale } from '@/lib/utils';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { EntryDisclaimerGate } from '@/components/common/EntryDisclaimerGate';
import { DirectConnect } from '@/components/contact/DirectConnect';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal'],
  variable: '--font-cormorant',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-inter',
  display: 'swap',
});

const notoSerifDevanagari = Noto_Serif_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '500', '600'],
  variable: '--font-devanagari-serif',
  display: 'swap',
});

const notoSansDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '500'],
  variable: '--font-devanagari-sans',
  display: 'swap',
});

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const content = getContent(locale);

  return {
    metadataBase: new URL(getSiteUrl()),
    title: content.seo.defaultTitle,
    description: content.seo.defaultDescription,
    icons: {
      icon: '/favicon/favicon.svg',
      shortcut: '/favicon/favicon.svg',
      apple: '/logo/sa-monogram.svg',
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const content = getContent(locale);
  const directConnectConfig = getDirectConnectConfig(locale);
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  const fontClasses =
    locale === 'mr'
      ? `${cormorant.variable} ${inter.variable} ${notoSerifDevanagari.variable} ${notoSansDevanagari.variable}`
      : `${cormorant.variable} ${inter.variable}`;

  return (
    <html lang={content.htmlLang} className={fontClasses}>
      <body className="flex min-h-screen flex-col bg-ivory font-sans text-charcoal">
        <EntryDisclaimerGate
          locale={locale}
          organizationName={content.brand.name}
          content={content.entryDisclaimer}
        >
          <Header content={content} />
          <main id="main-content" tabIndex={-1} className="flex-1">
            {children}
          </main>
          <Footer content={content} />
          <DirectConnect
            locale={locale}
            copy={content.directConnect}
            config={directConnectConfig}
          />
        </EntryDisclaimerGate>

        {gaId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}', { anonymize_ip: true });`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
