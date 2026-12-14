import Link from 'next/link';
import {
  ArrowRight,
  Clock,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { formatEnquiryAvailabilityDisplay, getContactChannels } from '@/lib/contact-directory';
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
    <aside className="flex flex-col border-t-2 border-charcoal pt-6">
      <div>
        <p className="font-sans text-xs font-medium uppercase tracking-[0.2em] text-gold-accessible">
          {office.name}
        </p>
        <h2 className="mt-2 font-serif text-2xl font-medium text-charcoal sm:text-3xl">
          {contact.detailsHeading}
        </h2>
        <div aria-hidden="true" className="mt-4 h-px w-12 bg-gold/75" />

        <div className="mt-7 border border-gold/65 border-l-2 border-l-gold bg-ivory-soft p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border border-gold/45 bg-white text-gold-accessible">
              <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 stroke-[1.75]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-gold-accessible">
                {office.addressLabel}
              </p>
              <p className="mt-1 font-sans text-sm font-medium leading-relaxed text-charcoal">
                {office.addressValue}
              </p>
            </div>
          </div>
        </div>

        <dl className="mt-5 divide-y divide-charcoal/12 border-y border-charcoal/12">
          <div className="py-4">
            <dt className="flex items-center gap-3 font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted">
              <Phone
                aria-hidden="true"
                className="h-4 w-4 shrink-0 stroke-[1.75] text-gold-accessible"
              />
              <span>{office.phoneLabel}</span>
            </dt>
            <dd className="mt-1 pl-7 font-sans text-sm leading-relaxed text-charcoal">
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
              <dt className="flex items-center gap-3 font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted">
                <MessageCircle
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 stroke-[1.75] text-gold-accessible"
                />
                <span>{office.whatsappLabel ?? (isMr ? 'व्हॉट्सअ‍ॅप' : 'WhatsApp')}</span>
              </dt>
              <dd className="mt-1 pl-7 font-sans text-sm leading-relaxed text-charcoal">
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
              <dt className="flex items-center gap-3 font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted">
                <Mail
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 stroke-[1.75] text-gold-accessible"
                />
                <span>{office.emailLabel}</span>
              </dt>
              <dd className="mt-1 pl-7 font-sans text-sm leading-relaxed text-charcoal">
                <a
                  href={channels.emailHref}
                  className="inline-flex min-h-[44px] items-center break-all font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible sm:break-normal"
                >
                  {channels.emailDisplay}
                </a>
              </dd>
            </div>
          ) : null}

          {office.availabilityLabel && office.availabilityValue ? (
            <div className="py-4">
              <dt className="flex items-center gap-3 font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted">
                <ShieldCheck
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 stroke-[1.75] text-gold-accessible"
                />
                <span>{office.availabilityLabel}</span>
              </dt>
              <dd className="mt-1 pl-7 font-sans text-sm leading-relaxed text-charcoal">
                {formatEnquiryAvailabilityDisplay(locale, office.availabilityValue)}
              </dd>
            </div>
          ) : null}

          <div className="py-4">
            <dt className="flex items-center gap-3 font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted">
              <Clock
                aria-hidden="true"
                className="h-4 w-4 shrink-0 stroke-[1.75] text-gold-accessible"
              />
              <span>{office.timingsLabel}</span>
            </dt>
            <dd className="mt-1 pl-7 font-sans text-sm leading-relaxed text-charcoal">
              {office.timingsValue}
            </dd>
          </div>

          <div className="py-4">
            <dt className="flex items-center gap-3 font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted">
              <Globe
                aria-hidden="true"
                className="h-4 w-4 shrink-0 stroke-[1.75] text-gold-accessible"
              />
              <span>{office.languagesLabel}</span>
            </dt>
            <dd className="mt-1 pl-7 font-sans text-sm leading-relaxed text-charcoal">
              {office.languagesValue}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-8 flex flex-col gap-1 border-t border-charcoal/14 pt-6">
        <Link
          href={localizedPath(locale, 'office')}
          className="group inline-flex min-h-[44px] items-center gap-1.5 font-sans text-xs font-medium uppercase tracking-[0.14em] text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
        >
          <span>{contact.officeMapLinkLabel}</span>
          <ArrowRight
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </Link>
        <p className="mt-3 font-sans text-xs leading-relaxed text-muted">
          {contact.declarationReminder}
        </p>
        <Link
          href={localizedPath(locale, 'declaration')}
          className="group mt-2 inline-flex min-h-[44px] items-center gap-1.5 font-sans text-xs font-medium uppercase tracking-[0.14em] text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
        >
          <span>{contact.declarationLinkLabel}</span>
          <ArrowRight
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </aside>
  );
}
