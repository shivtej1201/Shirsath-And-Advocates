import type { Locale } from '@/lib/constants';
import type { BreadcrumbEntry } from '@/lib/seo';
import {
  buildAreasServedDistrictEntityGraph,
  buildPracticeLocationEntityGraph,
  buildServiceLocationEntityGraph,
} from '@/lib/entities/entity-jsonld';
import type { ResolvedDistrict, ServiceLocation } from '@/lib/location-directory';
import type { PracticeLocationEntry } from '@/lib/practice-directory';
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

interface LocationJsonLdProps {
  data: Record<string, unknown> | Record<string, unknown>[];
}

export function LocationJsonLd({ data }: LocationJsonLdProps) {
  return <JsonLd data={data} />;
}
