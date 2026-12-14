import { getContent } from '@/content';
import { PRACTICE_SLUGS, SITE_CONFIG, type Locale, type PracticeSlug } from '@/lib/constants';
import {
  getVerifiedAdvocatesForCoverage,
  type VerifiedAdvocateCoverageProfile,
} from '@/lib/advocate-directory';
import {
  getLegalTopicBySlug,
  getTopicLocationEntry,
} from '@/lib/legal-topics';
import {
  getAllDistrictSlugs,
  getAllServiceLocations,
  getDistrictBySlug,
  getServiceLocationBySlug,
  type DistrictSlug,
} from '@/lib/location-directory';
import { getPracticeLocationEntry } from '@/lib/practice-directory';
import { localizedPath } from '@/lib/utils';

export interface ApprovedWhatsAppConfig {
  enabled: boolean;
  number: string | null;
  href: string | null;
}

export interface ApprovedContactChannels {
  hasVerifiedPhone: boolean;
  phoneDisplay: string;
  phoneHref: string | null;
  hasVerifiedEmail: boolean;
  emailDisplay: string;
  emailHref: string | null;
  whatsapp: ApprovedWhatsAppConfig;
  contactFormHref: string;
  officeHref: string;
}

export interface DirectConnectConfig {
  whatsapp: ApprovedWhatsAppConfig;
  email: {
    enabled: boolean;
    address: string | null;
    href: string | null;
  };
}

export interface ContactChannelOverrides {
  phone?: string | null;
  email?: string | null;
  whatsappNumber?: string | null;
}

export interface ContactDirectoryContext {
  locale: Locale;
  districtSlug: DistrictSlug;
  districtName: string;
  isCoverageVerified: boolean;
  practiceAreaSlug: PracticeSlug | null;
  practiceAreaTitle: string | null;
  advocates: VerifiedAdvocateCoverageProfile[];
  channels: ApprovedContactChannels;
}

const PLACEHOLDER_CHANNEL_PATTERN = /(to be updated|placeholder|pending|tbd|@example\.)/i;

function sanitizeApprovedPhone(raw?: string | null): string | null {
  const trimmed = raw?.trim();
  if (!trimmed || PLACEHOLDER_CHANNEL_PATTERN.test(trimmed)) {
    return null;
  }
  const normalized = trimmed.replace(/[^\d+]/g, '');
  if (/^0+$/.test(normalized.replace(/\+/g, ''))) {
    return null;
  }
  return normalized.length >= 7 ? normalized : null;
}

function sanitizeWhatsAppNumber(raw?: string | null): string | null {
  const trimmed = raw?.trim();
  if (!trimmed || PLACEHOLDER_CHANNEL_PATTERN.test(trimmed)) {
    return null;
  }
  const digits = trimmed.replace(/\D/g, '');
  if (/^0+$/.test(digits) || digits.length < 10 || digits.length > 15) {
    return null;
  }
  return digits;
}

function sanitizeApprovedEmail(raw?: string | null): string | null {
  const trimmed = raw?.trim();
  if (!trimmed || !trimmed.includes('@') || PLACEHOLDER_CHANNEL_PATTERN.test(trimmed)) {
    return null;
  }
  return trimmed;
}

/**
 * Qualifies enquiry intake hours so 24/7 intake is never read as 24/7 physical
 * office or outstation advocate presence.
 */
export function formatEnquiryAvailabilityDisplay(locale: Locale, rawValue?: string): string {
  const baseValue =
    rawValue?.trim() || (locale === 'mr' ? SITE_CONFIG.availabilityMr : SITE_CONFIG.availability);
  const qualifier =
    locale === 'mr'
      ? 'फक्त चौकशी समन्वय — प्रत्यक्ष भेट पिंपळनेर कार्यालयात पूर्वनियोजित वेळेनुसार'
      : 'Enquiry intake only — personal consultations by appointment via Pimpalner office';
  return `${baseValue} (${qualifier})`;
}

/**
 * Resolves approved office communication channels.
 * Only exposes `tel:`, `mailto:`, and WhatsApp links when owner-approved values exist.
 * Never derives a WhatsApp number from a general office voice line.
 */
export function getContactChannels(
  locale: Locale,
  overrides?: ContactChannelOverrides
): ApprovedContactChannels {
  const siteContent = getContent(locale);
  const envPhone =
    overrides && 'phone' in overrides
      ? overrides.phone
      : process.env.NEXT_PUBLIC_VERIFIED_OFFICE_PHONE ??
        process.env.NEXT_PUBLIC_VERIFIED_CHAMBER_PHONE ??
        SITE_CONFIG.officePhoneE164;
  const envEmail =
    overrides && 'email' in overrides
      ? overrides.email
      : process.env.NEXT_PUBLIC_VERIFIED_OFFICE_EMAIL?.trim() ||
        process.env.NEXT_PUBLIC_VERIFIED_CHAMBER_EMAIL?.trim() ||
        SITE_CONFIG.officeEmail;
  const envWhatsApp =
    overrides && 'whatsappNumber' in overrides
      ? overrides.whatsappNumber
      : process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? SITE_CONFIG.officeWhatsApp;

  const approvedPhone = sanitizeApprovedPhone(envPhone);
  const approvedEmail = sanitizeApprovedEmail(envEmail);
  const approvedWhatsApp = sanitizeWhatsAppNumber(envWhatsApp);

  const normalizedBare = approvedPhone?.replace(/^\+?91/, '') ?? null;
  const canonicalBare = SITE_CONFIG.officePhoneE164.replace(/^\+91/, '');
  const isCanonicalFirmPhone = Boolean(
    approvedPhone &&
      (approvedPhone === SITE_CONFIG.officePhoneE164 ||
        approvedPhone === SITE_CONFIG.officePhone ||
        normalizedBare === canonicalBare)
  );
  const phoneDisplayValue = isCanonicalFirmPhone ? SITE_CONFIG.officePhone : approvedPhone;
  const canonicalPhoneHrefTarget = isCanonicalFirmPhone
    ? SITE_CONFIG.officePhoneE164
    : approvedPhone;

  return {
    hasVerifiedPhone: Boolean(approvedPhone),
    phoneDisplay: phoneDisplayValue ?? siteContent.office.phoneValue,
    phoneHref: canonicalPhoneHrefTarget ? `tel:${canonicalPhoneHrefTarget}` : null,
    hasVerifiedEmail: Boolean(approvedEmail),
    emailDisplay: approvedEmail ?? siteContent.office.emailValue,
    emailHref: approvedEmail ? `mailto:${approvedEmail}` : null,
    whatsapp: {
      enabled: Boolean(approvedWhatsApp),
      number: approvedWhatsApp,
      href: approvedWhatsApp ? `https://wa.me/${approvedWhatsApp}` : null,
    },
    contactFormHref: localizedPath(locale, 'contact'),
    officeHref: localizedPath(locale, 'office'),
  };
}

/**
 * Resolves serializable Direct Connect configuration (WhatsApp & Email) on the server.
 */
export function getDirectConnectConfig(
  locale: Locale,
  overrides?: ContactChannelOverrides
): DirectConnectConfig {
  const channels = getContactChannels(locale, overrides);
  return {
    whatsapp: channels.whatsapp,
    email: {
      enabled: channels.hasVerifiedEmail,
      address: channels.hasVerifiedEmail ? channels.emailDisplay : null,
      href: channels.emailHref,
    },
  };
}

/**
 * Resolves location, practice, verified advocate, and contact channel context
 * directly from the single-source directory model.
 */
export function resolveContactContext(params: {
  locale: Locale;
  pathname: string;
  overrides?: ContactChannelOverrides;
}): ContactDirectoryContext {
  const { locale, pathname, overrides } = params;
  const siteContent = getContent(locale);

  const cleanSegments = pathname.split('/').filter(Boolean);
  const withoutLocale =
    cleanSegments[0] === 'mr' || cleanSegments[0] === 'en'
      ? cleanSegments.slice(1)
      : cleanSegments;

  let districtSlug: DistrictSlug = 'dhule';
  let practiceAreaSlug: PracticeSlug | null = null;

  // 1. Check practice-location page (e.g. /criminal-lawyers-in-dhule/)
  if (withoutLocale.length === 1) {
    const seoEntry = getPracticeLocationEntry(locale, withoutLocale[0]);
    if (seoEntry) {
      districtSlug = seoEntry.district.slug;
      practiceAreaSlug = seoEntry.practiceAreaSlug;
    }
  }

  // 2. Check /areas-served/[district]/ or /areas-served/[district]/[location]/
  let resolvedLocationLabel: string | null = null;
  let resolvedLocationSlug: string | undefined;
  let locationActiveVerified = true;

  if (withoutLocale[0] === 'areas-served' && withoutLocale[1]) {
    const maybeDistrict = withoutLocale[1] as DistrictSlug;
    if (getAllDistrictSlugs().includes(maybeDistrict)) {
      districtSlug = maybeDistrict;
    }
    if (withoutLocale[2]) {
      resolvedLocationSlug = withoutLocale[2] === 'pune-city' ? 'pune' : withoutLocale[2];
      const locationEntry = getServiceLocationBySlug(districtSlug, resolvedLocationSlug);
      if (locationEntry) {
        resolvedLocationLabel =
          locale === 'mr'
            ? `${locationEntry.nameMr}, ${locationEntry.districtName.mr}`
            : `${locationEntry.name}, ${locationEntry.districtName.en}`;
        locationActiveVerified = Boolean(locationEntry.activeServiceClaim && locationEntry.indexable);
      }
    }
  }

  // 3. Check /practice/[slug]/ and /practice/[slug]/[location]/
  if (withoutLocale[0] === 'practice' && withoutLocale[1]) {
    const maybePractice = withoutLocale[1] as PracticeSlug;
    if ((PRACTICE_SLUGS as readonly string[]).includes(maybePractice)) {
      practiceAreaSlug = maybePractice;
    }
    if (withoutLocale[2]) {
      const targetLocSlug = withoutLocale[2] === 'pune-city' ? 'pune' : withoutLocale[2];
      const matchedLoc = getAllServiceLocations().find((loc) => loc.slug === targetLocSlug);
      if (matchedLoc) {
        districtSlug = matchedLoc.districtId;
        resolvedLocationSlug = matchedLoc.slug;
        resolvedLocationLabel =
          locale === 'mr'
            ? `${matchedLoc.nameMr}, ${matchedLoc.districtName.mr}`
            : `${matchedLoc.name}, ${matchedLoc.districtName.en}`;
        locationActiveVerified = Boolean(matchedLoc.activeServiceClaim && matchedLoc.indexable);
      }
    }
  }

  // 4. Check /legal-resources/[topic]/ and /legal-resources/[topic]/[location]/
  if (withoutLocale[0] === 'legal-resources' && withoutLocale[1]) {
    const topicSlug = withoutLocale[1];
    if (withoutLocale[2]) {
      const targetLocSlug = withoutLocale[2] === 'pune-city' ? 'pune' : withoutLocale[2];
      const topicLocEntry = getTopicLocationEntry(locale, topicSlug, targetLocSlug);
      if (topicLocEntry) {
        practiceAreaSlug = topicLocEntry.practiceSlug;
        districtSlug = topicLocEntry.districtSlug;
        resolvedLocationSlug = topicLocEntry.locationSlug;
        resolvedLocationLabel =
          locale === 'mr'
            ? `${topicLocEntry.locationName}, ${topicLocEntry.districtName}`
            : `${topicLocEntry.locationName}, ${topicLocEntry.districtName}`;
        locationActiveVerified = topicLocEntry.isIndexable;
      }
    } else {
      const topicEntry = getLegalTopicBySlug(locale, topicSlug);
      if (topicEntry) {
        practiceAreaSlug = topicEntry.practiceSlug;
      }
    }
  }

  const district = getDistrictBySlug(locale, districtSlug) ?? getDistrictBySlug(locale, 'dhule')!;
  const matchedPractice = practiceAreaSlug
    ? siteContent.practice.areas.find((a) => a.slug === practiceAreaSlug) ?? null
    : null;

  const advocates = locationActiveVerified
    ? getVerifiedAdvocatesForCoverage({
        locale,
        districtSlug: district.slug,
        locationSlug: resolvedLocationSlug,
        practiceAreaSlug: practiceAreaSlug ?? undefined,
      })
    : [];

  return {
    locale,
    districtSlug: district.slug,
    districtName: resolvedLocationLabel ?? district.name,
    isCoverageVerified: district.isIndexable && locationActiveVerified && advocates.length > 0,
    practiceAreaSlug,
    practiceAreaTitle: matchedPractice?.title ?? null,
    advocates,
    channels: getContactChannels(locale, overrides),
  };
}
