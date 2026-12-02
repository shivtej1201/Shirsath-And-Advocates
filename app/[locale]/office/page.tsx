import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import { getAdvocateForPage } from '@/lib/advocate-mapping';
import { getContactChannels } from '@/lib/contact-directory';
import { getEntityIds } from '@/lib/entities/canonical-entities';
import {
  buildLegalServiceEntity,
  buildVerifiedPlaceEntity,
} from '@/lib/entities/entity-jsonld';
import { getAllDistricts } from '@/lib/location-directory';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from '@/lib/seo';
import { isValidLocale, localizedPath } from '@/lib/utils';
import { buildContextualWhatsAppHref } from '@/lib/whatsapp';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { LinkButton } from '@/components/common/Button';
import { JsonLd } from '@/components/common/JsonLd';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import {
  AuthoritativeSources,
  EntityQuickFacts,
} from '@/components/seo/EntitySummaryAndSources';
import { getSourcesForDistrict } from '@/lib/content-sources';
import { getCoreEntityQuickFacts } from '@/lib/site-entity';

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

  const isMr = locale === 'mr';
  const content = getContent(locale);
  const { office, breadcrumbs } = content;
  const homePath = localizedPath(locale);
  const officePath = localizedPath(locale, 'office');
  const channels = getContactChannels(locale);
  const allDistricts = getAllDistricts(locale);
  const ids = getEntityIds();
  const dhulePlace = buildVerifiedPlaceEntity(locale, 'dhule');
  const officeSources = getSourcesForDistrict('dhule', locale);
  const officeQuickFacts = getCoreEntityQuickFacts(locale, 'office');

  const whatsappHref =
    channels.whatsapp.enabled && channels.whatsapp.href
      ? buildContextualWhatsAppHref({
          baseHref: channels.whatsapp.href,
          locale,
          pathname: officePath,
        })
      : null;

  const officeRows: Array<{ label: string; value: string; href?: string | null; isExternal?: boolean }> = [
    { label: office.addressLabel, value: office.addressValue },
    { label: office.phoneLabel, value: office.phoneValue, href: channels.phoneHref },
  ];

  if (whatsappHref) {
    officeRows.push({
      label: office.whatsappLabel ?? (isMr ? 'व्हॉट्सअ‍ॅप' : 'WhatsApp'),
      value: isMr
        ? `व्हॉट्सअ‍ॅप (${office.phoneValue})`
        : `WhatsApp (${office.phoneValue})`,
      href: whatsappHref,
      isExternal: true,
    });
  }

  if (channels.hasVerifiedEmail && channels.emailHref) {
    officeRows.push({
      label: office.emailLabel,
      value: channels.emailDisplay,
      href: channels.emailHref,
    });
  }

  if (office.availabilityLabel && office.availabilityValue) {
    officeRows.push({
      label: office.availabilityLabel,
      value: office.availabilityValue,
    });
  }

  officeRows.push(
    { label: office.timingsLabel, value: office.timingsValue },
    { label: office.languagesLabel, value: office.languagesValue },
    { label: office.directionsLabel, value: office.directionsValue }
  );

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
          ...(dhulePlace ? [dhulePlace] : []),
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
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="space-y-6 lg:col-span-6">
            <div className="border border-charcoal/15 bg-ivory p-3">
              <div className="relative aspect-[3/2] w-full overflow-hidden bg-sand">
                <Image
                  src={office.imageSrc}
                  alt={office.imageAlt}
                  width={614}
                  height={409}
                  sizes="(max-width: 1024px) 100vw, 560px"
                  priority
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="mt-3 px-1 pb-1 font-sans text-xs leading-relaxed text-muted">
                {office.imageCaption}
              </p>
            </div>

            <div className="border-t border-charcoal/14 pt-6">
              <h2 className="font-serif text-xl font-medium text-charcoal">
                {office.mapHeading}
              </h2>
              <p className="mt-2 font-sans text-sm leading-relaxed text-muted">
                {office.mapDescription}
              </p>
              {office.mapUrl ? (
                <div className="mt-4">
                  <a
                    href={office.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center border border-charcoal/25 px-4 py-2 font-sans text-sm font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                  >
                    {office.mapLinkLabel}
                  </a>
                </div>
              ) : null}
            </div>

            <div className="border-t border-charcoal/14 pt-6">
              <h2 className="font-serif text-xl font-medium text-charcoal">
                {isMr ? 'जिल्हा कार्यक्षेत्र व जबाबदार अधिवक्ते' : 'Districts & Assigned Counsel'}
              </h2>
              <ul className="mt-4 divide-y divide-charcoal/12 border-y border-charcoal/12">
                {allDistricts.map((dist) => {
                  const adv = getAdvocateForPage({ locale, districtSlug: dist.slug });
                  return (
                    <li
                      key={dist.slug}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 font-sans text-sm"
                    >
                      <Link
                        href={dist.hubHref}
                        className="inline-flex min-h-[44px] items-center gap-1.5 font-medium text-charcoal underline decoration-gold/70 underline-offset-4 hover:text-gold-accessible"
                      >
                        <span>
                          {dist.name}, {dist.stateName}
                        </span>
                        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-gold-accessible" />
                      </Link>
                      <Link
                        href={adv.profileHref}
                        className="text-xs text-muted underline decoration-charcoal/25 underline-offset-4 hover:text-gold-accessible"
                      >
                        {adv.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="space-y-8 lg:col-span-6">
            <div>
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {office.detailsHeading}
              </h2>
              <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />

              <dl className="mt-6 divide-y divide-charcoal/12 border-y border-charcoal/12">
                {officeRows.map((row) => (
                  <div key={row.label} className="grid gap-1 py-4 sm:grid-cols-12 sm:gap-6">
                    <dt className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted sm:col-span-4">
                      {row.label}
                    </dt>
                    <dd className="font-sans text-sm leading-relaxed text-charcoal sm:col-span-8">
                      {row.href ? (
                        <a
                          href={row.href}
                          target={row.isExternal ? '_blank' : undefined}
                          rel={row.isExternal ? 'noopener noreferrer' : undefined}
                          className="underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                        >
                          {row.value}
                        </a>
                      ) : (
                        row.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="space-y-4">
              <p className="border-l-2 border-gold bg-ivory/60 px-4 py-3 font-sans text-xs leading-relaxed text-charcoal/85">
                {office.verificationNotice}
              </p>
              <p className="border-l-2 border-charcoal/30 pl-4 font-sans text-xs leading-relaxed text-muted">
                {office.multiDistrictOfficeNote}
              </p>
            </div>

            <EntityQuickFacts locale={locale} facts={officeQuickFacts} />

            <AuthoritativeSources locale={locale} sources={officeSources} />

            <div className="border-t border-charcoal/14 pt-6">
              <h2 className="font-serif text-lg font-medium text-charcoal">
                {office.declarationHeading}
              </h2>
              <p className="mt-1.5 font-sans text-xs leading-relaxed text-muted">
                {office.declarationSummary}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-6">
                <LinkButton href={localizedPath(locale, 'contact')} variant="primary">
                  {office.contactLinkLabel}
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </LinkButton>
                <Link
                  href={localizedPath(locale, 'declaration')}
                  className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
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
