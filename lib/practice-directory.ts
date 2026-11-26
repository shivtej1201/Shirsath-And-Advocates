import matrix from '@/content/approval-matrix.json';
import { getContent } from '@/content';
import { practiceLocationEn, type PracticeLocationCopy, type PracticeLocationPendingUi } from '@/content/practice-location/en';
import { practiceLocationMr } from '@/content/practice-location/mr';

export type { PracticeLocationCopy, PracticeLocationPendingUi };
import type { Locale, PracticeSlug } from '@/lib/constants';
import {
  getVerifiedAdvocatesForCoverage,
  type VerifiedAdvocateCoverageProfile,
} from '@/lib/advocate-directory';
import {
  getDistrictBySlug,
  isApprovedPublished,
  isDistrictIndexable,
  type DistrictSlug,
  type EditorialStatus,
  type ResolvedDistrict,
} from '@/lib/location-directory';
import { localizedPath } from '@/lib/utils';

export interface MatrixPracticeLocationRecord {
  slug: string;
  practiceAreaSlug: PracticeSlug;
  districtSlug: DistrictSlug;
  locationSlug: string;
  phase: number;
  editorialStatus: EditorialStatus;
  approved: boolean;
}

export interface PracticeLocationEntry {
  slug: string;
  href: string;
  practiceAreaSlug: PracticeSlug;
  practiceAreaTitle: string;
  practiceAreaHref: string;
  district: ResolvedDistrict;
  locationSlug: string;
  editorialStatus: EditorialStatus;
  approved: boolean;
  isIndexable: boolean;
  verifiedAdvocates: VerifiedAdvocateCoverageProfile[];
  copy: PracticeLocationCopy | null;
}

export function getPracticeLocationBundle(locale: Locale) {
  return locale === 'mr' ? practiceLocationMr : practiceLocationEn;
}

export function getPracticeLocationUi(locale: Locale): PracticeLocationPendingUi {
  return getPracticeLocationBundle(locale).ui;
}

export function getAllPracticeLocationRecords(): MatrixPracticeLocationRecord[] {
  return matrix.practiceLocationPages as MatrixPracticeLocationRecord[];
}

export function getAllPracticeLocationSlugs(): string[] {
  return getAllPracticeLocationRecords().map((item) => item.slug);
}

export function isPracticeLocationSlug(slug: string): boolean {
  return getAllPracticeLocationSlugs().includes(slug);
}

export function getPracticeLocationEntry(
  locale: Locale,
  slug: string
): PracticeLocationEntry | undefined {
  const record = getAllPracticeLocationRecords().find((item) => item.slug === slug);
  if (!record) {
    return undefined;
  }

  const district = getDistrictBySlug(locale, record.districtSlug);
  if (!district) {
    return undefined;
  }

  const siteContent = getContent(locale);
  const practiceArea = siteContent.practice.areas.find(
    (area) => area.slug === record.practiceAreaSlug
  );
  if (!practiceArea) {
    return undefined;
  }

  const verifiedAdvocates = getVerifiedAdvocatesForCoverage({
    locale,
    districtSlug: record.districtSlug,
    practiceAreaSlug: record.practiceAreaSlug,
  });

  const bundle = getPracticeLocationBundle(locale);
  const copy = bundle.pages[record.slug] ?? null;

  const isIndexable =
    isApprovedPublished(record.editorialStatus, record.approved) &&
    isDistrictIndexable(record.districtSlug) &&
    verifiedAdvocates.length > 0 &&
    Boolean(copy);

  return {
    slug: record.slug,
    href: localizedPath(locale, record.slug),
    practiceAreaSlug: record.practiceAreaSlug,
    practiceAreaTitle: practiceArea.title,
    practiceAreaHref: localizedPath(locale, `practice/${practiceArea.slug}`),
    district,
    locationSlug: record.locationSlug,
    editorialStatus: record.editorialStatus,
    approved: record.approved,
    isIndexable,
    verifiedAdvocates,
    copy,
  };
}

export function getIndexablePracticeLocationEntries(
  locale: Locale
): PracticeLocationEntry[] {
  return getAllPracticeLocationSlugs()
    .map((slug) => getPracticeLocationEntry(locale, slug))
    .filter((entry): entry is PracticeLocationEntry => Boolean(entry && entry.isIndexable));
}

export function getPracticeLocationLinksForDistrict(
  locale: Locale,
  districtSlug: DistrictSlug
): PracticeLocationEntry[] {
  return getIndexablePracticeLocationEntries(locale).filter(
    (entry) => entry.district.slug === districtSlug
  );
}

export function getPracticeLocationLinksForPractice(
  locale: Locale,
  practiceAreaSlug: PracticeSlug
): PracticeLocationEntry[] {
  return getIndexablePracticeLocationEntries(locale).filter(
    (entry) => entry.practiceAreaSlug === practiceAreaSlug
  );
}
