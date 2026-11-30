import type { MetadataRoute } from 'next';
import { LOCALES, PRACTICE_SLUGS, STATIC_PAGE_PATHS, getSiteUrl } from '@/lib/constants';
import { getPublishedTeamMembers } from '@/lib/advocate-directory';
import { getPublishedDistricts, getPublishedServiceLocations } from '@/lib/location-directory';
import {
  getIndexableLegalTopics,
  getIndexableTopicLocationEntries,
} from '@/lib/legal-topics';
import { getIndexablePracticeLocationEntries } from '@/lib/practice-directory';
import { getIndexableServiceLocationMatrixEntries } from '@/lib/service-location-matrix';
import { canonical, localizedPath } from '@/lib/utils';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const lastModified = new Date();
  const entries: MetadataRoute.Sitemap = [];

  const seenUrls = new Set<string>();

  const pushBilingualPair = (
    subpath: string,
    changeFrequency: 'weekly' | 'monthly',
    priority: number
  ) => {
    const enUrl = canonical(localizedPath('en', subpath), baseUrl);
    const mrUrl = canonical(localizedPath('mr', subpath), baseUrl);

    for (const locale of LOCALES) {
      const url = canonical(localizedPath(locale, subpath), baseUrl);
      if (seenUrls.has(url)) {
        continue;
      }
      seenUrls.add(url);
      entries.push({
        url,
        lastModified,
        changeFrequency,
        priority,
        alternates: {
          languages: {
            'en-IN': enUrl,
            'mr-IN': mrUrl,
            'x-default': enUrl,
          },
        },
      });
    }
  };

  for (const subpath of STATIC_PAGE_PATHS) {
    pushBilingualPair(
      subpath,
      subpath === '' ? 'weekly' : 'monthly',
      subpath === '' ? 1.0 : subpath === '/declaration' ? 0.5 : 0.8
    );
  }

  // Approved + Published individual advocate profiles only
  for (const member of getPublishedTeamMembers('en')) {
    if (!member.slug) continue;
    pushBilingualPair(`advocates/${member.slug}`, 'monthly', 0.75);
  }

  for (const slug of PRACTICE_SLUGS) {
    pushBilingualPair(`practice/${slug}`, 'monthly', 0.75);
  }

  // Geographic coverage hub
  pushBilingualPair('areas', 'monthly', 0.75);

  // Approved + Published districts only
  for (const district of getPublishedDistricts('en')) {
    pushBilingualPair(`areas-served/${district.slug}`, 'monthly', 0.8);
  }

  // Approved + Verified + Published + Indexable sub-district ServiceLocation pages only
  for (const location of getPublishedServiceLocations()) {
    if (
      !location.isIndexable ||
      location.indexationState !== 'INDEXABLE' ||
      !location.verified ||
      !location.approvedForPublication ||
      !location.approvedForIndexing
    ) {
      continue;
    }
    pushBilingualPair(`areas-served/${location.districtId}/${location.slug}`, 'monthly', 0.8);
  }

  // Approved + Published Practice + Location pages only
  for (const pageEntry of getIndexablePracticeLocationEntries('en')) {
    if (!pageEntry.isIndexable || !pageEntry.availableLocales.includes('mr')) {
      continue;
    }
    pushBilingualPair(pageEntry.slug, 'monthly', 0.85);
  }

  // Approved + Verified Service x Location pages (/practice/<service>/<location>/)
  for (const matrixEntry of getIndexableServiceLocationMatrixEntries('en')) {
    if (!matrixEntry.isIndexable || matrixEntry.excluded) {
      continue;
    }
    pushBilingualPair(matrixEntry.subpath, 'monthly', 0.85);
  }

  // Legal Resources Hub + Approved Bilingual Legal Topics + Selective Topic x Location Pages
  pushBilingualPair('legal-resources', 'monthly', 0.85);

  for (const topic of getIndexableLegalTopics('en')) {
    if (!topic.isIndexable) {
      continue;
    }
    pushBilingualPair(topic.subpath, 'monthly', 0.8);
  }

  for (const topicLoc of getIndexableTopicLocationEntries('en')) {
    if (!topicLoc.isIndexable) {
      continue;
    }
    pushBilingualPair(topicLoc.subpath, 'monthly', 0.8);
  }

  return entries;
}
