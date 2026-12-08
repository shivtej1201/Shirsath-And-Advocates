'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/common/Button';
import { NoticeCallout, SurfaceCard } from '@/components/common/SurfaceCard';
import { createClient } from '@/lib/supabase/client';

export function AdminLoginClient({
  supabaseConfigured,
}: {
  supabaseConfigured: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);

    if (!supabaseConfigured) {
      setErrorMsg('Supabase Auth environment variables are not configured yet.');
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setErrorMsg(error.message || 'Authentication failed. Check allowlist credentials.');
        setSubmitting(false);
        return;
      }
      router.push('/admin/seo');
      router.refresh();
    } catch {
      setErrorMsg('Unexpected sign-in error occurred.');
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
      <SurfaceCard variant="featured" padding="spacious" className="p-8">
        <div className="mb-6 border-b border-charcoal/12 pb-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-accessible">
            Internal Operations Only
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-charcoal">
            SEO Command Center
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            Shirsath &amp; Associates — Allowlisted operator sign-in (owner, admin, analyst, or
            reviewer). No public registration is enabled.
          </p>
        </div>

        {!supabaseConfigured ? (
          <NoticeCallout as="div" role="status" tone="warning" className="mb-5 p-4 text-xs">
            <p className="font-semibold">Status: NOT_CONFIGURED</p>
            <p className="mt-1">
              Authentication is currently inactive in this environment. Server credentials must be
              configured before operator sign-in is enabled.
            </p>
          </NoticeCallout>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-medium text-charcoal">
              Allowlisted Work Email
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="advocate@shirsathassociates.in"
              className="mt-1.5 min-h-[44px] w-full rounded-none border border-charcoal/25 bg-ivory-soft px-3 py-2.5 text-sm text-charcoal focus:border-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-medium text-charcoal">
              Password
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-none border border-charcoal/25 bg-ivory-soft px-3 py-2.5 text-sm text-charcoal focus:border-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            />
          </div>

          {errorMsg ? (
            <NoticeCallout as="div" role="alert" tone="danger" className="px-3.5 py-2.5 text-xs">
              {errorMsg}
            </NoticeCallout>
          ) : null}

          <Button
            type="submit"
            variant="primary"
            disabled={!supabaseConfigured}
            isLoading={submitting}
            loadingLabel="Verifying session..."
            className="w-full"
          >
            Sign In to Command Center
          </Button>
        </form>

        <p className="mt-6 border-t border-charcoal/12 pt-4 text-[11px] leading-relaxed text-muted">
          Strict separation notice: this portal never accesses client enquiries, privilege notes,
          or consent logs. Protected with <code className="font-mono">X-Robots-Tag: noindex, nofollow</code>.
        </p>
      </SurfaceCard>
    </div>
  );
}
