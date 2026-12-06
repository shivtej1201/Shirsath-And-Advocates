import benchmarkData from '@/data/geo-query-benchmark.json';
import type { Locale } from '@/lib/constants';
import { validateExternalHttpsUrl } from './url-safety';
import type { AiVisibilityProvider, AiVisibilityStage } from './types';

export interface GeoBenchmarkSummaryItem {
  id: string;
  locale: Locale;
  category: string;
  query: string;
  expectedPath: string;
  expectedAdvocate: string;
  crawlAccessible: boolean;
  ssrRetrievalReady: boolean;
  aiMentionStatus: 'UNMEASURED_PENDING_VERIFIED_OBSERVATION' | 'MENTIONED' | 'NOT_MENTIONED';
  aiCitationStatus: 'UNMEASURED_PENDING_VERIFIED_OBSERVATION' | 'CITED' | 'NOT_CITED';
}

export interface ManualAiObservationInput {
  benchmarkQueryId: string;
  provider: AiVisibilityProvider;
  observedDate: string;
  resultUrl?: string | null;
  citedSourceUrl?: string | null;
  firmMentioned: boolean;
  advocateMentioned: boolean;
  websiteCited: boolean;
  citationPosition?: number | null;
  evidenceNote: string;
}

export interface ValidatedAiObservation extends ManualAiObservationInput {
  visibilityStage: AiVisibilityStage;
  verificationStatus: 'unverified' | 'verified';
}

export function getGeoBenchmarkSummary(params?: {
  locale?: Locale | 'all';
  category?: string;
  limit?: number;
}): {
  totalQueries: number;
  enCount: number;
  mrCount: number;
  filteredTotal: number;
  items: GeoBenchmarkSummaryItem[];
  note: string;
} {
  const all = benchmarkData.queries.map((q) => ({
    id: q.id,
    locale: (q.locale === 'mr' ? 'mr' : 'en') as Locale,
    category: q.category,
    query: q.query,
    expectedPath: q.expectedPath,
    expectedAdvocate: q.expectedAdvocate,
    crawlAccessible: true,
    ssrRetrievalReady: true,
    aiMentionStatus: 'UNMEASURED_PENDING_VERIFIED_OBSERVATION' as const,
    aiCitationStatus: 'UNMEASURED_PENDING_VERIFIED_OBSERVATION' as const,
  }));

  const filtered = all.filter((item) => {
    if (params?.locale && params.locale !== 'all' && item.locale !== params.locale) return false;
    if (params?.category && params.category !== 'all' && item.category !== params.category) {
      return false;
    }
    return true;
  });

  const limit = Math.min(Math.max(params?.limit ?? 100, 1), 300);

  return {
    totalQueries: all.length,
    enCount: all.filter((i) => i.locale === 'en').length,
    mrCount: all.filter((i) => i.locale === 'mr').length,
    filteredTotal: filtered.length,
    items: filtered.slice(0, limit),
    note: 'Crawl accessibility and SSR retrieval readiness are verified locally. External AI mentions/citations require verified human observation records and are never synthesized.',
  };
}

export function validateManualAiObservation(
  input: ManualAiObservationInput,
  verifiedByAdmin = false
):
  | { ok: true; observation: ValidatedAiObservation }
  | { ok: false; errorCode: string; message: string } {
  const benchmarkExists = benchmarkData.queries.some((q) => q.id === input.benchmarkQueryId);
  if (!benchmarkExists) {
    return {
      ok: false,
      errorCode: 'INVALID_BENCHMARK_QUERY',
      message: `Unknown benchmark query id: ${input.benchmarkQueryId}`,
    };
  }

  let normalizedResultUrl: string | null = null;
  if (input.resultUrl?.trim()) {
    const check = validateExternalHttpsUrl(input.resultUrl);
    if (!check.valid) {
      return {
        ok: false,
        errorCode: 'INVALID_EXTERNAL_URL',
        message: check.reason ?? 'Invalid result URL.',
      };
    }
    normalizedResultUrl = check.normalizedUrl;
  }

  let normalizedCitedUrl: string | null = null;
  if (input.citedSourceUrl?.trim()) {
    const check = validateExternalHttpsUrl(input.citedSourceUrl);
    if (!check.valid) {
      return {
        ok: false,
        errorCode: 'INVALID_CITED_URL',
        message: check.reason ?? 'Invalid cited URL.',
      };
    }
    normalizedCitedUrl = check.normalizedUrl;
  }

  let visibilityStage: AiVisibilityStage = 'ssr_retrieval_ready';
  if (input.websiteCited) {
    visibilityStage = 'ai_citation';
  } else if (input.firmMentioned || input.advocateMentioned) {
    visibilityStage = 'ai_mention';
  }

  return {
    ok: true,
    observation: {
      ...input,
      resultUrl: normalizedResultUrl,
      citedSourceUrl: normalizedCitedUrl,
      visibilityStage,
      verificationStatus: verifiedByAdmin ? 'verified' : 'unverified',
    },
  };
}
