import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  FileText,
  Landmark,
  Scale,
  ShieldCheck,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { PracticeSlug } from '@/lib/constants';
import type { PracticeArea } from '@/lib/types';

const PRACTICE_ICONS: Record<PracticeSlug, LucideIcon> = {
  'civil-law': Scale,
  'criminal-law': ShieldCheck,
  'family-law': Users,
  'property-law': Landmark,
  'legal-drafting': FileText,
  'banking-finance': Building2,
};

interface PracticeCardProps {
  area: PracticeArea;
  href: string;
  linkLabel: string;
}

export function PracticeCard({ area, href, linkLabel }: PracticeCardProps) {
  const Icon = PRACTICE_ICONS[area.slug];

  return (
    <article className="group flex flex-col justify-between border border-charcoal/14 bg-white p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/80">
      <div>
        <div className="flex items-center justify-between gap-4">
          <span className="font-serif text-lg font-medium tracking-wider text-gold-accessible">
            {area.number}
          </span>
          <span
            aria-hidden="true"
            className="h-px flex-1 bg-charcoal/10 transition-colors duration-200 group-hover:bg-gold/55"
          />
          <Icon
            aria-hidden="true"
            className="h-4 w-4 shrink-0 stroke-[1.5] text-gold-accessible/85 transition-colors duration-200 group-hover:text-charcoal"
          />
        </div>
        <h3 className="mt-5 font-serif text-2xl font-medium leading-snug text-charcoal">
          <Link
            href={href}
            className="transition-colors hover:text-gold-accessible focus-visible:outline-2"
          >
            {area.title}
          </Link>
        </h3>
        <p className="mt-3 font-sans text-sm leading-relaxed text-muted">
          {area.shortSummary}
        </p>
      </div>

      <div className="mt-7 border-t border-charcoal/10 pt-4">
        <Link
          href={href}
          className="inline-flex min-h-[36px] items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.16em] text-charcoal transition-colors group-hover:text-gold-accessible"
        >
          {linkLabel}
          <ArrowRight
            aria-hidden="true"
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </article>
  );
}
