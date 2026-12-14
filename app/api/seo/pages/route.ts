import {
  authenticateSeoAdmin,
  buildAdminPanelDisabledResponse,
  buildSeoApiResponse,
  isAdminPanelEnabled,
} from '@/lib/seo-intelligence/auth';
import { getPageIntelligenceDirectory } from '@/lib/seo-intelligence/inventory-service';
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

  const result = getPageIntelligenceDirectory({
    locale,
    pageType: url.searchParams.get('pageType') ?? undefined,
    districtSlug: url.searchParams.get('districtSlug') ?? undefined,
    practiceSlug: url.searchParams.get('practiceSlug') ?? undefined,
    search: url.searchParams.get('q') ?? undefined,
    page: Number.parseInt(url.searchParams.get('page') ?? '1', 10) || 1,
    pageSize: Number.parseInt(url.searchParams.get('pageSize') ?? '50', 10) || 50,
  });

  return buildSeoApiResponse({ ok: true, ...result }, auth.requestId);
}
