import { OFFICE_CONFIG } from './office';

export const LOCALES = ['en', 'mr'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

export const DISCLAIMER_VERSION = 'v1';
export const DISCLAIMER_STORAGE_KEY = `shirsath_disclaimer_ack_${DISCLAIMER_VERSION}`;

export const LOCALE_HTML_LANG: Record<Locale, string> = {
  en: 'en-IN',
  mr: 'mr-IN',
};

export const LOCALE_OG: Record<Locale, string> = {
  en: 'en_IN',
  mr: 'mr_IN',
};

export const PRACTICE_SLUGS = [
  'criminal-law',
  'civil-law',
  'property-law',
  'family-law',
  'high-court-matters',
  'banking-finance',
  'legal-drafting',
  'legal-consultation',
] as const;

export type PracticeSlug = (typeof PRACTICE_SLUGS)[number];

/**
 * Subset of practice domains with Taluka & District Court Service × Location matrix routes.
 * Deliberately excludes `high-court-matters` (Bombay High Court, Bench at Aurangabad only)
 * and `legal-consultation` (office/written enquiry guidance) so non-taluka practice areas
 * are never artificially combined with every district and taluka.
 */
export const DISTRICT_MATRIX_PRACTICE_SLUGS = [
  'criminal-law',
  'civil-law',
  'property-law',
  'family-law',
  'banking-finance',
  'legal-drafting',
] as const;

export type DistrictMatrixPracticeSlug = (typeof DISTRICT_MATRIX_PRACTICE_SLUGS)[number];

export function isDistrictMatrixPracticeSlug(slug: string): slug is DistrictMatrixPracticeSlug {
  return (DISTRICT_MATRIX_PRACTICE_SLUGS as readonly string[]).includes(slug);
}

export const STATIC_PAGE_PATHS = [
  '',
  '/about',
  '/advocates',
  '/practice',
  '/office',
  '/contact',
  '/declaration',
] as const;

function normalizeBaseUrl(rawUrl: string): string {
  const withScheme = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
  return withScheme.replace(/\/+$/, '');
}

/**
 * Currently active live deployment origin (used as the baseline production host
 * until an explicit custom-domain migration is authorized).
 */
export const CURRENT_DEPLOYED_PRODUCTION_ORIGIN = 'https://shirsath-and-advocates.vercel.app';

export function getSiteUrl(): string {
  const explicitUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicitUrl && explicitUrl !== 'undefined' && explicitUrl !== 'null') {
    return normalizeBaseUrl(explicitUrl);
  }

  if (process.env.VERCEL_ENV === 'production') {
    const productionDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
    if (productionDomain && productionDomain !== 'undefined' && productionDomain !== 'null') {
      return normalizeBaseUrl(productionDomain);
    }
  }

  const vercelUrl =
    process.env.VERCEL_URL?.trim() || process.env.NEXT_PUBLIC_VERCEL_URL?.trim();
  if (vercelUrl && vercelUrl !== 'undefined' && vercelUrl !== 'null') {
    return normalizeBaseUrl(vercelUrl);
  }

  return 'http://localhost:3000';
}

export function isIndexingAllowed(): boolean {
  if (process.env.VERCEL_ENV === 'preview') {
    return false;
  }
  if (process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'false') {
    return false;
  }
  return true;
}

export const SITE_CONFIG = {
  siteName: OFFICE_CONFIG.organizationNameEn,
  siteNameMr: OFFICE_CONFIG.organizationNameMr,
  principalAdvocate: OFFICE_CONFIG.principalAdvocateEn,
  principalAdvocateMr: OFFICE_CONFIG.principalAdvocateMr,
  officeAddress: OFFICE_CONFIG.addressEn,
  officeAddressMr: OFFICE_CONFIG.addressMr,
  officeLocality: OFFICE_CONFIG.localityEn,
  officeLocalityMr: OFFICE_CONFIG.localityMr,
  officeTaluka: OFFICE_CONFIG.talukaEn,
  officeTalukaMr: OFFICE_CONFIG.talukaMr,
  officeDistrict: OFFICE_CONFIG.districtEn,
  officeDistrictMr: OFFICE_CONFIG.districtMr,
  officePostalCode: OFFICE_CONFIG.postalCode,
  officePhone: OFFICE_CONFIG.phoneRaw,
  officePhoneDisplay: OFFICE_CONFIG.phoneDisplay,
  officePhoneE164: OFFICE_CONFIG.phoneE164,
  officeWhatsApp: OFFICE_CONFIG.whatsappNumber,
  officeEmail: OFFICE_CONFIG.email,
  availability: OFFICE_CONFIG.availabilityEn,
  availabilityMr: OFFICE_CONFIG.availabilityMr,
  officeHours: OFFICE_CONFIG.officeHoursEn,
  officeHoursMr: OFFICE_CONFIG.officeHoursMr,
  region: OFFICE_CONFIG.regionEn,
  regionMr: OFFICE_CONFIG.regionMr,
  country: OFFICE_CONFIG.country,
  defaultOgImage: '/images/og-default.png',
  googleMapsUrl: OFFICE_CONFIG.verifiedMapsUrl,
} as const;
