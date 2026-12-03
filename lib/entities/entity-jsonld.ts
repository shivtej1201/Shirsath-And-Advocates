import { localizedPath } from '@/lib/utils';
import {
  LOCALE_HTML_LANG,
  SITE_CONFIG,
  type Locale,
  type PracticeSlug,
} from '@/lib/constants';
import { OFFICE_CONFIG } from '@/lib/office';
import {
  getSourcesForCoreScope,
  getSourcesForDistrict,
  getSourcesForTopicLocation,
} from '@/lib/content-sources';
import { getSourcesForLegalTopic } from '@/lib/seo/legal-source-registry';
import { SITE_ENTITY } from '@/lib/site-entity';
import type { ResolvedDistrict, ServiceLocation } from '@/lib/location-directory';
import type { PracticeLocationEntry } from '@/lib/practice-directory';
import type { ServiceLocationMatrixEntry } from '@/lib/service-location-matrix';
import type { LegalTopicEntry, TopicLocationEntry } from '@/lib/legal-topics';
import {
  buildAbsoluteCanonicalUrl,
  buildCanonicalEntityModel,
  type CanonicalEntityModel,
  type CanonicalTeamMemberEntity,
  type CanonicalVerifiedLocation,
} from './canonical-entities';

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
  citations?: string[];
}

const SCHEMA_CONTEXT = 'https://schema.org';

const VERIFIED_OFFICE_HOURS_SPEC = {
  '@type': 'OpeningHoursSpecification',
  dayOfWeek: [...OFFICE_CONFIG.openingHoursSchema.days],
  opens: OFFICE_CONFIG.openingHoursSchema.opens,
  closes: OFFICE_CONFIG.openingHoursSchema.closes,
};

function buildPostalAddress(model: CanonicalEntityModel) {
  return {
    '@type': 'PostalAddress',
    streetAddress: model.contact.streetAddress,
    addressLocality: model.contact.addressLocality,
    addressRegion: model.contact.addressRegion,
    postalCode: model.contact.postalCode,
    addressCountry: model.contact.addressCountry,
  };
}

function buildAreaServedRef(location: CanonicalVerifiedLocation, locale: Locale) {
  return {
    '@type': 'AdministrativeArea',
    '@id': location.id,
    name:
      locale === 'mr'
        ? `${location.name}, ${SITE_CONFIG.regionMr}`
        : `${location.canonicalNameEn}, ${location.state}`,
    url: location.hubUrl,
    containedInPlace: {
      '@type': 'State',
      name: location.state,
      containedInPlace: {
        '@type': 'Country',
        name: location.country,
      },
    },
  };
}

function buildVerifiedPlaceHierarchy(params: {
  name: string;
  containedDistrictName?: string;
  stateName: string;
  countryName: string;
}) {
  const { name, containedDistrictName, stateName, countryName } = params;
  const stateNode = {
    '@type': 'State',
    name: stateName,
    containedInPlace: {
      '@type': 'Country',
      name: countryName,
    },
  };

  if (containedDistrictName && containedDistrictName !== name) {
    return {
      '@type': 'AdministrativeArea',
      name,
      containedInPlace: {
        '@type': 'AdministrativeArea',
        name: containedDistrictName,
        containedInPlace: stateNode,
      },
    };
  }

  return {
    '@type': 'AdministrativeArea',
    name,
    containedInPlace: stateNode,
  };
}

function resolveMemberProviders(
  model: CanonicalEntityModel,
  advocateIds: string[]
): CanonicalTeamMemberEntity[] {
  const matched = model.team.filter((member) => advocateIds.includes(member.advocateId));
  return matched.length > 0 ? matched : [model.person];
}

function buildPersonNode(
  member: CanonicalTeamMemberEntity,
  model: CanonicalEntityModel
): Record<string, unknown> {
  const coveredAreas = model.verifiedLocations.filter((loc) =>
    member.coveredDistricts.includes(loc.slug)
  );
  const workLocationValue =
    coveredAreas.length === 1
      ? buildAreaServedRef(coveredAreas[0], model.locale)
      : coveredAreas.length > 1
        ? coveredAreas.map((loc) => buildAreaServedRef(loc, model.locale))
        : undefined;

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
    address: buildPostalAddress(model),
  };

  if (member.image) {
    person.image = member.image;
  }

  if (workLocationValue) {
    person.workLocation = workLocationValue;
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
  const target = slug
    ? model.team.find((member) => member.slug === slug) ?? model.person
    : model.person;
  return buildPersonNode(target, model);
}

export function buildTeamEntities(locale: Locale, model = buildCanonicalEntityModel(locale)) {
  return model.team.map((member) => buildPersonNode(member, model));
}

export function buildHighCourtAreaRef(
  model: CanonicalEntityModel,
  locale: Locale
): Record<string, unknown> {
  return {
    '@type': 'AdministrativeArea',
    '@id': `${model.origin}/#place-aurangabad-high-court`,
    name:
      locale === 'mr'
        ? 'मुंबई उच्च न्यायालय, औरंगाबाद खंडपीठ (छत्रपती संभाजीनगर), महाराष्ट्र'
        : 'Bombay High Court, Bench at Aurangabad (Chhatrapati Sambhajinagar), Maharashtra',
    containedInPlace: {
      '@type': 'State',
      name: locale === 'mr' ? SITE_CONFIG.regionMr : SITE_CONFIG.region,
      containedInPlace: {
        '@type': 'Country',
        name: SITE_CONFIG.country,
      },
    },
  };
}

export function buildOrganizationEntity(
  locale: Locale,
  model = buildCanonicalEntityModel(locale)
) {
  const memberRefs = model.team.map((member) => ({
    '@type': 'Person',
    '@id': member.id,
    name: member.name,
    url: member.url,
  }));

  const highCourtArea = buildHighCourtAreaRef(model, locale);

  const organization: Record<string, unknown> = {
    '@context': SCHEMA_CONTEXT,
    '@type': 'Organization',
    '@id': model.organization.id,
    name: model.organization.name,
    alternateName: model.organization.alternateName,
    description: model.organization.description,
    url: model.organization.url,
    logo: model.organization.logo,
    knowsAbout: model.practiceAreas.map((area) => area.title),
    areaServed: [
      ...model.verifiedLocations.map((loc) => buildAreaServedRef(loc, locale)),
      highCourtArea,
    ],
    address: buildPostalAddress(model),
    openingHoursSpecification: [VERIFIED_OFFICE_HOURS_SPEC],
    ...(model.team.find((m) => m.isPrincipal)
      ? {
          founder: {
            '@type': 'Person',
            '@id': model.person.id,
            name: model.person.name,
          },
        }
      : {}),
    member: memberRefs,
  };

  if (model.contact.telephone) {
    organization.telephone = model.contact.telephone;
  }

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
    url: member.url,
  }));

  const availableChannel: Record<string, unknown> = {
    '@type': 'ServiceChannel',
    serviceUrl: model.contact.contactPageUrl,
    availableLanguage: ['English', 'Hindi', 'Marathi'],
    hoursAvailable: VERIFIED_OFFICE_HOURS_SPEC,
  };
  if (model.contact.telephone) {
    availableChannel.servicePhone = {
      '@type': 'ContactPoint',
      telephone: model.contact.telephone,
      contactType: 'enquiries',
      availableLanguage: ['English', 'Hindi', 'Marathi'],
    };
  }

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
    address: buildPostalAddress(model),
    openingHoursSpecification: [VERIFIED_OFFICE_HOURS_SPEC],
    parentOrganization: {
      '@type': 'Organization',
      '@id': model.organization.id,
      name: model.organization.name,
    },
    provider: providerRefs,
    availableChannel,
  };

  if (model.contact.telephone) {
    legalService.telephone = model.contact.telephone;
  }

  const highCourtArea = buildHighCourtAreaRef(model, locale);

  if (model.verifiedLocations.length > 0) {
    legalService.areaServed = [
      ...model.verifiedLocations.map((loc) => buildAreaServedRef(loc, locale)),
      highCourtArea,
    ];
  } else {
    legalService.areaServed = [highCourtArea];
  }

  if (model.sameAs.length > 0) {
    legalService.sameAs = model.sameAs;
  }

  return legalService;
}

export function buildVerifiedPlaceEntity(
  locale: Locale,
  districtSlug: string,
  model = buildCanonicalEntityModel(locale)
) {
  const verified = model.verifiedLocations.find((loc) => loc.slug === districtSlug);
  if (!verified) {
    return null;
  }
  return {
    '@context': SCHEMA_CONTEXT,
    ...buildAreaServedRef(verified, locale),
  };
}

export function buildBreadcrumbEntity(
  items: BreadcrumbSchemaEntry[]
): Record<string, unknown> {
  const leafUrl =
    items.length > 0 ? buildAbsoluteCanonicalUrl(items[items.length - 1].path) : undefined;
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'BreadcrumbList',
    ...(leafUrl ? { '@id': `${leafUrl}#breadcrumb` } : {}),
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildAbsoluteCanonicalUrl(item.path),
    })),
  };
}

export function buildWebPageEntity(
  input: WebPageEntityInput,
  model = buildCanonicalEntityModel(input.locale)
): Record<string, unknown> {
  const {
    locale,
    subpath,
    title,
    description,
    aboutId,
    aboutIds,
    mainEntityId,
    hasBreadcrumb = true,
    citations,
  } = input;

  const pagePath = localizedPath(locale, subpath ?? '');
  const pageUrl = buildAbsoluteCanonicalUrl(pagePath, model.origin);

  const aboutValue =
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
    inLanguage: LOCALE_HTML_LANG[locale],
    datePublished: SITE_ENTITY.editorialGovernance.lastReviewedIso,
    dateModified: '2026-12-03',
    publisher: {
      '@type': 'Organization',
      '@id': model.organization.id,
      name: model.organization.name,
    },
    isPartOf: {
      '@id': model.website.id,
    },
    about: aboutValue,
    ...(mainEntityId ? { mainEntity: { '@id': mainEntityId } } : {}),
    ...(hasBreadcrumb ? { breadcrumb: { '@id': model.ids.breadcrumb(pageUrl) } } : {}),
    ...(citations && citations.length > 0 ? { citation: citations } : {}),
  };
}

export function buildServiceEntity(params: {
  locale: Locale;
  practiceSlug?: PracticeSlug;
  practiceTitle?: string;
  serviceName?: string;
  description: string;
  subpath: string;
}): Record<string, unknown> & { '@id': string } {
  const { locale, practiceSlug, practiceTitle, serviceName, description, subpath } = params;
  const resolvedTitle = serviceName ?? practiceTitle ?? '';
  const model = buildCanonicalEntityModel(locale);
  const path = localizedPath(locale, subpath);
  const url = buildAbsoluteCanonicalUrl(path, model.origin);
  const serviceId = model.ids.service(url);
  const isHighCourt = practiceSlug === 'high-court-matters';

  const service: Record<string, unknown> & { '@id': string } = {
    '@context': SCHEMA_CONTEXT,
    '@type': 'Service',
    '@id': serviceId,
    serviceType: resolvedTitle,
    name: resolvedTitle,
    description,
    url,
    provider: {
      '@type': 'Organization',
      '@id': model.organization.id,
      name: model.organization.name,
    },
    availableChannel: {
      '@type': 'ServiceChannel',
      serviceUrl: model.contact.contactPageUrl,
      availableLanguage: ['English', 'Hindi', 'Marathi'],
      hoursAvailable: VERIFIED_OFFICE_HOURS_SPEC,
    },
  };

  if (isHighCourt) {
    service.areaServed = buildHighCourtAreaRef(model, locale);
    service.employee = [
      {
        '@type': 'Person',
        '@id': model.person.id,
        name: model.person.name,
      },
    ];
  } else {
    if (model.verifiedLocations.length > 0) {
      service.areaServed =
        model.verifiedLocations.length === 1
          ? buildAreaServedRef(model.verifiedLocations[0], locale)
          : model.verifiedLocations.map((loc) => buildAreaServedRef(loc, locale));
    }

    if (model.team.length > 0) {
      service.employee = model.team.map((member) => ({
        '@type': 'Person',
        '@id': member.id,
        name: member.name,
      }));
    }
  }

  return service;
}

export function buildHomeEntityGraph(params: {
  locale: Locale;
  title: string;
  description: string;
  faqs?: Array<{ question: string; answer: string }>;
}) {
  const { locale, title, description, faqs } = params;
  const model = buildCanonicalEntityModel(locale);

  const graph: Record<string, unknown>[] = [
    buildWebPageEntity(
      {
        locale,
        title,
        description,
        aboutId: model.organization.id,
        mainEntityId: model.organization.legalServiceId,
        hasBreadcrumb: false,
      },
      model
    ),
    buildWebsiteEntity(locale, model),
    buildOrganizationEntity(locale, model),
    buildLegalServiceEntity(locale, model),
    ...buildTeamEntities(locale, model),
    ...model.verifiedLocations.map((loc) => ({
      '@context': SCHEMA_CONTEXT,
      ...buildAreaServedRef(loc, locale),
    })),
  ];

  if (faqs && faqs.length > 0) {
    graph.push({
      '@context': SCHEMA_CONTEXT,
      '@type': 'FAQPage',
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  }

  return graph;
}

export function buildTeamDirectoryEntityGraph(params: {
  locale: Locale;
  title: string;
  description: string;
  breadcrumbs: BreadcrumbSchemaEntry[];
}) {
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
}) {
  const { locale, title, description, breadcrumbs } = params;
  const model = buildCanonicalEntityModel(locale);
  const contactUrl = model.contact.contactPageUrl;

  const contactPoint: Record<string, unknown> = {
    '@context': SCHEMA_CONTEXT,
    '@type': 'ContactPoint',
    '@id': model.ids.contactPoint(contactUrl),
    contactType: 'enquiries',
    url: contactUrl,
    availableLanguage: ['English', 'Hindi', 'Marathi'],
    hoursAvailable: VERIFIED_OFFICE_HOURS_SPEC,
  };

  if (model.contact.telephone) {
    contactPoint.telephone = model.contact.telephone;
  }
  if (model.contact.email) {
    contactPoint.email = model.contact.email;
  }

  return [
    buildWebPageEntity(
      {
        locale,
        subpath: 'contact',
        title,
        description,
        aboutId: model.organization.id,
        mainEntityId: model.ids.contactPoint(contactUrl),
        hasBreadcrumb: true,
      },
      model
    ),
    contactPoint,
    buildBreadcrumbEntity(breadcrumbs),
  ];
}

export function buildAreasServedDistrictEntityGraph(params: {
  locale: Locale;
  district: ResolvedDistrict;
  assignedAdvocateIds?: string[];
  breadcrumbs: BreadcrumbSchemaEntry[];
}): Record<string, unknown>[] {
  const { locale, district, assignedAdvocateIds = [], breadcrumbs } = params;
  const model = buildCanonicalEntityModel(locale);
  const subpath = `areas-served/${district.slug}`;
  const path = localizedPath(locale, subpath);
  const url = buildAbsoluteCanonicalUrl(path, model.origin);

  const verifiedDistrict = model.verifiedLocations.find((l) => l.slug === district.slug);
  if (!district.isIndexable || !verifiedDistrict) {
    return [
      buildWebPageEntity(
        {
          locale,
          subpath,
          title: district.seoTitle,
          description: district.seoDescription,
          aboutId: model.organization.id,
          hasBreadcrumb: true,
        },
        model
      ),
      buildBreadcrumbEntity(breadcrumbs),
    ];
  }

  const matchedProviders =
    assignedAdvocateIds.length > 0
      ? resolveMemberProviders(model, assignedAdvocateIds)
      : model.team.filter((m) => m.coveredDistricts.includes(district.slug));
  const providers = matchedProviders.length > 0 ? matchedProviders : [model.person];

  const districtPlace = buildAreaServedRef(verifiedDistrict, locale);
  const districtLegalServiceId = model.ids.districtLegalService(url);

  const districtLegalService: Record<string, unknown> = {
    '@context': SCHEMA_CONTEXT,
    '@type': 'LegalService',
    '@id': districtLegalServiceId,
    name: `${model.organization.name} — ${district.name}`,
    url,
    address: buildPostalAddress(model),
    openingHoursSpecification: [VERIFIED_OFFICE_HOURS_SPEC],
    areaServed: districtPlace,
    parentOrganization: {
      '@type': 'Organization',
      '@id': model.organization.id,
      name: model.organization.name,
    },
    provider: providers.map((member) => ({
      '@type': 'Person',
      '@id': member.id,
      name: member.name,
      url: member.url,
    })),
    availableChannel: {
      '@type': 'ServiceChannel',
      serviceUrl: model.contact.contactPageUrl,
      availableLanguage: ['English', 'Hindi', 'Marathi'],
      hoursAvailable: VERIFIED_OFFICE_HOURS_SPEC,
    },
  };

  if (model.contact.telephone) {
    districtLegalService.telephone = model.contact.telephone;
  }

  if (model.sameAs.length > 0) {
    districtLegalService.sameAs = model.sameAs;
  }

  return [
    buildWebPageEntity(
      {
        locale,
        subpath,
        title: district.seoTitle,
        description: district.seoDescription,
        aboutId: verifiedDistrict.id,
        mainEntityId: districtLegalServiceId,
        hasBreadcrumb: true,
        citations: getSourcesForDistrict(district.slug, locale).map((s) => s.url),
      },
      model
    ),
    {
      '@context': SCHEMA_CONTEXT,
      ...districtPlace,
    },
    districtLegalService,
    ...providers.map((member) => buildPersonNode(member, model)),
    buildBreadcrumbEntity(breadcrumbs),
  ];
}

export function buildPracticeLocationEntityGraph(params: {
  locale: Locale;
  entry: PracticeLocationEntry;
  breadcrumbs: BreadcrumbSchemaEntry[];
}): Record<string, unknown>[] {
  const { locale, entry, breadcrumbs } = params;
  const model = buildCanonicalEntityModel(locale);
  const subpath = entry.slug;
  const path = localizedPath(locale, subpath);
  const url = buildAbsoluteCanonicalUrl(path, model.origin);

  const title = entry.isIndexable
    ? entry.copy?.seoTitle ?? entry.practiceAreaTitle
    : `${entry.practiceAreaTitle} — ${entry.district.name} | ${model.organization.name}`;
  const description = entry.isIndexable
    ? entry.copy?.seoDescription ?? ''
    : model.organization.description;

  const verifiedPlace = model.verifiedLocations.find((loc) => loc.slug === entry.district.slug);

  if (!entry.isIndexable || entry.verifiedAdvocates.length === 0 || !verifiedPlace) {
    return [
      buildWebPageEntity(
        {
          locale,
          subpath,
          title,
          description,
          aboutId: model.organization.id,
          hasBreadcrumb: true,
        },
        model
      ),
      buildBreadcrumbEntity(breadcrumbs),
    ];
  }

  const areaServed = buildAreaServedRef(verifiedPlace, locale);
  const serviceId = model.ids.service(url);
  const providerIds = entry.verifiedAdvocates.map((adv) => adv.advocateId);
  const matchedTeam = resolveMemberProviders(model, providerIds);

  return [
    buildWebPageEntity(
      {
        locale,
        subpath,
        title,
        description,
        aboutIds: [verifiedPlace.id, model.organization.id],
        mainEntityId: serviceId,
        hasBreadcrumb: true,
        citations: getSourcesForTopicLocation(
          entry.district.slug,
          entry.practiceAreaSlug,
          locale
        ).map((s) => s.url),
      },
      model
    ),
    {
      '@context': SCHEMA_CONTEXT,
      '@type': 'Service',
      '@id': serviceId,
      name: entry.copy?.h1 ?? `${entry.practiceAreaTitle} — ${entry.district.name}`,
      serviceType: entry.practiceAreaTitle,
      description,
      url,
      provider: matchedTeam.map((adv) => ({
        '@type': 'Person',
        '@id': adv.id,
        name: adv.name,
        url: adv.url,
      })),
      areaServed,
      availableChannel: {
        '@type': 'ServiceChannel',
        serviceUrl: model.contact.contactPageUrl,
        availableLanguage: ['English', 'Hindi', 'Marathi'],
        hoursAvailable: VERIFIED_OFFICE_HOURS_SPEC,
      },
    },
    ...matchedTeam.map((adv) => buildPersonNode(adv, model)),
    buildBreadcrumbEntity(breadcrumbs),
  ];
}

export function buildServiceLocationEntityGraph(params: {
  locale: Locale;
  location: ServiceLocation;
  breadcrumbs: BreadcrumbSchemaEntry[];
}): Record<string, unknown>[] {
  const { locale, location, breadcrumbs } = params;
  const model = buildCanonicalEntityModel(locale);
  const subpath = `areas-served/${location.districtId}/${location.slug}`;
  const path = localizedPath(locale, subpath);
  const pageUrl = buildAbsoluteCanonicalUrl(path, model.origin);

  const title = location.seoTitle[locale];
  const description = location.seoDescription[locale];
  const isApprovedLocation =
    location.isIndexable &&
    location.indexationState === 'INDEXABLE' &&
    location.verified &&
    location.approvedForPublication &&
    location.approvedForIndexing &&
    location.activeServiceClaim;

  if (!isApprovedLocation) {
    return [
      buildWebPageEntity(
        {
          locale,
          subpath,
          title,
          description,
          aboutId: model.organization.id,
          hasBreadcrumb: true,
        },
        model
      ),
      buildBreadcrumbEntity(breadcrumbs),
    ];
  }

  const placeName = locale === 'mr' ? location.nameMr : location.name;
  const districtName = location.districtName[locale];
  const stateName = locale === 'mr' ? location.stateMr : location.state;
  const placeNodeId = `${model.origin}/#place-${location.districtId}-${location.slug}`;
  const serviceId = model.ids.service(pageUrl);
  const legalServiceId = model.ids.districtLegalService(pageUrl);
  const verifiedProviders = resolveMemberProviders(model, location.assignedAdvocateIds);

  const areaServedPlace = {
    '@id': placeNodeId,
    ...buildVerifiedPlaceHierarchy({
      name: placeName,
      containedDistrictName: districtName,
      stateName,
      countryName: location.country,
    }),
  };

  const practiceLabelMap = new Map(model.practiceAreas.map((p) => [p.slug, p.title]));
  const serviceTypes = location.practiceAreas
    .map((slug) => practiceLabelMap.get(slug))
    .filter((label): label is string => Boolean(label));

  const providerRefs = verifiedProviders.map((member) => ({
    '@type': 'Person',
    '@id': member.id,
    name: member.name,
    url: member.url,
  }));

  const availableChannel: Record<string, unknown> = {
    '@type': 'ServiceChannel',
    serviceUrl: model.contact.contactPageUrl,
    availableLanguage: ['English', 'Hindi', 'Marathi'],
    hoursAvailable: VERIFIED_OFFICE_HOURS_SPEC,
  };
  if (model.contact.telephone) {
    availableChannel.servicePhone = {
      '@type': 'ContactPoint',
      telephone: model.contact.telephone,
      contactType: 'enquiries',
      availableLanguage: ['English', 'Hindi', 'Marathi'],
    };
  }

  const locationLegalService: Record<string, unknown> = {
    '@context': SCHEMA_CONTEXT,
    '@type': 'LegalService',
    '@id': legalServiceId,
    name: `${model.organization.name} — ${placeName}`,
    description,
    url: pageUrl,
    inLanguage: locale === 'mr' ? 'mr-IN' : 'en-IN',
    address: buildPostalAddress(model),
    openingHoursSpecification: [VERIFIED_OFFICE_HOURS_SPEC],
    areaServed: areaServedPlace,
    parentOrganization: {
      '@type': 'Organization',
      '@id': model.organization.id,
      name: model.organization.name,
    },
    provider: providerRefs,
    availableChannel,
  };

  if (model.contact.telephone) {
    locationLegalService.telephone = model.contact.telephone;
  }

  const graph: Record<string, unknown>[] = [
    buildWebPageEntity(
      {
        locale,
        subpath,
        title,
        description,
        aboutId: placeNodeId,
        mainEntityId: legalServiceId,
        hasBreadcrumb: true,
        citations: getSourcesForDistrict(location.districtId, locale).map((s) => s.url),
      },
      model
    ),
    {
      '@context': SCHEMA_CONTEXT,
      ...areaServedPlace,
    },
    {
      '@context': SCHEMA_CONTEXT,
      '@type': 'Service',
      '@id': serviceId,
      name:
        locale === 'mr'
          ? `${placeName}, ${districtName} — विधी सेवा`
          : `Legal Services in ${placeName}, ${districtName}`,
      serviceType: serviceTypes,
      description,
      url: pageUrl,
      areaServed: areaServedPlace,
      provider: providerRefs,
      availableChannel,
    },
    locationLegalService,
    ...verifiedProviders.map((member) => buildPersonNode(member, model)),
  ];

  const locationFaqs = location.faqs[locale];
  if (locationFaqs.length > 0) {
    graph.push({
      '@context': SCHEMA_CONTEXT,
      '@type': 'FAQPage',
      mainEntity: locationFaqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  graph.push(buildBreadcrumbEntity(breadcrumbs));
  return graph;
}

export function buildServiceLocationMatrixEntityGraph(params: {
  locale: Locale;
  entry: ServiceLocationMatrixEntry;
  breadcrumbs: BreadcrumbSchemaEntry[];
}): Record<string, unknown>[] {
  const { locale, entry, breadcrumbs } = params;
  const model = buildCanonicalEntityModel(locale);
  const pageUrl = buildAbsoluteCanonicalUrl(entry.href, model.origin);

  if (!entry.isIndexable || entry.excluded) {
    return [
      buildWebPageEntity(
        {
          locale,
          subpath: entry.subpath,
          title: entry.seoTitle,
          description: entry.seoDescription,
          aboutId: model.organization.id,
          hasBreadcrumb: true,
        },
        model
      ),
      buildBreadcrumbEntity(breadcrumbs),
    ];
  }

  const stateName = locale === 'mr' ? SITE_CONFIG.regionMr : SITE_CONFIG.region;
  const placeNodeId = `${model.origin}/#place-${entry.districtSlug}-${entry.locationSlug}`;
  const serviceId = model.ids.service(pageUrl);
  const legalServiceId = model.ids.districtLegalService(pageUrl);
  const verifiedProviders = resolveMemberProviders(model, [entry.advocateId]);
  const primaryProvider = verifiedProviders[0] ?? model.person;

  const areaServedPlace = {
    '@id': placeNodeId,
    url: buildAbsoluteCanonicalUrl(entry.locationHref, model.origin),
    ...buildVerifiedPlaceHierarchy({
      name: entry.locationName,
      containedDistrictName: entry.districtName,
      stateName,
      countryName: SITE_CONFIG.country,
    }),
  };

  const providerRefs = verifiedProviders.map((member) => ({
    '@type': 'Person',
    '@id': member.id,
    name: member.name,
    url: member.url,
  }));

  const availableChannel: Record<string, unknown> = {
    '@type': 'ServiceChannel',
    serviceUrl: model.contact.contactPageUrl,
    availableLanguage: ['English', 'Hindi', 'Marathi'],
    hoursAvailable: VERIFIED_OFFICE_HOURS_SPEC,
  };
  if (model.contact.telephone) {
    availableChannel.servicePhone = {
      '@type': 'ContactPoint',
      telephone: model.contact.telephone,
      contactType: 'enquiries',
      availableLanguage: ['English', 'Hindi', 'Marathi'],
    };
  }

  const legalServiceNode: Record<string, unknown> = {
    '@context': SCHEMA_CONTEXT,
    '@type': 'LegalService',
    '@id': legalServiceId,
    name: `${model.organization.name} — ${entry.h1}`,
    description: entry.seoDescription,
    url: pageUrl,
    inLanguage: locale === 'mr' ? 'mr-IN' : 'en-IN',
    serviceType: entry.serviceTitle,
    address: buildPostalAddress(model),
    openingHoursSpecification: [VERIFIED_OFFICE_HOURS_SPEC],
    areaServed: areaServedPlace,
    parentOrganization: {
      '@type': 'Organization',
      '@id': model.organization.id,
      name: model.organization.name,
    },
    provider: providerRefs,
    availableChannel,
  };

  if (model.contact.telephone) {
    legalServiceNode.telephone = model.contact.telephone;
  }

  const serviceNode: Record<string, unknown> = {
    '@context': SCHEMA_CONTEXT,
    '@type': 'Service',
    '@id': serviceId,
    name: entry.h1,
    serviceType: entry.serviceTitle,
    description: entry.seoDescription,
    url: pageUrl,
    inLanguage: locale === 'mr' ? 'mr-IN' : 'en-IN',
    areaServed: areaServedPlace,
    provider:
      providerRefs.length === 1
        ? providerRefs[0]
        : providerRefs,
    availableChannel,
  };

  const graph: Record<string, unknown>[] = [
    buildWebPageEntity(
      {
        locale,
        subpath: entry.subpath,
        title: entry.seoTitle,
        description: entry.seoDescription,
        aboutIds: [serviceId, placeNodeId],
        mainEntityId: serviceId,
        hasBreadcrumb: true,
        citations: getSourcesForTopicLocation(
          entry.districtSlug,
          entry.serviceSlug,
          locale
        ).map((s) => s.url),
      },
      model
    ),
    {
      '@context': SCHEMA_CONTEXT,
      ...areaServedPlace,
    },
    serviceNode,
    legalServiceNode,
    buildPersonNode(primaryProvider, model),
  ];

  if (entry.faqs.length > 0) {
    graph.push({
      '@context': SCHEMA_CONTEXT,
      '@type': 'FAQPage',
      mainEntity: entry.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  graph.push(buildBreadcrumbEntity(breadcrumbs));
  return graph;
}

export function buildLegalResourcesHubEntityGraph(params: {
  locale: Locale;
  title: string;
  description: string;
  topics: LegalTopicEntry[];
  topicLocations: TopicLocationEntry[];
  breadcrumbs: BreadcrumbSchemaEntry[];
}): Record<string, unknown>[] {
  const { locale, title, description, topics, topicLocations, breadcrumbs } = params;
  const model = buildCanonicalEntityModel(locale);
  const subpath = 'legal-resources';
  const pageUrl = buildAbsoluteCanonicalUrl(localizedPath(locale, subpath), model.origin);

  const itemListId = `${pageUrl}#itemlist`;

  const graph: Record<string, unknown>[] = [
    buildWebPageEntity(
      {
        locale,
        subpath,
        title,
        description,
        aboutId: model.organization.id,
        mainEntityId: itemListId,
        hasBreadcrumb: true,
        citations: getSourcesForCoreScope('legal-resources', locale).map((s) => s.url),
      },
      model
    ),
    {
      '@context': SCHEMA_CONTEXT,
      '@type': 'ItemList',
      '@id': itemListId,
      name: title,
      numberOfItems: topics.length + topicLocations.length,
      itemListElement: [
        ...topics.map((topic, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: topic.title,
          url: buildAbsoluteCanonicalUrl(topic.href, model.origin),
        })),
        ...topicLocations.map((tl, index) => ({
          '@type': 'ListItem',
          position: topics.length + index + 1,
          name: tl.h1,
          url: buildAbsoluteCanonicalUrl(tl.href, model.origin),
        })),
      ],
    },
    buildBreadcrumbEntity(breadcrumbs),
  ];

  return graph;
}

export function buildLegalTopicEntityGraph(params: {
  locale: Locale;
  entry: LegalTopicEntry;
  breadcrumbs: BreadcrumbSchemaEntry[];
}): Record<string, unknown>[] {
  const { locale, entry, breadcrumbs } = params;
  const model = buildCanonicalEntityModel(locale);
  const path = localizedPath(locale, entry.subpath);
  const pageUrl = buildAbsoluteCanonicalUrl(path, model.origin);

  if (!entry.isIndexable) {
    return [
      buildWebPageEntity(
        {
          locale,
          subpath: entry.subpath,
          title: entry.seoTitle,
          description: entry.seoDescription,
          aboutId: model.organization.id,
          hasBreadcrumb: true,
        },
        model
      ),
      buildBreadcrumbEntity(breadcrumbs),
    ];
  }

  const isHighCourt = entry.practiceSlug === 'high-court-matters';
  const serviceId = model.ids.service(pageUrl);
  const legalServiceId = model.ids.districtLegalService(pageUrl);
  const coveredDistrictSlugs = Array.from(
    new Set(entry.featuredLocations.map((loc) => loc.districtId))
  );
  const verifiedLocations = model.verifiedLocations.filter((loc) =>
    coveredDistrictSlugs.includes(loc.slug)
  );
  const activeAreas =
    verifiedLocations.length > 0 ? verifiedLocations : model.verifiedLocations;

  const verifiedProviders = isHighCourt
    ? [model.person]
    : resolveMemberProviders(
        model,
        entry.assignedAdvocates.map((adv) => adv.advocateId)
      );

  const areaServedValue = isHighCourt
    ? {
        '@type': 'AdministrativeArea',
        '@id': `${model.origin}/#place-aurangabad-high-court`,
        name:
          locale === 'mr'
            ? 'मुंबई उच्च न्यायालय, औरंगाबाद खंडपीठ (छत्रपती संभाजीनगर), महाराष्ट्र'
            : 'Bombay High Court, Bench at Aurangabad (Chhatrapati Sambhajinagar), Maharashtra',
        containedInPlace: {
          '@type': 'State',
          name: locale === 'mr' ? SITE_CONFIG.regionMr : SITE_CONFIG.region,
          containedInPlace: {
            '@type': 'Country',
            name: SITE_CONFIG.country,
          },
        },
      }
    : activeAreas.length === 1
      ? buildAreaServedRef(activeAreas[0], locale)
      : activeAreas.map((loc) => buildAreaServedRef(loc, locale));

  const providerRefs = verifiedProviders.map((member) => ({
    '@type': 'Person',
    '@id': member.id,
    name: member.name,
    url: member.url,
  }));

  const availableChannel: Record<string, unknown> = {
    '@type': 'ServiceChannel',
    serviceUrl: model.contact.contactPageUrl,
    availableLanguage: ['English', 'Hindi', 'Marathi'],
    hoursAvailable: VERIFIED_OFFICE_HOURS_SPEC,
  };
  if (model.contact.telephone) {
    availableChannel.servicePhone = {
      '@type': 'ContactPoint',
      telephone: model.contact.telephone,
      contactType: 'enquiries',
      availableLanguage: ['English', 'Hindi', 'Marathi'],
    };
  }

  const graph: Record<string, unknown>[] = [
    buildWebPageEntity(
      {
        locale,
        subpath: entry.subpath,
        title: entry.seoTitle,
        description: entry.seoDescription,
        aboutIds: [serviceId, model.organization.id],
        mainEntityId: serviceId,
        hasBreadcrumb: true,
        citations: getSourcesForLegalTopic({
          topicSlug: entry.slug,
          practiceSlug: entry.practiceSlug,
          locale,
        }).map((s) => s.url),
      },
      model
    ),
    {
      '@context': SCHEMA_CONTEXT,
      '@type': 'Service',
      '@id': serviceId,
      name: `${entry.title} — ${entry.practiceTitle}`,
      serviceType: entry.practiceTitle,
      description: entry.seoDescription,
      url: pageUrl,
      inLanguage: LOCALE_HTML_LANG[locale],
      areaServed: areaServedValue,
      provider: providerRefs.length === 1 ? providerRefs[0] : providerRefs,
      availableChannel,
    },
    {
      '@context': SCHEMA_CONTEXT,
      '@type': 'LegalService',
      '@id': legalServiceId,
      name: `${model.organization.name} — ${entry.title}`,
      description: entry.seoDescription,
      url: pageUrl,
      inLanguage: LOCALE_HTML_LANG[locale],
      serviceType: entry.practiceTitle,
      address: buildPostalAddress(model),
      openingHoursSpecification: [VERIFIED_OFFICE_HOURS_SPEC],
      areaServed: areaServedValue,
      parentOrganization: {
        '@type': 'Organization',
        '@id': model.organization.id,
        name: model.organization.name,
      },
      provider: providerRefs,
      availableChannel,
    },
  ];

  if (entry.faqs.length > 0) {
    graph.push({
      '@context': SCHEMA_CONTEXT,
      '@type': 'FAQPage',
      mainEntity: entry.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  graph.push(buildBreadcrumbEntity(breadcrumbs));
  return graph;
}

export function buildTopicLocationEntityGraph(params: {
  locale: Locale;
  entry: TopicLocationEntry;
  breadcrumbs: BreadcrumbSchemaEntry[];
}): Record<string, unknown>[] {
  const { locale, entry, breadcrumbs } = params;
  const model = buildCanonicalEntityModel(locale);
  const path = localizedPath(locale, entry.subpath);
  const pageUrl = buildAbsoluteCanonicalUrl(path, model.origin);

  if (!entry.isIndexable) {
    return [
      buildWebPageEntity(
        {
          locale,
          subpath: entry.subpath,
          title: entry.seoTitle,
          description: entry.seoDescription,
          aboutId: model.organization.id,
          hasBreadcrumb: true,
        },
        model
      ),
      buildBreadcrumbEntity(breadcrumbs),
    ];
  }

  const placeNodeId = `${model.origin}/#place-${entry.districtSlug}-${entry.locationSlug}`;
  const serviceId = model.ids.service(pageUrl);
  const legalServiceId = model.ids.districtLegalService(pageUrl);
  const verifiedProviders = resolveMemberProviders(model, [entry.advocateId]);
  const primaryProvider = verifiedProviders[0] ?? model.person;

  const areaServedPlace = {
    '@id': placeNodeId,
    ...buildVerifiedPlaceHierarchy({
      name: entry.locationName,
      containedDistrictName: entry.districtName,
      stateName: locale === 'mr' ? SITE_CONFIG.regionMr : SITE_CONFIG.region,
      countryName: SITE_CONFIG.country,
    }),
  };

  const providerRef = {
    '@type': 'Person',
    '@id': primaryProvider.id,
    name: primaryProvider.name,
    url: primaryProvider.url,
  };

  const availableChannel: Record<string, unknown> = {
    '@type': 'ServiceChannel',
    serviceUrl: model.contact.contactPageUrl,
    availableLanguage: ['English', 'Hindi', 'Marathi'],
    hoursAvailable: VERIFIED_OFFICE_HOURS_SPEC,
  };
  if (model.contact.telephone) {
    availableChannel.servicePhone = {
      '@type': 'ContactPoint',
      telephone: model.contact.telephone,
      contactType: 'enquiries',
      availableLanguage: ['English', 'Hindi', 'Marathi'],
    };
  }

  const legalServiceNode: Record<string, unknown> = {
    '@context': SCHEMA_CONTEXT,
    '@type': 'LegalService',
    '@id': legalServiceId,
    name: `${model.organization.name} — ${entry.h1}`,
    description: entry.seoDescription,
    url: pageUrl,
    inLanguage: LOCALE_HTML_LANG[locale],
    serviceType: entry.practiceTitle,
    address: buildPostalAddress(model),
    openingHoursSpecification: [VERIFIED_OFFICE_HOURS_SPEC],
    areaServed: areaServedPlace,
    parentOrganization: {
      '@type': 'Organization',
      '@id': model.organization.id,
      name: model.organization.name,
    },
    provider: [providerRef],
    availableChannel,
  };
  if (model.contact.telephone) {
    legalServiceNode.telephone = model.contact.telephone;
  }

  const graph: Record<string, unknown>[] = [
    buildWebPageEntity(
      {
        locale,
        subpath: entry.subpath,
        title: entry.seoTitle,
        description: entry.seoDescription,
        aboutIds: [serviceId, placeNodeId],
        mainEntityId: serviceId,
        hasBreadcrumb: true,
        citations: getSourcesForTopicLocation(
          entry.districtSlug,
          entry.practiceSlug,
          locale
        ).map((s) => s.url),
      },
      model
    ),
    {
      '@context': SCHEMA_CONTEXT,
      ...areaServedPlace,
    },
    {
      '@context': SCHEMA_CONTEXT,
      '@type': 'Service',
      '@id': serviceId,
      name: entry.h1,
      serviceType: entry.practiceTitle,
      description: entry.seoDescription,
      url: pageUrl,
      inLanguage: LOCALE_HTML_LANG[locale],
      areaServed: areaServedPlace,
      provider: providerRef,
      availableChannel,
    },
    legalServiceNode,
    buildPersonNode(primaryProvider, model),
  ];

  if (entry.faqs.length > 0) {
    graph.push({
      '@context': SCHEMA_CONTEXT,
      '@type': 'FAQPage',
      mainEntity: entry.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  graph.push(buildBreadcrumbEntity(breadcrumbs));
  return graph;
}
