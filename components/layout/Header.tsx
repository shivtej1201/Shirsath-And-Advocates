import Link from 'next/link';
import Image from 'next/image';
import type { SiteContent } from '@/lib/types';
import { localizedPath } from '@/lib/utils';
import { Container } from '@/components/layout/Container';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { DesktopNav } from '@/components/layout/DesktopNav';
import { MobileMenu } from '@/components/layout/MobileMenu';

interface HeaderProps {
  content: SiteContent;
}

export function Header({ content }: HeaderProps) {
  const { locale, brand, navigation, footer } = content;
  const homeHref = localizedPath(locale);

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
            aria-label={brand.name}
            className="group order-1 flex min-h-[44px] min-w-0 flex-1 items-center gap-2.5 sm:flex-initial sm:gap-3.5 focus-visible:outline-2"
          >
            <Image
              src="/logo/shirsath-associates-logo.webp"
              alt=""
              width={56}
              height={56}
              priority
              className="h-11 w-11 shrink-0 border border-gold/45 bg-charcoal object-contain transition-colors duration-200 group-hover:border-gold sm:h-[52px] sm:w-[52px] lg:h-14 lg:w-14"
            />
            <span className="min-w-0 truncate font-serif text-base font-semibold leading-tight tracking-tight text-charcoal sm:text-lg md:text-xl">
              {brand.name}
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
            className="order-3 flex w-full items-center justify-end gap-3 border-t border-charcoal/10 pt-1 sm:order-3 sm:w-auto sm:border-t-0 sm:pt-0 lg:gap-5"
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
          </div>
        </div>
      </Container>
    </header>
  );
}
