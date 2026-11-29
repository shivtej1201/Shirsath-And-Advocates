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
  'civil-law',
  'criminal-law',
  'family-law',
  'property-law',
  'legal-drafting',
  'banking-finance',
] as const;

export type PracticeSlug = (typeof PRACTICE_SLUGS)[number];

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
  siteName: 'Shirsath & Associates',
  siteNameMr: 'शिरसाठ अँड असोसिएट्स',
  principalAdvocate: 'Adv. Chandan D. Shirsath',
  principalAdvocateMr: 'अ‍ॅड. चंदन डी. शिरसाठ',
  officeAddress: 'Pimpalner, Tal. Sakri, Dist. Dhule 424306',
  officeAddressMr: 'पिंपळनेर, ता. साक्री, जि. धुळे ४२४३०६',
  officeLocality: 'Pimpalner',
  officeLocalityMr: 'पिंपळनेर',
  officeTaluka: 'Sakri',
  officeTalukaMr: 'साक्री',
  officeDistrict: 'Dhule',
  officeDistrictMr: 'धुळे',
  officePostalCode: '424306',
  officePhone: '7887512383',
  officePhoneDisplay: '+91 7887512383',
  officePhoneE164: '+917887512383',
  officeWhatsApp: '917887512383',
  availability: '24/7',
  availabilityMr: '२४/७',
  officeHours: '08:00 AM – 7:00 PM, All days',
  officeHoursMr: 'सकाळी ०८:०० ते सायंकाळी ०७:००, सर्व दिवस',
  region: 'Maharashtra',
  regionMr: 'महाराष्ट्र',
  country: 'India',
  defaultOgImage: '/images/og-default.png',
  googleMapsUrl: process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL?.trim() || '',
} as const;
