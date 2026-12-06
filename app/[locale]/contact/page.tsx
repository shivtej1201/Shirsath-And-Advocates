import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import { buildPageMetadata } from '@/lib/seo';
import { buildContactPageEntityGraph } from '@/lib/entities/entity-jsonld';
import { isValidLocale, localizedPath } from '@/lib/utils';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { JsonLd } from '@/components/common/JsonLd';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { ContactForm } from '@/components/contact/ContactForm';
import { ContactDetails } from '@/components/contact/ContactDetails';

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
    subpath: 'contact',
    title: content.seo.pages.contact.title,
    description: content.seo.pages.contact.description,
  });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const content = getContent(locale);
  const { contact, breadcrumbs } = content;
  const homePath = localizedPath(locale);
  const contactPath = localizedPath(locale, 'contact');

  return (
    <>
      <JsonLd
        data={buildContactPageEntityGraph({
          locale,
          title: content.seo.pages.contact.title,
          description: content.seo.pages.contact.description,
          breadcrumbs: [
            { name: breadcrumbs.home, path: homePath },
            { name: breadcrumbs.contact, path: contactPath },
          ],
        })}
      />

      <Section surface="ivory" spacing="hero">
        <Breadcrumb
          ariaLabel={breadcrumbs.ariaLabel}
          items={[
            { label: breadcrumbs.home, href: homePath },
            { label: breadcrumbs.contact },
          ]}
        />
        <SectionHeading
          as="h1"
          eyebrow={contact.eyebrow}
          title={contact.title}
          description={contact.lead}
        />
      </Section>

      <Section surface="ivory" spacing="compact" className="pt-0 pb-20 sm:pb-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-8 lg:col-span-4">
            <ContactDetails content={content} />
            <div className="border-t border-charcoal/14 pt-6">
              <p className="font-sans text-xs font-medium uppercase tracking-[0.16em] text-muted">
                {content.footer.navigationHeading}
              </p>
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                {[
                  { label: breadcrumbs.about, href: localizedPath(locale, 'about') },
                  { label: breadcrumbs.advocates, href: localizedPath(locale, 'advocates') },
                  { label: breadcrumbs.practice, href: localizedPath(locale, 'practice') },
                  { label: breadcrumbs.areas, href: localizedPath(locale, 'areas') },
                  { label: breadcrumbs.legalResources, href: localizedPath(locale, 'legal-resources') },
                  { label: breadcrumbs.office, href: localizedPath(locale, 'office') },
                ].map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-[44px] items-center font-sans text-xs font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="lg:col-span-8">
            <ContactForm
              locale={locale}
              heading={contact.formHeading}
              fields={contact.fields}
            />
          </div>
        </div>
      </Section>
    </>
  );
}
