'use client';

import { useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { trackAnalyticsEvent } from '@/lib/analytics';
import type { Locale } from '@/lib/constants';
import type { ContactFieldLabels } from '@/lib/types';
import { createContactSchema, type ContactFormValues } from '@/lib/validation';
import { Button } from '@/components/common/Button';

interface ContactFormProps {
  locale: Locale;
  heading: string;
  fields: ContactFieldLabels;
}

export function ContactForm({ locale, heading, fields }: ContactFormProps) {
  const schema = useMemo(() => createContactSchema(locale), [locale]);
  const [submitState, setSubmitState] = useState<'idle' | 'success' | 'error'>('idle');
  const [submittedReference, setSubmittedReference] = useState<string>('');
  const [serverError, setServerError] = useState<string>('');
  const [hasStarted, setHasStarted] = useState(false);
  const activeSubmissionRef = useRef<Promise<void> | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      subject: '',
      preferredLanguage: locale,
      message: '',
      consent: false,
      honeypot: '',
      locale,
    },
  });

  const handleFirstInteraction = () => {
    if (!hasStarted) {
      setHasStarted(true);
      trackAnalyticsEvent('contact_form_start', { locale });
    }
  };

  const onSubmit = async (values: ContactFormValues) => {
    setSubmitState('idle');
    setSubmittedReference('');
    setServerError('');
    trackAnalyticsEvent('contact_form_submit', {
      locale,
      preferred_language: values.preferredLanguage,
    });

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...values,
          locale,
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | {
            ok?: boolean;
            success?: boolean;
            reference?: string;
            error?: string;
            message?: string;
            requestId?: string;
          }
        | null;

      if (!response.ok || (!data?.ok && !data?.success)) {
        setSubmitState('error');
        setServerError(data?.message || fields.errorFallback);
        return;
      }

      const referenceNo =
        typeof data?.reference === 'string' && data.reference.trim()
          ? data.reference.trim()
          : '';
      setSubmittedReference(referenceNo);
      setSubmitState('success');
      trackAnalyticsEvent('email_success', { locale });
      reset({
        name: '',
        email: '',
        phone: '',
        subject: '',
        preferredLanguage: locale,
        message: '',
        consent: false,
        honeypot: '',
        locale,
      });
      setHasStarted(false);
    } catch {
      setSubmitState('error');
      setServerError(fields.errorFallback);
    }
  };

  const validatedSubmit = handleSubmit(onSubmit);

  const inputControlClasses =
    'mt-2 block min-h-[44px] w-full border border-charcoal/30 bg-ivory/35 px-3.5 py-2.5 font-sans text-sm text-charcoal placeholder:text-muted focus:border-charcoal focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';
  const selectControlClasses =
    'mt-2 block min-h-[44px] w-full border border-charcoal/30 bg-ivory/35 px-3.5 py-2.5 font-sans text-sm text-charcoal focus:border-charcoal focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';
  const textareaControlClasses =
    'mt-2 block w-full border border-charcoal/30 bg-ivory/35 px-3.5 py-3 font-sans text-sm leading-relaxed text-charcoal placeholder:text-muted focus:border-charcoal focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';

  return (
    <div className="border border-charcoal/14 bg-white p-6 sm:p-10">
      <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
        {heading}
      </h2>
      <div aria-hidden="true" className="mt-4 h-px w-14 bg-gold/75" />

      <div className="mt-6 border-l-2 border-gold py-1 pl-4">
        <p className="font-sans text-xs leading-relaxed text-charcoal/85">
          {fields.confidentialityNotice}
        </p>
      </div>

      {submitState === 'success' ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 flex items-start gap-3 border border-charcoal/20 bg-ivory p-5"
        >
          <CheckCircle2
            aria-hidden="true"
            className="mt-0.5 h-5 w-5 shrink-0 text-gold-accessible"
          />
          <div>
            <h3 className="font-serif text-xl font-medium text-charcoal">
              {fields.successTitle}
            </h3>
            <p className="mt-1 font-sans text-sm leading-relaxed text-charcoal/85">
              {fields.successMessage}
            </p>
            {submittedReference ? (
              <p
                data-testid="enquiry-reference"
                className="mt-2 font-mono text-xs font-medium tracking-wide text-charcoal"
              >
                {locale === 'mr' ? 'संदर्भ क्रमांक:' : 'Reference No.:'} {submittedReference}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      {submitState === 'error' ? (
        <div
          role="alert"
          aria-live="assertive"
          className="mt-6 flex items-start gap-3 border border-red-800/35 bg-red-50/70 p-5 text-red-950"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-red-800" />
          <div>
            <h3 className="font-serif text-xl font-medium">{fields.errorTitle}</h3>
            <p className="mt-1 font-sans text-sm leading-relaxed">
              {serverError || fields.errorFallback}
            </p>
          </div>
        </div>
      ) : null}

      <form
        noValidate
        aria-busy={isSubmitting}
        onSubmit={(event) => {
          event.preventDefault();
          if (activeSubmissionRef.current || isSubmitting) {
            return;
          }
          const submission = Promise.resolve(validatedSubmit(event)).finally(() => {
            activeSubmissionRef.current = null;
          });
          activeSubmissionRef.current = submission;
        }}
        onFocus={handleFirstInteraction}
        className="mt-7 space-y-6"
      >
        {/* Honeypot anti-spam trap; kept hidden from assistive tech and keyboard focus */}
        <div aria-hidden="true" className="sr-only">
          <label htmlFor="contact-website">Website</label>
          <input
            id="contact-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            {...register('honeypot')}
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-name"
              className="block font-sans text-xs font-medium uppercase tracking-[0.14em] text-charcoal"
            >
              {fields.name} <span aria-hidden="true">*</span>
            </label>
            <input
              id="contact-name"
              type="text"
              autoComplete="name"
              placeholder={fields.namePlaceholder}
              aria-required="true"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'contact-name-error' : undefined}
              {...register('name')}
              className={inputControlClasses}
            />
            {errors.name ? (
              <p id="contact-name-error" role="alert" className="mt-1.5 font-sans text-xs text-red-800">
                {errors.name.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="block font-sans text-xs font-medium uppercase tracking-[0.14em] text-charcoal"
            >
              {fields.email} <span aria-hidden="true">*</span>
            </label>
            <input
              id="contact-email"
              type="email"
              autoComplete="email"
              placeholder={fields.emailPlaceholder}
              aria-required="true"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'contact-email-error' : undefined}
              {...register('email')}
              className={inputControlClasses}
            />
            {errors.email ? (
              <p id="contact-email-error" role="alert" className="mt-1.5 font-sans text-xs text-red-800">
                {errors.email.message}
              </p>
            ) : null}
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-phone"
              className="block font-sans text-xs font-medium uppercase tracking-[0.14em] text-charcoal"
            >
              {fields.phone} <span aria-hidden="true">*</span>
            </label>
            <input
              id="contact-phone"
              type="tel"
              autoComplete="tel"
              placeholder={fields.phonePlaceholder}
              aria-required="true"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
              {...register('phone')}
              className={inputControlClasses}
            />
            {errors.phone ? (
              <p id="contact-phone-error" role="alert" className="mt-1.5 font-sans text-xs text-red-800">
                {errors.phone.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="contact-preferred-language"
              className="block font-sans text-xs font-medium uppercase tracking-[0.14em] text-charcoal"
            >
              {fields.preferredLanguage} <span aria-hidden="true">*</span>
            </label>
            <select
              id="contact-preferred-language"
              aria-invalid={Boolean(errors.preferredLanguage)}
              aria-describedby={
                errors.preferredLanguage ? 'contact-language-error' : undefined
              }
              {...register('preferredLanguage')}
              className={selectControlClasses}
            >
              <option value="en">{fields.preferredLanguageOptions.en}</option>
              <option value="mr">{fields.preferredLanguageOptions.mr}</option>
            </select>
            {errors.preferredLanguage ? (
              <p id="contact-language-error" role="alert" className="mt-1.5 font-sans text-xs text-red-800">
                {errors.preferredLanguage.message}
              </p>
            ) : null}
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-subject"
            className="block font-sans text-xs font-medium uppercase tracking-[0.14em] text-charcoal"
          >
            {fields.subject}
          </label>
          <input
            id="contact-subject"
            type="text"
            placeholder={fields.subjectPlaceholder}
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
            {...register('subject')}
            className={inputControlClasses}
          />
          {errors.subject ? (
            <p id="contact-subject-error" role="alert" className="mt-1.5 font-sans text-xs text-red-800">
              {errors.subject.message}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="block font-sans text-xs font-medium uppercase tracking-[0.14em] text-charcoal"
          >
            {fields.message} <span aria-hidden="true">*</span>
          </label>
          <textarea
            id="contact-message"
            rows={5}
            placeholder={fields.messagePlaceholder}
            aria-required="true"
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? 'contact-message-error' : undefined}
            {...register('message')}
            className={textareaControlClasses}
          />
          {errors.message ? (
            <p id="contact-message-error" role="alert" className="mt-1.5 font-sans text-xs text-red-800">
              {errors.message.message}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="contact-consent"
            className="flex min-h-[44px] cursor-pointer items-start gap-3 py-1"
          >
            <input
              id="contact-consent"
              type="checkbox"
              aria-required="true"
              aria-invalid={Boolean(errors.consent)}
              aria-describedby={errors.consent ? 'contact-consent-error' : undefined}
              {...register('consent')}
              className="mt-0.5 h-5 w-5 shrink-0 accent-charcoal"
            />
            <span className="font-sans text-xs leading-relaxed text-charcoal/85">
              {fields.consent}
            </span>
          </label>
          {errors.consent ? (
            <p id="contact-consent-error" role="alert" className="mt-1.5 font-sans text-xs text-red-800">
              {errors.consent.message}
            </p>
          ) : null}
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
            loadingLabel={fields.submitting}
          >
            {fields.submit}
          </Button>
        </div>
      </form>
    </div>
  );
}
