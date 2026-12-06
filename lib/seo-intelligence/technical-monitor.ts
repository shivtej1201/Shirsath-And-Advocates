import { buildCanonicalSeoPageRecords } from './page-sync';
import type { TechnicalIssueRecord } from './types';

export function detectTechnicalIssuesFromInventory(
  nowIso = new Date().toISOString()
): TechnicalIssueRecord[] {
  const pages = buildCanonicalSeoPageRecords();
  const issues: TechnicalIssueRecord[] = [];

  for (const page of pages) {
    if (page.canonicalPath.startsWith('/en')) {
      issues.push({
        issueKey: 'LEGACY_EN_PREFIX_CANONICAL',
        issueType: 'CANONICAL_HYGIENE',
        severity: 'critical',
        status: 'open',
        affectedPath: page.canonicalPath,
        evidence: { canonicalUrl: page.canonicalUrl },
        firstDetectedAt: nowIso,
        lastDetectedAt: nowIso,
      });
    }

    if (page.title.length < 15 || page.title.length > 65) {
      issues.push({
        issueKey: 'TITLE_LENGTH_OUT_OF_BAND',
        issueType: 'META_HYGIENE',
        severity: 'medium',
        status: 'open',
        affectedPath: page.canonicalPath,
        evidence: { length: page.title.length, title: page.title },
        firstDetectedAt: nowIso,
        lastDetectedAt: nowIso,
      });
    }

    if (page.metaDescription.length < 60 || page.metaDescription.length > 160) {
      issues.push({
        issueKey: 'DESCRIPTION_LENGTH_OUT_OF_BAND',
        issueType: 'META_HYGIENE',
        severity: 'low',
        status: 'open',
        affectedPath: page.canonicalPath,
        evidence: { length: page.metaDescription.length },
        firstDetectedAt: nowIso,
        lastDetectedAt: nowIso,
      });
    }

    if (page.schemaTypes.length < 2) {
      issues.push({
        issueKey: 'LOW_SCHEMA_DENSITY',
        issueType: 'STRUCTURED_DATA',
        severity: 'medium',
        status: 'open',
        affectedPath: page.canonicalPath,
        evidence: { schemaTypes: page.schemaTypes },
        firstDetectedAt: nowIso,
        lastDetectedAt: nowIso,
      });
    }
  }

  return issues;
}

export function reconcileTechnicalIssues(params: {
  existing: TechnicalIssueRecord[];
  detected: TechnicalIssueRecord[];
  nowIso?: string;
}): TechnicalIssueRecord[] {
  const { existing, detected, nowIso = new Date().toISOString() } = params;
  const keyOf = (item: Pick<TechnicalIssueRecord, 'issueKey' | 'affectedPath'>) =>
    `${item.issueKey}::${item.affectedPath}`;

  const detectedMap = new Map(detected.map((d) => [keyOf(d), d]));
  const result = new Map<string, TechnicalIssueRecord>();

  for (const prev of existing) {
    const k = keyOf(prev);
    const current = detectedMap.get(k);
    if (current) {
      result.set(k, {
        ...current,
        status: prev.status === 'resolved' ? 'reopened' : 'open',
        firstDetectedAt: prev.firstDetectedAt,
        lastDetectedAt: nowIso,
        resolvedAt: null,
      });
      detectedMap.delete(k);
    } else {
      result.set(k, {
        ...prev,
        status: 'resolved',
        resolvedAt: prev.resolvedAt ?? nowIso,
      });
    }
  }

  for (const [k, newIssue] of detectedMap.entries()) {
    result.set(k, {
      ...newIssue,
      status: 'open',
      firstDetectedAt: newIssue.firstDetectedAt || nowIso,
      lastDetectedAt: nowIso,
    });
  }

  return Array.from(result.values());
}

export function getTechnicalMonitorSnapshot() {
  const pages = buildCanonicalSeoPageRecords();
  const detectedIssues = detectTechnicalIssuesFromInventory();
  return {
    checkedPagesCount: pages.length,
    openIssuesCount: detectedIssues.length,
    issues: detectedIssues,
    staticAuditGates: [
      { gate: 'Court Hierarchy Bottom-Up Gate', command: 'npm run audit:court-hierarchy' },
      { gate: 'Advocate-Location Mapping Gate', command: 'npm run audit:mapping' },
      { gate: 'Service x Location Matrix Gate', command: 'npm run audit:service-location' },
      { gate: 'SEO Production Canonical Gate', command: 'npm run audit:seo-production' },
      { gate: 'All-Page Audit Gate', command: 'npx tsx scripts/audit-all-pages-seo.ts' },
      { gate: 'WCAG 2.2 AA Accessibility Gate', command: 'node scripts/audit-us08-accessibility.mjs' },
      { gate: 'Bar Council Compliance Gate', command: 'node scripts/audit-us06-compliance.mjs' },
    ],
  };
}
