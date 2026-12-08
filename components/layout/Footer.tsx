import Link from 'next/link';
import Image from 'next/image';
import { MapPin } from 'lucide-react';
import { getContactChannels } from '@/lib/contact-directory';
import type { SiteContent } from '@/lib/types';
import { localizedPath } from '@/lib/utils';
import { Container } from '@/components/layout/Container';
import { Divider } from '@/components/common/Divider';

interface FooterProps {
  content: SiteContent;
}

export function Footer({ content }: FooterProps) {
  const { locale, navigation, footer, office } = content;
  const currentYear = new Date().getFullYear();
  const areasHref = localizedPath(locale, 'areas');
  const declarationHref = localizedPath(locale, 'declaration');
  const legalResourcesHref = localizedPath(locale, 'legal-resources');
  const channels = getContactChannels(locale);

  return (
    <footer className="border-t border-gold/30 bg-charcoal text-ivory">
      <Container>
        <div className="grid gap-10 pt-14 pb-24 md:grid-cols-12 md:pt-20 md:pb-24">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3.5">
              <Image
                src="/logo/shirsath-associates-logo.webp"
                alt=""
                width={52}
                height={52}
                loading="eager"
                className="h-12 w-12 shrink-0 border border-gold/50 bg-charcoal object-contain sm:h-[52px] sm:w-[52px]"
              />
              <div>
                <p className="font-serif text-xl font-medium tracking-tight text-ivory">
                  {footer.organizationName}
                </p>
                <p className="font-sans text-xs uppercase tracking-[0.2em] text-gold">
                  {content.home.eyebrow}
                </p>
                <p className="mt-1 font-sans text-xs tracking-[0.06em] text-ivory/80">
                  {footer.organizationDesignation}
                </p>
              </div>
            </div>
            <p className="mt-4 flex items-start gap-2 font-sans text-xs font-medium leading-relaxed text-ivory">
              <MapPin
                aria-hidden="true"
                className="mt-0.5 h-3.5 w-3.5 shrink-0 stroke-[1.75] text-gold"
              />
              <span>{footer.location}</span>
            </p>
            <p className="mt-3 font-sans text-sm text-ivory/85">
              {footer.practiceSummary}
            </p>
            <div className="mt-4 space-y-1 font-sans text-xs text-ivory/80">
              <p>
                <span className="text-ivory/65">{office.phoneLabel}: </span>
                {channels.phoneHref ? (
                  <a
                    href={channels.phoneHref}
                    className="inline-flex min-h-[44px] items-center text-ivory underline decoration-gold/60 underline-offset-4 hover:text-gold"
                  >
                    {office.phoneValue}
                  </a>
                ) : (
                  office.phoneValue
                )}
                <span className="mx-2 text-ivory/35">·</span>
                <span className="text-ivory/65">{office.timingsLabel}: </span>
                <span>{office.timingsValue}</span>
              </p>
              {channels.hasVerifiedEmail && channels.emailHref ? (
                <p>
                  <span className="text-ivory/65">{office.emailLabel}: </span>
                  <a
                    href={channels.emailHref}
                    className="inline-flex min-h-[44px] items-center break-all text-ivory underline decoration-gold/60 underline-offset-4 hover:text-gold sm:break-normal"
                  >
                    {channels.emailDisplay}
                  </a>
                </p>
              ) : null}
              <p>
                <span className="text-ivory/65">{office.languagesLabel}: </span>
                <span>{office.languagesValue}</span>
              </p>
            </div>
            <p className="mt-4 max-w-md font-sans text-xs leading-relaxed text-ivory/75">
              {footer.disclaimerNote}
            </p>
          </div>

          <div className="md:col-span-4 md:col-start-7">
            <p className="font-sans text-xs font-medium uppercase tracking-[0.22em] text-gold">
              {footer.navigationHeading}
            </p>
            <nav aria-label={footer.navigationHeading}>
              <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-0.5">
                {navigation.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center font-sans text-sm text-ivory/85 transition-colors hover:text-ivory"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href={areasHref}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center font-sans text-sm text-ivory/85 transition-colors hover:text-ivory"
                  >
                    {footer.areasLinkLabel}
                  </Link>
                </li>
                <li>
                  <Link
                    href={legalResourcesHref}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center font-sans text-sm text-ivory/85 transition-colors hover:text-ivory"
                  >
                    {footer.legalResourcesLinkLabel ?? (locale === 'mr' ? 'विधी माहिती केंद्र' : 'Legal Resources')}
                  </Link>
                </li>
                <li>
                  <Link
                    href={declarationHref}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center font-sans text-sm text-ivory/85 transition-colors hover:text-ivory"
                  >
                    {footer.declarationLinkLabel}
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          <div className="flex flex-col justify-between md:col-span-2">
            <div>
              <p className="font-sans text-xs font-medium uppercase tracking-[0.22em] text-gold">
                {content.brand.languageLabel}
              </p>
              <div
                role="group"
                aria-label={content.brand.switchLanguageLabel}
                className="mt-3 flex flex-col font-sans text-sm"
              >
                <Link
                  href={localizedPath('en')}
                  hrefLang="en-IN"
                  lang="en"
                  aria-current={locale === 'en' ? 'true' : undefined}
                  className={
                    locale === 'en'
                      ? 'inline-flex min-h-[44px] min-w-[44px] items-center font-medium text-ivory'
                      : 'inline-flex min-h-[44px] min-w-[44px] items-center text-ivory/80 transition-colors hover:text-ivory'
                  }
                >
                  English
                </Link>
                <Link
                  href={localizedPath('mr')}
                  hrefLang="mr-IN"
                  lang="mr"
                  aria-current={locale === 'mr' ? 'true' : undefined}
                  className={
                    locale === 'mr'
                      ? 'inline-flex min-h-[44px] min-w-[44px] items-center font-medium text-ivory'
                      : 'inline-flex min-h-[44px] min-w-[44px] items-center text-ivory/80 transition-colors hover:text-ivory'
                  }
                >
                  मराठी
                </Link>
              </div>
            </div>
          </div>
        </div>

        <Divider tone="dark" />

        <div className="flex flex-col gap-3 pt-6 pb-20 font-sans text-xs text-ivory/75 sm:flex-row sm:items-center sm:justify-between sm:py-6">
          <p>
            © {currentYear} {footer.copyrightOwner}
          </p>
          <Link
            href={declarationHref}
            className="inline-flex min-h-[44px] min-w-[44px] items-center text-ivory/85 underline decoration-gold/60 underline-offset-4 transition-colors hover:text-ivory"
          >
            {footer.declarationLinkLabel}
          </Link>
        </div>
      </Container>
    </footer>
  );
}
