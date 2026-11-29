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
            aria-label={brand.name}
            className="group flex min-h-[44px] min-w-0 items-center gap-2.5 sm:gap-3.5 focus-visible:outline-2"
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

          <div
            data-header-inert="true"
            className="hidden items-center gap-5 lg:flex"
          >
            <DesktopNav
              items={navigation}
              label={
                locale === 'mr'
                  ? `${brand.name} मुख्य नेव्हिगेशन`
                  : `${brand.name} primary navigation`
              }
            />
            <LanguageSwitcher
              locale={locale}
              label={brand.switchLanguageLabel}
              viewport="desktop"
            />
          </div>

          <div className="flex shrink-0 items-center lg:hidden">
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
        </div>
      </Container>
    </header>
  );
}
