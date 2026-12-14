import { NextResponse } from 'next/server';
import {
  SEO_ADMIN_NOINDEX_HEADER,
  authenticateSeoAdmin,
  buildAdminPanelDisabledResponse,
  buildSeoApiResponse,
  isAdminPanelEnabled,
} from '@/lib/seo-intelligence/auth';
import { recordSeoAuditLog } from '@/lib/seo-intelligence/db';
import {
  generateSeoCommandCenterExport,
  type SeoExportFormat,
  type SeoExportScope,
} from '@/lib/seo-intelligence/exports';

const ALLOWED_FORMATS = new Set<SeoExportFormat>(['csv', 'xlsx']);
const ALLOWED_SCOPES = new Set<SeoExportScope>([
  'all',
  'pages',
  'queries',
  'opportunities',
  'recommendations',
  'geo',
  'local',
  'technical',
  'growth',
  'authority',
]);

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canExportReports' });
  if (!auth.ok) {
    return auth.response;
  }
  if (!isAdminPanelEnabled()) {
    return buildAdminPanelDisabledResponse(auth.requestId);
  }

  const url = new URL(request.url);
  const formatParam = (url.searchParams.get('format') ?? 'xlsx').toLowerCase() as SeoExportFormat;
  const scopeParam = (url.searchParams.get('scope') ?? 'all').toLowerCase() as SeoExportScope;

  if (!ALLOWED_FORMATS.has(formatParam) || !ALLOWED_SCOPES.has(scopeParam)) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid export format or scope.' },
      auth.requestId,
      400
    );
  }

  const artifact = await generateSeoCommandCenterExport({
    format: formatParam,
    scope: scopeParam,
  });

  await recordSeoAuditLog({
    actorUserId: auth.user.id,
    action: 'SEO_REPORT_EXPORTED',
    resourceType: 'seo_exports',
    resourceId: `${scopeParam}:${formatParam}`,
    metadata: { format: formatParam, scope: scopeParam, bytes: artifact.buffer.byteLength },
    requestId: auth.requestId,
  });

  return new NextResponse(new Uint8Array(artifact.buffer), {
    status: 200,
    headers: {
      'Content-Type': artifact.contentType,
      'Content-Disposition': `attachment; filename="${artifact.filename}"`,
      'Content-Length': String(artifact.buffer.byteLength),
      'X-Robots-Tag': SEO_ADMIN_NOINDEX_HEADER,
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'X-Request-Id': auth.requestId,
    },
  });
}
