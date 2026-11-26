import Link from 'next/link';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import type { SiteContent } from '@/lib/types';
import { localizedPath } from '@/lib/utils';

interface ContactDetailsProps {
  content: SiteContent;
}

export function ContactDetails({ content }: ContactDetailsProps) {
  const { locale, office, contact } = content;

  const items = [
    {
      icon: MapPin,
      label: office.addressLabel,
      value: office.addressValue,
    },
    {
      icon: Phone,
      label: office.phoneLabel,
      value: office.phoneValue,
    },
    {
      icon: Mail,
      label: office.emailLabel,
      value: office.emailValue,
    },
    {
      icon: Clock,
      label: office.timingsLabel,
      value: office.timingsValue,
    },
  ];

  return (
    <aside className="flex flex-col justify-between border-t-2 border-charcoal pt-6">
      <div>
        <p className="font-sans text-xs font-medium uppercase tracking-[0.2em] text-gold-accessible">
          {office.name}
        </p>
        <h2 className="mt-2 font-serif text-2xl font-medium text-charcoal sm:text-3xl">
          {contact.detailsHeading}
        </h2>
        <div aria-hidden="true" className="mt-4 h-px w-12 bg-gold/75" />

        <dl className="mt-7 divide-y divide-charcoal/12 border-y border-charcoal/12">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-start gap-3.5 py-4">
                <Icon
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold-accessible"
                />
                <div>
                  <dt className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted">
                    {item.label}
                  </dt>
                  <dd className="mt-1 font-sans text-sm leading-relaxed text-charcoal">
                    {item.value}
                  </dd>
                </div>
              </div>
            );
          })}
        </dl>
      </div>

      <div className="mt-7 flex flex-col gap-1">
        <Link
          href={localizedPath(locale, 'office')}
          className="inline-flex min-h-[44px] items-center font-sans text-xs font-medium uppercase tracking-[0.14em] text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
        >
          {contact.officeMapLinkLabel}
        </Link>
        <p className="mt-3 font-sans text-xs leading-relaxed text-muted">
          {contact.declarationReminder}
        </p>
        <Link
          href={localizedPath(locale, 'declaration')}
          className="mt-2 inline-flex min-h-[44px] items-center font-sans text-xs font-medium uppercase tracking-[0.14em] text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
        >
          {contact.declarationLinkLabel}
        </Link>
      </div>
    </aside>
  );
}
