import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { requireSeoAdminSession } from '@/lib/seo-intelligence/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminSeoLayout({ children }: { children: ReactNode }) {
  const session = await requireSeoAdminSession('canViewDashboard');

  return (
    <AdminShell user={session.user} permissions={session.permissions}>
      {children}
    </AdminShell>
  );
}
