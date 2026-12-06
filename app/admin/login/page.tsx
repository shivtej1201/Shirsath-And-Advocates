import { redirect } from 'next/navigation';
import { AdminLoginClient } from '@/components/admin/AdminLoginClient';
import { getOptionalSeoSession } from '@/lib/seo-intelligence/auth';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage() {
  const session = await getOptionalSeoSession();

  if (session.configured && session.user) {
    redirect('/admin/seo');
  }

  const missingEnvKeys: string[] = [];
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()) missingEnvKeys.push('NEXT_PUBLIC_SUPABASE_URL');
  if (!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()) {
    missingEnvKeys.push('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
  }
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()) {
    missingEnvKeys.push('SUPABASE_SERVICE_ROLE_KEY');
  }

  return (
    <main className="min-h-screen bg-[#FAF9F6]">
      <AdminLoginClient
        supabaseConfigured={session.configured}
        missingEnvKeys={missingEnvKeys}
      />
    </main>
  );
}
