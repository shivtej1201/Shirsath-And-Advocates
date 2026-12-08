'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/SurfaceCard';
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
    <div className="min-h-screen bg-ivory-soft text-charcoal">
      <header className="sticky top-0 z-30 border-b border-charcoal/14 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center border border-gold/50 bg-charcoal font-serif text-sm font-semibold text-ivory">
              S
            </span>
            <div>
              <p className="font-serif text-lg font-medium leading-tight text-charcoal">
                Shirsath &amp; Associates · SEO Intelligence
              </p>
              <p className="text-[11px] text-muted">
                Private Internal Command Center · Bilingual 742-Page Corpus
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            {permissions.canExportReports ? (
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleExport('csv', 'pages')}
                >
                  Export CSV
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => handleExport('xlsx', 'all')}
                >
                  Export Full XLSX
                </Button>
              </div>
            ) : null}

            <div className="flex min-h-[44px] items-center gap-2 border border-gold/50 bg-ivory px-3 py-1">
              <span className="font-medium text-charcoal">{user.displayName ?? user.email}</span>
              <StatusBadge tone="charcoal" className="px-1.5 py-0.5 text-[10px] uppercase">
                {user.role}
              </StatusBadge>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              isLoading={signingOut}
              loadingLabel="Signing out..."
              className="border border-charcoal/18 text-muted hover:text-charcoal"
            >
              Sign out
            </Button>
          </div>
        </div>

        <nav
          aria-label="Command Center sections"
          className="mx-auto flex max-w-7xl gap-1 overflow-x-auto border-t border-charcoal/10 px-5 py-1.5 sm:px-8"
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
                aria-current={active ? 'page' : undefined}
                className={`inline-flex min-h-[44px] items-center whitespace-nowrap px-3 py-2 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-charcoal text-ivory'
                    : 'text-muted hover:bg-ivory-deep/70 hover:text-charcoal'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-6 sm:px-8">{children}</main>
    </div>
  );
}
