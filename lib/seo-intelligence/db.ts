import { createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { logger } from '@/lib/observability/logger';

export async function recordSeoAuditLog(params: {
  actorUserId?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  metadata?: Record<string, unknown>;
  requestId?: string | null;
}): Promise<void> {
  if (!isSupabaseConfigured()) {
    logger.info({
      event: 'SEO_AUDIT_EVENT_DRYRUN',
      route: '/api/seo/audit',
      meta: {
        action: params.action,
        resourceType: params.resourceType,
        resourceId: params.resourceId ?? null,
      },
    });
    return;
  }

  try {
    const service = createSupabaseServiceClient();
    const auditRes = await service.from('seo_audit_logs').insert({
      actor_user_id: params.actorUserId ?? null,
      action: params.action,
      resource_type: params.resourceType,
      resource_id: params.resourceId ?? null,
      metadata: params.metadata ?? {},
      request_id: params.requestId ?? null,
    });
    if (auditRes?.error) {
      logger.warn({
        event: 'SEO_AUDIT_LOG_FAILED',
        route: '/api/seo/audit',
        meta: {
          action: params.action,
          error: auditRes.error.message || 'db_insert_error',
        },
      });
    }
  } catch (err) {
    logger.warn({
      event: 'SEO_AUDIT_LOG_FAILED',
      route: '/api/seo/audit',
      meta: {
        action: params.action,
        error: err instanceof Error ? err.message : 'unknown_error',
      },
    });
  }
}

export async function listAuditLogsFromDb(limit = 50): Promise<
  Array<{
    id: string;
    action: string;
    resource_type: string;
    resource_id: string | null;
    metadata: Record<string, unknown>;
    request_id: string | null;
    created_at: string;
  }>
> {
  if (!isSupabaseConfigured()) {
    return [];
  }
  const service = createSupabaseServiceClient();
  const { data, error } = await service
    .from('seo_audit_logs')
    .select('id, action, resource_type, resource_id, metadata, request_id, created_at')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    return [];
  }
  return (data ?? []) as Array<{
    id: string;
    action: string;
    resource_type: string;
    resource_id: string | null;
    metadata: Record<string, unknown>;
    request_id: string | null;
    created_at: string;
  }>;
}
