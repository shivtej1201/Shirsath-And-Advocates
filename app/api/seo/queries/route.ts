import {
  authenticateSeoAdmin,
  buildAdminPanelDisabledResponse,
  buildSeoApiResponse,
  isAdminPanelEnabled,
} from '@/lib/seo-intelligence/auth';
import { querySeedCatalogWithFilters } from '@/lib/seo-intelligence/inventory-service';
import type { Locale } from '@/lib/constants';

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }
  if (!isAdminPanelEnabled()) {
    return buildAdminPanelDisabledResponse(auth.requestId);
  }

  const url = new URL(request.url);
  const localeParam = url.searchParams.get('locale');
  const locale: Locale | 'all' =
    localeParam === 'en' || localeParam === 'mr' ? localeParam : 'all';
  const brandParam = url.searchParams.get('brandClass');
  const brandClass =
    brandParam === 'brand' || brandParam === 'non_brand' ? brandParam : 'all';
  const q = url.searchParams.get('q') ?? undefined;
  const limit = Number.parseInt(url.searchParams.get('limit') ?? '100', 10);

  const catalog = querySeedCatalogWithFilters({
    locale,
    brandClass,
    q,
    limit: Number.isFinite(limit) ? limit : 100,
  });

  return buildSeoApiResponse(
    {
      ok: true,
      telemetryStatus: 'NOT_CONFIGURED_PENDING_GSC_OR_BING_CREDENTIALS',
      googleSnapshots: [],
      bingSnapshots: [],
      ...catalog,
    },
    auth.requestId
  );
}
