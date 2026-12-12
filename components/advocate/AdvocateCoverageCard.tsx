import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { VerifiedAdvocateCoverageProfile } from '@/lib/advocate-directory';

interface AdvocateCoverageCardProps {
  advocate: VerifiedAdvocateCoverageProfile;
  districtName: string;
  enrolmentLabel?: string;
  languagesLabel: string;
  profileLinkLabel: string;
}

export function AdvocateCoverageCard({
  advocate,
  districtName,
  languagesLabel,
  profileLinkLabel,
}: AdvocateCoverageCardProps) {
  return (
    <div
      className={
        advocate.isPrincipal
          ? 'border border-gold/65 border-t-2 border-t-gold bg-white p-6 shadow-sm ring-1 ring-gold/15'
          : 'border border-charcoal/14 border-t-2 border-t-charcoal bg-ivory-soft p-6'
      }
    >
      {advocate.isPrincipal ? (
        <span className="inline-flex items-center border border-gold/55 bg-ivory px-2.5 py-0.5 font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold-accessible">
          {advocate.designation}
        </span>
      ) : (
        <p className="font-sans text-xs font-medium uppercase tracking-[0.18em] text-gold-accessible">
          {advocate.designation}
        </p>
      )}
      <p className="mt-2 font-serif text-2xl font-medium text-charcoal">
        {advocate.name}
      </p>
      {advocate.qualifications ? (
        <p className="mt-1 font-sans text-xs font-medium tracking-[0.08em] text-charcoal/85">
          {advocate.qualifications}
        </p>
      ) : null}
      <p className="mt-1.5 font-sans text-xs text-muted">{districtName}</p>
      <div className="mt-4 space-y-2 border-t border-charcoal/12 pt-4 text-xs">
        <p className="font-sans text-charcoal">
          <span className="font-medium text-muted">{languagesLabel}: </span>
          {advocate.languages}
        </p>
        <p className="font-sans text-charcoal/85">{advocate.coveredRegionLabel}</p>
      </div>
      <div className="mt-5">
        <Link
          href={advocate.profileHref}
          className="group inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 transition-colors hover:text-gold-accessible"
        >
          <span>{profileLinkLabel}</span>
          <ArrowRight
            aria-hidden="true"
            className="h-4 w-4 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </div>
  );
}
