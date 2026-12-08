import { PRACTICE_SLUGS, SITE_CONFIG, type Locale } from '@/lib/constants';
import { getAllDistricts } from '@/lib/location-directory';
import { detectHostLeakage } from '@/lib/technical-seo-audit';
import { getContent } from '@/content';
import {
  buildCanonicalEntityModel,
  getApprovedSameAsProfiles,
  getEntityIds,
} from './canonical-entities';

export type EntityNameVariantClass =
  | 'canonical'
  | 'acceptable_contextual'
  | 'needs_correction';

export interface EntityConsistencyIssue {
  code: string;
  severity: 'critical' | 'warning';
  routePath: string;
  message: string;
}

export interface PageEntityAuditInput {
  routePath: string;
  locale: Locale;
  isIndexable: boolean;
  expectedOrigin: string;
  canonicalUrl: string;
  htmlLang: string;
  jsonLdNodes: Record<string, unknown>[];
  allowedSameAs?: string[];
}

const FORBIDDEN_UNVERIFIED_SCHEMA_PATTERN =
  /(?:AggregateRating|"Review"|"@type"\s*:\s*"(?:Award|Rating)"|"hasCredential")/i;

const DISALLOWED_SAME_AS_DOMAIN_PATTERN =
  /(?:facebook\.com|instagram\.com|linkedin\.com|x\.com|twitter\.com|youtube\.com|justdial\.com|indiamart\.com|lawrato\.com|sulekha\.com)/i;

const NON_CANONICAL_DRIFT_VARIANTS = new Map<string, EntityNameVariantClass>([
  [SITE_CONFIG.principalAdvocate, 'canonical'],
  [SITE_CONFIG.principalAdvocateMr, 'canonical'],
  [SITE_CONFIG.siteName, 'canonical'],
  [SITE_CONFIG.siteNameMr, 'canonical'],
  ['Chandan D. Shirsath', 'acceptable_contextual'],
  ['Advocate Chandan D. Shirsath', 'needs_correction'],
  ['Advocate Chandan Shirsath', 'needs_correction'],
  ['Shirsath & Advocates', 'needs_correction'],
  ['Shirsath and Advocates', 'needs_correction'],
  ['Shirsath Advocates', 'needs_correction'],
]);

/**
 * Classifies an entity name variant against approved canonical identities.
 */
export function classifyEntityNameVariant(variant: string): EntityNameVariantClass {
  const trimmed = variant.trim();
  const explicit = NON_CANONICAL_DRIFT_VARIANTS.get(trimmed);
  if (explicit) {
    return explicit;
  }
  if (
    /advocate\s+chandan/i.test(trimmed) ||
    /shirsath\s*(?:&|and)?\s*advocates/i.test(trimmed)
  ) {
    return 'needs_correction';
  }
  return 'acceptable_contextual';
}

function collectUrlStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') {
    if (/^https?:\/\//i.test(value)) {
      out.push(value);
    }
    return out;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      collectUrlStrings(item, out);
    }
    return out;
  }
  if (value && typeof value === 'object') {
    for (const val of Object.values(value as Record<string, unknown>)) {
      collectUrlStrings(val, out);
    }
  }
  return out;
}

/**
 * Validates that a page's rendered JSON-LD nodes conform strictly to the
 * Shirsath & Associates canonical entity model, regional approval gates, and production-origin rules.
 */
export function validatePageEntityConsistency(
  input: PageEntityAuditInput
): EntityConsistencyIssue[] {
  const issues: EntityConsistencyIssue[] = [];
  const {
    routePath,
    locale,
    isIndexable,
    expectedOrigin,
    canonicalUrl,
    htmlLang,
    jsonLdNodes,
    allowedSameAs = getApprovedSameAsProfiles(),
  } = input;

  const expectedHtmlLang = locale === 'mr' ? 'mr-IN' : 'en-IN';
  if (htmlLang !== expectedHtmlLang) {
    issues.push({
      code: 'LANGUAGE_HTML_MISMATCH',
      severity: 'critical',
      routePath,
      message: `html lang="${htmlLang}" does not match expected "${expectedHtmlLang}".`,
    });
  }

  const ids = getEntityIds(expectedOrigin);
  const model = buildCanonicalEntityModel(locale);
  const content = getContent(locale);
  const pendingDistricts = getAllDistricts(locale)
    .filter((d) => !d.isIndexable)
    .map((d) => d.name.toLowerCase());
  const pendingSlugs = model.pendingLocationSlugs;
  const approvedServiceTitles = new Set<string>([
    ...getContent('en').practice.areas.map((a) => a.title.toLowerCase()),
    ...getContent('mr').practice.areas.map((a) => a.title.toLowerCase()),
    ...getContent('en').practice.areas.map((a) => a.shortTitle.toLowerCase()),
    ...getContent('mr').practice.areas.map((a) => a.shortTitle.toLowerCase()),
    ...content.practice.areas.flatMap((a) =>
      model.verifiedLocations.flatMap((loc) => [
        `${a.title} — ${loc.name}`.toLowerCase(),
        `${a.shortTitle} — ${loc.name}`.toLowerCase(),
      ])
    ),
  ]);

  const serializedGraph = JSON.stringify(jsonLdNodes);

  if (FORBIDDEN_UNVERIFIED_SCHEMA_PATTERN.test(serializedGraph)) {
    issues.push({
      code: 'UNVERIFIED_OR_PROHIBITED_SCHEMA_FIELD',
      severity: 'critical',
      routePath,
      message: 'JSON-LD exposes unverified credential or prohibited rating/award field.',
    });
  }

  if (!model.contact.email && /"email"\s*:/i.test(serializedGraph)) {
    issues.push({
      code: 'UNVERIFIED_OR_PROHIBITED_SCHEMA_FIELD',
      severity: 'critical',
      routePath,
      message: 'JSON-LD must not emit email when no verified official email exists.',
    });
  } else if (model.contact.email) {
    const emailMatches = Array.from(serializedGraph.matchAll(/"email"\s*:\s*"([^"]*)"/gi));
    const mismatched = emailMatches.filter((m) => m[1] !== model.contact.email);
    if (mismatched.length > 0) {
      issues.push({
        code: 'UNVERIFIED_OR_PROHIBITED_SCHEMA_FIELD',
        severity: 'critical',
        routePath,
        message: `JSON-LD exposes unexpected email address(es): ${mismatched.map((m) => m[1]).join(', ')}`,
      });
    }
  }

  const leaks = detectHostLeakage(serializedGraph, expectedOrigin);
  if (leaks.length > 0) {
    issues.push({
      code: 'PRODUCTION_ORIGIN_LEAK',
      severity: 'critical',
      routePath,
      message: `JSON-LD contains non-production or mismatched host reference: ${leaks.join(', ')}`,
    });
  }

  const seenIds = new Map<string, { type: string; name?: string }>();
  const urlStrings = collectUrlStrings(jsonLdNodes);

  for (const urlStr of urlStrings) {
    try {
      const parsed = new URL(urlStr);
      if (parsed.origin === expectedOrigin && /^\/en(\/|$)/i.test(parsed.pathname)) {
        issues.push({
          code: 'EN_PREFIX_IN_JSONLD_URL',
          severity: 'critical',
          routePath,
          message: `JSON-LD URL "${urlStr}" contains forbidden /en/ prefix.`,
        });
      }
    } catch {
      // Ignore unparseable strings
    }
  }

  const validTeamIds = new Set(model.team.map((m) => m.id));
  const validTeamNames = new Set(
    model.team.flatMap((m) => [m.canonicalNameEn, m.canonicalNameMr, m.name])
  );

  let hasWebPage = false;

  for (const node of jsonLdNodes) {
    const contextVal = node['@context'];
    const typeVal = typeof node['@type'] === 'string' ? node['@type'] : '';
    const nodeId = typeof node['@id'] === 'string' ? node['@id'] : undefined;

    if (!contextVal || !typeVal) {
      issues.push({
        code: 'MISSING_SCHEMA_CONTEXT_OR_TYPE',
        severity: 'critical',
        routePath,
        message: 'JSON-LD node missing @context or @type.',
      });
      continue;
    }

    if (nodeId) {
      if (/(?:uuid|[0-9a-f]{8}-[0-9a-f]{4}-|random)/i.test(nodeId)) {
        issues.push({
          code: 'NON_DETERMINISTIC_ENTITY_ID',
          severity: 'critical',
          routePath,
          message: `Entity @id "${nodeId}" appears non-deterministic.`,
        });
      }
      const existing = seenIds.get(nodeId);
      const nodeName = typeof node.name === 'string' ? node.name : undefined;
      if (
        existing &&
        (existing.type !== typeVal || (nodeName && existing.name && existing.name !== nodeName))
      ) {
        issues.push({
          code: 'DUPLICATE_CONFLICTING_ENTITY_ID',
          severity: 'critical',
          routePath,
          message: `Conflicting duplicate entity @id "${nodeId}".`,
        });
      }
      seenIds.set(nodeId, { type: typeVal, name: nodeName });
    }

    if ('sameAs' in node) {
      const sameAsList = Array.isArray(node.sameAs) ? node.sameAs : [node.sameAs];
      if (sameAsList.length === 0) {
        issues.push({
          code: 'EMPTY_SAME_AS',
          severity: 'critical',
          routePath,
          message: 'JSON-LD must omit sameAs when no verified official profiles exist.',
        });
      }
      for (const entry of sameAsList) {
        const s = String(entry);
        if (DISALLOWED_SAME_AS_DOMAIN_PATTERN.test(s) || !allowedSameAs.includes(s)) {
          issues.push({
            code: 'UNAUTHORIZED_SAME_AS',
            severity: 'critical',
            routePath,
            message: `Unauthorized sameAs profile "${s}".`,
          });
        }
      }
    }

    if (typeVal === 'WebPage') {
      hasWebPage = true;
      if (node.inLanguage !== expectedHtmlLang) {
        issues.push({
          code: 'WEBPAGE_LANGUAGE_MISMATCH',
          severity: 'critical',
          routePath,
          message: `WebPage inLanguage "${String(node.inLanguage)}" != "${expectedHtmlLang}".`,
        });
      }
      if (node.url !== canonicalUrl) {
        issues.push({
          code: 'WEBPAGE_CANONICAL_MISMATCH',
          severity: 'critical',
          routePath,
          message: `WebPage url "${String(node.url)}" != canonical "${canonicalUrl}".`,
        });
      }
      if (!JSON.stringify(node.isPartOf || '').includes(ids.website)) {
        issues.push({
          code: 'WEBPAGE_MISSING_WEBSITE_LINK',
          severity: 'critical',
          routePath,
          message: 'WebPage missing isPartOf -> #website link.',
        });
      }
    }

    if (typeVal === 'Person') {
      if (!nodeId || !validTeamIds.has(nodeId)) {
        issues.push({
          code: 'PERSON_ID_DRIFT',
          severity: 'critical',
          routePath,
          message: `Person @id "${String(nodeId)}" is not a published canonical team member ID.`,
        });
      }
      if (typeof node.name !== 'string' || !validTeamNames.has(node.name)) {
        issues.push({
          code: 'PERSON_NAME_DRIFT',
          severity: 'critical',
          routePath,
          message: `Person name "${String(node.name)}" does not match approved team identity.`,
        });
      }
      if (Array.isArray(node.knowsAbout)) {
        for (const topic of node.knowsAbout) {
          if (!approvedServiceTitles.has(String(topic).toLowerCase())) {
            issues.push({
              code: 'UNSUPPORTED_KNOWS_ABOUT',
              severity: 'critical',
              routePath,
              message: `Person knowsAbout includes unapproved topic "${String(topic)}".`,
            });
          }
        }
      }
    }

    if (typeVal === 'Organization') {
      if (nodeId !== ids.organization) {
        issues.push({
          code: 'ORGANIZATION_ID_DRIFT',
          severity: 'critical',
          routePath,
          message: `Organization @id "${String(nodeId)}" drifted from "${ids.organization}".`,
        });
      }
      if (
        node.name !== model.organization.canonicalNameEn &&
        node.name !== model.organization.canonicalNameMr
      ) {
        issues.push({
          code: 'ORGANIZATION_NAME_DRIFT',
          severity: 'critical',
          routePath,
          message: `Organization name "${String(node.name)}" drifted from Shirsath & Associates.`,
        });
      }
    }

    if (typeVal === 'LegalService' || typeVal === 'Service') {
      if (!isIndexable) {
        issues.push({
          code: 'PENDING_ROUTE_EMITS_SERVICE_SCHEMA',
          severity: 'critical',
          routePath,
          message: `Pending/noindex route must not emit ${typeVal} schema.`,
        });
      }

      const areaServedText = JSON.stringify(node.areaServed ?? '').toLowerCase();
      for (const pending of [...pendingSlugs, ...pendingDistricts]) {
        if (areaServedText.includes(pending)) {
          issues.push({
            code: 'PENDING_LOCATION_IN_AREA_SERVED',
            severity: 'critical',
            routePath,
            message: `${typeVal} areaServed exposes pending location "${pending}".`,
          });
        }
      }
      if (
        model.verifiedLocations.length > 0 &&
        !/(?:dhule|nandurbar|nashik|pune|maharashtra|धुळे|नंदुरबार|नाशिक|पुणे|महाराष्ट्र)/i.test(
          areaServedText
        )
      ) {
        issues.push({
          code: 'MISSING_VERIFIED_DISTRICT_IN_AREA_SERVED',
          severity: 'critical',
          routePath,
          message: `${typeVal} areaServed must resolve strictly to verified district jurisdiction.`,
        });
      }

      if (typeVal === 'Service' && typeof node.serviceType === 'string') {
        const stLower = node.serviceType.toLowerCase();
        const isValidService =
          approvedServiceTitles.has(stLower) ||
          PRACTICE_SLUGS.some((slug) => stLower.includes(slug.replace('-', ' ')));
        if (!isValidService) {
          issues.push({
            code: 'UNSUPPORTED_SERVICE_TYPE',
            severity: 'critical',
            routePath,
            message: `Service type "${node.serviceType}" does not map to an approved practice domain.`,
          });
        }
      }
    }

    if (typeVal === 'BreadcrumbList' && Array.isArray(node.itemListElement)) {
      node.itemListElement.forEach((rawItem: unknown, idx: number) => {
        const item = rawItem as Record<string, unknown>;
        if (item.position !== idx + 1) {
          issues.push({
            code: 'BREADCRUMB_POSITION_ERROR',
            severity: 'critical',
            routePath,
            message: `Breadcrumb item position ${String(item.position)} expected ${idx + 1}.`,
          });
        }
        const itemUrl = typeof item.item === 'string' ? item.item : '';
        if (!itemUrl.startsWith(expectedOrigin) || /\/en(\/|$)/i.test(itemUrl)) {
          issues.push({
            code: 'BREADCRUMB_URL_INVALID',
            severity: 'critical',
            routePath,
            message: `Breadcrumb item URL "${itemUrl}" invalid for canonical origin.`,
          });
        }
      });
    }
  }

  if (!hasWebPage) {
    issues.push({
      code: 'MISSING_WEBPAGE_ENTITY',
      severity: 'critical',
      routePath,
      message: 'Page is missing required WebPage entity.',
    });
  }

  return issues;
}
