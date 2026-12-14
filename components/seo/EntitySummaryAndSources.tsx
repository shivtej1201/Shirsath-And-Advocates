import { ExternalLink } from 'lucide-react';
import type { Locale } from '@/lib/constants';
import type { LocalizedSourceCitation } from '@/lib/content-sources';
import type { EntityQuickFact } from '@/lib/site-entity';
import { SITE_ENTITY } from '@/lib/site-entity';

interface EntityQuickFactsProps {
  locale: Locale;
  heading?: string;
  facts: EntityQuickFact[];
}

/**
 * Renders concise, factual practice and jurisdiction quick facts cleanly in
 * server-rendered HTML so both human readers and AI/search parsers read
 * verified entity relationships without promotional framing.
 */
export function EntityQuickFacts({ locale, heading, facts }: EntityQuickFactsProps) {
  if (facts.length === 0) {
    return null;
  }

  const isMr = locale === 'mr';
  const resolvedHeading =
    heading ?? (isMr ? 'सत्यापित मुख्य तपशील (Quick Facts)' : 'Verified Practice Quick Facts');

  return (
    <div className="border border-charcoal/14 bg-ivory-soft p-6">
      <h2 className="font-serif text-xl font-medium text-charcoal">{resolvedHeading}</h2>
      <div aria-hidden="true" className="mt-2.5 h-px w-10 bg-gold/75" />
      <dl className="mt-4 divide-y divide-charcoal/12 border-t border-charcoal/12 text-xs">
        {facts.map((fact) => (
          <div key={fact.label} className="py-3">
            <dt className="font-sans font-medium uppercase tracking-[0.14em] text-muted">
              {fact.label}
            </dt>
            <dd className="mt-1 font-sans text-sm leading-relaxed text-charcoal">
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

interface AuthoritativeSourcesProps {
  locale: Locale;
  heading?: string;
  intro?: string;
  sources: LocalizedSourceCitation[];
  includeReviewStamp?: boolean;
}

/**
 * Renders authoritative official court, statutory, land-record, and Bar Council
 * references supporting factual statements on the page.
 */
export function AuthoritativeSources({
  locale,
  heading,
  intro,
  sources,
  includeReviewStamp = false,
}: AuthoritativeSourcesProps) {
  if (sources.length === 0) {
    return null;
  }

  const isMr = locale === 'mr';
  const resolvedHeading =
    heading ??
    (isMr
      ? 'अधिकृत न्यायालयीन व वैधानिक संदर्भ स्रोत'
      : 'Official Judicial & Statutory References');
  const resolvedIntro =
    intro ??
    (isMr
      ? 'खालील अधिकृत शासकीय, न्यायालयीन आणि बार कौन्सिल संकेतस्थळे संदर्भ पडताळणीसाठी दिली आहेत.'
      : 'Authoritative government, court, statutory repository, and Bar Council portals referenced for procedural accuracy.');

  return (
    <div className="border-t border-charcoal/14 pt-6">
      <h2 className="font-serif text-xl font-medium text-charcoal">{resolvedHeading}</h2>
      <p className="mt-2 font-sans text-xs leading-relaxed text-muted">{resolvedIntro}</p>
      <ul className="mt-4 divide-y divide-charcoal/12 border-y border-charcoal/12">
        {sources.map((src) => (
          <li key={src.id} className="py-3">
            <a
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-[44px] items-center gap-1.5 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-4 transition-colors hover:text-gold-accessible"
            >
              <span>{src.title}</span>
              <ExternalLink
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 stroke-[1.75] text-gold-accessible"
              />
            </a>
            <p className="mt-0.5 font-sans text-xs leading-relaxed text-muted">
              {src.publisher} — {src.description}
            </p>
          </li>
        ))}
      </ul>
      {includeReviewStamp ? (
        <p className="mt-3 font-sans text-[11px] font-medium text-muted">
          {isMr
            ? SITE_ENTITY.editorialGovernance.reviewLabelMr
            : SITE_ENTITY.editorialGovernance.reviewLabelEn}
        </p>
      ) : null}
    </div>
  );
}
