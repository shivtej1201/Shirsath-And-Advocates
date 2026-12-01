import { createBrowserClient } from '@supabase/ssr';

/**
 * Creates a browser Supabase client using public project URL and publishable key.
 * Keep privileged mutations and service-role credentials strictly server-side.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}
