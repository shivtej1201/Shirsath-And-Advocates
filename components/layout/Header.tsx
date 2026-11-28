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
        <div className="flex h-20 items-center justify-between gap-3 sm:gap-4">
          <Link
            href={homeHref}
            data-header-brand="true"
            className="group flex min-h-[44px] min-w-0 items-center gap-2.5 sm:gap-3.5 focus-visible:outline-2"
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

          <div className="hidden items-center gap-6 lg:flex xl:gap-7">
            <DesktopNav
              items={navigation}
              label={
                locale === 'mr'
                  ? `${brand.name} मुख्य नेव्हिगेशन`
                  : `${brand.name} primary navigation`
              }
            />
            <LanguageSwitcher locale={locale} label={brand.switchLanguageLabel} />
          </div>

          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <MobileMenu
              locale={locale}
              navigation={navigation}
              areasServedLabel={footer.areasServedLinkLabel}
              declarationLabel={footer.declarationLinkLabel}
              brandName={brand.name}
              openLabel={brand.openMenuLabel}
              closeLabel={brand.closeMenuLabel}
              languageLabel={brand.languageLabel}
            />
          </div>
        </div>
      </Container>
    </header>
  );
}
