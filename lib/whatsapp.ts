import type { Locale } from '@/lib/constants';
import { LEGAL_TOPIC_DEFINITIONS } from '@/content/legal-resources/topics-data';

const TOPIC_TITLES_BY_SLUG: Record<string, PlaceLabel> = Object.fromEntries(
  LEGAL_TOPIC_DEFINITIONS.map((topic) => [
    topic.slug,
    { en: topic.en.title, mr: topic.mr.title },
  ])
);

interface PlaceLabel {
  en: string;
  mr: string;
}

const SLUG_PLACE_LABELS: Record<string, PlaceLabel> = {
  // Districts / Region
  dhule: { en: 'Dhule', mr: 'धुळे' },
  nandurbar: { en: 'Nandurbar', mr: 'नंदुरबार' },
  nashik: { en: 'Nashik', mr: 'नाशिक' },
  pune: { en: 'Pune', mr: 'पुणे' },
  'pune-city': { en: 'Pune', mr: 'पुणे' },
  khandesh: { en: 'Khandesh', mr: 'खान्देश' },

  // Dhule talukas
  sakri: { en: 'Sakri', mr: 'साक्री' },
  pimpalner: { en: 'Pimpalner (Sakri)', mr: 'पिंपळनेर (साक्री)' },
  shirpur: { en: 'Shirpur', mr: 'शिरपूर' },
  shindkheda: { en: 'Shindkheda', mr: 'शिंदखेडा' },

  // Nandurbar
  shahada: { en: 'Shahada', mr: 'शहादा' },
  taloda: { en: 'Taloda', mr: 'तळोदा' },
  navapur: { en: 'Navapur', mr: 'नवापूर' },
  akkalkuwa: { en: 'Akkalkuwa', mr: 'अक्कलकुवा' },
  akrani: { en: 'Akrani', mr: 'अक्राणी' },

  // Nashik
  malegaon: { en: 'Malegaon', mr: 'मालेगाव' },
  sinnar: { en: 'Sinnar', mr: 'सिन्नर' },
  niphad: { en: 'Niphad', mr: 'निफाड' },
  yeola: { en: 'Yeola', mr: 'येवला' },
  nandgaon: { en: 'Nandgaon', mr: 'नांदगाव' },
  chandwad: { en: 'Chandwad', mr: 'चांदवड' },
  deola: { en: 'Deola', mr: 'देवळा' },
  baglan: { en: 'Baglan', mr: 'बागलाण' },
  kalwan: { en: 'Kalwan', mr: 'कळवण' },
  dindori: { en: 'Dindori', mr: 'दिंडोरी' },
  peth: { en: 'Peth', mr: 'पेठ' },
  surgana: { en: 'Surgana', mr: 'सुरगाणा' },
  igatpuri: { en: 'Igatpuri', mr: 'इगतपुरी' },
  trimbakeshwar: { en: 'Trimbakeshwar', mr: 'त्र्यंबकेश्वर' },

  // Pune
  haveli: { en: 'Haveli', mr: 'हवेली' },
  maval: { en: 'Maval', mr: 'मावळ' },
  mulshi: { en: 'Mulshi', mr: 'मुळशी' },
  shirur: { en: 'Shirur', mr: 'शिरूर' },
  baramati: { en: 'Baramati', mr: 'बारामती' },
  daund: { en: 'Daund', mr: 'दौंड' },
  indapur: { en: 'Indapur', mr: 'इंदापूर' },
  bhor: { en: 'Bhor', mr: 'भोर' },
  velhe: { en: 'Velhe', mr: 'वेल्हे' },
  purandar: { en: 'Purandar', mr: 'पुरंदर' },
  khed: { en: 'Khed', mr: 'खेड' },
  junnar: { en: 'Junnar', mr: 'जुन्नर' },
  ambegaon: { en: 'Ambegaon', mr: 'आंबेगाव' },
};

const PRACTICE_TOPIC_LABELS: Record<string, PlaceLabel> = {
  'civil-law': { en: 'Civil Law', mr: 'दिवाणी कायदा' },
  'criminal-law': { en: 'Criminal Law', mr: 'फौजदारी कायदा' },
  'family-law': { en: 'Family Law', mr: 'कौटुंबिक कायदा' },
  'property-law': { en: 'Property Law', mr: 'मालमत्ता कायदा' },
  'legal-drafting': { en: 'Legal Drafting', mr: 'कायदेशीर मसुदा लेखन' },
  'banking-finance': { en: 'Banking & Finance', mr: 'बँकिंग व वित्त कायदा' },
};

export function resolveWhatsAppPlaceLabel(
  pathname: string | null | undefined,
  locale: Locale
): string | null {
  if (!pathname) {
    return null;
  }

  const segments = pathname
    .split('#')[0]
    .split('?')[0]
    .split('/')
    .filter(Boolean);
  const withoutLocale =
    segments[0] === 'mr' || segments[0] === 'en' ? segments.slice(1) : segments;

  if (withoutLocale[0] === 'areas-served' || withoutLocale[0] === 'areas') {
    const targetSlug = (withoutLocale[2] ?? withoutLocale[1])?.toLowerCase();
    if (targetSlug && SLUG_PLACE_LABELS[targetSlug]) {
      return SLUG_PLACE_LABELS[targetSlug][locale];
    }
  }

  if (withoutLocale[0] === 'practice' && withoutLocale[2]) {
    const locSlug = withoutLocale[2].toLowerCase();
    if (SLUG_PLACE_LABELS[locSlug]) {
      return SLUG_PLACE_LABELS[locSlug][locale];
    }
  }

  if (withoutLocale[0] === 'legal-resources' && withoutLocale[2]) {
    const locSlug = withoutLocale[2].toLowerCase();
    if (SLUG_PLACE_LABELS[locSlug]) {
      return SLUG_PLACE_LABELS[locSlug][locale];
    }
  }

  if (withoutLocale.length === 1) {
    const single = withoutLocale[0].toLowerCase();
    const matchedDistrict = ['dhule', 'nashik', 'pune', 'nandurbar'].find((d) =>
      single.endsWith(`-in-${d}`)
    );
    if (matchedDistrict && SLUG_PLACE_LABELS[matchedDistrict]) {
      return SLUG_PLACE_LABELS[matchedDistrict][locale];
    }
  }

  if (withoutLocale[0] === 'advocates' && withoutLocale[1]) {
    const advSlug = withoutLocale[1].toLowerCase();
    if (advSlug === 'himanshu-sonawane') {
      return SLUG_PLACE_LABELS.nashik[locale];
    }
    if (advSlug === 'yugandhara-gadage') {
      return SLUG_PLACE_LABELS.pune[locale];
    }
    if (advSlug === 'chandan-d-shirsath' || advSlug === 'chandan-shirsath') {
      return SLUG_PLACE_LABELS.dhule[locale];
    }
  }

  return null;
}

export function resolveWhatsAppServiceLabel(
  pathname: string | null | undefined,
  locale: Locale
): string | null {
  if (!pathname) {
    return null;
  }

  const segments = pathname
    .split('#')[0]
    .split('?')[0]
    .split('/')
    .filter(Boolean);
  const withoutLocale =
    segments[0] === 'mr' || segments[0] === 'en' ? segments.slice(1) : segments;

  if (withoutLocale[0] === 'practice' && withoutLocale[1]) {
    const label = PRACTICE_TOPIC_LABELS[withoutLocale[1].toLowerCase()];
    if (label) {
      return label[locale];
    }
  }

  if (withoutLocale[0] === 'legal-resources' && withoutLocale[1]) {
    const topicLabel = TOPIC_TITLES_BY_SLUG[withoutLocale[1].toLowerCase()];
    if (topicLabel) {
      return topicLabel[locale];
    }
  }

  if (withoutLocale.length === 1) {
    const single = withoutLocale[0].toLowerCase();
    const matchedTopic = Object.entries({
      'civil-lawyers-in-': PRACTICE_TOPIC_LABELS['civil-law'],
      'criminal-lawyers-in-': PRACTICE_TOPIC_LABELS['criminal-law'],
      'family-lawyers-in-': PRACTICE_TOPIC_LABELS['family-law'],
      'property-lawyers-in-': PRACTICE_TOPIC_LABELS['property-law'],
      'legal-drafting-in-': PRACTICE_TOPIC_LABELS['legal-drafting'],
      'banking-finance-lawyers-in-': PRACTICE_TOPIC_LABELS['banking-finance'],
    }).find(([prefix]) => single.startsWith(prefix));
    if (matchedTopic) {
      return matchedTopic[1][locale];
    }
  }

  return null;
}

export function buildWhatsAppPrefillMessage(
  locale: Locale,
  pathname?: string | null
): string {
  const service = resolveWhatsAppServiceLabel(pathname, locale);
  const place = resolveWhatsAppPlaceLabel(pathname, locale);

  if (service && place) {
    return locale === 'mr'
      ? `नमस्कार, मला ${place} येथील ${service} या विषयाशी संबंधित कायदेशीर बाबीबाबत चौकशी करायची आहे. संबंधित तपशील योग्य पद्धतीने कसा पाठवावा याबद्दल कृपया मार्गदर्शन करावे.`
      : `Hello, I would like to enquire regarding a legal matter related to ${service} in ${place}. Please let me know the appropriate way to share the relevant details.`;
  }

  if (service) {
    return locale === 'mr'
      ? `नमस्कार, मला ${service} या विषयाशी संबंधित कायदेशीर बाबीबाबत चौकशी करायची आहे. संबंधित तपशील योग्य पद्धतीने कसा पाठवावा याबद्दल कृपया मार्गदर्शन करावे.`
      : `Hello, I would like to enquire regarding a legal matter related to ${service}. Please let me know the appropriate way to share the relevant details.`;
  }

  if (place) {
    return locale === 'mr'
      ? `नमस्कार, मला ${place} येथील एका कायदेशीर विषयाबाबत चौकशी करायची आहे. संबंधित तपशील योग्य पद्धतीने कसा पाठवावा याबद्दल कृपया मार्गदर्शन करावे.`
      : `Hello, I would like to enquire regarding a legal matter related to ${place}. Please let me know the appropriate way to share the relevant details.`;
  }

  return locale === 'mr'
    ? 'नमस्कार, मला एका कायदेशीर विषयाबाबत चौकशी करायची आहे. संबंधित तपशील योग्य पद्धतीने कसा पाठवावा याबद्दल कृपया मार्गदर्शन करावे.'
    : 'Hello, I would like to enquire regarding a legal matter. Please let me know the appropriate way to share the relevant details.';
}

export function buildContextualWhatsAppHref(params: {
  baseHref: string;
  locale: Locale;
  pathname?: string | null;
}): string {
  const { baseHref, locale, pathname } = params;
  const message = buildWhatsAppPrefillMessage(locale, pathname);
  const cleanBase = baseHref.split('?')[0];
  return `${cleanBase}?text=${encodeURIComponent(message)}`;
}
