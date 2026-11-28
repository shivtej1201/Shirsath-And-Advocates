import { PRACTICE_SLUGS, SITE_CONFIG, type Locale, type PracticeSlug } from '@/lib/constants';
import type { DistrictSlug, ResolvedDistrict, ServiceLocation } from '@/lib/location-directory';
import type { PracticeLocationEntry } from '@/lib/practice-directory';
import { localizedPath } from '@/lib/utils';
import {
  buildAbsoluteCanonicalUrl,
  buildCanonicalEntityModel,
  type CanonicalEntityModel,
  type CanonicalTeamMemberEntity,
  type CanonicalVerifiedLocation,
} from './canonical-entities';

const SCHEMA_CONTEXT = 'https://schema.org';

export interface BreadcrumbSchemaEntry {
  name: string;
  path: string;
}

export interface WebPageEntityInput {
  locale: Locale;
  subpath?: string;
  title: string;
  description: string;
  aboutId?: string;
  aboutIds?: string[];
  mainEntityId?: string;
  hasBreadcrumb?: boolean;
}

function buildPlaceNode(
  location: CanonicalVerifiedLocation,
  locale: Locale
): Record<string, unknown> {
  const displayName =
    locale === 'mr'
      ? `${location.name}, ${location.state}`
      : `${location.canonicalNameEn}, ${location.state}`;

  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'AdministrativeArea',
    '@id': location.id,
    name: displayName,
    alternateName: `${location.canonicalNameEn}, ${location.state}, ${location.country}`,
    url: location.hubUrl,
    address: {
      '@type': 'PostalAddress',
      addressLocality: location.district,
      addressRegion: location.state,
      addressCountry: location.country === 'India' ? 'IN' : location.country,
    },
    containedInPlace: {
      '@type': 'AdministrativeArea',
      name: location.state,
      containedInPlace: {
        '@type': 'Country',
        name: location.country,
      },
    },
  };
}

function buildAreaServedRef(location: CanonicalVerifiedLocation, locale: Locale) {
  return {
    '@type': 'AdministrativeArea',
    '@id': location.id,
    name:
      locale === 'mr'
        ? `${location.name}, ${location.state}`
        : `${location.canonicalNameEn}, ${location.state}`,
    alternateName: `${location.canonicalNameEn}, ${location.state}`,
  };
}

function buildPersonNode(
  member: CanonicalTeamMemberEntity,
  model: CanonicalEntityModel
): Record<string, unknown> {
  const person: Record<string, unknown> = {
    '@context': SCHEMA_CONTEXT,
    '@type': 'Person',
    '@id': member.id,
    name: member.name,
    alternateName: member.alternateName,
    jobTitle: member.role,
    url: member.url,
    worksFor: {
      '@type': 'Organization',
      '@id': model.organization.id,
      name: model.organization.name,
    },
    knowsAbout: member.knowsAbout,
    address: {
      '@type': 'PostalAddress',
      addressRegion: model.contact.addressRegion,
      addressCountry: model.contact.addressCountry,
    },
  };

  if (member.image) {
    person.image = member.image;
  }

  if (model.verifiedLocations.length > 0) {
    person.workLocation = buildAreaServedRef(model.verifiedLocations[0], model.locale);
  }

  if (model.sameAs.length > 0) {
    person.sameAs = model.sameAs;
  }

  return person;
}

export function buildWebsiteEntity(locale: Locale, model = buildCanonicalEntityModel(locale)) {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'WebSite',
    '@id': model.website.id,
    name: model.website.name,
    alternateName: model.website.alternateName,
    url: model.website.url,
    description: model.website.description,
    inLanguage: model.website.inLanguage,
    publisher: {
      '@type': 'Organization',
      '@id': model.organization.id,
      name: model.organization.name,
    },
  };
}

export function buildPersonEntity(
  locale: Locale,
  model = buildCanonicalEntityModel(locale),
  slug?: string
) {
  const matched = slug
    ? model.team.find((member) => member.slug === slug) ?? model.person
    : model.person;
  return buildPersonNode(matched, model);
}

export function buildTeamEntities(locale: Locale, model = buildCanonicalEntityModel(locale)) {
  return model.team.map((member) => buildPersonNode(member, model));
}

export function buildOrganizationEntity(
  locale: Locale,
  model = buildCanonicalEntityModel(locale)
) {
  const memberRefs = model.team.map((member) => ({
    '@type': 'Person',
    '@id': member.id,
    name: member.name,
  }));

  const organization: Record<string, unknown> = {
    '@context': SCHEMA_CONTEXT,
    '@type': 'Organization',
    '@id': model.organization.id,
    name: model.organization.name,
    alternateName: model.organization.alternateName,
    description: model.organization.description,
    url: model.organization.url,
    logo: model.organization.logo,
    address: {
      '@type': 'PostalAddress',
      addressRegion: model.contact.addressRegion,
      addressCountry: model.contact.addressCountry,
    },
    ...(model.team.find((m) => m.isPrincipal)
      ? {
          founder: {
            '@type': 'Person',
            '@id': model.person.id,
            name: model.person.name,
          },
        }
      : {}),
    ...(memberRefs.length > 0 ? { member: memberRefs } : {}),
  };

  if (model.sameAs.length > 0) {
    organization.sameAs = model.sameAs;
  }

  return organization;
}

export function buildLegalServiceEntity(
  locale: Locale,
  model = buildCanonicalEntityModel(locale)
) {
  const providerRefs = model.team.map((member) => ({
    '@type': 'Person',
    '@id': member.id,
    name: member.name,
  }));

  const legalService: Record<string, unknown> = {
    '@context': SCHEMA_CONTEXT,
    '@type': 'LegalService',
    '@id': model.organization.legalServiceId,
    name: model.organization.name,
    alternateName: model.organization.alternateName,
    description: model.organization.description,
    url: model.organization.url,
    image: model.organization.image,
    serviceType: model.practiceAreas.map((area) => area.title),
    address: {
      '@type': 'PostalAddress',
      addressRegion: model.contact.addressRegion,
      addressCountry: model.contact.addressCountry,
    },
    ...(providerRefs.length === 1 ? { provider: providerRefs[0] } : { provider: providerRefs }),
    parentOrganization: {
      '@type': 'Organization',
      '@id': model.organization.id,
      name: model.organization.name,
    },
    availableChannel: {
      '@type': 'ServiceChannel',
      serviceUrl: model.contact.contactPageUrl,
      availableLanguage: ['English', 'Marathi'],
    },
  };

  if (model.verifiedLocations.length > 0) {
    legalService.areaServed =
      model.verifiedLocations.length === 1
        ? buildAreaServedRef(model.verifiedLocations[0], locale)
        : model.verifiedLocations.map((loc) => buildAreaServedRef(loc, locale));
  }

  if (model.sameAs.length > 0) {
    legalService.sameAs = model.sameAs;
  }

  return legalService;
}

export function buildVerifiedPlaceEntity(
  locale: Locale,
  districtSlug: DistrictSlug,
  model = buildCanonicalEntityModel(locale)
): Record<string, unknown> | null {
  const verified = model.verifiedLocations.find((loc) => loc.slug === districtSlug);
  if (!verified) {
    return null;
  }
  return buildPlaceNode(verified, locale);
}

export function buildBreadcrumbEntity(items: BreadcrumbSchemaEntry[]) {
  const lastItem = items[items.length - 1];
  const breadcrumbUrl = lastItem ? buildAbsoluteCanonicalUrl(lastItem.path) : undefined;

  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'BreadcrumbList',
    ...(breadcrumbUrl ? { '@id': `${breadcrumbUrl}#breadcrumb` } : {}),
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: buildAbsoluteCanonicalUrl(item.path),
    })),
  };
}

export function buildWebPageEntity(
  {
    locale,
    subpath = '',
    title,
    description,
    aboutId,
    aboutIds,
    mainEntityId,
    hasBreadcrumb = subpath !== '',
  }: WebPageEntityInput,
  model: CanonicalEntityModel = buildCanonicalEntityModel(locale)
) {
  const pagePath = localizedPath(locale, subpath);
  const pageUrl = buildAbsoluteCanonicalUrl(pagePath, model.origin);

  const resolvedAbout =
    aboutIds && aboutIds.length > 0
      ? aboutIds.map((id) => ({ '@id': id }))
      : { '@id': aboutId ?? model.organization.id };

  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'WebPage',
    '@id': model.ids.webPage(pageUrl),
    url: pageUrl,
    name: title,
    description,
    inLanguage: locale === 'mr' ? 'mr-IN' : 'en-IN',
    isPartOf: {
      '@type': 'WebSite',
      '@id': model.website.id,
    },
    about: resolvedAbout,
    ...(mainEntityId ? { mainEntity: { '@id': mainEntityId } } : {}),
    ...(hasBreadcrumb ? { breadcrumb: { '@id': model.ids.breadcrumb(pageUrl) } } : {}),
  };
}

export function buildServiceEntity(params: {
  locale: Locale;
  subpath: string;
  practiceSlug?: PracticeSlug;
  serviceName: string;
  description: string;
}) {
  const { locale, subpath, practiceSlug, serviceName, description } = params;
  if (practiceSlug && !(PRACTICE_SLUGS as readonly string[]).includes(practiceSlug)) {
    throw new Error(`Unsupported practice slug for schema Service: ${practiceSlug}`);
  }

  const model = buildCanonicalEntityModel(locale);
  const pageUrl = buildAbsoluteCanonicalUrl(localizedPath(locale, subpath), model.origin);

  const areaServed =
    model.verifiedLocations.length > 0
      ? model.verifiedLocations.length === 1
        ? buildAreaServedRef(model.verifiedLocations[0], locale)
        : model.verifiedLocations.map((loc) => buildAreaServedRef(loc, locale))
      : {
          '@type': 'AdministrativeArea',
          name: `${SITE_CONFIG.region}, ${SITE_CONFIG.country}`,
        };

  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'Service',
    '@id': model.ids.service(pageUrl),
    name: serviceName,
    serviceType: serviceName,
    description,
    url: pageUrl,
    inLanguage: locale === 'mr' ? 'mr-IN' : 'en-IN',
    provider: {
      '@type': 'Organization',
      '@id': model.organization.id,
      name: model.organization.name,
      ...(model.team.length > 0
        ? {
            member: model.team.map((member) => ({
              '@type': 'Person',
              '@id': member.id,
              name: member.name,
            })),
          }
        : {}),
    },
    areaServed,
  };
}

export function buildHomeEntityGraph(params: {
  locale: Locale;
  title: string;
  description: string;
}): Record<string, unknown>[] {
  const { locale, title, description } = params;
  const model = buildCanonicalEntityModel(locale);
  const nodes: Record<string, unknown>[] = [
    buildWebPageEntity(
      {
        locale,
        subpath: '',
        title,
        description,
        aboutId: model.organization.id,
        mainEntityId: model.organization.id,
        hasBreadcrumb: false,
      },
      model
    ),
    buildWebsiteEntity(locale, model),
    buildOrganizationEntity(locale, model),
    buildLegalServiceEntity(locale, model),
    ...buildTeamEntities(locale, model),
  ];

  for (const loc of model.verifiedLocations) {
    nodes.push(buildPlaceNode(loc, locale));
  }

  return nodes;
}

export function buildTeamDirectoryEntityGraph(params: {
  locale: Locale;
  title: string;
  description: string;
  breadcrumbs: BreadcrumbSchemaEntry[];
}): Record<string, unknown>[] {
  const { locale, title, description, breadcrumbs } = params;
  const model = buildCanonicalEntityModel(locale);

  return [
    buildWebPageEntity(
      {
        locale,
        subpath: 'advocates',
        title,
        description,
        aboutId: model.organization.id,
        mainEntityId: model.organization.id,
        hasBreadcrumb: true,
      },
      model
    ),
    buildOrganizationEntity(locale, model),
    ...buildTeamEntities(locale, model),
    buildBreadcrumbEntity(breadcrumbs),
  ];
}

export function buildContactPageEntityGraph(params: {
  locale: Locale;
  title: string;
  description: string;
  breadcrumbs: BreadcrumbSchemaEntry[];
}): Record<string, unknown>[] {
  const { locale, title, description, breadcrumbs } = params;
  const model = buildCanonicalEntityModel(locale);
  const contactUrl = model.contact.contactPageUrl;

  return [
    buildWebPageEntity(
      {
        locale,
        subpath: 'contact',
        title,
        description,
        aboutIds: [model.organization.id],
        mainEntityId: model.ids.contactPoint(contactUrl),
        hasBreadcrumb: true,
      },
      model
    ),
    {
      '@context': SCHEMA_CONTEXT,
      '@type': 'ContactPoint',
      '@id': model.ids.contactPoint(contactUrl),
      contactType: locale === 'mr' ? 'अधिकृत लेखी चौकशी' : 'Official Written Enquiries',
      url: contactUrl,
      availableLanguage: ['English', 'Marathi'],
      parentOrganization: {
        '@type': 'Organization',
        '@id': model.organization.id,
        name: model.organization.name,
      },
    },
    buildBreadcrumbEntity(breadcrumbs),
  ];
}

export function buildAreasServedDistrictEntityGraph(params: {
  locale: Locale;
  district: ResolvedDistrict;
  breadcrumbs: BreadcrumbSchemaEntry[];
}): Record<string, unknown>[] {
  const { locale, district, breadcrumbs } = params;
  const model = buildCanonicalEntityModel(locale);
  const breadcrumbLd = buildBreadcrumbEntity(breadcrumbs);

  if (!district.isIndexable) {
    const webPageLd = buildWebPageEntity(
      {
        locale,
        subpath: `areas-served/${district.slug}`,
        title: district.seoTitle,
        description: district.seoDescription,
        aboutId: model.website.id,
        hasBreadcrumb: true,
      },
      model
    );
    return [webPageLd, breadcrumbLd];
  }

  const placeNode = buildVerifiedPlaceEntity(locale, district.slug, model);
  const districtUrl = buildAbsoluteCanonicalUrl(district.hubHref, model.origin);
  const districtServiceId = model.ids.districtLegalService(districtUrl);
  const verifiedPlace = model.verifiedLocations.find((loc) => loc.slug === district.slug);
  const providerRefs = model.team.map((member) => ({
    '@type': 'Person',
    '@id': member.id,
    name: member.name,
    url: member.url,
  }));

  const webPageLd = buildWebPageEntity(
    {
      locale,
      subpath: `areas-served/${district.slug}`,
      title: district.seoTitle,
      description: district.seoDescription,
      aboutId: verifiedPlace?.id ?? districtServiceId,
      mainEntityId: districtServiceId,
      hasBreadcrumb: true,
    },
    model
  );

  const districtLegalService: Record<string, unknown> = {
    '@context': SCHEMA_CONTEXT,
    '@type': 'LegalService',
    '@id': districtServiceId,
    name: `${model.organization.name} — ${district.name}`,
    url: districtUrl,
    areaServed: verifiedPlace
      ? buildAreaServedRef(verifiedPlace, locale)
      : {
          '@type': 'AdministrativeArea',
          name: `${district.name}, ${district.stateName}`,
        },
    address: {
      '@type': 'PostalAddress',
      addressRegion: model.contact.addressRegion,
      addressCountry: model.contact.addressCountry,
    },
    provider: providerRefs.length === 1 ? providerRefs[0] : providerRefs,
    parentOrganization: {
      '@type': 'Organization',
      '@id': model.organization.id,
      name: model.organization.name,
    },
  };

  const nodes: Record<string, unknown>[] = [webPageLd, breadcrumbLd];
  if (placeNode) {
    nodes.push(placeNode);
  }
  nodes.push(districtLegalService);
  return nodes;
}

export function buildPracticeLocationEntityGraph(params: {
  locale: Locale;
  entry: PracticeLocationEntry;
  breadcrumbs: BreadcrumbSchemaEntry[];
}): Record<string, unknown>[] {
  const { locale, entry, breadcrumbs } = params;
  const model = buildCanonicalEntityModel(locale);
  const breadcrumbLd = buildBreadcrumbEntity(breadcrumbs);
  const title = entry.copy?.seoTitle ?? `${entry.practiceAreaTitle} — ${entry.district.name}`;
  const description = entry.copy?.seoDescription ?? entry.district.summary;

  if (!entry.isIndexable || entry.verifiedAdvocates.length === 0) {
    const webPageLd = buildWebPageEntity(
      {
        locale,
        subpath: entry.slug,
        title,
        description,
        aboutId: model.website.id,
        hasBreadcrumb: true,
      },
      model
    );
    return [webPageLd, breadcrumbLd];
  }

  const pageUrl = buildAbsoluteCanonicalUrl(entry.href, model.origin);
  const serviceId = model.ids.service(pageUrl);
  const verifiedPlace = model.verifiedLocations.find((loc) => loc.slug === entry.district.slug);
  const providers = entry.verifiedAdvocates.map((advProfile) => ({
    '@type': 'Person',
    '@id': model.ids.teamMember(advProfile.slug),
    name: advProfile.name,
    jobTitle: advProfile.designation,
    url: buildAbsoluteCanonicalUrl(advProfile.profileHref, model.origin),
  }));

  const webPageLd = buildWebPageEntity(
    {
      locale,
      subpath: entry.slug,
      title,
      description,
      aboutId: serviceId,
      mainEntityId: serviceId,
      hasBreadcrumb: true,
    },
    model
  );

  return [
    webPageLd,
    breadcrumbLd,
    {
      '@context': SCHEMA_CONTEXT,
      '@type': 'LegalService',
      '@id': serviceId,
      name: `${entry.practiceAreaTitle} — ${entry.district.name} | ${model.organization.name}`,
      serviceType: entry.practiceAreaTitle,
      url: pageUrl,
      inLanguage: locale === 'mr' ? 'mr-IN' : 'en-IN',
      areaServed: verifiedPlace
        ? buildAreaServedRef(verifiedPlace, locale)
        : {
            '@type': 'AdministrativeArea',
            name: `${entry.district.name}, ${entry.district.stateName}`,
          },
      provider: providers.length === 1 ? providers[0] : providers,
      parentOrganization: {
        '@type': 'Organization',
        '@id': model.organization.id,
        name: model.organization.name,
        url: model.organization.url,
      },
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: locale === 'mr' ? 'अधिकृत लेखी चौकशी' : 'Official Enquiries',
        url: model.contact.contactPageUrl,
        availableLanguage: ['English', 'Marathi'],
      },
    },
  ];
}

/**
 * Emits structured data for city/taluka `ServiceLocation` pages.
 * Pending/unapproved locations strictly emit ONLY `WebPage` + `BreadcrumbList`
 * without `Service`, `LegalService`, `areaServed`, or `Person` claims.
 * Activated & verified indexable locations emit `WebPage`, `BreadcrumbList`,
 * `Service`, plus conditional `AdministrativeArea` & `LegalService` (never exposing
 * placeholder advocates as `Person` entities).
 */
export function buildServiceLocationEntityGraph(params: {
  locale: Locale;
  location: ServiceLocation;
  breadcrumbs: BreadcrumbSchemaEntry[];
}): Record<string, unknown>[] {
  const { locale, location, breadcrumbs } = params;
  const model = buildCanonicalEntityModel(locale);
  const breadcrumbLd = buildBreadcrumbEntity(breadcrumbs);
  const title = location.seoTitle[locale];
  const description = location.seoDescription[locale];
  const subpath = `areas-served/${location.districtId}/${location.slug}`;

  if (
    !location.isIndexable ||
    location.indexationState !== 'INDEXABLE' ||
    !location.approvedForPublication ||
    !location.approvedForIndexing
  ) {
    const webPageLd = buildWebPageEntity(
      {
        locale,
        subpath,
        title,
        description,
        aboutId: model.website.id,
        hasBreadcrumb: true,
      },
      model
    );
    return [webPageLd, breadcrumbLd];
  }

  const pageUrl = buildAbsoluteCanonicalUrl(localizedPath(locale, subpath), model.origin);
  const serviceId = model.ids.service(pageUrl);
  const legalServiceId = model.ids.districtLegalService(pageUrl);
  const locationName = locale === 'mr' ? location.nameMr : location.name;
  const districtName = location.districtName[locale];
  const stateName = locale === 'mr' ? location.stateMr : location.state;
  const placeName = `${locationName}, ${districtName}, ${stateName}`;
  const placeId = `${model.origin}/#place-${location.districtId}-${location.slug}`;

  const verifiedProviders = model.team
    .filter((member) => location.assignedAdvocateIds.includes(member.advocateId))
    .map((member) => ({
      '@type': 'Person',
      '@id': member.id,
      name: member.name,
      url: member.url,
    }));

  const webPageLd = buildWebPageEntity(
    {
      locale,
      subpath,
      title,
      description,
      aboutId: placeId,
      mainEntityId: serviceId,
      hasBreadcrumb: true,
    },
    model
  );

  const areaServedPlace = {
    '@type': 'AdministrativeArea',
    '@id': placeId,
    name: placeName,
  };

  const serviceLd: Record<string, unknown> = {
    '@context': SCHEMA_CONTEXT,
    '@type': 'Service',
    '@id': serviceId,
    name:
      locale === 'mr'
        ? `${locationName} विधी सेवा — ${model.organization.name}`
        : `Legal Services in ${locationName} — ${model.organization.name}`,
    serviceType: model.practiceAreas.map((area) => area.title),
    url: pageUrl,
    inLanguage: locale === 'mr' ? 'mr-IN' : 'en-IN',
    provider:
      verifiedProviders.length === 1
        ? verifiedProviders[0]
        : verifiedProviders.length > 1
          ? verifiedProviders
          : {
              '@type': 'Organization',
              '@id': model.organization.id,
              name: model.organization.name,
              url: model.organization.url,
            },
    ...(location.verified && location.activeServiceClaim ? { areaServed: areaServedPlace } : {}),
  };

  const nodes: Record<string, unknown>[] = [webPageLd, breadcrumbLd, serviceLd];

  if (location.verified && location.activeServiceClaim) {
    nodes.push(
      {
        '@context': SCHEMA_CONTEXT,
        '@type': 'AdministrativeArea',
        '@id': placeId,
        name: placeName,
        url: pageUrl,
        containedInPlace: {
          '@type': 'AdministrativeArea',
          name: `${districtName}, ${stateName}`,
        },
      },
      {
        '@context': SCHEMA_CONTEXT,
        '@type': 'LegalService',
        '@id': legalServiceId,
        name: `${model.organization.name} — ${placeName}`,
        url: pageUrl,
        inLanguage: locale === 'mr' ? 'mr-IN' : 'en-IN',
        areaServed: areaServedPlace,
        parentOrganization: {
          '@type': 'Organization',
          '@id': model.organization.id,
          name: model.organization.name,
          url: model.organization.url,
        },
        availableChannel: {
          '@type': 'ServiceChannel',
          serviceUrl: model.contact.contactPageUrl,
          availableLanguage: ['English', 'Marathi'],
        },
      }
    );
  }

  return nodes;
}
