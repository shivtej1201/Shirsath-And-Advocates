import { DEFAULT_LOCALE, type Locale, type PracticeSlug } from '@/lib/constants';
import type { PracticeArea, SiteContent } from '@/lib/types';
import { isValidLocale } from '@/lib/utils';
import { en } from './en';
import { mr } from './mr';

const CONTENT_MAP: Record<Locale, SiteContent> = {
  en,
  mr,
};

export function getContent(locale: string | Locale): SiteContent {
  if (isValidLocale(locale)) {
    return CONTENT_MAP[locale];
  }
  return CONTENT_MAP[DEFAULT_LOCALE];
}

export function getPracticeArea(
  locale: Locale,
  slug: string
): PracticeArea | undefined {
  const dict = getContent(locale);
  return dict.practice.areas.find((area) => area.slug === slug);
}

export function getRelatedPracticeAreas(
  locale: Locale,
  slugs: PracticeSlug[]
): PracticeArea[] {
  const dict = getContent(locale);
  return slugs
    .map((slug) => dict.practice.areas.find((area) => area.slug === slug))
    .filter((area): area is PracticeArea => Boolean(area));
}
