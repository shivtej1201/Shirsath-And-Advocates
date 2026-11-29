import type { Locale } from '@/lib/constants';
import type { BreadcrumbEntry } from '@/lib/seo';
import {
  buildAreasServedDistrictEntityGraph,
  buildLegalResourcesHubEntityGraph,
  buildLegalTopicEntityGraph,
  buildPracticeLocationEntityGraph,
  buildServiceLocationEntityGraph,
  buildServiceLocationMatrixEntityGraph,
  buildTopicLocationEntityGraph,
} from '@/lib/entities/entity-jsonld';
import type { LegalTopicEntry, TopicLocationEntry } from '@/lib/legal-topics';
import type { ResolvedDistrict, ServiceLocation } from '@/lib/location-directory';
import type { PracticeLocationEntry } from '@/lib/practice-directory';
import type { ServiceLocationMatrixEntry } from '@/lib/service-location-matrix';
import { JsonLd } from '@/components/common/JsonLd';

export function buildAreasServedDistrictJsonLd(params: {
  locale: Locale;
  district: ResolvedDistrict;
  assignedAdvocateIds?: string[];
  breadcrumbs: BreadcrumbEntry[];
}): Record<string, unknown>[] {
  return buildAreasServedDistrictEntityGraph(params);
}

export function buildPracticeLocationJsonLd(params: {
  locale: Locale;
  entry: PracticeLocationEntry;
  breadcrumbs: BreadcrumbEntry[];
}): Record<string, unknown>[] {
  return buildPracticeLocationEntityGraph(params);
}

export function buildServiceLocationJsonLd(params: {
  locale: Locale;
  location: ServiceLocation;
  breadcrumbs: BreadcrumbEntry[];
}): Record<string, unknown>[] {
  return buildServiceLocationEntityGraph(params);
}

export function buildServiceLocationMatrixJsonLd(params: {
  locale: Locale;
  entry: ServiceLocationMatrixEntry;
  breadcrumbs: BreadcrumbEntry[];
}): Record<string, unknown>[] {
  return buildServiceLocationMatrixEntityGraph(params);
}

export function buildLegalResourcesHubJsonLd(params: {
  locale: Locale;
  title: string;
  description: string;
  topics: LegalTopicEntry[];
  topicLocations: TopicLocationEntry[];
  breadcrumbs: BreadcrumbEntry[];
}): Record<string, unknown>[] {
  return buildLegalResourcesHubEntityGraph(params);
}

export function buildLegalTopicJsonLd(params: {
  locale: Locale;
  entry: LegalTopicEntry;
  breadcrumbs: BreadcrumbEntry[];
}): Record<string, unknown>[] {
  return buildLegalTopicEntityGraph(params);
}

export function buildTopicLocationJsonLd(params: {
  locale: Locale;
  entry: TopicLocationEntry;
  breadcrumbs: BreadcrumbEntry[];
}): Record<string, unknown>[] {
  return buildTopicLocationEntityGraph(params);
}

interface LocationJsonLdProps {
  data: Record<string, unknown> | Record<string, unknown>[];
}

export function LocationJsonLd({ data }: LocationJsonLdProps) {
  return <JsonLd data={data} />;
}
