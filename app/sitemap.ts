import type { MetadataRoute } from 'next';
import { buildAuthoritativeSitemapEntries } from '@/lib/seo/sitemap-inventory';

export default function sitemap(): MetadataRoute.Sitemap {
  return buildAuthoritativeSitemapEntries();
}
