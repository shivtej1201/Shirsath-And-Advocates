import { ArrowRight, MapPin } from 'lucide-react';
import type { SiteContent } from '@/lib/types';
import { localizedPath } from '@/lib/utils';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { LinkButton } from '@/components/common/Button';

interface OfficePreviewProps {
  content: SiteContent;
}

export function OfficePreview({ content }: OfficePreviewProps) {
  const { locale, home, office } = content;

  return (
    <Section surface="white">
      <div className="grid gap-10 border border-charcoal/15 bg-ivory/60 p-7 sm:p-10 lg:grid-cols-12 lg:items-center lg:p-12">
        <div className="lg:col-span-7">
          <SectionHeading
            eyebrow={home.officeEyebrow}
            title={home.officeHeading}
            description={home.officeSummary}
          />
        </div>
        <div className="flex flex-col gap-5 border-t border-charcoal/12 pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
          <div className="flex items-start gap-3">
            <MapPin aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-gold-accessible" />
            <div>
              <p className="font-serif text-lg font-medium text-charcoal">
                {office.name}
              </p>
              <p className="mt-1 font-sans text-sm text-muted">{office.location}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <LinkButton href={localizedPath(locale, 'office')} variant="primary">
              {home.officeLinkLabel}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </LinkButton>
            <LinkButton href={localizedPath(locale, 'contact')} variant="secondary">
              {home.contactLinkLabel}
            </LinkButton>
          </div>
        </div>
      </div>
    </Section>
  );
}
