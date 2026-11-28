import { describe, expect, it } from 'vitest';
import { practiceLocationEn, type PracticeLocationCopy } from '@/content/practice-location/en';
import { practiceLocationMr } from '@/content/practice-location/mr';
import type { AdvocateCoverage, MatrixAdvocateRecord } from '@/lib/advocate-directory';
import {
  evaluateDistrictIndexability,
  evaluatePracticeLocationIndexability,
  type PracticeLocationMatrixEntry,
} from '@/lib/indexation-validator';
import { getAllDistricts, type MatrixDistrictRecord } from '@/lib/location-directory';
import { getPracticeLocationEntry } from '@/lib/practice-directory';
import { buildPageMetadata } from '@/lib/seo';

function buildSubstantiveEnCopy(slug: string, locationName: string): PracticeLocationCopy {
  return {
    slug,
    eyebrow: `Criminal Law · ${locationName}, Maharashtra`,
    h1: `Criminal Lawyers in ${locationName}`,
    subtitle: `Shirsath & Associates — Criminal defence, bail applications, and trial representation in ${locationName}`,
    introParagraphs: [
      `Criminal law work coordinated in ${locationName} involves bail applications, remand hearings, and trial defence before competent courts under criminal procedure.`,
      `Matters in ${locationName} proceed strictly upon scrutiny of First Information Reports, charge sheets, witness records, and applicable statutory provisions.`,
    ],
    workHeading: `Scope of Work in ${locationName}`,
    workItems: [
      `Anticipatory and regular bail proceedings before ${locationName} courts.`,
      `Sessions and magisterial trial defence for offences under penal enactments in ${locationName}.`,
      `Criminal revisions, appeals, and Section 138 negotiable instruments defence.`,
    ],
    forumHeading: `Court Forum Context in ${locationName}`,
    forumParagraph: `Proceedings arising in ${locationName} advance through judicial magistrate cognizance, remand scrutiny, bail applications, and sessions trial schedules.`,
    recordsHeading: 'Records Reviewed',
    recordsItems: [
      `Certified FIR copies, remand applications, and charge sheets filed in ${locationName}.`,
      'Bail orders, panchnamas, and relevant statutory demand notices.',
    ],
    locationContextHeading: `${locationName} Jurisdiction`,
    locationContextParagraph: `Verified regional representation in ${locationName} is documented only upon confirmed advocate coverage and office verification.`,
    officeRelationNote: `Appointments and record review follow approved ${locationName} office particulars.`,
    seoTitle: `Criminal Lawyers in ${locationName} | Shirsath & Associates`,
    seoDescription: `Factual overview of criminal defence, bail proceedings, and statutory court representation coordinated in ${locationName}, Maharashtra.`,
  };
}

function buildSubstantiveMrCopy(slug: string, locationNameMr: string): PracticeLocationCopy {
  return {
    slug,
    eyebrow: `फौजदारी कायदा · ${locationNameMr}, महाराष्ट्र`,
    h1: `${locationNameMr} येथील फौजदारी विधी कार्यक्षेत्र`,
    subtitle: `शिरसाठ अँड असोसिएट्स — ${locationNameMr} येथे जामीन, फौजदारी खटले व प्रक्रियात्मक प्रतिनिधित्व`,
    introParagraphs: [
      `${locationNameMr} येथील फौजदारी विधी कामकाजामध्ये न्यायदंडाधिकारी व सत्र न्यायालयांतील जामीन अर्ज, रिमांड सुनावणी आणि बचाव कामकाजाचा समावेश होतो.`,
      `${locationNameMr} येथील प्रकरणांमध्ये प्रथम माहिती अहवाल (FIR), दोषारोपपत्र आणि संबंधित कायदेशीर तरतुदींची काटेकोर पडताळणी केली जाते.`,
    ],
    workHeading: `${locationNameMr} येथील कामाची व्याप्ती`,
    workItems: [
      `${locationNameMr} न्यायालयांमध्ये नियमित व अटकपूर्व जामीन अर्ज.`,
      `${locationNameMr} येथील फौजदारी खटल्यांमध्ये बचाव व तक्रार प्रतिनिधित्व.`,
      'कलम १३८ धनादेश अनादर प्रकरणे, पुनरीक्षण अर्ज आणि फौजदारी अपिले.',
    ],
    forumHeading: `${locationNameMr} न्यायालयीन संदर्भ`,
    forumParagraph: `${locationNameMr} येथील फौजदारी कार्यवाहीमध्ये रिमांड, जामीन सुनावणी, दोषारोप निश्चिती आणि अंतिम युक्तिवाद या टप्प्यांचा समावेश असतो.`,
    recordsHeading: 'तपासलेली कागदपत्रे',
    recordsItems: [
      `${locationNameMr} प्रकरणातील प्रथम माहिती अहवाल (FIR), रिमांड अर्ज व दोषारोपपत्र.`,
      'जामीन आदेश, पंचनामे आणि संबंधित वैधानिक नोटिसा.',
    ],
    locationContextHeading: `${locationNameMr} कार्यक्षेत्र`,
    locationContextParagraph: `${locationNameMr} येथील प्रमाणित विधी प्रतिनिधित्व कार्यालयाच्या अधिकृत पडताळणीवर आधारित असते.`,
    officeRelationNote: `कार्यालयीन भेटी ${locationNameMr} प्रमाणित तपशीलानुसार पार पाडल्या जातात.`,
    seoTitle: `${locationNameMr} फौजदारी कायदा कार्यक्षेत्र | शिरसाठ अँड असोसिएट्स`,
    seoDescription: `${locationNameMr}, महाराष्ट्र येथील फौजदारी खटले, जामीन अर्ज व कायदेशीर प्रतिनिधित्वाची वस्तुनिष्ठ माहिती.`,
  };
}

describe('US-02 Deterministic indexation gating and thin/doorway validation', () => {
  const advocatesById = new Map<string, MatrixAdvocateRecord>([
    [
      'adv-verified',
      { id: 'adv-verified', editorialStatus: 'published', approved: true, enrolmentStatus: 'verified' },
    ],
  ]);

  const activeDistrict: MatrixDistrictRecord = {
    slug: 'pune',
    editorialStatus: 'published',
    approved: true,
    talukas: ['pune', 'haveli'],
    activeTalukas: ['pune'],
  };

  const activeCoverages: AdvocateCoverage[] = [
    {
      advocateId: 'adv-verified',
      districtSlug: 'pune',
      citySlugs: ['pune'],
      practiceAreaSlugs: ['criminal-law', 'civil-law'],
      availabilityStatus: 'active',
      approved: true,
    },
  ];

  const baseEntry: PracticeLocationMatrixEntry = {
    slug: 'criminal-lawyers-in-pune',
    practiceAreaSlug: 'criminal-law',
    districtSlug: 'pune',
    locationSlug: 'pune',
    phase: 2,
    editorialStatus: 'published',
    approved: true,
  };

  it('tracks the exact 5-stage indexation state machine and blocks indexation if coverage is missing', () => {
    const enCopy = buildSubstantiveEnCopy('criminal-lawyers-in-pune', 'Pune');
    const mrCopy = buildSubstantiveMrCopy('criminal-lawyers-in-pune', 'पुणे');

    expect(
      evaluatePracticeLocationIndexability({
        record: { ...baseEntry, editorialStatus: 'draft', approved: false },
        districtRecord: activeDistrict,
        coverages: activeCoverages,
        advocatesById,
        enCopy,
        mrCopy,
      }).state
    ).toBe('DRAFT');

    expect(
      evaluatePracticeLocationIndexability({
        record: { ...baseEntry, editorialStatus: 'pending_review', approved: false },
        districtRecord: activeDistrict,
        coverages: activeCoverages,
        advocatesById,
        enCopy,
        mrCopy,
      }).state
    ).toBe('PENDING_REVIEW');

    expect(
      evaluatePracticeLocationIndexability({
        record: { ...baseEntry, editorialStatus: 'approved', approved: true },
        districtRecord: activeDistrict,
        coverages: activeCoverages,
        advocatesById,
        enCopy,
        mrCopy,
      }).state
    ).toBe('APPROVED');

    // Published + approved page WITHOUT verified coverage cannot become INDEXABLE
    const noCoverage = evaluatePracticeLocationIndexability({
      record: baseEntry,
      districtRecord: activeDistrict,
      coverages: [],
      advocatesById,
      enCopy,
      mrCopy,
    });
    expect(noCoverage.state).toBe('PUBLISHED');
    expect(noCoverage.indexable).toBe(false);
    expect(noCoverage.reasons).toContain('missing_verified_advocate_coverage');

    // Full pass upgrades Pune page seamlessly into INDEXABLE
    const activated = evaluatePracticeLocationIndexability({
      record: baseEntry,
      districtRecord: activeDistrict,
      coverages: activeCoverages,
      advocatesById,
      enCopy,
      mrCopy,
      peerEnCopies: Object.values(practiceLocationEn.pages),
      peerMrCopies: Object.values(practiceLocationMr.pages),
    });
    expect(activated.state).toBe('INDEXABLE');
    expect(activated.indexable).toBe(true);
    expect(activated.httpBehavior).toBe('200_INDEXABLE');
    expect(activated.availableLocales).toEqual(['en', 'mr']);
  });

  it('blocks thin content, duplicated doorway pages, and prohibited claims', () => {
    const validEn = buildSubstantiveEnCopy('criminal-lawyers-in-pune', 'Pune');
    const validMr = buildSubstantiveMrCopy('criminal-lawyers-in-pune', 'पुणे');

    // Thin page (< 50 words / < 3 items)
    const thinResult = evaluatePracticeLocationIndexability({
      record: baseEntry,
      districtRecord: activeDistrict,
      coverages: activeCoverages,
      advocatesById,
      enCopy: { ...validEn, introParagraphs: ['Short intro.'], workItems: ['Bail'], recordsItems: ['FIR'] },
      mrCopy: validMr,
    });
    expect(thinResult.indexable).toBe(false);
    expect(thinResult.reasons).toContain('thin_content');

    // Duplicated intro copied from existing published Dhule page
    const dhulePeer = practiceLocationEn.pages['criminal-lawyers-in-dhule'];
    const doorwayResult = evaluatePracticeLocationIndexability({
      record: baseEntry,
      districtRecord: activeDistrict,
      coverages: activeCoverages,
      advocatesById,
      enCopy: { ...validEn, introParagraphs: dhulePeer.introParagraphs },
      mrCopy: validMr,
      peerEnCopies: [dhulePeer],
    });
    expect(doorwayResult.indexable).toBe(false);
    expect(doorwayResult.reasons).toContain('duplicate_doorway_content');

    // Promotional / unverified claims rejected
    const claimResult = evaluatePracticeLocationIndexability({
      record: baseEntry,
      districtRecord: activeDistrict,
      coverages: activeCoverages,
      advocatesById,
      enCopy: {
        ...validEn,
        seoDescription: 'Trusted criminal law advocates delivering leading results in Pune District.',
      },
      mrCopy: validMr,
    });
    expect(claimResult.indexable).toBe(false);
    expect(claimResult.reasons).toContain('prohibited_claims');
  });

  it('prevents invalid hreflang references when alternate locale copy is missing', () => {
    const validEn = buildSubstantiveEnCopy('criminal-lawyers-in-pune', 'Pune');
    const missingMr = evaluatePracticeLocationIndexability({
      record: baseEntry,
      districtRecord: activeDistrict,
      coverages: activeCoverages,
      advocatesById,
      enCopy: validEn,
      mrCopy: null,
    });

    expect(missingMr.indexable).toBe(false);
    expect(missingMr.availableLocales).toEqual(['en']);

    const meta = buildPageMetadata({
      locale: 'en',
      subpath: 'criminal-lawyers-in-pune',
      title: validEn.seoTitle,
      description: validEn.seoDescription,
      noIndex: !missingMr.indexable,
      availableLocales: missingMr.availableLocales,
    });
    expect(meta.robots).toEqual({ index: false, follow: false });
    expect(meta.alternates?.languages).toEqual({
      'en-IN': expect.stringContaining('/criminal-lawyers-in-pune/'),
      'x-default': expect.stringContaining('/criminal-lawyers-in-pune/'),
    });
  });

  it('validates candidate planning inventories across Dhule (4), Nashik (15), Pune (14), and Nandurbar (6)', () => {
    const districts = getAllDistricts('en');
    const countsBySlug = Object.fromEntries(districts.map((d) => [d.slug, d.talukas.length]));
    expect(countsBySlug).toEqual({
      dhule: 4,
      nashik: 15,
      pune: 14,
      nandurbar: 6,
    });

    const dhuleCrim = getPracticeLocationEntry('en', 'criminal-lawyers-in-dhule');
    expect(dhuleCrim?.indexationState).toBe('INDEXABLE');
    expect(dhuleCrim?.httpBehavior).toBe('200_INDEXABLE');

    const puneCrim = getPracticeLocationEntry('en', 'criminal-lawyers-in-pune');
    expect(puneCrim?.indexationState).toBe('INDEXABLE');
    expect(puneCrim?.httpBehavior).toBe('200_INDEXABLE');

    const sakriNonExistent = getPracticeLocationEntry('en', 'criminal-lawyers-in-sakri');
    expect(sakriNonExistent).toBeUndefined();

    // District gate returns INDEXABLE only when active locations + approved coverage exist
    expect(
      evaluateDistrictIndexability({
        district: activeDistrict,
        coverages: activeCoverages,
        advocatesById,
      }).state
    ).toBe('INDEXABLE');

    expect(
      evaluateDistrictIndexability({
        district: { ...activeDistrict, activeTalukas: [] },
        coverages: activeCoverages,
        advocatesById,
      }).indexable
    ).toBe(false);
  });
});
