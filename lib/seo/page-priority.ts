import { getContent } from '@/content';
import { getAdvocateForLocation, type ResponsibleAdvocateId } from '@/lib/advocate-mapping';
import {
  PRACTICE_SLUGS,
  isDistrictMatrixPracticeSlug,
  type PracticeSlug,
} from '@/lib/constants';
import { getAllServiceLocations, getServiceDistricts } from '@/lib/location-directory';
import { getAllPracticeLocationRecords } from '@/lib/practice-directory';
import { getServiceLocationMatrixEntry } from '@/lib/service-location-matrix';

export type PageGovernanceDecision = 'INDEX' | 'NOINDEX' | 'CREATE' | 'MERGE' | 'REMOVE';

export interface PriorityFactorInputs {
  searchIntent: number; // 0..20
  geographicRelevance: number; // 0..15
  practiceRelevance: number; // 0..15
  contentOpportunity: number; // 0..15
  authorityOpportunity: number; // 0..15
  userValue: number; // 0..10
  aiGeoValue: number; // 0..10
}

export interface PagePriorityScoreBreakdown extends PriorityFactorInputs {
  totalScore: number;
  recommendedAction: PageGovernanceDecision;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

/**
 * Deterministic 100-point Page Priority Scoring engine (§24):
 * Page Priority = Search Intent + Geographic Relevance + Practice Relevance
 *               + Content Opportunity + Authority Opportunity + User Value + AI/GEO Value
 */
export function computePagePriorityScore(
  inputs: PriorityFactorInputs,
  overrideAction?: PageGovernanceDecision
): PagePriorityScoreBreakdown {
  const searchIntent = clamp(inputs.searchIntent, 0, 20);
  const geographicRelevance = clamp(inputs.geographicRelevance, 0, 15);
  const practiceRelevance = clamp(inputs.practiceRelevance, 0, 15);
  const contentOpportunity = clamp(inputs.contentOpportunity, 0, 15);
  const authorityOpportunity = clamp(inputs.authorityOpportunity, 0, 15);
  const userValue = clamp(inputs.userValue, 0, 10);
  const aiGeoValue = clamp(inputs.aiGeoValue, 0, 10);

  const totalScore =
    searchIntent +
    geographicRelevance +
    practiceRelevance +
    contentOpportunity +
    authorityOpportunity +
    userValue +
    aiGeoValue;

  const recommendedAction: PageGovernanceDecision =
    overrideAction ?? (totalScore >= 70 ? 'INDEX' : totalScore >= 50 ? 'MERGE' : 'NOINDEX');

  return {
    searchIntent,
    geographicRelevance,
    practiceRelevance,
    contentOpportunity,
    authorityOpportunity,
    userValue,
    aiGeoValue,
    totalScore,
    recommendedAction,
  };
}

export function scoreRouteCategoryPriority(params: {
  pageType: string;
  isHighCourtTopic?: boolean;
  indexable?: boolean;
}): PagePriorityScoreBreakdown {
  const { pageType, isHighCourtTopic = false, indexable = true } = params;

  if (!indexable) {
    return computePagePriorityScore(
      {
        searchIntent: 4,
        geographicRelevance: 2,
        practiceRelevance: 4,
        contentOpportunity: 0,
        authorityOpportunity: 2,
        userValue: 4,
        aiGeoValue: 2,
      },
      'NOINDEX'
    );
  }

  switch (pageType) {
    case 'Core_Home':
      return computePagePriorityScore(
        {
          searchIntent: 20,
          geographicRelevance: 15,
          practiceRelevance: 15,
          contentOpportunity: 15,
          authorityOpportunity: 15,
          userValue: 10,
          aiGeoValue: 10,
        },
        'INDEX'
      );
    case 'Practice_Hub':
    case 'Practice_Detail':
    case 'District_Hub':
    case 'Legal_Resources_Hub':
      return computePagePriorityScore(
        {
          searchIntent: 18,
          geographicRelevance: isHighCourtTopic ? 13 : 15,
          practiceRelevance: 15,
          contentOpportunity: 14,
          authorityOpportunity: 14,
          userValue: 10,
          aiGeoValue: 10,
        },
        'INDEX'
      );
    case 'Practice_x_District':
    case 'Legal_Topic_Guide':
      return computePagePriorityScore(
        {
          searchIntent: 18,
          geographicRelevance: isHighCourtTopic ? 12 : 14,
          practiceRelevance: 15,
          contentOpportunity: 14,
          authorityOpportunity: 14,
          userValue: 9,
          aiGeoValue: 9,
        },
        'INDEX'
      );
    case 'Location_Taluka_Page':
    case 'Topic_x_Location_Guide':
    case 'Advocate_Profile':
    case 'Team_Directory':
    case 'Geographic_Hub':
      return computePagePriorityScore(
        {
          searchIntent: 17,
          geographicRelevance: 15,
          practiceRelevance: 14,
          contentOpportunity: 13,
          authorityOpportunity: 13,
          userValue: 9,
          aiGeoValue: 9,
        },
        'INDEX'
      );
    case 'Service_x_Location':
      return computePagePriorityScore(
        {
          searchIntent: 16,
          geographicRelevance: 14,
          practiceRelevance: 14,
          contentOpportunity: 12,
          authorityOpportunity: 12,
          userValue: 8,
          aiGeoValue: 8,
        },
        'INDEX'
      );
    default:
      return computePagePriorityScore(
        {
          searchIntent: 10,
          geographicRelevance: 10,
          practiceRelevance: 10,
          contentOpportunity: 8,
          authorityOpportunity: 8,
          userValue: 8,
          aiGeoValue: 7,
        },
        'INDEX'
      );
  }
}

export interface PracticeLocationEligibilityRow {
  level: 'District' | 'City_Taluka';
  practiceSlug: PracticeSlug;
  practiceTitle: string;
  districtSlug: string;
  districtName: string;
  locationSlug: string;
  locationName: string;
  candidateRoute: string;
  actualFirmPractice: boolean;
  geographicRelevance: boolean;
  searchIntent: boolean;
  uniqueContentAvailable: boolean;
  forumRelevance: boolean;
  advocateId: ResponsibleAdvocateId;
  advocateName: string;
  contentQualityPass: boolean;
  priorityScore: number;
  decision: PageGovernanceDecision;
  canonicalTargetRoute: string;
  rationale: string;
}

/**
 * Evaluates all 8 practices across all 4 Districts (32 rows) and all 39 Cities/Talukas (312 rows)
 * to produce the explicit 344-row PRACTICE_LOCATION_ELIGIBILITY_MATRIX (§6 & §24).
 */
export function buildPracticeLocationEligibilityMatrix(): PracticeLocationEligibilityRow[] {
  const contentEn = getContent('en');
  const practiceTitleMap = new Map(contentEn.practice.areas.map((a) => [a.slug, a.title]));
  const districtRows = getServiceDistricts('en');
  const locationRows = getAllServiceLocations();
  const practiceDistrictSet = new Set(
    getAllPracticeLocationRecords()
      .filter((r) => r.approved && r.editorialStatus === 'published')
      .map((r) => `${r.practiceAreaSlug}:${r.districtSlug}:${r.slug}`)
  );
  const practiceDistrictRecords = getAllPracticeLocationRecords();

  const matrix: PracticeLocationEligibilityRow[] = [];

  // 1. District-level (Practice x District = 8 x 4 = 32 cells)
  for (const district of districtRows) {
    const primaryAdv = getAdvocateForLocation(district.slug, district.slug);
    for (const practiceSlug of PRACTICE_SLUGS) {
      const practiceTitle = practiceTitleMap.get(practiceSlug) ?? practiceSlug;
      const seoRecord = practiceDistrictRecords.find(
        (r) => r.practiceAreaSlug === practiceSlug && r.districtSlug === district.slug
      );

      if (seoRecord && seoRecord.approved && seoRecord.editorialStatus === 'published') {
        const score = scoreRouteCategoryPriority({ pageType: 'Practice_x_District' });
        matrix.push({
          level: 'District',
          practiceSlug,
          practiceTitle,
          districtSlug: district.slug,
          districtName: district.name,
          locationSlug: district.slug,
          locationName: `${district.name} District`,
          candidateRoute: `/${seoRecord.slug}`,
          actualFirmPractice: true,
          geographicRelevance: true,
          searchIntent: true,
          uniqueContentAvailable: true,
          forumRelevance: true,
          advocateId: primaryAdv.advocateId,
          advocateName: primaryAdv.name.en,
          contentQualityPass: true,
          priorityScore: score.totalScore,
          decision: 'INDEX',
          canonicalTargetRoute: `/${seoRecord.slug}`,
          rationale: `Approved Practice x District landing page (${practiceDistrictSet.has(`${practiceSlug}:${district.slug}:${seoRecord.slug}`) ? 'published' : 'active'}) mapped to ${primaryAdv.name.en}.`,
        });
      } else if (isDistrictMatrixPracticeSlug(practiceSlug)) {
        // banking-finance and legal-drafting at district HQ already live at /practice/<slug>/<district>
        const consolidatedScore = computePagePriorityScore(
          {
            searchIntent: 14,
            geographicRelevance: 14,
            practiceRelevance: 14,
            contentOpportunity: 4,
            authorityOpportunity: 8,
            userValue: 7,
            aiGeoValue: 6,
          },
          'MERGE'
        );
        matrix.push({
          level: 'District',
          practiceSlug,
          practiceTitle,
          districtSlug: district.slug,
          districtName: district.name,
          locationSlug: district.slug,
          locationName: `${district.name} District`,
          candidateRoute: `/${practiceSlug}-in-${district.slug}`,
          actualFirmPractice: true,
          geographicRelevance: true,
          searchIntent: true,
          uniqueContentAvailable: false,
          forumRelevance: true,
          advocateId: primaryAdv.advocateId,
          advocateName: primaryAdv.name.en,
          contentQualityPass: false,
          priorityScore: consolidatedScore.totalScore,
          decision: 'MERGE',
          canonicalTargetRoute: `/practice/${practiceSlug}/${district.slug}`,
          rationale: `Consolidated into /practice/${practiceSlug}/${district.slug} to avoid duplicate keyword cannibalization.`,
        });
      } else {
        const suppressedScore = computePagePriorityScore(
          {
            searchIntent: 8,
            geographicRelevance: practiceSlug === 'high-court-matters' ? 4 : 6,
            practiceRelevance: 10,
            contentOpportunity: 0,
            authorityOpportunity: 5,
            userValue: 5,
            aiGeoValue: 4,
          },
          practiceSlug === 'high-court-matters' ? 'NOINDEX' : 'MERGE'
        );
        matrix.push({
          level: 'District',
          practiceSlug,
          practiceTitle,
          districtSlug: district.slug,
          districtName: district.name,
          locationSlug: district.slug,
          locationName: `${district.name} District`,
          candidateRoute: `/${practiceSlug}-${district.slug}`,
          actualFirmPractice: true,
          geographicRelevance: false,
          searchIntent: true,
          uniqueContentAvailable: false,
          forumRelevance: false,
          advocateId: practiceSlug === 'high-court-matters' ? 'adv-chandan-shirsath' : primaryAdv.advocateId,
          advocateName:
            practiceSlug === 'high-court-matters'
              ? 'Adv. Chandan D. Shirsath'
              : primaryAdv.name.en,
          contentQualityPass: false,
          priorityScore: suppressedScore.totalScore,
          decision: practiceSlug === 'high-court-matters' ? 'NOINDEX' : 'MERGE',
          canonicalTargetRoute: `/practice/${practiceSlug}`,
          rationale:
            practiceSlug === 'high-court-matters'
              ? 'High Court Matters are restricted exclusively to Bombay High Court, Bench at Aurangabad; district doorway pages suppressed.'
              : 'Consultation & Opinions are handled via central office/written review without district-specific doorway pages.',
        });
      }
    }
  }

  // 2. City / Taluka-level (Practice x 39 Locations = 8 x 39 = 312 cells)
  for (const loc of locationRows) {
    const adv = getAdvocateForLocation(loc.slug, loc.districtId);
    for (const practiceSlug of PRACTICE_SLUGS) {
      const practiceTitle = practiceTitleMap.get(practiceSlug) ?? practiceSlug;
      if (isDistrictMatrixPracticeSlug(practiceSlug)) {
        const entry = getServiceLocationMatrixEntry('en', practiceSlug, loc.slug);
        const indexable = Boolean(entry?.isIndexable);
        const score = scoreRouteCategoryPriority({
          pageType: 'Service_x_Location',
          indexable,
        });
        matrix.push({
          level: 'City_Taluka',
          practiceSlug,
          practiceTitle,
          districtSlug: loc.districtId,
          districtName: loc.districtName.en,
          locationSlug: loc.slug,
          locationName: loc.name,
          candidateRoute: `/practice/${practiceSlug}/${loc.slug}`,
          actualFirmPractice: true,
          geographicRelevance: true,
          searchIntent: true,
          uniqueContentAvailable: indexable,
          forumRelevance: true,
          advocateId: adv.advocateId,
          advocateName: adv.name.en,
          contentQualityPass: indexable,
          priorityScore: score.totalScore,
          decision: indexable ? 'INDEX' : 'NOINDEX',
          canonicalTargetRoute: `/practice/${practiceSlug}/${loc.slug}`,
          rationale: indexable
            ? `Eligible Service x Location page covering ${loc.name} (${loc.districtName.en}) courts & statutory scope under ${adv.name.en}.`
            : 'Withheld due to content/verification gate.',
        });
      } else {
        const isHighCourt = practiceSlug === 'high-court-matters';
        const nonMatrixScore = computePagePriorityScore(
          {
            searchIntent: 7,
            geographicRelevance: 2,
            practiceRelevance: 9,
            contentOpportunity: 0,
            authorityOpportunity: 4,
            userValue: 4,
            aiGeoValue: 4,
          },
          isHighCourt ? 'NOINDEX' : 'MERGE'
        );
        matrix.push({
          level: 'City_Taluka',
          practiceSlug,
          practiceTitle,
          districtSlug: loc.districtId,
          districtName: loc.districtName.en,
          locationSlug: loc.slug,
          locationName: loc.name,
          candidateRoute: `/practice/${practiceSlug}/${loc.slug}`,
          actualFirmPractice: true,
          geographicRelevance: false,
          searchIntent: false,
          uniqueContentAvailable: false,
          forumRelevance: false,
          advocateId: isHighCourt ? 'adv-chandan-shirsath' : adv.advocateId,
          advocateName: isHighCourt ? 'Adv. Chandan D. Shirsath' : adv.name.en,
          contentQualityPass: false,
          priorityScore: nonMatrixScore.totalScore,
          decision: isHighCourt ? 'NOINDEX' : 'MERGE',
          canonicalTargetRoute: `/practice/${practiceSlug}`,
          rationale: isHighCourt
            ? 'Not eligible for taluka subpages; writ/bail/appeal proceedings belong solely to Bombay High Court, Bench at Aurangabad.'
            : 'Not eligible for taluka doorway generation; consolidated under central Legal Consultation & Opinions guide.',
        });
      }
    }
  }

  return matrix;
}
