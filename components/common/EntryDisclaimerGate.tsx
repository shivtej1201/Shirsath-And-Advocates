'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { DISCLAIMER_VERSION, type Locale } from '@/lib/constants';
import { acknowledgeDisclaimer, isDisclaimerAcknowledged } from '@/lib/disclaimer';
import type { DisclaimerModalContent } from '@/lib/types';
import { localizedPath } from '@/lib/utils';
import { Button } from '@/components/common/Button';

const DISCLAIMER_CHANGE_EVENT = 'shirsath-disclaimer-change';

interface EntryDisclaimerGateProps {
  locale: Locale;
  chamberName: string;
  content: DisclaimerModalContent;
  version?: string;
  children: ReactNode;
}

function subscribeToDisclaimerStore(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(DISCLAIMER_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(DISCLAIMER_CHANGE_EVENT, callback);
  };
}

function normalizeRoutePath(pathname: string | null): string {
  if (!pathname) {
    return '/';
  }
  return pathname.endsWith('/') ? pathname : `${pathname}/`;
}

export function EntryDisclaimerGate({
  locale,
  chamberName,
  content,
  version = DISCLAIMER_VERSION,
  children,
}: EntryDisclaimerGateProps) {
  const pathname = usePathname();
  const [viewMode, setViewMode] = useState<'notice' | 'declined'>('notice');
  const [checked, setChecked] = useState(false);
  const [showValidation, setShowValidation] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const checkboxRef = useRef<HTMLInputElement>(null);
  const reopenButtonRef = useRef<HTMLButtonElement>(null);

  const storeStatus = useSyncExternalStore<'server' | 'pending' | 'accepted'>(
    subscribeToDisclaimerStore,
    () => (isDisclaimerAcknowledged(window.localStorage, version) ? 'accepted' : 'pending'),
    () => 'server'
  );

  const declarationPath = localizedPath(locale, 'declaration');
  const isReadingFullDeclaration = normalizeRoutePath(pathname) === declarationPath;
  const isGateActive = storeStatus === 'pending' && !isReadingFullDeclaration;

  useEffect(() => {
    if (!isGateActive) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (viewMode === 'notice') {
      checkboxRef.current?.focus({ preventScroll: true });
    } else {
      reopenButtonRef.current?.focus({ preventScroll: true });
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (viewMode !== 'notice') {
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        setShowValidation(false);
        setViewMode('declined');
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) {
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (event.shiftKey) {
          if (!active || active === first || !dialogRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !dialogRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isGateActive, viewMode]);

  const handleProceed = () => {
    if (!checked) {
      setShowValidation(true);
      checkboxRef.current?.focus();
      return;
    }
    setShowValidation(false);
    acknowledgeDisclaimer(window.localStorage, version);
    window.dispatchEvent(new Event(DISCLAIMER_CHANGE_EVENT));
  };

  const handleDecline = () => {
    setShowValidation(false);
    setViewMode('declined');
  };

  const handleReopenNotice = () => {
    setShowValidation(false);
    setViewMode('notice');
  };

  const handleReturnPrevious = () => {
    if (window.history.length > 1) {
      window.history.back();
    }
  };

  return (
    <>
      <div
        id="site-shell"
        inert={isGateActive || undefined}
        aria-hidden={isGateActive ? true : undefined}
        className="flex min-h-screen flex-col"
      >
        {children}
      </div>

      {isGateActive && viewMode === 'notice' ? (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-charcoal/82">
          <div className="flex min-h-full items-center justify-center p-3 sm:p-6">
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="entry-disclaimer-title"
              aria-describedby="entry-disclaimer-desc"
              className="hero-rise w-full max-w-xl border border-gold/55 bg-ivory p-5 text-charcoal sm:p-9"
            >
              <div className="flex items-center gap-3 border-b border-charcoal/14 pb-4 sm:gap-3.5 sm:pb-5">
                <Image
                  src="/logo/sa-monogram.svg"
                  alt=""
                  width={42}
                  height={42}
                  className="h-9 w-9 shrink-0 border border-gold/50 bg-charcoal sm:h-10 sm:w-10"
                />
                <div>
                  <p className="font-serif text-lg font-semibold leading-tight text-charcoal sm:text-xl">
                    {chamberName}
                  </p>
                  <p className="font-sans text-[11px] tracking-[0.14em] uppercase text-muted sm:text-xs">
                    {content.chamberSubtitle}
                  </p>
                </div>
              </div>

              <div className="mt-4 sm:mt-6">
                <p className="font-sans text-xs font-medium tracking-[0.2em] uppercase text-gold-accessible">
                  {content.eyebrow}
                </p>
                <h2
                  id="entry-disclaimer-title"
                  className="mt-1.5 font-serif text-xl font-medium leading-snug text-charcoal sm:mt-2 sm:text-3xl"
                >
                  {content.title}
                </h2>
                <div aria-hidden="true" className="mt-3 h-px w-14 bg-gold/80 sm:mt-4" />

                <div
                  id="entry-disclaimer-desc"
                  className="mt-3 space-y-2.5 font-sans text-sm leading-relaxed text-charcoal/85 sm:mt-4 sm:space-y-3"
                >
                  {content.noticeParagraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>

                <div className="mt-3 border-l-2 border-gold py-1 pl-3.5 sm:mt-4 sm:pl-4">
                  <p className="font-sans text-xs leading-relaxed text-muted">
                    {content.provisionalNotice}
                  </p>
                </div>

                <div className="mt-2 sm:mt-3">
                  <Link
                    href={declarationPath}
                    className="inline-flex min-h-[44px] items-center gap-2 font-sans text-xs font-medium tracking-[0.14em] uppercase text-charcoal underline decoration-gold underline-offset-4 transition-colors hover:text-gold-accessible"
                  >
                    {content.readDeclarationLabel}
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="mt-3 border-t border-charcoal/14 pt-4 sm:mt-4 sm:pt-5">
                <label
                  htmlFor="entry-disclaimer-checkbox"
                  className="flex min-h-[44px] cursor-pointer items-start gap-3 py-1 font-sans text-sm leading-relaxed text-charcoal"
                >
                  <input
                    ref={checkboxRef}
                    id="entry-disclaimer-checkbox"
                    type="checkbox"
                    checked={checked}
                    onChange={(event) => {
                      setChecked(event.target.checked);
                      if (event.target.checked) {
                        setShowValidation(false);
                      }
                    }}
                    aria-invalid={showValidation ? 'true' : undefined}
                    aria-describedby={showValidation ? 'entry-disclaimer-error' : undefined}
                    className="mt-1 h-4 w-4 shrink-0 border-charcoal/40 accent-charcoal"
                  />
                  <span>{content.checkboxLabel}</span>
                </label>

                {showValidation ? (
                  <p
                    id="entry-disclaimer-error"
                    role="alert"
                    className="mt-2 flex items-start gap-2 font-sans text-xs leading-relaxed text-red-900"
                  >
                    <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{content.validationError}</span>
                  </p>
                ) : null}

                <div className="mt-4 flex flex-col gap-3 sm:mt-5 sm:flex-row sm:items-center sm:justify-between">
                  <Button
                    type="button"
                    variant="primary"
                    onClick={handleProceed}
                    className="w-full sm:w-auto"
                  >
                    {content.proceedLabel}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleDecline}
                    className="w-full sm:w-auto"
                  >
                    {content.declineLabel}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {isGateActive && viewMode === 'declined' ? (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-charcoal text-ivory">
          <div className="flex min-h-full items-center justify-center p-4 sm:p-6">
            <div
              role="region"
              aria-labelledby="entry-declined-title"
              className="hero-rise w-full max-w-lg border border-gold/45 bg-charcoal p-6 sm:p-10"
            >
            <div className="flex items-center gap-3.5 border-b border-ivory/15 pb-5">
              <Image
                src="/logo/sa-monogram.svg"
                alt=""
                width={40}
                height={40}
                className="h-10 w-10 shrink-0 border border-gold/50"
              />
              <div>
                <p className="font-serif text-lg font-medium text-ivory">{chamberName}</p>
                <p className="font-sans text-xs tracking-[0.14em] uppercase text-gold">
                  {content.chamberSubtitle}
                </p>
              </div>
            </div>

            <h2
              id="entry-declined-title"
              className="mt-6 font-serif text-2xl font-medium text-ivory sm:text-3xl"
            >
              {content.declinedHeading}
            </h2>
            <p className="mt-3 font-sans text-sm leading-relaxed text-ivory/85">
              {content.declinedBody}
            </p>
            <p className="mt-3 font-sans text-xs leading-relaxed text-ivory/70">
              {content.declinedInstruction}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                ref={reopenButtonRef}
                type="button"
                variant="light"
                onClick={handleReopenNotice}
                className="w-full sm:w-auto"
              >
                <RotateCcw aria-hidden="true" className="h-4 w-4" />
                {content.reopenNoticeLabel}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={handleReturnPrevious}
                className="w-full border-ivory/35 text-ivory hover:border-ivory hover:bg-ivory/10 sm:w-auto"
              >
                <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                {content.goBackLabel}
              </Button>
            </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
