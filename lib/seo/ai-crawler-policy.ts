import type { MetadataRoute } from 'next';

export const DISALLOWED_SYSTEM_PATHS = ['/api/', '/admin/'] as const;

export const STANDARD_SEARCH_CRAWLERS = ['*', 'Googlebot', 'Bingbot'] as const;

/**
 * Search and real-time citation retrieval user agents (Search / Browse systems).
 * Explicitly includes OpenAI, Anthropic (Claude-SearchBot & Claude-User), Perplexity, and Apple search crawlers.
 */
export const AI_SEARCH_CRAWLERS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Applebot',
] as const;

/**
 * Foundation-model pre-training / corpus harvesting user agents, managed independently
 * from AI search retrieval bots so training policy changes never block live search citations.
 */
export const AI_TRAINING_CRAWLERS = [
  'GPTBot',
  'ClaudeBot',
  'Claude-Web',
  'Google-Extended',
  'Applebot-Extended',
] as const;

export type RobotsRuleList = Exclude<MetadataRoute.Robots['rules'], Record<string, unknown>>;

/**
 * Builds robots.txt rule entries with explicit separation between search/retrieval crawlers
 * and foundation-model training crawlers.
 */
export function buildSeparatedCrawlerRules(options?: {
  blockAiTraining?: boolean;
}): RobotsRuleList {
  const blockTraining = Boolean(options?.blockAiTraining);
  const disallowed = [...DISALLOWED_SYSTEM_PATHS];

  const searchAndRetrievalRules: RobotsRuleList = [
    ...STANDARD_SEARCH_CRAWLERS,
    ...AI_SEARCH_CRAWLERS,
  ].map((userAgent) => ({
    userAgent,
    allow: '/',
    disallow: disallowed,
  }));

  const trainingRules: RobotsRuleList = AI_TRAINING_CRAWLERS.map((userAgent) =>
    blockTraining
      ? {
          userAgent,
          disallow: '/',
        }
      : {
          userAgent,
          allow: '/',
          disallow: disallowed,
        }
  );

  return [...searchAndRetrievalRules, ...trainingRules];
}
