import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Building2,
  FileText,
  Gavel,
  Landmark,
  Scale,
  ShieldCheck,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { PracticeSlug } from '@/lib/constants';
import type { PracticeArea } from '@/lib/types';

const PRACTICE_ICONS: Record<PracticeSlug, LucideIcon> = {
  'criminal-law': ShieldCheck,
  'civil-law': Scale,
  'property-law': Landmark,
  'family-law': Users,
  'high-court-matters': Gavel,
  'banking-finance': Building2,
  'legal-drafting': FileText,
  'legal-consultation': BookOpen,
};

interface PracticeCardProps {
  area: PracticeArea;
  href: string;
  linkLabel: string;
  headingAs?: 'h2' | 'h3';
}

export function PracticeCard({
  area,
  href,
  linkLabel,
  headingAs = 'h3',
}: PracticeCardProps) {
  const Icon = PRACTICE_ICONS[area.slug];
  const Heading = headingAs;

  return (
    <article className="group relative border-l-2 border-l-transparent transition-colors duration-200 hover:border-l-gold hover:bg-charcoal/[0.02] focus-within:border-l-gold focus-within:bg-charcoal/[0.02]">
      <div className="grid gap-3 py-6 pl-4 pr-3 sm:grid-cols-12 sm:items-baseline sm:gap-6 sm:px-6 sm:py-7">
        <div className="flex items-center gap-3 sm:col-span-2">
          <span className="font-serif text-lg font-medium tracking-wider text-gold-accessible sm:text-xl">
            {area.number}
          </span>
          <Icon
            aria-hidden="true"
            className="h-4 w-4 shrink-0 stroke-[1.5] text-gold-accessible/80 transition-colors duration-200 group-hover:text-charcoal"
          />
        </div>

        <div className="sm:col-span-7">
          <Heading className="font-serif text-[1.45rem] font-medium leading-snug text-charcoal sm:text-[1.65rem]">
            <Link
              href={href}
              className="inline-flex min-h-[44px] items-center transition-colors group-hover:text-gold-accessible after:absolute after:inset-0"
            >
              {area.title}
            </Link>
          </Heading>
          <p className="mt-1.5 max-w-[65ch] font-sans text-sm leading-relaxed text-muted">
            {area.shortSummary}
          </p>
        </div>

        <div className="sm:col-span-3 sm:flex sm:items-center sm:justify-end">
          <span className="inline-flex min-h-[44px] items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.16em] text-charcoal transition-colors group-hover:text-gold-accessible">
            {linkLabel}
            <ArrowRight
              aria-hidden="true"
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
            />
          </span>
        </div>
      </div>
    </article>
  );
}
