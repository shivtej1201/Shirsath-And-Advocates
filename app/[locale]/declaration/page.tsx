import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from '@/lib/seo';
import { getEntityIds } from '@/lib/entities/canonical-entities';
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
    subpath: 'declaration',
    title: content.seo.pages.declaration.title,
    description: content.seo.pages.declaration.description,
  });
}

export default async function DeclarationPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const content = getContent(locale);
  const { declaration, breadcrumbs } = content;
  const homePath = localizedPath(locale);
  const declarationPath = localizedPath(locale, 'declaration');

  const ids = getEntityIds();

  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            locale,
            subpath: 'declaration',
            title: content.seo.pages.declaration.title,
            description: content.seo.pages.declaration.description,
            aboutId: ids.organization,
            hasBreadcrumb: true,
          }),
          buildBreadcrumbJsonLd([
            { name: breadcrumbs.home, path: homePath },
            { name: breadcrumbs.declaration, path: declarationPath },
          ]),
        ]}
      />

      <Section surface="ivory" spacing="hero">
        <Breadcrumb
          ariaLabel={breadcrumbs.ariaLabel}
          items={[
            { label: breadcrumbs.home, href: homePath },
            { label: breadcrumbs.declaration },
          ]}
        />
        <SectionHeading
          as="h1"
          eyebrow={declaration.eyebrow}
          title={declaration.title}
          description={declaration.lead}
        />
      </Section>

      <Section surface="white">
        <div className="max-w-3xl space-y-10">
          <div className="border-l-2 border-gold bg-ivory px-6 py-5">
            <h2 className="font-serif text-xl font-medium text-charcoal">
              {declaration.approvalBannerHeading}
            </h2>
            <p className="mt-2 font-sans text-sm leading-relaxed text-charcoal/85">
              {declaration.approvalBannerBody}
            </p>
          </div>

          <div className="divide-y divide-charcoal/12 border-y border-charcoal/12">
            {declaration.statements.map((statement) => (
              <article key={statement.heading} className="py-6">
                <h2 className="font-serif text-2xl font-medium text-charcoal">
                  {statement.heading}
                </h2>
                <p className="mt-2.5 font-sans text-base leading-relaxed text-charcoal/85">
                  {statement.body}
                </p>
              </article>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <LinkButton href={homePath} variant="primary">
              {declaration.backHomeLabel}
            </LinkButton>
            <LinkButton href={localizedPath(locale, 'about')} variant="secondary">
              {breadcrumbs.about}
            </LinkButton>
            <LinkButton href={localizedPath(locale, 'contact')} variant="secondary">
              {breadcrumbs.contact}
            </LinkButton>
          </div>
        </div>
      </Section>
    </>
  );
}
