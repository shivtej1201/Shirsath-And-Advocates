import type { MetadataRoute } from 'next';
import { getSiteUrl, isIndexingAllowed } from '@/lib/constants';
import { buildSeparatedCrawlerRules } from '@/lib/seo/ai-crawler-policy';

/**
 * Crawler Policy (Day 5 Hardened):
 * Uses separate crawler control builders for standard/AI search & citation bots
 * (Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User,
 * PerplexityBot, Perplexity-User, Applebot) versus foundation-model training crawlers
 * (GPTBot, ClaudeBot, Claude-Web, Google-Extended, Applebot-Extended).
 * /api/ and /admin/ remain disallowed across all user-agents.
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

  const blockAiTraining = process.env.BLOCK_AI_TRAINING_CRAWLERS === 'true';

  return {
    rules: buildSeparatedCrawlerRules({ blockAiTraining }),
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
