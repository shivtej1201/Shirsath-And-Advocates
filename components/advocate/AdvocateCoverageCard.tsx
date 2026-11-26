import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import type { VerifiedAdvocateCoverageProfile } from '@/lib/advocate-directory';

interface AdvocateCoverageCardProps {
  advocate: VerifiedAdvocateCoverageProfile;
  districtName: string;
  enrolmentLabel: string;
  languagesLabel: string;
  profileLinkLabel: string;
}

export function AdvocateCoverageCard({
  advocate,
  districtName,
  enrolmentLabel,
  languagesLabel,
  profileLinkLabel,
}: AdvocateCoverageCardProps) {
  return (
    <div className="border-t-2 border-charcoal pt-6">
      <p className="font-sans text-xs font-medium tracking-[0.18em] uppercase text-gold-accessible">
        {advocate.designation} · {advocate.chamber}
      </p>
      <h3 className="mt-2 font-serif text-2xl font-medium text-charcoal">
        {advocate.name}
      </h3>
      <p className="mt-2 flex items-center gap-2 font-sans text-sm text-muted">
        <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-gold-accessible" />
        <span>
          {districtName} — {advocate.location}
        </span>
      </p>

      <dl className="mt-5 divide-y divide-charcoal/12 border-y border-charcoal/12">
        <div className="py-3.5">
          <dt className="font-sans text-xs font-medium tracking-[0.14em] uppercase text-muted">
            {languagesLabel}
          </dt>
          <dd className="mt-1 font-sans text-sm leading-relaxed text-charcoal">
            {advocate.languagesValue}
          </dd>
        </div>
        <div className="py-3.5">
          <dt className="font-sans text-xs font-medium tracking-[0.14em] uppercase text-muted">
            {enrolmentLabel}
          </dt>
          <dd className="mt-1 font-sans text-sm leading-relaxed text-charcoal">
            {advocate.enrolmentValue}
          </dd>
        </div>
      </dl>

      <div className="mt-5">
        <Link
          href={advocate.profileHref}
          className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 transition-colors hover:text-gold-accessible"
        >
          {profileLinkLabel}
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
