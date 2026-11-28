import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Clock, Compass, ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from '@/lib/seo';
import { getEntityIds } from '@/lib/entities/canonical-entities';
import {
  buildLegalServiceEntity,
} from '@/lib/entities/entity-jsonld';
import { isValidLocale, localizedPath } from '@/lib/utils';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { JsonLd } from '@/components/common/JsonLd';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { LinkButton } from '@/components/common/Button';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    return {};
  }
  const content = getContent(locale);
  return buildPageMetadata({
    locale,
    subpath: 'office',
    title: content.seo.pages.office.title,
    description: content.seo.pages.office.description,
  });
}

export default async function OfficePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const content = getContent(locale);
  const { office, breadcrumbs } = content;
  const homePath = localizedPath(locale);
  const officePath = localizedPath(locale, 'office');

  const officeRows = [
    { icon: MapPin, label: office.addressLabel, value: office.addressValue },
    { icon: Phone, label: office.phoneLabel, value: office.phoneValue },
    { icon: Mail, label: office.emailLabel, value: office.emailValue },
    { icon: Clock, label: office.timingsLabel, value: office.timingsValue },
    { icon: Compass, label: office.directionsLabel, value: office.directionsValue },
  ];

  const ids = getEntityIds();

  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            locale,
            subpath: 'office',
            title: content.seo.pages.office.title,
            description: content.seo.pages.office.description,
            aboutId: ids.legalService,
            mainEntityId: ids.legalService,
            hasBreadcrumb: true,
          }),
          buildLegalServiceEntity(locale),
          buildBreadcrumbJsonLd([
            { name: breadcrumbs.home, path: homePath },
            { name: breadcrumbs.office, path: officePath },
          ]),
        ]}
      />

      <Section surface="ivory" spacing="hero">
        <Breadcrumb
          ariaLabel={breadcrumbs.ariaLabel}
          items={[
            { label: breadcrumbs.home, href: homePath },
            { label: breadcrumbs.office },
          ]}
        />
        <SectionHeading
          as="h1"
          eyebrow={office.eyebrow}
          title={office.title}
          description={office.lead}
        />
      </Section>

      <Section surface="white">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <figure>
              <div className="relative aspect-[3/2] w-full overflow-hidden border border-charcoal/15">
                <Image
                  src={office.imageSrc}
                  alt={office.imageAlt}
                  width={614}
                  height={409}
                  priority
                  className="h-full w-full object-cover"
                  sizes="(max-width: 1024px) 100vw, 480px"
                />
              </div>
              <figcaption className="mt-3 font-sans text-xs text-muted">
                {office.imageCaption}
              </figcaption>
            </figure>

            <div className="mt-8 border-t border-charcoal/14 pt-7">
              <h2 className="font-serif text-2xl font-medium text-charcoal">
                {office.mapHeading}
              </h2>
              <p className="mt-2 max-w-[65ch] font-sans text-sm leading-relaxed text-muted">
                {office.mapDescription}
              </p>
              <p className="mt-3 max-w-[65ch] border-l-2 border-gold py-1 pl-4 font-sans text-xs leading-relaxed text-muted">
                {office.multiDistrictOfficeNote}
              </p>
              {office.mapUrl ? (
                <div className="mt-5">
                  <LinkButton href={office.mapUrl} external variant="secondary">
                    {office.mapLinkLabel}
                    <ExternalLink aria-hidden="true" className="h-4 w-4" />
                  </LinkButton>
                </div>
              ) : null}
            </div>
          </div>

          <div className="lg:col-span-6">
            <h2 className="font-serif text-3xl font-medium text-charcoal">
              {office.detailsHeading}
            </h2>
            <div aria-hidden="true" className="mt-4 h-px w-14 bg-gold/75" />

            <dl className="mt-7 divide-y divide-charcoal/12 border-y border-charcoal/12">
              {officeRows.map((row) => {
                const Icon = row.icon;
                return (
                  <div key={row.label} className="py-5">
                    <dt className="flex items-center gap-4 font-sans text-xs font-medium uppercase tracking-[0.16em] text-muted">
                      <Icon
                        aria-hidden="true"
                        className="h-5 w-5 shrink-0 text-gold-accessible"
                      />
                      <span>{row.label}</span>
                    </dt>
                    <dd className="mt-1.5 pl-9 font-sans text-sm leading-relaxed text-charcoal">
                      {row.value}
                    </dd>
                  </div>
                );
              })}
            </dl>

            <div className="mt-7 max-w-[65ch] border-l-2 border-gold py-1 pl-5">
              <p className="font-sans text-xs leading-relaxed text-muted">
                {office.verificationNotice}
              </p>
            </div>

            <div className="mt-8 border-t border-charcoal/14 pt-7">
              <h3 className="font-serif text-xl font-medium text-charcoal">
                {office.declarationHeading}
              </h3>
              <p className="mt-2 max-w-[65ch] font-sans text-sm leading-relaxed text-muted">
                {office.declarationSummary}
              </p>
              <div className="mt-5 flex flex-wrap gap-6">
                <Link
                  href={localizedPath(locale, 'contact')}
                  className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
                >
                  {office.contactLinkLabel}
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
                <Link
                  href={localizedPath(locale, 'areas-served')}
                  className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
                >
                  {breadcrumbs.areasServed}
                </Link>
                <Link
                  href={localizedPath(locale, 'advocates')}
                  className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-muted underline decoration-charcoal/25 underline-offset-8 hover:text-charcoal"
                >
                  {breadcrumbs.advocates}
                </Link>
                <Link
                  href={localizedPath(locale, 'declaration')}
                  className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-muted underline decoration-charcoal/25 underline-offset-8 hover:text-charcoal"
                >
                  {office.declarationLinkLabel}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
