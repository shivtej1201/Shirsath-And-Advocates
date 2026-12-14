import {
  authenticateSeoAdmin,
  buildAdminPanelDisabledResponse,
  buildSeoApiResponse,
  isAdminPanelEnabled,
} from '@/lib/seo-intelligence/auth';
import {
  auditEntityParityAgainstObserved,
  buildCanonicalAuthorityEntityGraph,
} from '@/lib/seo-intelligence/authority/entity-graph';

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }
  if (!isAdminPanelEnabled()) {
    return buildAdminPanelDisabledResponse(auth.requestId);
  }

  const graph = buildCanonicalAuthorityEntityGraph();
  const siteParity = auditEntityParityAgainstObserved({
    firmName: graph.verifiedFacts.firmName,
    principalAdvocate: graph.verifiedFacts.principalAdvocate,
    qualifications: graph.verifiedFacts.qualifications,
    postalPin: graph.verifiedFacts.verifiedPin,
    phone: graph.verifiedFacts.verifiedPhone,
    claimsStandaloneBranch: false,
  });

  return buildSeoApiResponse(
    {
      ok: true,
      entityGraph: graph,
      canonicalSiteParity: siteParity,
    },
    auth.requestId
  );
}
