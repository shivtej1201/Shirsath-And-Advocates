import Link from 'next/link';
import Image from 'next/image';
import { getContactChannels } from '@/lib/contact-directory';
import type { SiteContent } from '@/lib/types';
import { localizedPath } from '@/lib/utils';
import { Container } from '@/components/layout/Container';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { DesktopNav } from '@/components/layout/DesktopNav';
import { HeaderContactControls } from '@/components/layout/HeaderContactControls';
import { MobileMenu } from '@/components/layout/MobileMenu';

interface HeaderProps {
  content: SiteContent;
}

export function Header({ content }: HeaderProps) {
  const { locale, brand, navigation, footer } = content;
  const homeHref = localizedPath(locale);
  const channels = getContactChannels(locale);

  return (
    <header className="sticky top-0 z-40 border-b border-charcoal/12 bg-ivory">
      <a
        href="#main-content"
        data-header-brand="true"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:inline-flex focus:min-h-[44px] focus:items-center focus:border focus:border-gold focus:bg-charcoal focus:px-4 focus:py-2 focus:text-sm focus:text-ivory"
      >
        {brand.skipToContent}
      </a>

      <Container>
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 py-2 sm:min-h-20 sm:flex-nowrap sm:gap-4 sm:py-0">
          <Link
            href={homeHref}
            data-header-brand="true"
            className="group order-1 flex min-h-[44px] min-w-0 flex-1 items-center gap-2.5 sm:flex-initial sm:gap-3.5 focus-visible:outline-2"
          >
            <Image
              src="/logo/sa-monogram.svg"
              alt=""
              width={42}
              height={42}
              priority
              className="h-9 w-9 shrink-0 border border-gold/40 transition-colors duration-200 group-hover:border-gold sm:h-10 sm:w-10"
            />
            <span className="flex min-w-0 flex-col">
              <span className="truncate font-serif text-base font-semibold leading-tight tracking-tight text-charcoal sm:text-lg md:text-xl">
                {brand.name}
              </span>
              <span className="truncate font-sans text-[10px] uppercase tracking-[0.16em] text-muted sm:text-[11px] sm:tracking-[0.18em]">
                {brand.subtitle}
              </span>
            </span>
          </Link>

          <div className="order-2 flex shrink-0 items-center sm:order-4 lg:hidden">
            <MobileMenu
              locale={locale}
              navigation={navigation}
              declarationLabel={footer.declarationLinkLabel}
              brandName={brand.name}
              openLabel={brand.openMenuLabel}
              closeLabel={brand.closeMenuLabel}
              languageLabel={brand.languageLabel}
            />
          </div>

          <div
            data-header-inert="true"
            className="order-3 flex w-full items-center justify-between gap-2 border-t border-charcoal/10 pt-1.5 sm:order-3 sm:w-auto sm:justify-end sm:border-t-0 sm:pt-0 lg:gap-4"
          >
            <div className="hidden lg:block">
              <DesktopNav
                items={navigation}
                label={
                  locale === 'mr'
                    ? `${brand.name} मुख्य नेव्हिगेशन`
                    : `${brand.name} primary navigation`
                }
              />
            </div>
            <LanguageSwitcher locale={locale} label={brand.switchLanguageLabel} />
            <HeaderContactControls
              locale={locale}
              phoneHref={channels.phoneHref}
              whatsappBaseHref={channels.whatsapp.enabled ? channels.whatsapp.href : null}
              callAriaLabel={brand.callAriaLabel}
              whatsappAriaLabel={brand.whatsappAriaLabel}
            />
          </div>
        </div>
      </Container>
    </header>
  );
}
