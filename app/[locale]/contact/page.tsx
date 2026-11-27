import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from '@/lib/seo';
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
        data={[
          buildWebPageJsonLd({
            locale,
            subpath: 'contact',
            title: content.seo.pages.contact.title,
            description: content.seo.pages.contact.description,
          }),
          buildBreadcrumbJsonLd([
            { name: breadcrumbs.home, path: homePath },
            { name: breadcrumbs.contact, path: contactPath },
          ]),
        ]}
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
          <div className="lg:col-span-4">
            <ContactDetails content={content} />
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
