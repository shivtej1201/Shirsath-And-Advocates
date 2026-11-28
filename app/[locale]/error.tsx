'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/common/Button';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { OPERATIONAL_EVENTS } from '@/lib/observability/errors';
import { localizedPath } from '@/lib/utils';

export default function LocaleErrorBoundary({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const pathname = usePathname() || '/';
  const isMr = pathname.startsWith('/mr');
  const homeHref = localizedPath(isMr ? 'mr' : 'en');

  useEffect(() => {
    console.error(
      JSON.stringify({
        level: 'error',
        event: OPERATIONAL_EVENTS.HTTP_REQUEST_FAILED,
        timestamp: new Date().toISOString(),
        route: pathname,
        ...(error?.digest ? { digest: error.digest } : {}),
      })
    );
  }, [error, pathname]);

  return (
    <Section surface="ivory" spacing="hero">
      <div className="max-w-2xl">
        <SectionHeading
          as="h1"
          eyebrow={isMr ? 'तात्पुरती अडचण' : 'Temporary Interruption'}
          title={isMr ? 'पृष्ठ लोड करण्यात अडचण आली' : 'Unable to Display Page'}
          description={
            isMr
              ? 'विनंती पूर्ण करताना अनपेक्षित अडचण आली. कृपया पुन्हा प्रयत्न करा किंवा मुख्य पृष्ठावर परत जा.'
              : 'An unexpected interruption occurred while rendering this page. Please retry or return to the main navigation.'
          }
        />
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Button type="button" variant="primary" onClick={() => retry()}>
            {isMr ? 'पुन्हा प्रयत्न करा' : 'Try Again'}
          </Button>
          <Link
            href={homeHref}
            className="inline-flex min-h-[44px] items-center border border-charcoal/30 px-6 py-2.5 font-sans text-sm font-medium text-charcoal transition-colors hover:border-charcoal"
          >
            {isMr ? 'मुख्य पृष्ठाकडे जा' : 'Return to Home'}
          </Link>
        </div>
      </div>
    </Section>
  );
}
