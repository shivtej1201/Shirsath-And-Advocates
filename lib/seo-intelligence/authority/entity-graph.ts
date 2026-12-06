import { ADVOCATE_COVERAGE_DEFINITIONS } from '@/lib/advocate-mapping';
import { SITE_CONFIG, getSiteUrl } from '@/lib/constants';
import { getIndexableLegalTopics } from '@/lib/legal-topics';
import { getAllDistricts, getAllServiceLocations } from '@/lib/location-directory';
import { getContent } from '@/content';
import type { CanonicalEntityEdge, CanonicalEntityNode } from './types';

export function buildCanonicalAuthorityEntityGraph(): {
  nodes: CanonicalEntityNode[];
  edges: CanonicalEntityEdge[];
  verifiedFacts: {
    firmName: string;
    principalAdvocate: string;
    qualifications: string;
    verifiedAddress: string;
    verifiedPin: string;
    verifiedPhone: string;
    officeHours: string;
    enquiryAvailability: string;
    verifiedAt: string;
  };
} {
  const baseUrl = getSiteUrl();
  const verifiedAt = '2026-12-06T00:00:00.000Z';

  const nodes: CanonicalEntityNode[] = [
    {
      nodeKey: 'firm:shirsath-associates',
      nodeType: 'firm',
      labelEn: SITE_CONFIG.siteName,
      labelMr: SITE_CONFIG.siteNameMr,
      canonicalUrl: baseUrl,
      attributes: {
        legalName: SITE_CONFIG.siteName,
        phone: SITE_CONFIG.officePhoneDisplay,
        singleOfficeOnly: true,
      },
      verifiedAt,
    },
    {
      nodeKey: 'office:pimpalner-424306',
      nodeType: 'office',
      labelEn: SITE_CONFIG.officeAddress,
      labelMr: SITE_CONFIG.officeAddressMr,
      canonicalUrl: `${baseUrl}/office`,
      attributes: {
        postalCode: '424306',
        taluka: 'Sakri',
        district: 'Dhule',
        state: 'Maharashtra',
        hours: SITE_CONFIG.officeHours,
        enquiryAvailability: SITE_CONFIG.availability,
      },
      verifiedAt,
    },
  ];

  const edges: CanonicalEntityEdge[] = [
    {
      fromNodeKey: 'firm:shirsath-associates',
      toNodeKey: 'office:pimpalner-424306',
      relationType: 'REGISTERED_OFFICE',
    },
  ];

  // Advocates (3 verified profiles)
  for (const adv of ADVOCATE_COVERAGE_DEFINITIONS) {
    const key = `advocate:${adv.advocateId}`;
    nodes.push({
      nodeKey: key,
      nodeType: 'advocate',
      labelEn: adv.name.en,
      labelMr: adv.name.mr,
      canonicalUrl: `${baseUrl}/advocates/${adv.slug}`,
      attributes: {
        isPrincipal: adv.isPrincipal,
        designation: adv.designation.en,
        qualifications: adv.qualifications ?? '',
      },
      verifiedAt,
    });
    edges.push({
      fromNodeKey: key,
      toNodeKey: 'firm:shirsath-associates',
      relationType: adv.isPrincipal ? 'PRINCIPAL_ADVOCATE' : 'PRACTICING_ADVOCATE',
    });
  }

  // Practice areas (8 approved practices)
  const enPracticeMap = new Map(getContent('en').practice.areas.map((a) => [a.slug, a]));
  for (const area of getContent('mr').practice.areas) {
    const key = `practice:${area.slug}`;
    const enArea = enPracticeMap.get(area.slug);
    nodes.push({
      nodeKey: key,
      nodeType: 'practice',
      labelEn: enArea?.title ?? area.title,
      labelMr: area.title,
      canonicalUrl: `${baseUrl}/practice/${area.slug}`,
      attributes: { practiceSlug: area.slug },
      verifiedAt,
    });
    edges.push({
      fromNodeKey: 'firm:shirsath-associates',
      toNodeKey: key,
      relationType: 'OFFERS_PRACTICE_AREA',
    });
  }

  // Districts (4) & Approved Locations (39)
  const mrDistricts = new Map(getAllDistricts('mr').map((d) => [d.slug, d.name]));
  for (const d of getAllDistricts('en')) {
    const key = `district:${d.slug}`;
    nodes.push({
      nodeKey: key,
      nodeType: 'district',
      labelEn: d.name,
      labelMr: mrDistricts.get(d.slug) ?? d.name,
      canonicalUrl: `${baseUrl}/areas-served/${d.slug}`,
      attributes: { standaloneBranch: false },
      verifiedAt,
    });
    edges.push({
      fromNodeKey: 'office:pimpalner-424306',
      toNodeKey: key,
      relationType: 'COORDINATES_LITIGATION_IN',
    });
  }

  for (const loc of getAllServiceLocations()) {
    const key = `location:${loc.districtId}:${loc.slug}`;
    nodes.push({
      nodeKey: key,
      nodeType: 'location',
      labelEn: loc.name,
      labelMr: loc.nameMr,
      canonicalUrl: `${baseUrl}${loc.enHref}`,
      attributes: { districtSlug: loc.districtId, indexable: loc.isIndexable },
      verifiedAt,
    });
    edges.push({
      fromNodeKey: `district:${loc.districtId}`,
      toNodeKey: key,
      relationType: 'INCLUDES_SERVICE_LOCATION',
    });
  }

  // Legal topics (26 indexable guides)
  const mrTopics = new Map(getIndexableLegalTopics('mr').map((t) => [t.slug, t.title]));
  for (const topic of getIndexableLegalTopics('en')) {
    const key = `topic:${topic.slug}`;
    nodes.push({
      nodeKey: key,
      nodeType: 'legal_topic',
      labelEn: topic.title,
      labelMr: mrTopics.get(topic.slug) ?? topic.title,
      canonicalUrl: `${baseUrl}${topic.href}`,
      attributes: { practiceSlug: topic.practiceSlug },
      verifiedAt,
    });
    edges.push({
      fromNodeKey: `practice:${topic.practiceSlug}`,
      toNodeKey: key,
      relationType: 'COVERS_STATUTORY_TOPIC',
    });
  }

  return {
    nodes,
    edges,
    verifiedFacts: {
      firmName: SITE_CONFIG.siteName,
      principalAdvocate: SITE_CONFIG.principalAdvocate,
      qualifications: 'B.A. LL.B. | D.T.L. | LL.M.',
      verifiedAddress: SITE_CONFIG.officeAddress,
      verifiedPin: '424306',
      verifiedPhone: SITE_CONFIG.officePhoneDisplay,
      officeHours: SITE_CONFIG.officeHours,
      enquiryAvailability: SITE_CONFIG.availability,
      verifiedAt,
    },
  };
}

export function auditEntityParityAgainstObserved(observed: {
  firmName?: string;
  principalAdvocate?: string;
  qualifications?: string;
  postalPin?: string;
  phone?: string;
  claimsStandaloneBranch?: boolean;
}): {
  parityScore: number;
  mismatches: string[];
} {
  const { verifiedFacts } = buildCanonicalAuthorityEntityGraph();
  const mismatches: string[] = [];
  let checks = 0;
  let passed = 0;

  if (observed.firmName !== undefined) {
    checks += 1;
    if (observed.firmName.toLowerCase().includes('shirsath & associates')) passed += 1;
    else mismatches.push(`Firm name mismatch: observed '${observed.firmName}'`);
  }

  if (observed.principalAdvocate !== undefined) {
    checks += 1;
    if (observed.principalAdvocate.toLowerCase().includes('chandan')) passed += 1;
    else mismatches.push(`Principal advocate mismatch: observed '${observed.principalAdvocate}'`);
  }

  if (observed.qualifications !== undefined) {
    checks += 1;
    if (observed.qualifications.includes('LL.M.')) passed += 1;
    else mismatches.push(`Qualifications incomplete: expected '${verifiedFacts.qualifications}'`);
  }

  if (observed.postalPin !== undefined) {
    checks += 1;
    if (observed.postalPin.trim() === verifiedFacts.verifiedPin) passed += 1;
    else
      mismatches.push(
        `Postal PIN mismatch: observed '${observed.postalPin}', verified is '${verifiedFacts.verifiedPin}'`
      );
  }

  if (observed.phone !== undefined) {
    checks += 1;
    const digits = observed.phone.replace(/\D/g, '').slice(-10);
    if (digits === '7887512383') passed += 1;
    else mismatches.push(`Phone mismatch: observed '${observed.phone}'`);
  }

  if (observed.claimsStandaloneBranch) {
    checks += 1;
    mismatches.push('Prohibited false standalone branch claim detected outside Pimpalner office.');
  } else if (observed.claimsStandaloneBranch === false) {
    checks += 1;
    passed += 1;
  }

  const parityScore = checks === 0 ? 100 : Math.round((passed / checks) * 100);
  return { parityScore, mismatches };
}
