import matrix from '@/content/approval-matrix.json';
import { getContent } from '@/content';
import {
  practiceLocationEn,
  type PracticeLocationCopy,
  type PracticeLocationPendingUi,
} from '@/content/practice-location/en';
import { practiceLocationMr } from '@/content/practice-location/mr';
import type { Locale, PracticeSlug } from '@/lib/constants';
import {
  getAllCoverages,
  getMatrixAdvocates,
  getVerifiedAdvocatesForCoverage,
  type VerifiedAdvocateCoverageProfile,
} from '@/lib/advocate-directory';
import {
  evaluatePracticeLocationIndexability,
  type IndexationState,
  type RouteHttpBehavior,
} from '@/lib/indexation-validator';
import {
  getDistrictBySlug,
  getDistrictRecordBySlug,
  type DistrictSlug,
  type EditorialStatus,
  type ResolvedDistrict,
} from '@/lib/location-directory';
import { localizedPath } from '@/lib/utils';

export type { PracticeLocationCopy, PracticeLocationPendingUi };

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
  indexationState: IndexationState;
  httpBehavior: RouteHttpBehavior;
  availableLocales: Locale[];
  validationReasons: string[];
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
  const allRecords = getAllPracticeLocationRecords();
  const record = allRecords.find((item) => item.slug === slug);
  if (!record) {
    return undefined;
  }

  const district = getDistrictBySlug(locale, record.districtSlug);
  const districtRecord = getDistrictRecordBySlug(record.districtSlug);
  if (!district || !districtRecord) {
    return undefined;
  }

  const siteContent = getContent(locale);
  const practiceArea = siteContent.practice.areas.find(
    (area) => area.slug === record.practiceAreaSlug
  );
  if (!practiceArea) {
    return undefined;
  }

  const coverages = getAllCoverages();
  const advocatesById = new Map(getMatrixAdvocates().map((item) => [item.id, item]));
  const verifiedAdvocates = getVerifiedAdvocatesForCoverage({
    locale,
    districtSlug: record.districtSlug,
    citySlug: record.locationSlug,
    practiceAreaSlug: record.practiceAreaSlug,
  });

  const enCopy = practiceLocationEn.pages[record.slug] ?? null;
  const mrCopy = practiceLocationMr.pages[record.slug] ?? null;

  const publishedPeerSlugs = allRecords
    .filter((item) => item.slug !== record.slug && item.approved && item.editorialStatus === 'published')
    .map((item) => item.slug);
  const peerEnCopies = publishedPeerSlugs
    .map((peerSlug) => practiceLocationEn.pages[peerSlug])
    .filter((item): item is PracticeLocationCopy => Boolean(item));
  const peerMrCopies = publishedPeerSlugs
    .map((peerSlug) => practiceLocationMr.pages[peerSlug])
    .filter((item): item is PracticeLocationCopy => Boolean(item));

  const evaluation = evaluatePracticeLocationIndexability({
    record,
    districtRecord,
    coverages,
    advocatesById,
    enCopy,
    mrCopy,
    peerEnCopies,
    peerMrCopies,
  });

  const localizedCopy = locale === 'mr' ? mrCopy : enCopy;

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
    indexationState: evaluation.state,
    httpBehavior: evaluation.httpBehavior,
    availableLocales: evaluation.availableLocales,
    validationReasons: evaluation.reasons,
    isIndexable: evaluation.indexable,
    verifiedAdvocates,
    copy: localizedCopy,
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
