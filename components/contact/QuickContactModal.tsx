'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { ArrowRight, Mail, MapPin, Phone, Scale, X } from 'lucide-react';
import type { QuickContactContext } from '@/lib/contact-directory';
import type { QuickContactContent } from '@/lib/types';

interface QuickContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  context: QuickContactContext;
  copy: QuickContactContent;
  returnFocusRef: React.RefObject<HTMLButtonElement | null>;
}

export function QuickContactModal({
  isOpen,
  onClose,
  context,
  copy,
  returnFocusRef,
}: QuickContactModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const backgroundNodes = Array.from(
      document.querySelectorAll<HTMLElement>(
        'header, #main-content, footer, [data-quick-contact="true"]'
      )
    );
    const previousInert = backgroundNodes.map((el) => el.inert);
    const previousAriaHidden = backgroundNodes.map((el) => el.getAttribute('aria-hidden'));
    for (const el of backgroundNodes) {
      el.inert = true;
      el.setAttribute('aria-hidden', 'true');
    }

    closeButtonRef.current?.focus({ preventScroll: true });
    const triggerButton = returnFocusRef.current;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && modalRef.current) {
        const focusable = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) {
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (event.shiftKey) {
          if (!active || active === first || !modalRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !modalRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      backgroundNodes.forEach((el, idx) => {
        el.inert = previousInert[idx];
        const prevHidden = previousAriaHidden[idx];
        if (prevHidden === null) {
          el.removeAttribute('aria-hidden');
        } else {
          el.setAttribute('aria-hidden', prevHidden);
        }
      });
      window.removeEventListener('keydown', handleKeyDown);
      triggerButton?.focus({ preventScroll: true });
    };
  }, [isOpen, onClose, returnFocusRef]);

  if (!isOpen) {
    return null;
  }

  const { advocates, channels } = context;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-charcoal/70"
      onClick={onClose}
    >
      <div className="flex min-h-full items-center justify-center p-4 sm:p-6">
        <div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-contact-title"
          aria-describedby="quick-contact-notice"
          onClick={(event) => event.stopPropagation()}
          className="hero-rise w-full max-w-md border border-gold/50 bg-ivory p-6 text-charcoal sm:p-8"
        >
          <div className="flex items-start justify-between gap-4 border-b border-charcoal/14 pb-4">
            <div>
              <p className="font-sans text-xs font-medium tracking-[0.2em] uppercase text-gold-accessible">
                {context.districtName}
              </p>
              <h2
                id="quick-contact-title"
                className="mt-1 font-serif text-2xl font-medium text-charcoal"
              >
                {copy.modalTitle}
              </h2>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label={copy.closeLabel}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-charcoal/20 text-charcoal transition-colors hover:border-charcoal"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>

          <dl className="mt-5 divide-y divide-charcoal/12 border-b border-charcoal/12 text-sm">
            <div className="py-3">
              <dt className="flex items-center gap-3 font-sans text-[11px] font-medium tracking-[0.14em] uppercase text-muted">
                <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-gold-accessible" />
                <span>{copy.locationLabel}</span>
              </dt>
              <dd className="mt-0.5 pl-7 font-sans text-charcoal">{context.districtName}</dd>
            </div>

            <div className="py-3">
              <dt className="flex items-center gap-3 font-sans text-[11px] font-medium tracking-[0.14em] uppercase text-muted">
                <Scale aria-hidden="true" className="h-4 w-4 shrink-0 text-gold-accessible" />
                <span>{copy.practiceLabel}</span>
              </dt>
              <dd className="mt-0.5 pl-7 font-sans text-charcoal">
                {context.practiceAreaTitle ?? copy.generalPracticeFallback}
              </dd>
            </div>

            <div className="py-3">
              <dt className="font-sans text-[11px] font-medium tracking-[0.14em] uppercase text-muted">
                {copy.advocateLabel}
              </dt>
              <dd className="mt-1 font-sans text-charcoal">
                {advocates.length > 0 ? (
                  <ul className="space-y-1">
                    {advocates.map((adv) => (
                      <li key={adv.advocateId}>
                        <Link
                          href={adv.profileHref}
                          onClick={onClose}
                          className="inline-flex min-h-[44px] items-center font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                        >
                          {adv.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-xs text-muted">{copy.pendingCoverageLabel}</span>
                )}
              </dd>
            </div>
          </dl>

          <div className="mt-5 space-y-2.5">
            {channels.phoneHref ? (
              <a
                href={channels.phoneHref}
                className="flex min-h-[44px] w-full items-center justify-between border border-charcoal/25 bg-white px-4 py-2.5 font-sans text-sm font-medium text-charcoal transition-colors hover:border-charcoal"
              >
                <span className="flex items-center gap-2.5">
                  <Phone aria-hidden="true" className="h-4 w-4 text-gold-accessible" />
                  <span>{copy.callLabel}</span>
                </span>
                <span className="text-xs text-muted">{channels.phoneDisplay}</span>
              </a>
            ) : null}

            {channels.emailHref ? (
              <a
                href={channels.emailHref}
                className="flex min-h-[44px] w-full items-center justify-between border border-charcoal/25 bg-white px-4 py-2.5 font-sans text-sm font-medium text-charcoal transition-colors hover:border-charcoal"
              >
                <span className="flex items-center gap-2.5">
                  <Mail aria-hidden="true" className="h-4 w-4 text-gold-accessible" />
                  <span>{copy.emailLabel}</span>
                </span>
                <span className="text-xs text-muted">{channels.emailDisplay}</span>
              </a>
            ) : null}

            <Link
              href={channels.contactFormHref}
              onClick={onClose}
              className="flex min-h-[44px] w-full items-center justify-between border border-charcoal bg-charcoal px-4 py-2.5 font-sans text-sm font-medium text-ivory transition-colors hover:bg-charcoal/90"
            >
              <span>{copy.contactFormLabel}</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>

            {!channels.hasVerifiedPhone || !channels.hasVerifiedEmail ? (
              <p className="pt-1 font-sans text-xs leading-relaxed text-muted">
                {copy.channelsPendingNote}
              </p>
            ) : null}
          </div>

          <p
            id="quick-contact-notice"
            className="mt-5 border-l-2 border-gold py-1 pl-3 font-sans text-xs leading-relaxed text-muted"
          >
            {copy.notice}
          </p>
        </div>
      </div>
    </div>
  );
}
