import type { MetadataRoute } from 'next';
import { LOCALES, PRACTICE_SLUGS, STATIC_PAGE_PATHS, getSiteUrl } from '@/lib/constants';
import { localizedPath } from '@/lib/utils';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const lastModified = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const subpath of STATIC_PAGE_PATHS) {
    const enUrl = `${baseUrl}${localizedPath('en', subpath)}`;
    const mrUrl = `${baseUrl}${localizedPath('mr', subpath)}`;

    for (const locale of LOCALES) {
      entries.push({
        url: `${baseUrl}${localizedPath(locale, subpath)}`,
        lastModified,
        changeFrequency: subpath === '' ? 'weekly' : 'monthly',
        priority: subpath === '' ? 1.0 : subpath === '/declaration' ? 0.5 : 0.8,
        alternates: {
          languages: {
            'en-IN': enUrl,
            'mr-IN': mrUrl,
          },
        },
      });
    }
  }

  for (const slug of PRACTICE_SLUGS) {
    const subpath = `practice/${slug}`;
    const enUrl = `${baseUrl}${localizedPath('en', subpath)}`;
    const mrUrl = `${baseUrl}${localizedPath('mr', subpath)}`;

    for (const locale of LOCALES) {
      entries.push({
        url: `${baseUrl}${localizedPath(locale, subpath)}`,
        lastModified,
        changeFrequency: 'monthly',
        priority: 0.75,
        alternates: {
          languages: {
            'en-IN': enUrl,
            'mr-IN': mrUrl,
          },
        },
      });
    }
  }

  return entries;
}
