import { PROHIBITED_SEO_PATTERNS } from '@/lib/indexation-validator';

export type SeoLintSeverity = 'error' | 'warning';

export type SeoLintRuleId =
  | 'missing-title'
  | 'title-length'
  | 'duplicate-title'
  | 'missing-description'
  | 'description-length'
  | 'duplicate-description'
  | 'missing-h1'
  | 'multiple-h1'
  | 'duplicate-h1'
  | 'skipped-heading-level'
  | 'missing-canonical'
  | 'invalid-canonical'
  | 'en-prefix-canonical'
  | 'missing-og-metadata'
  | 'missing-breadcrumb'
  | 'missing-jsonld'
  | 'invalid-jsonld'
  | 'missing-webpage-jsonld'
  | 'keyword-stuffing'
  | 'prohibited-promotional-term'
  | 'broken-internal-link'
  | 'en-prefix-internal-link'
  | 'missing-image-alt';

export interface SeoLintConfig {
  titleMinLength: number;
  titleMaxLength: number;
  descriptionMinLength: number;
  descriptionMaxLength: number;
  requireSingleH1: boolean;
  requireHeadingHierarchy: boolean;
  requireCanonical: boolean;
  disallowEnPrefixCanonical: boolean;
  requireOgMetadata: boolean;
  requireBreadcrumbOnSubpages: boolean;
  requireJsonLd: boolean;
  requireWebPageJsonLd: boolean;
  maxKeywordDensityRatio: number;
  minWordsForDensityCheck: number;
  minTokenCountForStuffing: number;
  maxConsecutiveRepeat: number;
  prohibitedTerms: RegExp[];
  requireImageAlt: boolean;
  validateInternalLinks: boolean;
  detectDuplicates: boolean;
}

export const DEFAULT_SEO_LINT_RULES: SeoLintConfig = {
  titleMinLength: 15,
  titleMaxLength: 65,
  descriptionMinLength: 60,
  descriptionMaxLength: 165,
  requireSingleH1: true,
  requireHeadingHierarchy: true,
  requireCanonical: true,
  disallowEnPrefixCanonical: true,
  requireOgMetadata: true,
  requireBreadcrumbOnSubpages: true,
  requireJsonLd: true,
  requireWebPageJsonLd: true,
  maxKeywordDensityRatio: 0.12,
  minWordsForDensityCheck: 25,
  minTokenCountForStuffing: 5,
  maxConsecutiveRepeat: 3,
  prohibitedTerms: [
    ...PROHIBITED_SEO_PATTERNS,
    /\bnumber\s+one\b/i,
    /#1\b/i,
    /\bfree\s+(?:legal\s+)?consultation\b/i,
    /\blowest\s+fees?\b/i,
    /\b100%\s+(?:success|win|victory)\b/i,
  ],
  requireImageAlt: true,
  validateInternalLinks: true,
  detectDuplicates: true,
};

export interface PageOgSnapshot {
  title?: string | null;
  description?: string | null;
  type?: string | null;
  url?: string | null;
  image?: string | null;
}

export interface PageImageSnapshot {
  src: string;
  alt?: string | null;
  decorative?: boolean;
}

export interface PageSeoSnapshot {
  path: string;
  isHome?: boolean;
  requiresBreadcrumb?: boolean;
  title?: string | null;
  description?: string | null;
  canonical?: string | null;
  og?: PageOgSnapshot;
  h1Texts?: string[];
  headingLevels?: number[];
  jsonLdRaw?: string[];
  jsonLdPayloads?: unknown[];
  bodyText?: string;
  internalLinks?: string[];
  images?: PageImageSnapshot[];
}

export interface SeoLintIssue {
  ruleId: SeoLintRuleId;
  severity: SeoLintSeverity;
  path: string;
  message: string;
}

export interface PageSeoLintResult {
  path: string;
  issues: SeoLintIssue[];
  errors: SeoLintIssue[];
  warnings: SeoLintIssue[];
  passed: boolean;
}

export interface SiteSeoLintReport {
  totalPages: number;
  issues: SeoLintIssue[];
  errors: SeoLintIssue[];
  warnings: SeoLintIssue[];
  passed: boolean;
}

const STOPWORDS = new Set([
  'the',
  'and',
  'of',
  'in',
  'for',
  'to',
  'a',
  'an',
  'with',
  'under',
  'or',
  'by',
  'on',
  'as',
  'is',
  'are',
  'at',
  'from',
  'this',
  'that',
  'be',
  'not',
  'may',
  'no',
  'all',
  'its',
  'their',
  'such',
  'any',
  'only',
  'आणि',
  'व',
  'मध्ये',
  'येथे',
  'या',
  'करिता',
  'साठी',
  'आहे',
  'आहेत',
  'नाही',
  'किंवा',
  'नुसार',
  'तसेच',
]);

function normalizePathKey(path: string): string {
  const withoutHash = path.split('#')[0] ?? path;
  const withoutQuery = withoutHash.split('?')[0] ?? withoutHash;
  const trimmed = withoutQuery.trim();
  if (!trimmed || trimmed === '/') {
    return '/';
  }
  const stripped = trimmed.replace(/\/+$/, '');
  return stripped || '/';
}

function tokenizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[.,;:!?'"()[\]{}/\\|—–·]/g, ' ')
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length >= 2);
}

export function detectKeywordStuffing(
  text: string,
  config: Pick<
    SeoLintConfig,
    'maxKeywordDensityRatio' | 'minWordsForDensityCheck' | 'minTokenCountForStuffing' | 'maxConsecutiveRepeat'
  > = DEFAULT_SEO_LINT_RULES
): { flagged: boolean; token?: string; reason?: string } {
  const tokens = tokenizeWords(text);
  if (tokens.length === 0) {
    return { flagged: false };
  }

  let consecutiveCount = 1;
  for (let i = 1; i < tokens.length; i += 1) {
    if (tokens[i] === tokens[i - 1] && !STOPWORDS.has(tokens[i])) {
      consecutiveCount += 1;
      if (consecutiveCount > config.maxConsecutiveRepeat) {
        return {
          flagged: true,
          token: tokens[i],
          reason: `Token "${tokens[i]}" repeats ${consecutiveCount} times consecutively.`,
        };
      }
    } else {
      consecutiveCount = 1;
    }
  }

  if (tokens.length < config.minWordsForDensityCheck) {
    return { flagged: false };
  }

  const counts = new Map<string, number>();
  for (const token of tokens) {
    if (STOPWORDS.has(token)) {
      continue;
    }
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }

  for (const [token, count] of counts.entries()) {
    const ratio = count / tokens.length;
    if (count >= config.minTokenCountForStuffing && ratio > config.maxKeywordDensityRatio) {
      return {
        flagged: true,
        token,
        reason: `Token "${token}" density ${(ratio * 100).toFixed(1)}% (${count}/${tokens.length}) exceeds threshold ${(config.maxKeywordDensityRatio * 100).toFixed(1)}%.`,
      };
    }
  }

  return { flagged: false };
}

function collectJsonLdTypes(payload: unknown): string[] {
  const types: string[] = [];

  const visit = (node: unknown): void => {
    if (!node || typeof node !== 'object') {
      return;
    }
    if (Array.isArray(node)) {
      for (const item of node) {
        visit(item);
      }
      return;
    }
    const record = node as Record<string, unknown>;
    const rawType = record['@type'];
    if (typeof rawType === 'string') {
      types.push(rawType);
    } else if (Array.isArray(rawType)) {
      for (const item of rawType) {
        if (typeof item === 'string') {
          types.push(item);
        }
      }
    }
    if (Array.isArray(record['@graph'])) {
      for (const item of record['@graph']) {
        visit(item);
      }
    }
  };

  visit(payload);
  return types;
}

export function lintPageSnapshot(
  snapshot: PageSeoSnapshot,
  customConfig: Partial<SeoLintConfig> = {},
  knownValidPaths?: Set<string>
): PageSeoLintResult {
  const config: SeoLintConfig = { ...DEFAULT_SEO_LINT_RULES, ...customConfig };
  const issues: SeoLintIssue[] = [];
  const path = normalizePathKey(snapshot.path);
  const isHome = snapshot.isHome ?? (path === '/' || path === '/mr');
  const requiresBreadcrumb = snapshot.requiresBreadcrumb ?? !isHome;

  const title = snapshot.title?.trim() ?? '';
  if (!title) {
    issues.push({
      ruleId: 'missing-title',
      severity: 'error',
      path,
      message: 'Missing <title> metadata.',
    });
  } else if (title.length < config.titleMinLength || title.length > config.titleMaxLength) {
    issues.push({
      ruleId: 'title-length',
      severity: 'warning',
      path,
      message: `Title length ${title.length} outside recommended ${config.titleMinLength}-${config.titleMaxLength} characters.`,
    });
  }

  const description = snapshot.description?.trim() ?? '';
  if (!description) {
    issues.push({
      ruleId: 'missing-description',
      severity: 'error',
      path,
      message: 'Missing meta description.',
    });
  } else if (
    description.length < config.descriptionMinLength ||
    description.length > config.descriptionMaxLength
  ) {
    issues.push({
      ruleId: 'description-length',
      severity: 'warning',
      path,
      message: `Description length ${description.length} outside recommended ${config.descriptionMinLength}-${config.descriptionMaxLength} characters.`,
    });
  }

  if (config.requireSingleH1) {
    const h1Count = snapshot.h1Texts?.length ?? 0;
    if (h1Count === 0 || (snapshot.h1Texts && !snapshot.h1Texts[0]?.trim())) {
      issues.push({
        ruleId: 'missing-h1',
        severity: 'error',
        path,
        message: 'Page must render exactly one non-empty H1 heading.',
      });
    } else if (h1Count > 1) {
      issues.push({
        ruleId: 'multiple-h1',
        severity: 'error',
        path,
        message: `Page renders ${h1Count} H1 headings; expected 1.`,
      });
    }
  }

  if (config.requireHeadingHierarchy && snapshot.headingLevels && snapshot.headingLevels.length > 1) {
    for (let i = 1; i < snapshot.headingLevels.length; i += 1) {
      if (snapshot.headingLevels[i] > snapshot.headingLevels[i - 1] + 1) {
        issues.push({
          ruleId: 'skipped-heading-level',
          severity: 'error',
          path,
          message: `Heading level skipped from H${snapshot.headingLevels[i - 1]} to H${snapshot.headingLevels[i]}.`,
        });
        break;
      }
    }
  }

  if (config.requireCanonical) {
    const canonical = snapshot.canonical?.trim() ?? '';
    if (!canonical) {
      issues.push({
        ruleId: 'missing-canonical',
        severity: 'error',
        path,
        message: 'Missing canonical URL.',
      });
    } else {
      if (config.disallowEnPrefixCanonical && /\/en(\/|$)/i.test(canonical)) {
        issues.push({
          ruleId: 'en-prefix-canonical',
          severity: 'error',
          path,
          message: `Canonical URL "${canonical}" must not include /en/ prefix.`,
        });
      }
      let canonicalPath = '';
      try {
        canonicalPath = new URL(canonical).pathname || '/';
      } catch {
        canonicalPath = '';
      }
      if (!canonicalPath || (canonicalPath !== '/' && canonicalPath.endsWith('/')) || canonicalPath !== path) {
        issues.push({
          ruleId: 'invalid-canonical',
          severity: 'error',
          path,
          message: `Canonical URL "${canonical}" does not match normalized route "${path}".`,
        });
      }
    }
  }

  if (config.requireOgMetadata) {
    const og = snapshot.og;
    const missingFields: string[] = [];
    if (!og?.title?.trim()) missingFields.push('og:title');
    if (!og?.description?.trim()) missingFields.push('og:description');
    if (!og?.type?.trim()) missingFields.push('og:type');
    if (!og?.url?.trim()) missingFields.push('og:url');
    if (!og?.image?.trim()) missingFields.push('og:image');

    if (missingFields.length > 0) {
      issues.push({
        ruleId: 'missing-og-metadata',
        severity: 'error',
        path,
        message: `Missing Open Graph metadata: ${missingFields.join(', ')}.`,
      });
    }
  }

  const parsedPayloads: unknown[] = [...(snapshot.jsonLdPayloads ?? [])];
  for (const raw of snapshot.jsonLdRaw ?? []) {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        for (const entry of parsed) {
          if (entry && typeof entry === 'object') {
            parsedPayloads.push(entry as Record<string, unknown>);
          }
        }
      } else if (parsed && typeof parsed === 'object') {
        parsedPayloads.push(parsed as Record<string, unknown>);
      }
    } catch {
      issues.push({
        ruleId: 'invalid-jsonld',
        severity: 'error',
        path,
        message: 'Invalid JSON-LD block could not be parsed.',
      });
    }
  }

  if (config.requireJsonLd && parsedPayloads.length === 0) {
    issues.push({
      ruleId: 'missing-jsonld',
      severity: 'error',
      path,
      message: 'No JSON-LD structured data found on page.',
    });
  }

  const schemaTypes = collectJsonLdTypes(parsedPayloads);
  if (config.requireWebPageJsonLd && !schemaTypes.includes('WebPage')) {
    issues.push({
      ruleId: 'missing-webpage-jsonld',
      severity: 'error',
      path,
      message: 'Missing WebPage JSON-LD schema.',
    });
  }

  if (
    config.requireBreadcrumbOnSubpages &&
    requiresBreadcrumb &&
    !schemaTypes.includes('BreadcrumbList')
  ) {
    issues.push({
      ruleId: 'missing-breadcrumb',
      severity: 'error',
      path,
      message: 'Missing BreadcrumbList JSON-LD on subpage.',
    });
  }

  const corpusParts = [title, description, ...(snapshot.h1Texts ?? []), snapshot.bodyText ?? '']
    .map((part) => part.trim())
    .filter(Boolean);
  const fullText = corpusParts.join(' ');

  if (fullText) {
    for (const pattern of config.prohibitedTerms) {
      const match = fullText.match(pattern);
      if (match) {
        issues.push({
          ruleId: 'prohibited-promotional-term',
          severity: 'error',
          path,
          message: `Prohibited promotional or superlative term "${match[0]}" detected.`,
        });
        break;
      }
    }

    const stuffing = detectKeywordStuffing(snapshot.bodyText ?? fullText, config);
    if (stuffing.flagged) {
      issues.push({
        ruleId: 'keyword-stuffing',
        severity: 'error',
        path,
        message: stuffing.reason ?? 'Keyword stuffing pattern detected.',
      });
    }
  }

  if (config.requireImageAlt && snapshot.images) {
    for (const img of snapshot.images) {
      if (img.decorative) {
        if (img.alt === undefined || img.alt === null) {
          issues.push({
            ruleId: 'missing-image-alt',
            severity: 'error',
            path,
            message: `Decorative image "${img.src}" is missing explicit alt="" attribute.`,
          });
        }
      } else if (!img.alt || !img.alt.trim()) {
        issues.push({
          ruleId: 'missing-image-alt',
          severity: 'error',
          path,
          message: `Informational image "${img.src}" is missing descriptive alt text.`,
        });
      }
    }
  }

  if (config.validateInternalLinks && snapshot.internalLinks) {
    for (const rawLink of snapshot.internalLinks) {
      if (/^\/en(\/|$)/i.test(rawLink)) {
        issues.push({
          ruleId: 'en-prefix-internal-link',
          severity: 'error',
          path,
          message: `Internal link "${rawLink}" uses disallowed /en/ prefix.`,
        });
        continue;
      }
      if (knownValidPaths && rawLink.startsWith('/')) {
        const normalizedLink = normalizePathKey(rawLink);
        if (!knownValidPaths.has(normalizedLink)) {
          issues.push({
            ruleId: 'broken-internal-link',
            severity: 'error',
            path,
            message: `Internal link "${rawLink}" does not match any known valid route.`,
          });
        }
      }
    }
  }

  const errors = issues.filter((issue) => issue.severity === 'error');
  const warnings = issues.filter((issue) => issue.severity === 'warning');

  return {
    path,
    issues,
    errors,
    warnings,
    passed: errors.length === 0,
  };
}

export function lintSiteSnapshots(
  snapshots: PageSeoSnapshot[],
  customConfig: Partial<SeoLintConfig> = {},
  extraValidPaths: string[] = []
): SiteSeoLintReport {
  const config: SeoLintConfig = { ...DEFAULT_SEO_LINT_RULES, ...customConfig };
  const knownPaths = new Set<string>([
    ...snapshots.map((item) => normalizePathKey(item.path)),
    ...extraValidPaths.map(normalizePathKey),
  ]);

  const issues: SeoLintIssue[] = [];
  for (const snapshot of snapshots) {
    const result = lintPageSnapshot(snapshot, config, knownPaths);
    issues.push(...result.issues);
  }

  if (config.detectDuplicates) {
    const titleOwners = new Map<string, string[]>();
    const descOwners = new Map<string, string[]>();
    const h1Owners = new Map<string, string[]>();

    for (const snapshot of snapshots) {
      const path = normalizePathKey(snapshot.path);
      const title = snapshot.title?.trim().toLowerCase();
      if (title) {
        const list = titleOwners.get(title) ?? [];
        list.push(path);
        titleOwners.set(title, list);
      }

      const desc = snapshot.description?.trim().toLowerCase();
      if (desc) {
        const list = descOwners.get(desc) ?? [];
        list.push(path);
        descOwners.set(desc, list);
      }

      const h1 = snapshot.h1Texts?.[0]?.trim().toLowerCase();
      if (h1) {
        const list = h1Owners.get(h1) ?? [];
        list.push(path);
        h1Owners.set(h1, list);
      }
    }

    for (const [title, paths] of titleOwners.entries()) {
      if (paths.length > 1) {
        for (const path of paths) {
          issues.push({
            ruleId: 'duplicate-title',
            severity: 'error',
            path,
            message: `Duplicate title "${title}" shared across: ${paths.join(', ')}.`,
          });
        }
      }
    }

    for (const [desc, paths] of descOwners.entries()) {
      if (paths.length > 1) {
        for (const path of paths) {
          issues.push({
            ruleId: 'duplicate-description',
            severity: 'error',
            path,
            message: `Duplicate meta description "${desc.slice(0, 60)}..." shared across: ${paths.join(', ')}.`,
          });
        }
      }
    }

    for (const [h1, paths] of h1Owners.entries()) {
      if (paths.length > 1) {
        for (const path of paths) {
          issues.push({
            ruleId: 'duplicate-h1',
            severity: 'error',
            path,
            message: `Duplicate H1 "${h1}" shared across: ${paths.join(', ')}.`,
          });
        }
      }
    }
  }

  const errors = issues.filter((issue) => issue.severity === 'error');
  const warnings = issues.filter((issue) => issue.severity === 'warning');

  return {
    totalPages: snapshots.length,
    issues,
    errors,
    warnings,
    passed: errors.length === 0,
  };
}
