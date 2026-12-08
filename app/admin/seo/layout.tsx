import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { getOptionalSeoSession } from '@/lib/seo-intelligence/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminSeoLayout({ children }: { children: ReactNode }) {
  const session = await getOptionalSeoSession();

  if (!session.configured || !session.user || !session.permissions) {
    redirect('/admin/login');
  }

  return (
    <AdminShell user={session.user} permissions={session.permissions}>
      {children}
    </AdminShell>
  );
}
