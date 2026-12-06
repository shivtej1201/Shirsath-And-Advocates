import '../globals.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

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
    <html lang="en">
      <body className="min-h-screen bg-[#FAF9F6] font-sans text-[#171717] antialiased">
        {children}
      </body>
    </html>
  );
}
