import Link from 'next/link';
import { Clock, Globe, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { getContactChannels } from '@/lib/contact-directory';
import type { SiteContent } from '@/lib/types';
import { localizedPath } from '@/lib/utils';
import { buildContextualWhatsAppHref } from '@/lib/whatsapp';

interface ContactDetailsProps {
  content: SiteContent;
}

export function ContactDetails({ content }: ContactDetailsProps) {
  const { locale, office, contact } = content;
  const channels = getContactChannels(locale);
  const whatsappHref =
    channels.whatsapp.enabled && channels.whatsapp.href
      ? buildContextualWhatsAppHref({
          baseHref: channels.whatsapp.href,
          locale,
          pathname: localizedPath(locale, 'contact'),
        })
      : null;

  const isMr = locale === 'mr';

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
          <div className="py-4">
            <dt className="flex items-center gap-3.5 font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted">
              <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-gold-accessible" />
              <span>{office.addressLabel}</span>
            </dt>
            <dd className="mt-1 pl-[1.875rem] font-sans text-sm leading-relaxed text-charcoal">
              {office.addressValue}
            </dd>
          </div>

          <div className="py-4">
            <dt className="flex items-center gap-3.5 font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted">
              <Phone aria-hidden="true" className="h-4 w-4 shrink-0 text-gold-accessible" />
              <span>{office.phoneLabel}</span>
            </dt>
            <dd className="mt-1 pl-[1.875rem] font-sans text-sm leading-relaxed text-charcoal">
              {channels.phoneHref ? (
                <a
                  href={channels.phoneHref}
                  className="inline-flex min-h-[44px] items-center font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                >
                  {office.phoneValue}
                </a>
              ) : (
                office.phoneValue
              )}
            </dd>
          </div>

          {whatsappHref ? (
            <div className="py-4">
              <dt className="flex items-center gap-3.5 font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted">
                <MessageCircle
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-gold-accessible"
                />
                <span>{office.whatsappLabel ?? (isMr ? 'व्हॉट्सअ‍ॅप' : 'WhatsApp')}</span>
              </dt>
              <dd className="mt-1 pl-[1.875rem] font-sans text-sm leading-relaxed text-charcoal">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                >
                  {isMr
                    ? `व्हॉट्सअ‍ॅप (${office.phoneValue})`
                    : `WhatsApp (${office.phoneValue})`}
                </a>
              </dd>
            </div>
          ) : null}

          {channels.hasVerifiedEmail && channels.emailHref ? (
            <div className="py-4">
              <dt className="flex items-center gap-3.5 font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted">
                <Mail aria-hidden="true" className="h-4 w-4 shrink-0 text-gold-accessible" />
                <span>{office.emailLabel}</span>
              </dt>
              <dd className="mt-1 pl-[1.875rem] font-sans text-sm leading-relaxed text-charcoal">
                <a
                  href={channels.emailHref}
                  className="inline-flex min-h-[44px] items-center font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                >
                  {channels.emailDisplay}
                </a>
              </dd>
            </div>
          ) : null}

          {office.availabilityLabel && office.availabilityValue ? (
            <div className="py-4">
              <dt className="flex items-center gap-3.5 font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted">
                <Clock aria-hidden="true" className="h-4 w-4 shrink-0 text-gold-accessible" />
                <span>{office.availabilityLabel}</span>
              </dt>
              <dd className="mt-1 pl-[1.875rem] font-sans text-sm leading-relaxed text-charcoal">
                {office.availabilityValue}
              </dd>
            </div>
          ) : null}

          <div className="py-4">
            <dt className="flex items-center gap-3.5 font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted">
              <Clock aria-hidden="true" className="h-4 w-4 shrink-0 text-gold-accessible" />
              <span>{office.timingsLabel}</span>
            </dt>
            <dd className="mt-1 pl-[1.875rem] font-sans text-sm leading-relaxed text-charcoal">
              {office.timingsValue}
            </dd>
          </div>

          <div className="py-4">
            <dt className="flex items-center gap-3.5 font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted">
              <Globe aria-hidden="true" className="h-4 w-4 shrink-0 text-gold-accessible" />
              <span>{office.languagesLabel}</span>
            </dt>
            <dd className="mt-1 pl-[1.875rem] font-sans text-sm leading-relaxed text-charcoal">
              {office.languagesValue}
            </dd>
          </div>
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
