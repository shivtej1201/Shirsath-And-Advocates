import fs from 'node:fs';
import path from 'node:path';
import { buildPracticeLocationEligibilityMatrix } from '../lib/seo/page-priority';

function csvEscape(val: unknown): string {
  const s = String(val ?? '');
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

const rows = buildPracticeLocationEligibilityMatrix();
const header = [
  'level',
  'practice_slug',
  'practice_title',
  'district_slug',
  'district_name',
  'location_slug',
  'location_name',
  'candidate_route',
  'actual_firm_practice',
  'geographic_relevance',
  'search_intent',
  'unique_content_available',
  'forum_relevance',
  'advocate_id',
  'advocate_name',
  'content_quality_pass',
  'priority_score',
  'decision',
  'canonical_target_route',
  'rationale',
];

const csvLines = [
  header.join(','),
  ...rows.map((r) =>
    [
      r.level,
      r.practiceSlug,
      r.practiceTitle,
      r.districtSlug,
      r.districtName,
      r.locationSlug,
      r.locationName,
      r.candidateRoute,
      r.actualFirmPractice,
      r.geographicRelevance,
      r.searchIntent,
      r.uniqueContentAvailable,
      r.forumRelevance,
      r.advocateId,
      r.advocateName,
      r.contentQualityPass,
      r.priorityScore,
      r.decision,
      r.canonicalTargetRoute,
      r.rationale,
    ]
      .map(csvEscape)
      .join(',')
  ),
];

const outPath = path.join(process.cwd(), 'PRACTICE_LOCATION_ELIGIBILITY_MATRIX.csv');
fs.writeFileSync(outPath, `${csvLines.join('\n')}\n`, 'utf8');
console.log(
  JSON.stringify(
    {
      output: 'PRACTICE_LOCATION_ELIGIBILITY_MATRIX.csv',
      totalRows: rows.length,
      indexCount: rows.filter((r) => r.decision === 'INDEX').length,
      mergeCount: rows.filter((r) => r.decision === 'MERGE').length,
      noindexCount: rows.filter((r) => r.decision === 'NOINDEX').length,
    },
    null,
    2
  )
);
