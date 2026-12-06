'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export function AdminLoginClient({
  supabaseConfigured,
  missingEnvKeys,
}: {
  supabaseConfigured: boolean;
  missingEnvKeys: string[];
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
      <div className="rounded-xl border border-[#171717]/15 bg-white p-8 shadow-sm">
        <div className="mb-6 border-b border-[#171717]/10 pb-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7D5F32]">
            Internal Operations Only
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-[#171717]">
            SEO Command Center
          </h1>
          <p className="mt-1.5 text-sm text-[#6F6A62]">
            Shirsath &amp; Associates — Allowlisted operator sign-in (`owner`, `admin`, `analyst`, or
            `reviewer`). No public registration is enabled.
          </p>
        </div>

        {!supabaseConfigured ? (
          <div
            role="status"
            className="mb-5 rounded-lg border border-amber-700/30 bg-amber-50 p-4 text-xs text-amber-950"
          >
            <p className="font-semibold">Status: NOT_CONFIGURED</p>
            <p className="mt-1">
              Supabase Auth is currently inactive in this environment. Missing keys:{' '}
              <span className="font-mono">{missingEnvKeys.join(', ') || 'Supabase env'}</span>.
            </p>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-medium text-[#171717]">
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
              className="mt-1.5 w-full rounded-md border border-[#171717]/20 bg-[#FAF9F6] px-3 py-2.5 text-sm text-[#171717] focus:border-[#B08D57]"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-medium text-[#171717]">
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
              className="mt-1.5 w-full rounded-md border border-[#171717]/20 bg-[#FAF9F6] px-3 py-2.5 text-sm text-[#171717] focus:border-[#B08D57]"
            />
          </div>

          {errorMsg ? (
            <div
              role="alert"
              className="rounded-md border border-red-700/25 bg-red-50 px-3 py-2 text-xs text-red-900"
            >
              {errorMsg}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting || !supabaseConfigured}
            className="w-full rounded-md bg-[#171717] px-4 py-2.5 text-sm font-medium text-[#FAF9F6] transition hover:bg-[#2a2a2a] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? 'Verifying session...' : 'Sign In to Command Center'}
          </button>
        </form>

        <p className="mt-6 border-t border-[#171717]/10 pt-4 text-[11px] text-[#6F6A62]">
          Strict separation notice: this portal never accesses client enquiries, privilege notes,
          or consent logs. Protected with `X-Robots-Tag: noindex, nofollow`.
        </p>
      </div>
    </div>
  );
}
