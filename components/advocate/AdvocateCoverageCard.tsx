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
    <div className="border-t-2 border-charcoal bg-ivory/60 p-6">
      <p className="font-sans text-xs font-medium uppercase tracking-[0.2em] text-gold-accessible">
        {advocate.designation}
      </p>
      <p className="mt-2 font-serif text-2xl font-medium text-charcoal">
        {advocate.name}
      </p>
      <p className="mt-1 font-sans text-xs text-muted">{districtName}</p>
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
          className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
        >
          <span>{profileLinkLabel}</span>
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
