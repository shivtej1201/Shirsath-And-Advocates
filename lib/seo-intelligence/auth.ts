import { createHash, timingSafeEqual } from 'node:crypto';
import { redirect } from 'next/navigation';
import { NextResponse } from 'next/server';
import { cache } from 'react';
import { getSiteUrl } from '@/lib/constants';
import { createClient, createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { resolveRequestId, REQUEST_ID_HEADER } from '@/lib/observability/request-id';
import type { SeoAdminRole, SeoAdminUser, SeoRolePermissions } from './types';

export const SEO_ADMIN_NOINDEX_HEADER = 'noindex, nofollow';

const ROLE_PERMISSIONS_MAP: Record<SeoAdminRole, SeoRolePermissions> = {
  owner: {
    canViewDashboard: true,
    canRunWorkers: true,
    canExportReports: true,
    canGenerateProposals: true,
    canApproveChanges: true,
    canManageProviders: true,
    canVerifyAiObservations: true,
    canManageAdminUsers: true,
  },
  admin: {
    canViewDashboard: true,
    canRunWorkers: true,
    canExportReports: true,
    canGenerateProposals: true,
    canApproveChanges: true,
    canManageProviders: true,
    canVerifyAiObservations: true,
    canManageAdminUsers: false,
  },
  analyst: {
    canViewDashboard: true,
    canRunWorkers: true,
    canExportReports: true,
    canGenerateProposals: true,
    canApproveChanges: false,
    canManageProviders: false,
    canVerifyAiObservations: false,
    canManageAdminUsers: false,
  },
  reviewer: {
    canViewDashboard: true,
    canRunWorkers: false,
    canExportReports: true,
    canGenerateProposals: false,
    canApproveChanges: true,
    canManageProviders: false,
    canVerifyAiObservations: true,
    canManageAdminUsers: false,
  },
};

export function getRolePermissions(role: SeoAdminRole): SeoRolePermissions {
  return { ...ROLE_PERMISSIONS_MAP[role] };
}

export function isValidSeoRole(value: unknown): value is SeoAdminRole {
  return value === 'owner' || value === 'admin' || value === 'analyst' || value === 'reviewer';
}

export function resolveAuthorizedAdminRecord(params: {
  record: {
    id: string;
    auth_user_id: string | null;
    email: string;
    display_name: string | null;
    role: string;
    active: boolean;
  } | null;
  requiredPermission?: keyof SeoRolePermissions;
}):
  | { ok: true; user: SeoAdminUser; permissions: SeoRolePermissions }
  | { ok: false; status: 403; errorCode: 'FORBIDDEN' | 'INSUFFICIENT_ROLE'; message: string } {
  const { record, requiredPermission } = params;
  if (!record || !record.active || !isValidSeoRole(record.role)) {
    return {
      ok: false,
      status: 403,
      errorCode: 'FORBIDDEN',
      message: 'Account is not an active allowlisted SEO platform user.',
    };
  }

  const permissions = getRolePermissions(record.role);
  if (requiredPermission && !permissions[requiredPermission]) {
    return {
      ok: false,
      status: 403,
      errorCode: 'INSUFFICIENT_ROLE',
      message: 'Role lacks permission for the requested action.',
    };
  }

  return {
    ok: true,
    user: {
      id: record.id,
      authUserId: record.auth_user_id,
      email: record.email,
      displayName: record.display_name,
      role: record.role,
      active: record.active,
    },
    permissions,
  };
}

export function verifyCronSecret(request: Request, configuredSecret = process.env.CRON_SECRET): boolean {
  const secret = configuredSecret?.trim();
  if (!secret || secret.length < 16) {
    return false;
  }

  const authHeader = request.headers.get('authorization')?.trim() ?? '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return false;
  }

  const candidate = match[1].trim();
  if (!candidate) {
    return false;
  }

  const expectedDigest = createHash('sha256').update(secret, 'utf8').digest();
  const actualDigest = createHash('sha256').update(candidate, 'utf8').digest();
  return timingSafeEqual(expectedDigest, actualDigest);
}

export function verifyAdminOrigin(request: Request): boolean {
  const originHeader = request.headers.get('origin')?.trim();
  const refererHeader = request.headers.get('referer')?.trim();
  const allowedOrigins = new Set<string>([getSiteUrl()]);
  const hostHeader = request.headers.get('host')?.trim();
  if (hostHeader) {
    allowedOrigins.add(`http://${hostHeader}`);
    allowedOrigins.add(`https://${hostHeader}`);
  }

  if (originHeader) {
    try {
      const origin = new URL(originHeader);
      return allowedOrigins.has(origin.origin);
    } catch {
      return false;
    }
  }

  if (refererHeader) {
    try {
      const refererOrigin = new URL(refererHeader).origin;
      return allowedOrigins.has(refererOrigin);
    } catch {
      return false;
    }
  }

  return true;
}

export function buildSeoApiResponse(
  body: Record<string, unknown>,
  requestId: string,
  status = 200,
  extraHeaders?: Record<string, string>
): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store, max-age=0',
      'X-Robots-Tag': SEO_ADMIN_NOINDEX_HEADER,
      [REQUEST_ID_HEADER]: requestId,
      ...extraHeaders,
    },
  });
}

export type AdminAuthResult =
  | {
      ok: true;
      user: SeoAdminUser;
      permissions: SeoRolePermissions;
      requestId: string;
    }
  | {
      ok: false;
      response: NextResponse;
    };

export async function authenticateSeoAdmin(params?: {
  request?: Request;
  requiredPermission?: keyof SeoRolePermissions;
}): Promise<AdminAuthResult> {
  const requestId = params?.request
    ? resolveRequestId(params.request.headers)
    : resolveRequestId(null);

  if (
    params?.request &&
    ['POST', 'PATCH', 'PUT', 'DELETE'].includes(params.request.method.toUpperCase()) &&
    !verifyAdminOrigin(params.request)
  ) {
    return {
      ok: false,
      response: buildSeoApiResponse(
        { ok: false, errorCode: 'FORBIDDEN_ORIGIN', message: 'Request origin not permitted.' },
        requestId,
        403
      ),
    };
  }

  if (
    !isSupabaseConfigured() ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  ) {
    return {
      ok: false,
      response: buildSeoApiResponse(
        {
          ok: false,
          errorCode: 'CONFIGURATION_ERROR',
          message: 'Supabase authentication is not configured in this environment.',
        },
        requestId,
        503
      ),
    };
  }

  try {
    const supabaseAuth = await createClient();
    const {
      data: { user: authUser },
      error: authError,
    } = await supabaseAuth.auth.getUser();

    if (
      authError ||
      !authUser ||
      !authUser.email ||
      (authUser as { is_anonymous?: boolean }).is_anonymous === true ||
      ('email_confirmed_at' in authUser && authUser.email_confirmed_at === null)
    ) {
      return {
        ok: false,
        response: buildSeoApiResponse(
          { ok: false, errorCode: 'UNAUTHORIZED', message: 'Authentication required.' },
          requestId,
          401
        ),
      };
    }

    const normalizedEmail = authUser.email.trim().toLowerCase();
    const service = createSupabaseServiceClient();

    // Queries strictly seo_admin_users allowlist — zero coupling to clients/enquiries PII
    const { data: rows, error: dbError } = await service
      .from('seo_admin_users')
      .select('id, auth_user_id, email, display_name, role, active')
      .or(`auth_user_id.eq.${authUser.id},email.eq.${normalizedEmail}`)
      .limit(1);

    if (dbError) {
      return {
        ok: false,
        response: buildSeoApiResponse(
          {
            ok: false,
            errorCode: 'REQUEST_FAILED',
            message: 'Unable to verify SEO admin authorization.',
          },
          requestId,
          500
        ),
      };
    }

    const matched = rows?.[0] ?? null;
    if (
      matched &&
      ((matched.auth_user_id && matched.auth_user_id !== authUser.id) ||
        matched.email.trim().toLowerCase() !== normalizedEmail)
    ) {
      return {
        ok: false,
        response: buildSeoApiResponse(
          {
            ok: false,
            errorCode: 'FORBIDDEN',
            message: 'Authenticated identity does not match allowlisted reviewer record.',
          },
          requestId,
          403
        ),
      };
    }
    const resolution = resolveAuthorizedAdminRecord({
      record: matched,
      requiredPermission: params?.requiredPermission,
    });

    if (!resolution.ok) {
      return {
        ok: false,
        response: buildSeoApiResponse(
          {
            ok: false,
            errorCode: resolution.errorCode,
            message: resolution.message,
          },
          requestId,
          resolution.status
        ),
      };
    }

    if (!matched?.auth_user_id) {
      await service
        .from('seo_admin_users')
        .update({
          auth_user_id: authUser.id,
          last_login_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', resolution.user.id);
    }

    return {
      ok: true,
      user: resolution.user,
      permissions: resolution.permissions,
      requestId,
    };
  } catch {
    return {
      ok: false,
      response: buildSeoApiResponse(
        {
          ok: false,
          errorCode: 'UNAUTHORIZED',
          message: 'Unable to validate SEO platform session.',
        },
        requestId,
        401
      ),
    };
  }
}

export async function getOptionalSeoSession(): Promise<{
  configured: boolean;
  user: SeoAdminUser | null;
  permissions: SeoRolePermissions | null;
}> {
  if (
    !isSupabaseConfigured() ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  ) {
    return { configured: false, user: null, permissions: null };
  }

  try {
    const authResult = await authenticateSeoAdmin();
    if (!authResult.ok) {
      return { configured: true, user: null, permissions: null };
    }
    return {
      configured: true,
      user: authResult.user,
      permissions: authResult.permissions,
    };
  } catch {
    return { configured: true, user: null, permissions: null };
  }
}

const getCachedSeoSession = cache(getOptionalSeoSession);

/**
 * Enforces an authenticated, allowlisted SEO admin session on every protected
 * `/admin/seo` layout and leaf page before running database queries or
 * serializing internal JSX/RSC props.
 */
export async function requireSeoAdminSession(
  requiredPermission?: keyof SeoRolePermissions
): Promise<{
  configured: true;
  user: SeoAdminUser;
  permissions: SeoRolePermissions;
}> {
  const session = await getCachedSeoSession();
  if (!session.configured || !session.user || !session.permissions) {
    redirect('/admin/login');
  }
  if (requiredPermission && !session.permissions[requiredPermission]) {
    redirect('/admin/login');
  }
  return {
    configured: true,
    user: session.user,
    permissions: session.permissions,
  };
}
