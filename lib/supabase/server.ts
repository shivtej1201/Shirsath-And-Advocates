import { createServerClient } from '@supabase/ssr';
import { createClient as createSupabaseJsClient, type SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

export class SupabaseConfigurationError extends Error {
  constructor(message = 'Database service is not configured.') {
    super(message);
    this.name = 'SupabaseConfigurationError';
  }
}

export class SupabasePersistenceError extends Error {
  constructor(message = 'Unable to persist enquiry record.') {
    super(message);
    this.name = 'SupabasePersistenceError';
  }
}

/**
 * Resolves the Supabase project URL from either server-only `SUPABASE_URL` or
 * standard `NEXT_PUBLIC_SUPABASE_URL` without exposing service credentials.
 */
export function getSupabaseUrl(): string | undefined {
  const url =
    process.env.SUPABASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!url) {
    return undefined;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
      ? parsed.toString().replace(/\/+$/, '')
      : undefined;
  } catch {
    return undefined;
  }
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    getSupabaseUrl() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
}

/**
 * Creates a cookie-aware Supabase SSR client using public URL and publishable key
 * for standard Server Components, Server Actions, and Route Handlers.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Ignored in Server Components when middleware/proxy refreshes user sessions.
          }
        },
      },
    }
  );
}

/**
 * Creates a server-only privileged Supabase client using `SUPABASE_SERVICE_ROLE_KEY`.
 * Rejects any execution in browser contexts and disables auth session persistence.
 */
export function createSupabaseServiceClient(): SupabaseClient {
  if (typeof window !== 'undefined') {
    throw new SupabaseConfigurationError(
      'Privileged database client cannot run in browser contexts.'
    );
  }

  const url = getSupabaseUrl();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceRoleKey) {
    throw new SupabaseConfigurationError();
  }

  return createSupabaseJsClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
