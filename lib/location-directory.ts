import matrix from '@/content/approval-matrix.json';
import { areasServedEn, type AreasServedContent, type DistrictLocalizedCopy } from '@/content/locations/en';
import { areasServedMr } from '@/content/locations/mr';
import type { AdvocateCoverage, MatrixAdvocateRecord } from '@/lib/advocate-directory';
import type { Locale } from '@/lib/constants';
import { evaluateDistrictIndexability, type IndexationState } from '@/lib/indexation-validator';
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
