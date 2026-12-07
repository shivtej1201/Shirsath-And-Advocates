import { redirect } from 'next/navigation';
import { AdminLoginClient } from '@/components/admin/AdminLoginClient';
import { getOptionalSeoSession } from '@/lib/seo-intelligence/auth';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage() {
  const session = await getOptionalSeoSession();

  if (session.configured && session.user) {
    redirect('/admin/seo');
  }

  return (
    <main className="min-h-screen bg-[#FAF9F6]">
      <AdminLoginClient supabaseConfigured={session.configured} />
    </main>
  );
}
