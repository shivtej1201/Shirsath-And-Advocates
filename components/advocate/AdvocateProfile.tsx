import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { SiteContent } from '@/lib/types';
import { localizedPath } from '@/lib/utils';
import { Divider } from '@/components/common/Divider';

interface AdvocateProfileProps {
  content: SiteContent;
}

export function AdvocateProfile({ content }: AdvocateProfileProps) {
  const { locale, advocate, practice } = content;

  const credentialRows = [
    { label: advocate.enrolmentNumberLabel, value: advocate.enrolmentNumberValue },
    { label: advocate.enrolmentDateLabel, value: advocate.enrolmentDateValue },
    { label: advocate.barCouncilLabel, value: advocate.barCouncilValue },
    { label: advocate.barAssociationLabel, value: advocate.barAssociationValue },
    { label: advocate.qualificationsLabel, value: advocate.qualificationsValue },
    { label: advocate.llmStatusLabel, value: advocate.llmStatusValue },
    { label: advocate.languagesLabel, value: advocate.languagesValue },
    { label: advocate.addressLabel, value: advocate.addressValue },
  ];

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-5">
        <figure className="border border-charcoal/15 bg-white p-3">
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-charcoal">
            <Image
              src={advocate.portraitSrc}
              alt={advocate.portraitAlt}
              width={800}
              height={1000}
              priority
              className="h-full w-full object-cover"
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
          </div>
          <figcaption className="mt-3 px-1 pb-1 font-sans text-xs leading-relaxed text-muted">
            {advocate.portraitCaption}
          </figcaption>
        </figure>
      </div>

      <div className="lg:col-span-7">
        <p className="font-sans text-xs font-medium uppercase tracking-[0.22em] text-gold-accessible">
          {advocate.designation} · {advocate.chamber}
        </p>
        <h2 className="mt-2 font-serif text-3xl font-medium text-charcoal sm:text-4xl">
          {advocate.name}
        </h2>
        <p className="mt-1 font-sans text-sm text-muted">{advocate.location}</p>

        <div className="mt-6 space-y-4 font-sans text-base leading-relaxed text-charcoal/85">
          {advocate.biographyParagraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        <Divider className="my-8" />

        <h3 className="font-serif text-2xl font-medium text-charcoal">
          {advocate.credentialsHeading}
        </h3>

        <dl className="mt-5 divide-y divide-charcoal/12 border-y border-charcoal/12">
          {credentialRows.map((row) => (
            <div
              key={row.label}
              className="grid gap-1.5 py-4 sm:grid-cols-12 sm:gap-4"
            >
              <dt className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted sm:col-span-4">
                {row.label}
              </dt>
              <dd className="font-sans text-sm leading-relaxed text-charcoal sm:col-span-8">
                {row.value}
              </dd>
            </div>
          ))}
          <div className="grid gap-1.5 py-4 sm:grid-cols-12 sm:gap-4">
            <dt className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted sm:col-span-4">
              {advocate.practiceAreasLabel}
            </dt>
            <dd className="sm:col-span-8">
              <ul className="flex flex-wrap gap-2">
                {practice.areas.map((area) => (
                  <li key={area.slug}>
                    <Link
                      href={localizedPath(locale, `practice/${area.slug}`)}
                      className="inline-flex min-h-[34px] items-center border border-charcoal/15 bg-white px-3 py-1 font-sans text-xs font-medium text-charcoal transition-colors hover:border-gold"
                    >
                      {area.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>

        <div className="mt-6 border-l-2 border-gold bg-white px-5 py-4">
          <p className="font-sans text-xs leading-relaxed text-muted">
            {advocate.verificationNote}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-6">
          <Link
            href={localizedPath(locale, 'practice')}
            className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 transition-colors hover:text-gold-accessible"
          >
            {advocate.practiceLinkLabel}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
          <Link
            href={localizedPath(locale, 'contact')}
            className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-charcoal/30 underline-offset-8 transition-colors hover:decoration-charcoal"
          >
            {advocate.contactLinkLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}
