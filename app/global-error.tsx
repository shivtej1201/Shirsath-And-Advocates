'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { OPERATIONAL_EVENTS } from '@/lib/observability/errors';

export default function GlobalError({
  error,
  retry,
}: {
  error: (Error & { digest?: string }) | unknown;
  retry: () => void;
}) {
  useEffect(() => {
    const digest =
      error && typeof error === 'object' && 'digest' in error
        ? String((error as { digest?: unknown }).digest || '')
        : '';
    console.error(
      JSON.stringify({
        level: 'error',
        event: OPERATIONAL_EVENTS.HTTP_REQUEST_FAILED,
        timestamp: new Date().toISOString(),
        route: 'global-error',
        ...(digest ? { digest } : {}),
      })
    );
  }, [error]);

  return (
    <html lang="en-IN">
      <head>
        <title>Temporary Service Interruption | Shirsath &amp; Associates</title>
      </head>
      <body className="flex min-h-screen flex-col bg-[#F7F3EA] text-[#171717] antialiased">
        <header className="border-b border-[#171717]/15 py-5">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 sm:px-8 lg:px-10">
            <Link href="/" className="font-serif text-lg font-semibold text-[#171717]">
              Shirsath &amp; Associates
            </Link>
            <div className="flex gap-2 text-xs font-medium">
              <Link href="/" lang="en" className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 underline decoration-[#B08D57] underline-offset-4">
                EN
              </Link>
              <Link href="/mr" lang="mr" className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 underline decoration-[#B08D57] underline-offset-4">
                मराठी
              </Link>
            </div>
          </div>
        </header>

        <main id="main-content" className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 py-16 sm:px-8 lg:px-10">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#7D5F32]">
            Service Notice · सेवा सूचना
          </p>
          <h1 className="mt-3 font-serif text-3xl font-medium text-[#171717] sm:text-4xl">
            We encountered a temporary interruption
          </h1>
          <div aria-hidden="true" className="mt-4 h-px w-16 bg-[#B08D57]/75" />
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#6F6A62]">
            Please try reloading the page or return to the homepage. तात्पुरत्या तांत्रिक अडचणीमुळे
            पृष्ठ लोड होऊ शकले नाही; कृपया पुन्हा प्रयत्न करा.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => retry()}
              className="inline-flex min-h-[44px] items-center justify-center rounded-none border border-[#171717] bg-[#171717] px-6 py-2.5 text-sm font-medium text-[#F7F3EA] transition-colors hover:bg-[#171717]/90 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#B08D57]"
            >
              Try Again / पुन्हा प्रयत्न करा
            </button>
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center justify-center rounded-none border border-[#171717]/30 px-6 py-2.5 text-sm font-medium text-[#171717] transition-colors hover:border-[#171717] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#B08D57]"
            >
              Return Home
            </Link>
          </div>
        </main>

        <footer className="border-t border-[#B08D57]/30 bg-[#171717] py-6 text-xs text-[#F7F3EA]/80">
          <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
            Shirsath &amp; Associates · Serving Legal Needs Across Maharashtra.
          </div>
        </footer>
      </body>
    </html>
  );
}
