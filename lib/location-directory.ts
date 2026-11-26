import matrix from '@/content/approval-matrix.json';
import { areasServedEn, type AreasServedContent, type DistrictLocalizedCopy } from '@/content/locations/en';
import { areasServedMr } from '@/content/locations/mr';
import type { Locale } from '@/lib/constants';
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

export function isDistrictIndexable(slug: string): boolean {
  const record = getAllDistrictRecords().find((d) => d.slug === slug);
  return record ? isApprovedPublished(record.editorialStatus, record.approved) : false;
}

export function getDistrictBySlug(locale: Locale, slug: string): ResolvedDistrict | undefined {
  const record = getAllDistrictRecords().find((d) => d.slug === slug);
  if (!record) {
    return undefined;
  }

  const copyPack = getAreasServedCopy(locale);
  const localized: DistrictLocalizedCopy = copyPack.districts[record.slug];
  const indexable = isApprovedPublished(record.editorialStatus, record.approved);

  return {
    slug: record.slug,
    editorialStatus: record.editorialStatus,
    approved: record.approved,
    isIndexable: indexable,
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
