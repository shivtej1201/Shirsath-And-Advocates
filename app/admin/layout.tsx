import '../globals.css';
import type { Metadata } from 'next';
import {
  Cormorant_Garamond,
  Inter,
  Noto_Sans_Devanagari,
  Noto_Serif_Devanagari,
} from 'next/font/google';
import type { ReactNode } from 'react';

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

export const metadata: Metadata = {
  title: 'SEO Command Center — Shirsath & Associates (Internal)',
  description: 'Private internal SEO Intelligence, Growth Engine & Digital Authority Command Center.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
  icons: {
    icon: '/favicon/favicon.svg',
  },
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${inter.variable} ${notoSerifDevanagari.variable} ${notoSansDevanagari.variable}`}
    >
      <body className="min-h-screen bg-ivory font-sans text-charcoal antialiased">
        {children}
      </body>
    </html>
  );
}
