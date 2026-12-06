import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { SiteContent } from '@/lib/types';
import { localizedPath } from '@/lib/utils';
import { Container } from '@/components/layout/Container';
import { LinkButton } from '@/components/common/Button';

interface HeroProps {
  content: SiteContent;
}

export function Hero({ content }: HeroProps) {
  const { locale, home } = content;

  return (
    <section className="relative flex min-h-[620px] items-end overflow-hidden border-b border-gold/25 bg-[#121212] text-ivory md:min-h-[600px] md:items-center lg:min-h-[680px]">
      <div aria-hidden="true" className="hero-emblem-visual pointer-events-none" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent"
      />
      <Container className="relative z-10 w-full">
        <div className="pt-[168px] pb-20 min-[380px]:pt-[182px] sm:pt-[204px] sm:pb-14 md:max-w-[24.5rem] md:py-18 lg:max-w-[36rem] lg:py-20 xl:max-w-[41rem]">
          <p className="hero-rise font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-gold sm:text-xs sm:tracking-[0.26em]">
            {home.eyebrow}
          </p>
          <h1 className="hero-rise hero-rise-delay-1 mt-3 font-serif text-[clamp(2.125rem,5.2vw,4.5rem)] font-medium leading-[1.08] tracking-tight text-ivory sm:mt-4">
            {home.title}
          </h1>
          <p className="hero-rise hero-rise-delay-2 mt-2.5 font-serif text-[clamp(1.2rem,2.4vw,1.875rem)] font-normal leading-snug text-ivory/95 sm:mt-3.5">
            {home.subtitle}
          </p>
          <p className="hero-rise hero-rise-delay-3 mt-2.5 font-sans text-[11px] leading-relaxed uppercase tracking-[0.16em] text-ivory/85 sm:mt-3 sm:text-xs sm:tracking-[0.2em]">
            {home.serviceScopeLabel}
          </p>
          <p className="hero-rise hero-rise-delay-3 mt-2 font-sans text-xs leading-relaxed text-gold">
            {content.practice.areas.map((area) => area.title).join(' · ')}
          </p>
          <div aria-hidden="true" className="hero-rule-reveal mt-5 h-px w-20 bg-gold/80 sm:mt-6" />
          <p className="mt-5 max-w-[56ch] font-sans text-[15px] leading-[1.68] text-ivory/90 sm:mt-6 sm:text-lg sm:leading-[1.72]">
            {home.factualDescription}
          </p>
          <div className="mt-7 flex flex-col items-start gap-3.5 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-7 sm:gap-y-4">
            <LinkButton
              href={localizedPath(locale, 'advocates')}
              variant="light"
              className="group w-full sm:w-auto"
            >
              <span>{home.primaryCta}</span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </LinkButton>
            <Link
              href={localizedPath(locale, 'practice')}
              className="group inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-ivory/95 underline decoration-gold/80 underline-offset-8 transition-colors hover:text-ivory hover:decoration-gold"
            >
              <span>{home.secondaryCta}</span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
