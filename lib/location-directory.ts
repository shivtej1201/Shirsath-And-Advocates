import matrix from '@/content/approval-matrix.json';
import { areasServedEn, type AreasServedContent, type DistrictLocalizedCopy } from '@/content/locations/en';
import { areasServedMr } from '@/content/locations/mr';
import {
  ALL_NON_DHULE_LOCATION_SEEDS,
  SERVICE_LOCATION_UI,
  type ServiceLocationUiCopy,
} from '@/content/locations/service-locations';
export type { ServiceLocationUiCopy };
import type { AdvocateCoverage, MatrixAdvocateRecord } from '@/lib/advocate-directory';
import { SITE_CONFIG, type Locale, type PracticeSlug } from '@/lib/constants';
import {
  evaluateDistrictIndexability,
  evaluateServiceLocationIndexability,
  type IndexationState,
  type RouteHttpBehavior,
  type ServiceLocationStatus,
} from '@/lib/indexation-validator';
import { localizedPath } from '@/lib/utils';

export type EditorialStatus = 'draft' | 'pending_review' | 'approved' | 'published';
export type DistrictSlug = 'dhule' | 'nashik' | 'pune' | 'nandurbar';

export interface MatrixDistrictRecord {
  slug: DistrictSlug;
  editorialStatus: EditorialStatus;
  approved: boolean;
  talukas: string[];
  activeTalukas: string[];
}

export interface ResolvedDistrict {
  slug: DistrictSlug;
  editorialStatus: EditorialStatus;
  approved: boolean;
  isIndexable: boolean;
  indexationState: IndexationState;
  hubHref: string;
  name: string;
  stateName: string;
  regionLabel: string;
  headline: string;
  summary: string;
  judicialContextHeading: string;
  judicialContext: string;
  talukas: {
    slug: string;
    name: string;
    isActive: boolean;
  }[];
  seoTitle: string;
  seoDescription: string;
}

export interface ServiceDistrict {
  id: string;
  name: string;
  slug: DistrictSlug;
  status: EditorialStatus;
  verifiedCoverage: boolean;
  indexationState: IndexationState;
  practiceAreas: string[];
  teamMemberIds: string[];
}

export function isApprovedPublished(
  editorialStatus: EditorialStatus,
  approved: boolean
): boolean {
  return approved === true && editorialStatus === 'published';
}

export function getAreasServedCopy(locale: Locale): AreasServedContent {
  return locale === 'mr' ? areasServedMr : areasServedEn;
}

export function getAllDistrictRecords(): MatrixDistrictRecord[] {
  return matrix.districts as MatrixDistrictRecord[];
}

export function getAllDistrictSlugs(): DistrictSlug[] {
  return getAllDistrictRecords().map((d) => d.slug);
}

export function getDistrictRecordBySlug(slug: string): MatrixDistrictRecord | undefined {
  return getAllDistrictRecords().find((d) => d.slug === slug);
}

export function isDistrictIndexable(slug: string): boolean {
  const record = getDistrictRecordBySlug(slug);
  if (!record) {
    return false;
  }
  const advocatesById = new Map(
    (matrix.advocates as MatrixAdvocateRecord[]).map((item) => [item.id, item])
  );
  return evaluateDistrictIndexability({
    district: record,
    coverages: matrix.coverages as AdvocateCoverage[],
    advocatesById,
  }).indexable;
}

export function getDistrictBySlug(locale: Locale, slug: string): ResolvedDistrict | undefined {
  const record = getDistrictRecordBySlug(slug);
  if (!record) {
    return undefined;
  }

  const copyPack = getAreasServedCopy(locale);
  const localized: DistrictLocalizedCopy = copyPack.districts[record.slug];
  const advocatesById = new Map(
    (matrix.advocates as MatrixAdvocateRecord[]).map((item) => [item.id, item])
  );
  const evaluation = evaluateDistrictIndexability({
    district: record,
    coverages: matrix.coverages as AdvocateCoverage[],
    advocatesById,
  });

  return {
    slug: record.slug,
    editorialStatus: record.editorialStatus,
    approved: record.approved,
    isIndexable: evaluation.indexable,
    indexationState: evaluation.state,
    hubHref: localizedPath(locale, `areas-served/${record.slug}`),
    name: localized.name,
    stateName: localized.stateName,
    regionLabel: localized.regionLabel,
    headline: localized.headline,
    summary: localized.summary,
    judicialContextHeading: localized.judicialContextHeading,
    judicialContext: localized.judicialContext,
    talukas: record.talukas.map((talukaSlug) => ({
      slug: talukaSlug,
      name: localized.talukaNames[talukaSlug] ?? talukaSlug,
      isActive: record.activeTalukas.includes(talukaSlug),
    })),
    seoTitle: localized.seoTitle,
    seoDescription: localized.seoDescription,
  };
}

export function getAllDistricts(locale: Locale): ResolvedDistrict[] {
  return getAllDistrictSlugs()
    .map((slug) => getDistrictBySlug(locale, slug))
    .filter((entry): entry is ResolvedDistrict => Boolean(entry));
}

export function getPublishedDistricts(locale: Locale): ResolvedDistrict[] {
  return getAllDistricts(locale).filter((d) => d.isIndexable);
}

/**
 * Resolves the four-district `ServiceDistrict` model populated strictly from
 * `approval-matrix.json` and active verified advocate coverages.
 */
export function getServiceDistricts(locale: Locale): ServiceDistrict[] {
  const advocatesById = new Map(
    (matrix.advocates as MatrixAdvocateRecord[]).map((item) => [item.id, item])
  );
  const coverages = matrix.coverages as AdvocateCoverage[];

  return getAllDistricts(locale).map((district) => {
    const activeDistrictCoverages = coverages.filter((cov) => {
      if (!cov.approved || cov.availabilityStatus !== 'active') return false;
      if (cov.districtSlug !== district.slug) return false;
      const adv = advocatesById.get(cov.advocateId);
      return Boolean(adv && isApprovedPublished(adv.editorialStatus, adv.approved));
    });

    const teamMemberIds = Array.from(
      new Set(activeDistrictCoverages.map((cov) => cov.advocateId))
    );
    const practiceAreas = Array.from(
      new Set(activeDistrictCoverages.flatMap((cov) => cov.practiceAreaSlugs))
    );

    return {
      id: `district-${district.slug}`,
      name: district.name,
      slug: district.slug,
      status: district.editorialStatus,
      verifiedCoverage: district.isIndexable && teamMemberIds.length > 0,
      indexationState: district.indexationState,
      practiceAreas: district.isIndexable ? practiceAreas : [],
      teamMemberIds: district.isIndexable ? teamMemberIds : [],
    };
  });
}

export function getServiceDistrictBySlug(
  locale: Locale,
  slug: string
): ServiceDistrict | undefined {
  return getServiceDistricts(locale).find((d) => d.slug === slug);
}

export interface ServiceLocation {
  id: string;
  slug: string;
  name: string;
  nameMr: string;
  districtId: DistrictSlug;
  districtName: {
    en: string;
    mr: string;
  };
  state: string;
  stateMr: string;
  country: string;
  subregionLabel: {
    en: string;
    mr: string;
  };
  status: ServiceLocationStatus;
  approved: boolean;
  indexable: boolean;
  activeServiceClaim: boolean;
  indexationState: IndexationState;
  httpBehavior: RouteHttpBehavior;
  availableLocales: readonly ['en', 'mr'];
  practiceAreas: PracticeSlug[];
  seoTitle: {
    en: string;
    mr: string;
  };
  seoDescription: {
    en: string;
    mr: string;
  };
  description: {
    en: string;
    mr: string;
  };
  districtRelationshipNote: {
    en: string;
    mr: string;
  };
  planningContext: {
    en: string;
    mr: string;
  };
  verificationNote: {
    en: string;
    mr: string;
  };
  enHref: string;
  mrHref: string;
}

export function getServiceLocationUi(locale: Locale): ServiceLocationUiCopy {
  return SERVICE_LOCATION_UI[locale];
}

/**
 * Resolves all 35 non-Dhule planned city/taluka `ServiceLocation` records with
 * indexation, approval, and active service claim states computed strictly by the
 * authoritative validator (never hardcoded to indexable).
 */
export function getAllServiceLocations(): ServiceLocation[] {
  const advocatesById = new Map(
    (matrix.advocates as MatrixAdvocateRecord[]).map((item) => [item.id, item])
  );
  const coverages = matrix.coverages as AdvocateCoverage[];

  return ALL_NON_DHULE_LOCATION_SEEDS.map((seed) => {
    const districtRecord = getDistrictRecordBySlug(seed.districtSlug);
    const evaluation = evaluateServiceLocationIndexability({
      seed,
      districtRecord,
      coverages,
      advocatesById,
    });

    const districtEn = areasServedEn.districts[seed.districtSlug].name;
    const districtMr = areasServedMr.districts[seed.districtSlug].name;

    return {
      id: `loc-${seed.districtSlug}-${seed.slug}`,
      slug: seed.slug,
      name: seed.nameEn,
      nameMr: seed.nameMr,
      districtId: seed.districtSlug,
      districtName: { en: districtEn, mr: districtMr },
      state: SITE_CONFIG.region,
      stateMr: SITE_CONFIG.regionMr,
      country: SITE_CONFIG.country,
      subregionLabel: { en: seed.subregionLabelEn, mr: seed.subregionLabelMr },
      status: evaluation.status,
      approved: evaluation.approved,
      indexable: evaluation.indexable,
      activeServiceClaim: evaluation.activeServiceClaim,
      indexationState: evaluation.indexationState,
      httpBehavior: evaluation.httpBehavior,
      availableLocales: ['en', 'mr'] as const,
      practiceAreas: evaluation.practiceAreas,
      seoTitle: { en: seed.seoTitleEn, mr: seed.seoTitleMr },
      seoDescription: { en: seed.seoDescriptionEn, mr: seed.seoDescriptionMr },
      description: { en: seed.descriptionEn, mr: seed.descriptionMr },
      districtRelationshipNote: {
        en: seed.districtRelationshipEn,
        mr: seed.districtRelationshipMr,
      },
      planningContext: { en: seed.planningContextEn, mr: seed.planningContextMr },
      verificationNote: { en: seed.verificationNoteEn, mr: seed.verificationNoteMr },
      enHref: localizedPath('en', `areas-served/${seed.districtSlug}/${seed.slug}`),
      mrHref: localizedPath('mr', `areas-served/${seed.districtSlug}/${seed.slug}`),
    };
  });
}

export function getServiceLocationsByDistrict(districtSlug: DistrictSlug): ServiceLocation[] {
  return getAllServiceLocations().filter((loc) => loc.districtId === districtSlug);
}

export function getServiceLocationBySlug(
  districtSlug: string,
  locationSlug: string
): ServiceLocation | undefined {
  return getAllServiceLocations().find(
    (loc) => loc.districtId === districtSlug && loc.slug === locationSlug
  );
}

export function getPublishedServiceLocations(): ServiceLocation[] {
  return getAllServiceLocations().filter(
    (loc) => loc.status === 'VERIFIED' && loc.approved && loc.indexable
  );
}

export function getAllPlannedLocationParams(): Array<{
  district: DistrictSlug;
  location: string;
}> {
  return getAllServiceLocations().map((loc) => ({
    district: loc.districtId,
    location: loc.slug,
  }));
}

export function getRelatedServiceLocations(
  districtSlug: DistrictSlug,
  currentLocationSlug: string
): ServiceLocation[] {
  return getServiceLocationsByDistrict(districtSlug).filter(
    (loc) => loc.slug !== currentLocationSlug
  );
}

export function getTotalPlannedLocationsCount(): number {
  return getAllDistrictRecords().reduce((sum, dist) => sum + dist.talukas.length, 0);
}
