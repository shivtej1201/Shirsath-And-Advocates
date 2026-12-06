import type { MetadataRoute } from 'next';
import { getSiteUrl, isIndexingAllowed } from '@/lib/constants';

const DISALLOWED_SYSTEM_PATHS = ['/api/', '/admin/'];

/**
 * Crawler Policy (Phase 16):
 * Separates traditional & AI retrieval crawlers (Googlebot, Bingbot, OAI-SearchBot,
 * ChatGPT-User, PerplexityBot, Perplexity-User, Applebot) from foundation-model
 * training crawlers (GPTBot, ClaudeBot, Claude-Web, Google-Extended, Applebot-Extended).
 * Public informational legal pages and institutional source citations are intentionally
 * open across both categories to preserve accurate legal entity grounding, while /api/
 * submission endpoints remain strictly disallowed.
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();

  if (!isIndexingAllowed()) {
    return {
      rules: {
        userAgent: '*',
        disallow: '/',
      },
    };
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: DISALLOWED_SYSTEM_PATHS,
      },
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: DISALLOWED_SYSTEM_PATHS,
      },
      {
        userAgent: 'Bingbot',
        allow: '/',
        disallow: DISALLOWED_SYSTEM_PATHS,
      },
      {
        userAgent: 'OAI-SearchBot',
        allow: '/',
        disallow: DISALLOWED_SYSTEM_PATHS,
      },
      {
        userAgent: 'ChatGPT-User',
        allow: '/',
        disallow: DISALLOWED_SYSTEM_PATHS,
      },
      {
        userAgent: 'PerplexityBot',
        allow: '/',
        disallow: DISALLOWED_SYSTEM_PATHS,
      },
      {
        userAgent: 'Perplexity-User',
        allow: '/',
        disallow: DISALLOWED_SYSTEM_PATHS,
      },
      {
        userAgent: 'Applebot',
        allow: '/',
        disallow: DISALLOWED_SYSTEM_PATHS,
      },
      {
        userAgent: 'GPTBot',
        allow: '/',
        disallow: DISALLOWED_SYSTEM_PATHS,
      },
      {
        userAgent: 'Google-Extended',
        allow: '/',
        disallow: DISALLOWED_SYSTEM_PATHS,
      },
      {
        userAgent: 'ClaudeBot',
        allow: '/',
        disallow: DISALLOWED_SYSTEM_PATHS,
      },
      {
        userAgent: 'Claude-Web',
        allow: '/',
        disallow: DISALLOWED_SYSTEM_PATHS,
      },
      {
        userAgent: 'Applebot-Extended',
        allow: '/',
        disallow: DISALLOWED_SYSTEM_PATHS,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
