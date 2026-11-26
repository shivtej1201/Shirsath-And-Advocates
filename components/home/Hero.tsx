import { ArrowRight } from 'lucide-react';
import type { SiteContent } from '@/lib/types';
import { localizedPath } from '@/lib/utils';
import { Container } from '@/components/layout/Container';
import { LinkButton } from '@/components/common/Button';

interface HeroProps {
  content: SiteContent;
}

export function Hero({ content }: HeroProps) {
  const { locale, home, brand } = content;

  return (
    <section className="relative overflow-hidden border-b border-gold/25 bg-charcoal text-ivory">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent"
      />
      <Container>
        <div className="grid gap-12 py-14 sm:py-20 lg:grid-cols-12 lg:items-end lg:py-28">
          <div className="lg:col-span-8">
            <p className="hero-rise font-sans text-xs font-medium uppercase tracking-[0.26em] text-gold">
              {home.eyebrow}
            </p>
            <h1 className="hero-rise hero-rise-delay-1 mt-5 font-serif text-3xl font-medium leading-[1.1] tracking-tight text-ivory sm:text-5xl lg:text-[4.15rem]">
              {home.title}
            </h1>
            <p className="hero-rise hero-rise-delay-2 mt-4 font-serif text-2xl font-normal text-ivory/90 sm:text-3xl">
              {home.subtitle}
            </p>
            <p className="hero-rise hero-rise-delay-3 mt-3 font-sans text-xs uppercase tracking-[0.2em] text-ivory/70">
              {home.chamberDesignation} · {home.chamberLocation}
            </p>
            <div aria-hidden="true" className="hero-rule-reveal mt-7 h-px w-20 bg-gold/80" />
            <p className="mt-7 max-w-2xl font-sans text-base leading-relaxed text-ivory/80 sm:text-lg">
              {home.factualDescription}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <LinkButton href={localizedPath(locale, 'advocate')} variant="light">
                {home.primaryCta}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </LinkButton>
              <LinkButton
                href={localizedPath(locale, 'practice')}
                variant="secondary"
                className="border-ivory/30 text-ivory hover:border-ivory hover:bg-ivory/10"
              >
                {home.secondaryCta}
              </LinkButton>
            </div>
          </div>

          <aside className="border-l border-gold/35 pl-6 lg:col-span-4">
            <dl className="space-y-5 font-sans">
              <div>
                <dt className="text-[11px] uppercase tracking-[0.22em] text-gold">
                  {brand.shortMark}
                </dt>
                <dd className="mt-1 font-serif text-xl text-ivory">{brand.name}</dd>
              </div>
              <div className="h-px bg-ivory/12" />
              <div>
                <dt className="text-[11px] uppercase tracking-[0.22em] text-ivory/60">
                  {content.advocate.eyebrow}
                </dt>
                <dd className="mt-1 text-sm text-ivory/90">
                  {brand.principalAdvocate}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.22em] text-ivory/60">
                  {content.office.eyebrow}
                </dt>
                <dd className="mt-1 text-sm text-ivory/90">{brand.location}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </Container>
    </section>
  );
}
