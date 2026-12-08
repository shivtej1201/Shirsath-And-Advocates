'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { SeoAdminUser, SeoRolePermissions } from '@/lib/seo-intelligence/types';

export interface AdminNavItem {
  href: string;
  label: string;
}

const NAV_ITEMS: AdminNavItem[] = [
  { href: '/admin/seo', label: 'Overview' },
  { href: '/admin/seo/queries', label: 'Queries' },
  { href: '/admin/seo/drafts', label: 'Drafts (2+6)' },
  { href: '/admin/seo/pages', label: 'Pages (742)' },
  { href: '/admin/seo/opportunities', label: 'Opportunities & Diffs' },
  { href: '/admin/seo/impact', label: 'Growth Impact' },
  { href: '/admin/seo/authority', label: 'Authority & NAP' },
  { href: '/admin/seo/geo', label: 'GEO / AI' },
  { href: '/admin/seo/local', label: 'Local (39)' },
  { href: '/admin/seo/technical', label: 'Technical' },
  { href: '/admin/seo/operations', label: 'Operations' },
];

export function AdminShell({
  user,
  permissions,
  children,
}: {
  user: SeoAdminUser;
  permissions: SeoRolePermissions;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } finally {
      router.push('/admin/login');
      router.refresh();
    }
  }

  async function handleExport(format: 'csv' | 'xlsx', scope: string) {
    const res = await fetch(`/api/seo/reports/export?format=${format}&scope=${scope}`);
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shirsath-seo-${scope}.${format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#171717]">
      <header className="sticky top-0 z-30 border-b border-[#171717]/12 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#171717] font-serif text-sm font-semibold text-[#FAF9F6]">
              S
            </span>
            <div>
              <p className="font-serif text-lg font-medium leading-tight text-[#171717]">
                Shirsath &amp; Associates · SEO Intelligence
              </p>
              <p className="text-[11px] text-[#6F6A62]">
                Private Internal Command Center · Bilingual 742-Page Corpus
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            {permissions.canExportReports ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleExport('csv', 'pages')}
                  className="rounded-md border border-[#171717]/20 bg-white px-2.5 py-1.5 font-medium text-[#171717] transition hover:border-[#B08D57]"
                >
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('xlsx', 'all')}
                  className="rounded-md bg-[#171717] px-2.5 py-1.5 font-medium text-[#FAF9F6] transition hover:bg-[#2a2a2a]"
                >
                  Export Full XLSX
                </button>
              </div>
            ) : null}

            <div className="flex items-center gap-2 rounded-full border border-[#B08D57]/40 bg-[#F2EADF]/70 px-3 py-1">
              <span className="font-medium text-[#171717]">{user.displayName ?? user.email}</span>
              <span className="rounded bg-[#171717] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[#FAF9F6]">
                {user.role}
              </span>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="rounded-md border border-[#171717]/15 px-2.5 py-1.5 font-medium text-[#6F6A62] transition hover:border-[#171717] hover:text-[#171717]"
            >
              {signingOut ? 'Signing out...' : 'Sign out'}
            </button>
          </div>
        </div>

        <nav
          aria-label="Command Center sections"
          className="mx-auto flex max-w-7xl gap-1 overflow-x-auto border-t border-[#171717]/8 px-4 py-2 sm:px-6"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === '/admin/seo'
                ? pathname === '/admin/seo'
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-[#171717] text-[#FAF9F6]'
                    : 'text-[#6F6A62] hover:bg-[#F2EADF]/70 hover:text-[#171717]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</main>
    </div>
  );
}
