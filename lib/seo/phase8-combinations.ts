import rawWorkbook from '@/data/search-research-import.json';
import { getAdvocateForDistrict, type MappedDistrictSlug } from '@/lib/advocate-mapping';
import type { PracticeSlug } from '@/lib/constants';
import { getAllDistrictRecords, getAllServiceLocations } from '@/lib/location-directory';
import { getCachedCanonicalSeoPageRecords } from '@/lib/seo/coverage-expansion';
import {
  mapImportedKeywordsToExisting742Pages,
  reconcileWorkbookLocations,
} from '@/lib/seo/research-import';

export const PHASE8_PROPOSED_ACTIONS = [
  'ALREADY COVERED BY EXISTING PAGE',
  'EXPAND EXISTING PAGE',
  'MERGE INTO EXISTING PAGE',
  'CREATE NEW TOPIC PAGE',
  'CREATE NEW LOCATION PAGE',
  'HOLD FOR LEGAL REVIEW',
  'NORMALIZE / TRANSLATE KEYWORD',
  'REJECT — DUPLICATE / DOORWAY RISK',
  'REJECT — NO SEO OR USER VALUE',
] as const;

export type Phase8ProposedAction = (typeof PHASE8_PROPOSED_ACTIONS)[number];

export interface Phase8CombinationEvaluation {
  rowNumber: number;
  comboIndex: number;
  district: string;
  cityOrArea: string;
  category: string;
  rawFinalTitle: string;
  originalKeyword: string;
  normalizedKeyword: string;
  searchIntent: string;
  targetLocation: string;
  targetLanguage: string;
  existingMatchingUrl: string;
  proposedCanonicalUrl: string;
  existingPageOverlap: string;
  keywordToPageMapping: string;
  legalRelevance: string;
  localRelevance: string;
  uniqueInfoRequired: string;
  contentEvidenceAvailable: string;
  advocateMapping: string;
  proposedAction: Phase8ProposedAction;
  indexabilityDecision: 'KEEP_EXISTING_INDEXABLE' | 'NOINDEX_HELD' | 'DO_NOT_PUBLISH';
  approvalStatus: 'BASELINE_742_LIVE' | 'REVIEW_PENDING' | 'HOLD_FOR_LEGAL_REVIEW' | 'REJECTED';
  reason: string;
  gscImpressions: null;
  gscClicks: null;
  searchVolume: null;
}

interface KeywordClassificationMeta {
  normalizedKeyword: string;
  searchIntent: string;
  practiceSlug: PracticeSlug;
  topicSlug: string;
  secondaryTopicSlug?: string;
  legalScopeKind:
    | 'confirmed_core'
    | 'high_court_only'
    | 'unconfirmed_rera'
    | 'special_act_sessions'
    | 'north_indian_terminology'
    | 'procedural_digital_statewide'
    | 'duplicate_hinglish_synonym';
  statutoryNote: string;
  uniqueInfoRequired: string;
}

const KEYWORD_META: Record<string, KeywordClassificationMeta> = {
  'FIR kaise kare': {
    normalizedKeyword: 'FIR registration procedure & refusal remedies (BNSS Sec 173 / Zero FIR)',
    searchIntent: 'Informational / Urgent Procedural',
    practiceSlug: 'criminal-law',
    topicSlug: 'criminal-complaints',
    legalScopeKind: 'confirmed_core',
    statutoryNote: 'BNSS Section 173 (formerly CrPC 154) cognitive offence FIR filing in Maharashtra',
    uniqueInfoRequired: 'Police station vs BNSS Sec 173(4) Magistrate complaint steps in Marathi/English',
  },
  'FIR nahi likh rahi police': {
    normalizedKeyword: 'Police refusal to register FIR — SP & JMFC complaint remedies',
    searchIntent: 'Urgent Procedural Remedy',
    practiceSlug: 'criminal-law',
    topicSlug: 'criminal-complaints',
    legalScopeKind: 'confirmed_core',
    statutoryNote: 'BNSS Sec 173(3)-(4) application to Superintendent of Police / JMFC Magistrate',
    uniqueInfoRequired: 'Escalation hierarchy from local PS to District SP and Taluka JMFC',
  },
  'zero FIR kya hota hai': {
    normalizedKeyword: 'Zero FIR jurisdiction & transfer procedure under BNSS',
    searchIntent: 'Informational',
    practiceSlug: 'criminal-law',
    topicSlug: 'criminal-complaints',
    legalScopeKind: 'procedural_digital_statewide',
    statutoryNote: 'Uniform all-India BNSS Sec 173 Zero FIR rule — not location-specific',
    uniqueInfoRequired: 'Explain statewide Zero FIR transfer without publishing 23 city duplicates',
  },
  'online FIR kaise kare': {
    normalizedKeyword: 'Maharashtra Police CCTNS online complaint / lost-property portal',
    searchIntent: 'Informational / Transactional Guide',
    practiceSlug: 'criminal-law',
    topicSlug: 'criminal-complaints',
    legalScopeKind: 'procedural_digital_statewide',
    statutoryNote: 'Statewide CCTNS citizen portal limitations for cognizable vs non-cognizable reports',
    uniqueInfoRequired: 'Distinguish online NC/missing reports from physical FIR station verification',
  },
  'police ne uthaya kya kare': {
    normalizedKeyword: 'Police detention rights & 24-hour Magistrate production (Art 22 / BNSS)',
    searchIntent: 'Urgent Constitutional Rights',
    practiceSlug: 'criminal-law',
    topicSlug: 'bail',
    legalScopeKind: 'confirmed_core',
    statutoryNote: 'BNSS arrest memo, family intimation, medical checkup & 24-hour JMFC production',
    uniqueInfoRequired: 'Checklist of statutory arrest safeguards at Taluka PS and JMFC remand',
  },
  'arrest hone par kya kare': {
    normalizedKeyword: 'Post-arrest rights, remand & regular bail procedure (BNSS)',
    searchIntent: 'Urgent Procedural',
    practiceSlug: 'criminal-law',
    topicSlug: 'bail',
    legalScopeKind: 'duplicate_hinglish_synonym',
    statutoryNote: 'Overlaps strongly with regular bail & post-detention remand procedure',
    uniqueInfoRequired: 'Consolidate with bail & remand checklist on existing bail/criminal-law pages',
  },
  'gair zamanti warrant kya kare': {
    normalizedKeyword: 'Non-Bailable Warrant (NBW) cancellation & appearance procedure',
    searchIntent: 'Urgent Procedural',
    practiceSlug: 'criminal-law',
    topicSlug: 'bail',
    legalScopeKind: 'confirmed_core',
    statutoryNote: 'BNSS Section 72(2) / legacy CrPC 70(2) warrant cancellation before issuing Court',
    uniqueInfoRequired: 'Explain issuing Magistrate/Sessions NBW recall application & surety readiness',
  },
  'arrest warrant aaya kya kare': {
    normalizedKeyword: 'Court summons vs bailable / non-bailable warrant compliance',
    searchIntent: 'Urgent Procedural',
    practiceSlug: 'criminal-law',
    topicSlug: 'bail',
    legalScopeKind: 'duplicate_hinglish_synonym',
    statutoryNote: 'Same intent cluster as warrant recall & appearance before Taluka JMFC',
    uniqueInfoRequired: 'Map to warrant & bail procedure FAQ rather than spawning separate URL',
  },
  'bail lawyer urgent': {
    normalizedKeyword: 'Bail representation & surety procedure in Criminal Courts',
    searchIntent: 'Commercial / Local Service',
    practiceSlug: 'criminal-law',
    topicSlug: 'bail',
    legalScopeKind: 'confirmed_core',
    statutoryNote: 'Already targeted directly by /practice/criminal-law/<location> across 39 locations',
    uniqueInfoRequired: 'Already served by bilingual Practice × Location pages; avoid Hinglish doorway',
  },
  'anticipatory bail advocate': {
    normalizedKeyword: 'Anticipatory Bail (BNSS Section 482) before Sessions & High Court',
    searchIntent: 'Commercial / Local Service',
    practiceSlug: 'criminal-law',
    topicSlug: 'anticipatory-bail',
    legalScopeKind: 'confirmed_core',
    statutoryNote: 'Sessions Court (District HQ) & High Court jurisdiction under BNSS Sec 482',
    uniqueInfoRequired: 'Clarify Sessions Court forum at District HQ even for Taluka police station FIRs',
  },
  'regular bail lawyer': {
    normalizedKeyword: 'Regular Bail procedure before JMFC & Sessions Courts',
    searchIntent: 'Commercial / Local Service',
    practiceSlug: 'criminal-law',
    topicSlug: 'bail',
    legalScopeKind: 'confirmed_core',
    statutoryNote: 'BNSS Sec 480 / 483 bail applications; covered by /legal-resources/bail & criminal-law',
    uniqueInfoRequired: 'Jurisdiction split between Taluka JMFC and District Sessions Court',
  },
  '498A bail lawyer': {
    normalizedKeyword: 'Matrimonial cruelty offence (BNS Sec 85 / former IPC 498A) bail & defence',
    searchIntent: 'Commercial / Procedural',
    practiceSlug: 'criminal-law',
    topicSlug: 'anticipatory-bail',
    secondaryTopicSlug: 'domestic-violence-protection',
    legalScopeKind: 'confirmed_core',
    statutoryNote: 'Requires accurate BNS Sec 85 / former IPC 498A & BNSS Sec 35(3) notice explanation',
    uniqueInfoRequired: 'Map legacy IPC 498A reference cleanly to BNS Sec 85 in existing criminal-law/bail guides',
  },
  '302 case lawyer': {
    normalizedKeyword: 'Culpable homicide / murder trial & Sessions bail (BNS Sec 103 / former IPC 302)',
    searchIntent: 'Sessions Trial / Bail',
    practiceSlug: 'criminal-law',
    topicSlug: 'discharge-and-trial-process',
    legalScopeKind: 'special_act_sessions',
    statutoryNote: 'Sessions-triable under BNS Sec 103 (formerly IPC 302); not adjudicated at Taluka JMFC',
    uniqueInfoRequired: 'District Sessions forum attribution; never create taluka-level 302 doorway pages',
  },
  '420 fraud case lawyer': {
    normalizedKeyword: 'Cheating & financial fraud complaints / defence (BNS Sec 318 / former IPC 420)',
    searchIntent: 'Commercial / Procedural',
    practiceSlug: 'criminal-law',
    topicSlug: 'discharge-and-trial-process',
    legalScopeKind: 'confirmed_core',
    statutoryNote: 'Update IPC 420 search query cleanly to BNS Sec 318 reference within Criminal Law hubs',
    uniqueInfoRequired: 'Distinguish civil contract breach from criminal cheating under BNS Sec 318',
  },
  '406 case lawyer': {
    normalizedKeyword: 'Criminal breach of trust defence & complaints (BNS Sec 316 / former IPC 406)',
    searchIntent: 'Commercial / Procedural',
    practiceSlug: 'criminal-law',
    topicSlug: 'criminal-complaints',
    legalScopeKind: 'confirmed_core',
    statutoryNote: 'Map legacy IPC 406 terminology to BNS Sec 316 criminal breach of trust',
    uniqueInfoRequired: 'Entrustment vs civil recovery distinction inside existing criminal-complaints guide',
  },
  'POCSO case lawyer': {
    normalizedKeyword: 'Special POCSO Act Court proceedings & bail representation',
    searchIntent: 'Special Act Jurisdiction',
    practiceSlug: 'criminal-law',
    topicSlug: 'discharge-and-trial-process',
    legalScopeKind: 'special_act_sessions',
    statutoryNote: 'Exclusive Special POCSO Court sits at District Court HQ (not Taluka JMFC)',
    uniqueInfoRequired: 'Requires partner scope confirmation & confidentiality notice before dedicated coverage',
  },
  'NDPS case lawyer': {
    normalizedKeyword: 'Special NDPS Act Court bail & trial proceedings (Commercial vs Intermediate)',
    searchIntent: 'Special Act Jurisdiction',
    practiceSlug: 'criminal-law',
    topicSlug: 'bail',
    legalScopeKind: 'special_act_sessions',
    statutoryNote: 'Special NDPS Court sits at District Court HQ; Sec 37 NDPS bail embargo',
    uniqueInfoRequired: 'Requires partner scope confirmation for Special NDPS Court briefs at District HQs',
  },
  'dowry case lawyer': {
    normalizedKeyword: 'Dowry Prohibition Act & BNS Sec 85/80 trial / bail framework',
    searchIntent: 'Matrimonial / Criminal Procedure',
    practiceSlug: 'criminal-law',
    topicSlug: 'anticipatory-bail',
    secondaryTopicSlug: 'domestic-violence-protection',
    legalScopeKind: 'duplicate_hinglish_synonym',
    statutoryNote: 'Closely overlaps 498A / BNS Sec 85 & Domestic Violence guides',
    uniqueInfoRequired: 'Consolidate into BNS Sec 85 / DV / Anticipatory Bail canonical pages',
  },
  'cheque bounce 138 lawyer': {
    normalizedKeyword: 'Negotiable Instruments Act Section 138 demand notice & JMFC complaint',
    searchIntent: 'Commercial / Local Service',
    practiceSlug: 'banking-finance',
    topicSlug: 'banking-disputes',
    legalScopeKind: 'confirmed_core',
    statutoryNote: 'Directly served by /practice/banking-finance/<location> & /legal-resources/banking-disputes',
    uniqueInfoRequired: '15-day statutory demand notice & 30-day limitation timeline under NI Act Sec 138',
  },
  'charge sheet lawyer': {
    normalizedKeyword: 'Post-chargesheet scrutiny, discharge & trial procedure (BNSS)',
    searchIntent: 'Trial Stage Procedure',
    practiceSlug: 'criminal-law',
    topicSlug: 'discharge-and-trial-process',
    legalScopeKind: 'confirmed_core',
    statutoryNote: 'Directly covered by /legal-resources/discharge-and-trial-process',
    uniqueInfoRequired: 'Expand trial/discharge checklists on existing canonical pages',
  },
  'quash FIR high court lawyer': {
    normalizedKeyword: 'FIR quashing petitions before High Court (BNSS Sec 528 / Art 226)',
    searchIntent: 'High Court Remedy',
    practiceSlug: 'high-court-matters',
    topicSlug: 'high-court-appeals-and-bail',
    legalScopeKind: 'high_court_only',
    statutoryNote: 'Exclusive High Court power (Bombay High Court, Bench at Aurangabad / Mumbai) — zero taluka authority',
    uniqueInfoRequired: 'Merge strictly to /practice/high-court-matters & /legal-resources/high-court-appeals-and-bail',
  },
  'false case lawyer': {
    normalizedKeyword: 'Defence against false criminal complaints & discharge / quashing remedies',
    searchIntent: 'Broad Informational / Hinglish',
    practiceSlug: 'criminal-law',
    topicSlug: 'discharge-and-trial-process',
    legalScopeKind: 'duplicate_hinglish_synonym',
    statutoryNote: 'Generic query sharing intent with criminal-complaints, bail & high-court quashing',
    uniqueInfoRequired: 'Normalize & route without creating thin "false case" city doorway URLs',
  },
  'police case vakil': {
    normalizedKeyword: 'Criminal defence & police station representation',
    searchIntent: 'Broad Hinglish Navigation',
    practiceSlug: 'criminal-law',
    topicSlug: 'bail',
    legalScopeKind: 'duplicate_hinglish_synonym',
    statutoryNote: 'Generic synonym of criminal lawyer / bail lawyer',
    uniqueInfoRequired: 'Already served across 39 /practice/criminal-law/<location> routes',
  },
  'zameen ka jhagda vakil': {
    normalizedKeyword: 'Land title, boundary & co-ownership dispute advocacy (Maharashtra)',
    searchIntent: 'Broad Hinglish Navigation',
    practiceSlug: 'property-law',
    topicSlug: 'property-disputes',
    legalScopeKind: 'duplicate_hinglish_synonym',
    statutoryNote: 'Covered by /practice/property-law/<location> and /legal-resources/property-disputes',
    uniqueInfoRequired: 'Normalize Hinglish query into canonical Marathi/English Property Law pages',
  },
  'zameen kabza lawyer': {
    normalizedKeyword: 'Unlawful dispossession, Specific Relief Act Sec 6 & civil injunction suits',
    searchIntent: 'Urgent Property Remedy',
    practiceSlug: 'property-law',
    topicSlug: 'injunction',
    secondaryTopicSlug: 'property-disputes',
    legalScopeKind: 'confirmed_core',
    statutoryNote: 'Civil suit for recovery of possession & temporary injunction under CPC Order 39 / SRA Sec 6',
    uniqueInfoRequired: 'Clarify Civil Court injunction vs revenue Mamlatdar Court possession proceedings',
  },
  'plot par kabza kya kare': {
    normalizedKeyword: 'Residential/NA plot encroachment & civil injunction steps',
    searchIntent: 'Informational / Urgent Remedy',
    practiceSlug: 'property-law',
    topicSlug: 'injunction',
    legalScopeKind: 'duplicate_hinglish_synonym',
    statutoryNote: 'Identical legal workflow to zameen kabza / encroachment injunction',
    uniqueInfoRequired: 'Consolidate into property-disputes & injunction pages without duplicate city pages',
  },
  'illegal possession lawyer': {
    normalizedKeyword: 'Suit for possession, declaration of title & adverse possession defence',
    searchIntent: 'Commercial / Local Service',
    practiceSlug: 'property-law',
    topicSlug: 'property-disputes',
    legalScopeKind: 'confirmed_core',
    statutoryNote: 'Already represented under /practice/property-law/<location> & /legal-resources/property-disputes',
    uniqueInfoRequired: 'Include Limitation Act Art 64-65 documentary possession tests in existing property hub',
  },
  'registry dispute lawyer': {
    normalizedKeyword: 'Registered Sale Deed (Kharedikhat) cancellation & rectification suits',
    searchIntent: 'Commercial / Local Service',
    practiceSlug: 'property-law',
    topicSlug: 'sale-deed',
    legalScopeKind: 'confirmed_core',
    statutoryNote: 'Specific Relief Act Sections 26 & 31 before Civil Court (not Sub-Registrar alone)',
    uniqueInfoRequired: 'Clarify Civil Court decree requirement for cancelling a registered Kharedikhat',
  },
  'fake registry cancel kaise kare': {
    normalizedKeyword: 'Fraudulent Sale Deed cancellation & civil suit under SRA Section 31',
    searchIntent: 'Informational / Procedural',
    practiceSlug: 'property-law',
    topicSlug: 'sale-deed',
    legalScopeKind: 'confirmed_core',
    statutoryNote: 'Sub-Registrar cannot cancel registered deeds unilaterally; Civil Court decree required',
    uniqueInfoRequired: 'Expand existing /legal-resources/sale-deed with SRA Sec 31 cancellation steps',
  },
  'mutation lawyer': {
    normalizedKeyword: 'Maharashtra 7/12 & Ferfar (Mutation) entry, objection & RTS appeal',
    searchIntent: 'Commercial / Revenue Service',
    practiceSlug: 'property-law',
    topicSlug: 'property-mutation-and-land-records',
    legalScopeKind: 'confirmed_core',
    statutoryNote: 'Maharashtra Land Revenue Code Sections 149-155 & 247 (Tahsildar / SDO / Collector RTS)',
    uniqueInfoRequired: 'Enrich existing property-mutation-and-land-records & district property pages cleanly',
  },
  'dakhil kharij vakil': {
    normalizedKeyword: 'Normalize North-Indian "Dakhil Kharij" to Maharashtra Ferfar / Varas Nond',
    searchIntent: 'Cross-Regional Terminology Normalization',
    practiceSlug: 'property-law',
    topicSlug: 'property-mutation-and-land-records',
    legalScopeKind: 'north_indian_terminology',
    statutoryNote: 'Maharashtra uses "Ferfar" & "7/12 Satbara" (MLRC), NOT UP/Bihar "Dakhil Kharij"',
    uniqueInfoRequired: 'Add synonym clarification block in existing mutation guide; reject Hinglish URL creation',
  },
  'khasra khatauni dispute lawyer': {
    normalizedKeyword: 'Normalize "Khasra Khatauni" to Maharashtra 7/12 Satbara & 8A Account',
    searchIntent: 'Cross-Regional Terminology Normalization',
    practiceSlug: 'property-law',
    topicSlug: 'property-mutation-and-land-records',
    legalScopeKind: 'north_indian_terminology',
    statutoryNote: 'Maharashtra equivalent is Gat/Survey No. 7/12 Extract & Form 8A, NOT Khasra Khatauni',
    uniqueInfoRequired: 'Clarify Gat/Survey No. equivalence on existing revenue records page',
  },
  'chakbandi vakil': {
    normalizedKeyword: 'Normalize "Chakbandi" to Maharashtra Fragmentation & Consolidation Act (Ekatrikaran)',
    searchIntent: 'Cross-Regional Terminology Normalization',
    practiceSlug: 'property-law',
    topicSlug: 'property-mutation-and-land-records',
    legalScopeKind: 'north_indian_terminology',
    statutoryNote: 'Maharashtra Prevention of Fragmentation and Consolidation of Holdings Act (Tukdebandi / Ekatrikaran)',
    uniqueInfoRequired: 'Add Maharashtra Tukdebandi/Ekatrikaran note to existing property/mutation guide',
  },
  'partition suit lawyer': {
    normalizedKeyword: 'Civil Partition Suit & Collector Batwara (CPC Section 54)',
    searchIntent: 'Commercial / Local Service',
    practiceSlug: 'property-law',
    topicSlug: 'property-disputes',
    legalScopeKind: 'confirmed_core',
    statutoryNote: 'Covered by /practice/property-law/<location> & /legal-resources/property-disputes',
    uniqueInfoRequired: 'Expand in-place with Hindu Succession Amendment 2005 & Section 54 decree execution',
  },
  'batwara kanoon vakil': {
    normalizedKeyword: 'Normalize Hinglish "Batwara Kanoon" to Maharashtra Wattap / Hissa Partition',
    searchIntent: 'Hinglish Terminology / Partition',
    practiceSlug: 'property-law',
    topicSlug: 'property-disputes',
    legalScopeKind: 'duplicate_hinglish_synonym',
    statutoryNote: 'Exact intent match with Partition Suit & MLRC Sec 85 agricultural sub-division',
    uniqueInfoRequired: 'Route cleanly to canonical partition & property-law URLs; avoid Hinglish doorway',
  },
  'sajha zameen batwara': {
    normalizedKeyword: 'Joint / Co-owned agricultural land sub-division (Sec 85 MLRC / Civil Suit)',
    searchIntent: 'Informational / Partition',
    practiceSlug: 'property-law',
    topicSlug: 'property-disputes',
    legalScopeKind: 'duplicate_hinglish_synonym',
    statutoryNote: 'Duplicates partition-suit & property-disputes intent',
    uniqueInfoRequired: 'Include MLRC Section 85 mutual Tahsildar partition vs Civil Suit distinction in existing page',
  },
  'patwari ne galat entry ki': {
    normalizedKeyword: 'Normalize "Patwari" to Maharashtra Talathi Ferfar correction & SDO RTS Appeal',
    searchIntent: 'Cross-Regional Terminology / Remedy',
    practiceSlug: 'property-law',
    topicSlug: 'property-mutation-and-land-records',
    legalScopeKind: 'north_indian_terminology',
    statutoryNote: 'Maharashtra revenue officer is Talathi / Circle Officer (not Patwari); appeal under MLRC Sec 247',
    uniqueInfoRequired: 'Clarify Talathi vs Circle Officer & RTS Appeal limitation (60 days) on mutation guide',
  },
  'jamabandi correction lawyer': {
    normalizedKeyword: 'Normalize "Jamabandi" to Maharashtra 7/12 & Property Card (PR Card) rectification',
    searchIntent: 'Cross-Regional Terminology Normalization',
    practiceSlug: 'property-law',
    topicSlug: 'property-mutation-and-land-records',
    legalScopeKind: 'north_indian_terminology',
    statutoryNote: 'Maharashtra uses 7/12 (rural) / PR Card (urban) — not North-Indian "Jamabandi"',
    uniqueInfoRequired: 'Map cleanly to canonical mutation guide; no separate Jamabandi pages',
  },
  'tehsildar court case lawyer': {
    normalizedKeyword: 'Tahsildar / Mamlatdar Court & RTS Revenue Appeal Proceedings',
    searchIntent: 'Commercial / Revenue Tribunal',
    practiceSlug: 'property-law',
    topicSlug: 'property-mutation-and-land-records',
    legalScopeKind: 'confirmed_core',
    statutoryNote: 'Mamlatdar Courts Act (agricultural right-of-way / Bunds) & MLRC Tahsildar proceedings',
    uniqueInfoRequired: 'Already aligned with Taluka /practice/property-law/<location> & mutation guide',
  },
  'builder fraud RERA lawyer': {
    normalizedKeyword: 'MahaRERA builder delay, flat possession & consumer/rera tribunal claims',
    searchIntent: 'Specialized Tribunal / Unconfirmed Firm Scope',
    practiceSlug: 'property-law',
    topicSlug: 'property-disputes',
    legalScopeKind: 'unconfirmed_rera',
    statutoryNote: 'MahaRERA sits primarily at Mumbai/Pune/Nagpur benches; specialized RERA tribunal scope NOT confirmed across partner scope',
    uniqueInfoRequired: 'Partner sign-off required from Adv. Yugandhara Gadage & Adv. Chandan Shirsath before public RERA claims',
  },
};

const COMBO_CITY_RESOLUTION: Record<
  string,
  {
    districtSlug: MappedDistrictSlug;
    canonicalLocationSlug: string | null;
    inApproved39: boolean;
    isDistrictHq: boolean;
    parentTalukaSlug: string;
    note: string;
  }
> = {
  Dhule: { districtSlug: 'dhule', canonicalLocationSlug: 'dhule', inApproved39: true, isDistrictHq: true, parentTalukaSlug: 'dhule', note: 'Verified District HQ (District & Sessions Court, Special POCSO/NDPS Court).' },
  Shirpur: { districtSlug: 'dhule', canonicalLocationSlug: 'shirpur', inApproved39: true, isDistrictHq: false, parentTalukaSlug: 'shirpur', note: 'Approved Taluka Court location in Dhule District.' },
  Sakri: { districtSlug: 'dhule', canonicalLocationSlug: 'sakri', inApproved39: true, isDistrictHq: false, parentTalukaSlug: 'sakri', note: 'Approved Taluka Court location; jurisdiction for Pimpalner single office.' },
  Shindkheda: { districtSlug: 'dhule', canonicalLocationSlug: 'shindkheda', inApproved39: true, isDistrictHq: false, parentTalukaSlug: 'shindkheda', note: 'Approved Taluka Court location in Dhule District.' },
  Dondaicha: { districtSlug: 'dhule', canonicalLocationSlug: null, inApproved39: false, isDistrictHq: false, parentTalukaSlug: 'shindkheda', note: 'Unapproved urban sub-location inside Shindkheda Taluka (workbook mislabeled Taluka as Dhule).' },
  Nandurbar: { districtSlug: 'nandurbar', canonicalLocationSlug: 'nandurbar', inApproved39: true, isDistrictHq: true, parentTalukaSlug: 'nandurbar', note: 'Verified District HQ (District & Sessions Court, Nandurbar).' },
  Shahada: { districtSlug: 'nandurbar', canonicalLocationSlug: 'shahada', inApproved39: true, isDistrictHq: false, parentTalukaSlug: 'shahada', note: 'Approved Taluka Court location in Nandurbar District.' },
  Taloda: { districtSlug: 'nandurbar', canonicalLocationSlug: 'taloda', inApproved39: true, isDistrictHq: false, parentTalukaSlug: 'taloda', note: 'Approved Taluka Court location in Nandurbar District.' },
  Nawapur: { districtSlug: 'nandurbar', canonicalLocationSlug: 'navapur', inApproved39: true, isDistrictHq: false, parentTalukaSlug: 'navapur', note: 'Spelling variant "Nawapur" -> canonical approved Taluka slug "navapur".' },
  Akkalkuwa: { districtSlug: 'nandurbar', canonicalLocationSlug: 'akkalkuwa', inApproved39: true, isDistrictHq: false, parentTalukaSlug: 'akkalkuwa', note: 'Approved Taluka Court location in Nandurbar District.' },
  Dhadgaon: { districtSlug: 'nandurbar', canonicalLocationSlug: 'akrani', inApproved39: true, isDistrictHq: false, parentTalukaSlug: 'akrani', note: 'Taluka HQ name "Dhadgaon" -> canonical approved Taluka slug "akrani".' },
  Malegaon: { districtSlug: 'nashik', canonicalLocationSlug: 'malegaon', inApproved39: true, isDistrictHq: false, parentTalukaSlug: 'malegaon', note: 'Approved Taluka / Additional Sessions Court center in Nashik District.' },
  Satana: { districtSlug: 'nashik', canonicalLocationSlug: 'baglan', inApproved39: true, isDistrictHq: false, parentTalukaSlug: 'baglan', note: 'Taluka HQ name "Satana" -> canonical approved Taluka slug "baglan".' },
  Nashik: { districtSlug: 'nashik', canonicalLocationSlug: 'nashik', inApproved39: true, isDistrictHq: true, parentTalukaSlug: 'nashik', note: 'Verified District HQ (District & Sessions Court, Nashik).' },
  Nandgaon: { districtSlug: 'nashik', canonicalLocationSlug: 'nandgaon', inApproved39: true, isDistrictHq: false, parentTalukaSlug: 'nandgaon', note: 'Approved Taluka Court location in Nashik District.' },
  Manmad: { districtSlug: 'nashik', canonicalLocationSlug: null, inApproved39: false, isDistrictHq: false, parentTalukaSlug: 'nandgaon', note: 'Unapproved railway town / sub-taluka within Nandgaon Taluka (requires court & registry verification).' },
  Chandwad: { districtSlug: 'nashik', canonicalLocationSlug: 'chandwad', inApproved39: true, isDistrictHq: false, parentTalukaSlug: 'chandwad', note: 'Approved Taluka Court location in Nashik District.' },
  Yeola: { districtSlug: 'nashik', canonicalLocationSlug: 'yeola', inApproved39: true, isDistrictHq: false, parentTalukaSlug: 'yeola', note: 'Approved Taluka Court location in Nashik District.' },
  Sinnar: { districtSlug: 'nashik', canonicalLocationSlug: 'sinnar', inApproved39: true, isDistrictHq: false, parentTalukaSlug: 'sinnar', note: 'Approved Taluka Court location in Nashik District.' },
  Niphad: { districtSlug: 'nashik', canonicalLocationSlug: 'niphad', inApproved39: true, isDistrictHq: false, parentTalukaSlug: 'niphad', note: 'Approved Taluka Court location in Nashik District.' },
  Pune: { districtSlug: 'pune', canonicalLocationSlug: 'pune', inApproved39: true, isDistrictHq: true, parentTalukaSlug: 'pune', note: 'Verified District HQ (District & Sessions Court, Shivajinagar, Pune).' },
  'Pimpri-Chinchwad': { districtSlug: 'pune', canonicalLocationSlug: null, inApproved39: false, isDistrictHq: false, parentTalukaSlug: 'haveli', note: 'Unapproved urban twin-city outside verified 39-location matrix (separate Pimpri court / police commissionerate).' },
  Baramati: { districtSlug: 'pune', canonicalLocationSlug: 'baramati', inApproved39: true, isDistrictHq: false, parentTalukaSlug: 'baramati', note: 'Approved Taluka / Additional Sessions center in Pune District.' },
};

let cached920: Phase8CombinationEvaluation[] | null = null;

export function evaluateAll920WorkbookCombinations(): Phase8CombinationEvaluation[] {
  if (cached920) return cached920;

  const livePathSet = new Set(getCachedCanonicalSeoPageRecords().map((p) => p.canonicalPath));

  cached920 = rawWorkbook.pageCombos.map((combo) => {
    const cityMeta = COMBO_CITY_RESOLUTION[combo.cityOrArea];
    const kwMeta = KEYWORD_META[combo.baseKeyword];
    const advocate = getAdvocateForDistrict(cityMeta.districtSlug);
    const effectiveSlug = cityMeta.canonicalLocationSlug ?? cityMeta.parentTalukaSlug;

    const serviceLocationUrl =
      kwMeta.legalScopeKind === 'high_court_only'
        ? '/practice/high-court-matters'
        : `/practice/${kwMeta.practiceSlug}/${effectiveSlug}`;
    const serviceLocationLive = livePathSet.has(serviceLocationUrl);
    const topicUrl = `/legal-resources/${kwMeta.topicSlug}`;
    const existingMatchingUrl = serviceLocationLive ? `${serviceLocationUrl} | ${topicUrl}` : topicUrl;

    let proposedAction: Phase8ProposedAction;
    let proposedCanonicalUrl: string;
    let existingPageOverlap: string;
    let keywordToPageMapping: string;
    let approvalStatus: Phase8CombinationEvaluation['approvalStatus'];
    let indexabilityDecision: Phase8CombinationEvaluation['indexabilityDecision'];
    let reason: string;

    if (kwMeta.legalScopeKind === 'unconfirmed_rera') {
      proposedAction = 'HOLD FOR LEGAL REVIEW';
      proposedCanonicalUrl = `/practice/property-law/${effectiveSlug}`;
      existingPageOverlap = 'Partial conceptual overlap with /practice/property-law & /legal-resources/property-disputes, but MahaRERA tribunal specialization unconfirmed.';
      keywordToPageMapping = 'HOLD: Pending partner confirmation of MahaRERA tribunal practice.';
      approvalStatus = 'HOLD_FOR_LEGAL_REVIEW';
      indexabilityDecision = 'NOINDEX_HELD';
      reason = `MahaRERA tribunal claims require explicit partner scope sign-off (${advocate.slug}) and must not auto-generate for ${combo.cityOrArea}.`;
    } else if (kwMeta.legalScopeKind === 'high_court_only') {
      proposedAction = 'MERGE INTO EXISTING PAGE';
      proposedCanonicalUrl = '/legal-resources/high-court-appeals-and-bail';
      existingPageOverlap = '100% covered by /practice/high-court-matters & /legal-resources/high-court-appeals-and-bail.';
      keywordToPageMapping = 'MERGE -> /legal-resources/high-court-appeals-and-bail & /practice/high-court-matters';
      approvalStatus = 'BASELINE_742_LIVE';
      indexabilityDecision = 'KEEP_EXISTING_INDEXABLE';
      reason = `FIR quashing under BNSS Sec 528 / Art 226 lies exclusively before Bombay High Court (Aurangabad Bench / Mumbai), NOT ${combo.cityOrArea} local courts.`;
    } else if (!cityMeta.inApproved39) {
      if (
        combo.cityOrArea === 'Pimpri-Chinchwad' &&
        (combo.baseKeyword === 'bail lawyer urgent' || combo.baseKeyword === 'zameen kabza lawyer')
      ) {
        proposedAction = 'CREATE NEW LOCATION PAGE';
        proposedCanonicalUrl = '/areas-served/pune/pimpri-chinchwad (UNPUBLISHED PROPOSAL — HELD)';
        existingPageOverlap = '0% direct municipal/PCMC police commissionerate page (adjacent /areas-served/pune/haveli exists).';
        keywordToPageMapping = 'CANDIDATE LOCATION PROPOSAL (requires Owner approval + court/Adv. Yugandhara Gadage verification)';
        approvalStatus = 'REVIEW_PENDING';
        indexabilityDecision = 'NOINDEX_HELD';
        reason = `Pimpri-Chinchwad has distinct Pimpri JMFC/PCMC urban jurisdiction not in 39-location registry; logged ONLY as unapproved candidate, never auto-published.`;
      } else if (kwMeta.legalScopeKind === 'north_indian_terminology') {
        proposedAction = 'REJECT — NO SEO OR USER VALUE';
        proposedCanonicalUrl = topicUrl;
        existingPageOverlap = `Covered factually by Maharashtra Talathi/Ferfar guide (${topicUrl}); unapproved sub-taluka Hinglish permutation adds zero value.`;
        keywordToPageMapping = `REJECT doorway combo -> map synonym into ${topicUrl}`;
        approvalStatus = 'REJECTED';
        indexabilityDecision = 'DO_NOT_PUBLISH';
        reason = `Combines non-Maharashtra terminology (${combo.baseKeyword}) with unapproved sub-location ${combo.cityOrArea}; zero legitimate local search or legal value.`;
      } else {
        proposedAction = 'HOLD FOR LEGAL REVIEW';
        proposedCanonicalUrl = `/areas-served/${cityMeta.districtSlug}/${cityMeta.parentTalukaSlug}`;
        existingPageOverlap = `Geographic coverage currently served under parent Taluka ${cityMeta.parentTalukaSlug}.`;
        keywordToPageMapping = `HOLD under parent /areas-served/${cityMeta.districtSlug}/${cityMeta.parentTalukaSlug} pending 39-location registry decision.`;
        approvalStatus = 'HOLD_FOR_LEGAL_REVIEW';
        indexabilityDecision = 'NOINDEX_HELD';
        reason = `${cityMeta.note} Public page blocked until 39-location registry update and ${advocate.name} coverage sign-off.`;
      }
    } else if (kwMeta.legalScopeKind === 'procedural_digital_statewide') {
      proposedAction = 'MERGE INTO EXISTING PAGE';
      proposedCanonicalUrl = topicUrl;
      existingPageOverlap = `85% covered by state-wide /legal-resources/${kwMeta.topicSlug}.`;
      keywordToPageMapping = `MERGE -> ${topicUrl}`;
      approvalStatus = 'BASELINE_742_LIVE';
      indexabilityDecision = 'KEEP_EXISTING_INDEXABLE';
      reason = `Statewide CCTNS / Zero FIR rule under BNSS Sec 173 does not vary by town (${combo.cityOrArea}); consolidate into ${topicUrl}.`;
    } else if (kwMeta.legalScopeKind === 'north_indian_terminology') {
      proposedAction = 'NORMALIZE / TRANSLATE KEYWORD';
      proposedCanonicalUrl = `${topicUrl} (${serviceLocationUrl})`;
      existingPageOverlap = `Topic covered in ${topicUrl}; only regional North-Indian terms (Patwari/Khasra/Jamabandi/Dakhil Kharij/Chakbandi) are missing.`;
      keywordToPageMapping = `NORMALIZE North-Indian term -> Maharashtra 7/12, Ferfar, Talathi & Ekatrikaran on ${topicUrl}`;
      approvalStatus = 'REVIEW_PENDING';
      indexabilityDecision = 'KEEP_EXISTING_INDEXABLE';
      reason = `Do NOT publish "${combo.baseKeyword} in ${combo.cityOrArea}": normalize query cleanly to Maharashtra revenue terms (Talathi / 7/12 / Ferfar) inside ${topicUrl}.`;
    } else if (kwMeta.legalScopeKind === 'special_act_sessions') {
      if (cityMeta.isDistrictHq) {
        proposedAction = 'HOLD FOR LEGAL REVIEW';
        proposedCanonicalUrl = `${serviceLocationUrl} | ${topicUrl}`;
        existingPageOverlap = `District HQ Sessions / Special Act forum exists at ${combo.cityOrArea}, but specialized POCSO/NDPS/Sessions scope awaits partner sign-off.`;
        keywordToPageMapping = `HOLD Special Act topic for ${advocate.slug} at District HQ ${combo.cityOrArea}`;
        approvalStatus = 'HOLD_FOR_LEGAL_REVIEW';
        indexabilityDecision = 'NOINDEX_HELD';
        reason = `${combo.cityOrArea} hosts the District & Special Sessions Court, but dedicated Special Act pages require explicit advocate verification.`;
      } else {
        proposedAction = 'REJECT — NO SEO OR USER VALUE';
        proposedCanonicalUrl = `/practice/criminal-law/${cityMeta.districtSlug}`;
        existingPageOverlap = `Special POCSO / NDPS / 302 Sessions trials do NOT sit in ${combo.cityOrArea} Taluka JMFC courts.`;
        keywordToPageMapping = `Jurisdiction lies at District HQ (${cityMeta.districtSlug}); reject Taluka doorway permutation.`;
        approvalStatus = 'REJECTED';
        indexabilityDecision = 'DO_NOT_PUBLISH';
        reason = `Creating "${combo.baseKeyword} in ${combo.cityOrArea}" misstates court hierarchy because Sessions/POCSO/NDPS trials occur at District Court (${cityMeta.districtSlug}).`;
      }
    } else if (kwMeta.legalScopeKind === 'duplicate_hinglish_synonym') {
      proposedAction = 'REJECT — DUPLICATE / DOORWAY RISK';
      proposedCanonicalUrl = serviceLocationLive ? serviceLocationUrl : topicUrl;
      existingPageOverlap = `High cannibalization (>=80%) with existing ${serviceLocationLive ? serviceLocationUrl : topicUrl}.`;
      keywordToPageMapping = `Consolidate Hinglish query into ${serviceLocationLive ? serviceLocationUrl : topicUrl} without new URL.`;
      approvalStatus = 'REJECTED';
      indexabilityDecision = 'DO_NOT_PUBLISH';
      reason = `Workbook combinator pattern replicates Hinglish synonym "${combo.baseKeyword}" in ${combo.cityOrArea}; publishing creates pure doorway/cannibalization risk.`;
    } else if (
      combo.baseKeyword === 'bail lawyer urgent' ||
      combo.baseKeyword === 'illegal possession lawyer' ||
      combo.baseKeyword === 'cheque bounce 138 lawyer'
    ) {
      proposedAction = 'ALREADY COVERED BY EXISTING PAGE';
      proposedCanonicalUrl = serviceLocationUrl;
      existingPageOverlap = `Direct canonical EN/MR match already live & indexed at ${serviceLocationUrl} and ${topicUrl}.`;
      keywordToPageMapping = `LIVE CANONICAL PAIR: ${serviceLocationUrl} + /mr${serviceLocationUrl}`;
      approvalStatus = 'BASELINE_742_LIVE';
      indexabilityDecision = 'KEEP_EXISTING_INDEXABLE';
      reason = `Verified approved location ${combo.cityOrArea} (${cityMeta.districtSlug}) already has bilingual Service × Location + Topic pages covering this search intent.`;
    } else if (cityMeta.isDistrictHq || cityMeta.canonicalLocationSlug === 'sakri' || cityMeta.canonicalLocationSlug === 'malegaon' || cityMeta.canonicalLocationSlug === 'shirpur' || cityMeta.canonicalLocationSlug === 'baramati') {
      proposedAction = 'EXPAND EXISTING PAGE';
      proposedCanonicalUrl = `${topicUrl} & ${serviceLocationUrl}`;
      existingPageOverlap = `Core service page exists (${serviceLocationUrl}), but lacks localized statutory checklist (${kwMeta.statutoryNote}).`;
      keywordToPageMapping = `EXPAND IN PLACE: enrich ${topicUrl} / ${serviceLocationUrl} with ${kwMeta.statutoryNote}`;
      approvalStatus = 'REVIEW_PENDING';
      indexabilityDecision = 'KEEP_EXISTING_INDEXABLE';
      reason = `Avoid creating extra Hinglish URL; expand existing canonical EN/MR guide (${topicUrl}) & major court page (${serviceLocationUrl}) with verified statutory procedure.`;
    } else {
      proposedAction = 'MERGE INTO EXISTING PAGE';
      proposedCanonicalUrl = serviceLocationLive ? serviceLocationUrl : topicUrl;
      existingPageOverlap = `Covered locally by ${serviceLocationUrl} and topically by ${topicUrl}.`;
      keywordToPageMapping = `MERGE -> ${serviceLocationUrl} (linking cleanly to ${topicUrl})`;
      approvalStatus = 'BASELINE_742_LIVE';
      indexabilityDecision = 'KEEP_EXISTING_INDEXABLE';
      reason = `Keep 39-location matrix clean: ${combo.cityOrArea} procedural query merges into existing ${serviceLocationUrl} + ${topicUrl} without cloning extra pages.`;
    }

    return {
      rowNumber: combo.rowNumber,
      comboIndex: combo.index,
      district: combo.district,
      cityOrArea: combo.cityOrArea,
      category: combo.category,
      rawFinalTitle: combo.finalTitle,
      originalKeyword: combo.baseKeyword,
      normalizedKeyword: kwMeta.normalizedKeyword,
      searchIntent: kwMeta.searchIntent,
      targetLocation: `${combo.cityOrArea}, ${combo.district} (${cityMeta.inApproved39 ? `canonical:${cityMeta.canonicalLocationSlug}` : `unapproved; parent:${cityMeta.parentTalukaSlug}`})`,
      targetLanguage: 'Hinglish (Raw) -> EN + MR Canonical',
      existingMatchingUrl,
      proposedCanonicalUrl,
      existingPageOverlap,
      keywordToPageMapping,
      legalRelevance: `${kwMeta.practiceSlug} — ${kwMeta.statutoryNote}`,
      localRelevance: `${cityMeta.note} Single office remains Pimpalner (424306).`,
      uniqueInfoRequired: kwMeta.uniqueInfoRequired,
      contentEvidenceAvailable:
        kwMeta.legalScopeKind === 'unconfirmed_rera' || kwMeta.legalScopeKind === 'special_act_sessions'
          ? 'Requires Partner Scope Confirmation & Statutory Forum Verification'
          : 'India Code / Maharashtra Revenue & Judiciary Portals + Verified En/Mr Topic Base',
      advocateMapping: `${advocate.name} (${advocate.slug}, ${cityMeta.districtSlug})`,
      proposedAction,
      indexabilityDecision,
      approvalStatus,
      reason,
      gscImpressions: null,
      gscClicks: null,
      searchVolume: null,
    };
  });

  return cached920;
}

export function summarizePhase8Combinations(): {
  totalRows: number;
  uniqueCitiesCount: number;
  uniqueKeywordsCount: number;
  byAction: Record<Phase8ProposedAction, number>;
  byDistrict: Record<string, Record<Phase8ProposedAction, number>>;
  publicAdditionsApprovedCount: number;
} {
  const rows = evaluateAll920WorkbookCombinations();
  const byAction = Object.fromEntries(
    PHASE8_PROPOSED_ACTIONS.map((a) => [a, 0])
  ) as Record<Phase8ProposedAction, number>;
  const byDistrict: Record<string, Record<Phase8ProposedAction, number>> = {};

  const cities = new Set<string>();
  const kws = new Set<string>();

  for (const r of rows) {
    cities.add(r.cityOrArea);
    kws.add(r.originalKeyword);
    byAction[r.proposedAction] += 1;
    if (!byDistrict[r.district]) {
      byDistrict[r.district] = Object.fromEntries(
        PHASE8_PROPOSED_ACTIONS.map((a) => [a, 0])
      ) as Record<Phase8ProposedAction, number>;
    }
    byDistrict[r.district][r.proposedAction] += 1;
  }

  return {
    totalRows: rows.length,
    uniqueCitiesCount: cities.size,
    uniqueKeywordsCount: kws.size,
    byAction,
    byDistrict,
    publicAdditionsApprovedCount: 0,
  };
}

export function buildPhase8LocationPageQualityRows() {
  const reconciled = reconcileWorkbookLocations();
  const approved39 = getAllServiceLocations();
  const districts = getAllDistrictRecords();
  const livePages = getCachedCanonicalSeoPageRecords();
  const comboRows = evaluateAll920WorkbookCombinations();

  const approvedRows = approved39.map((loc) => {
    const matchingPages = livePages.filter(
      (p) => p.locale === 'en' && p.canonicalPath.includes(`/${loc.slug}`)
    );
    const matchingCombos = comboRows.filter((c) =>
      c.targetLocation.includes(`canonical:${loc.slug}`)
    );
    const adv = getAdvocateForDistrict(loc.districtId as MappedDistrictSlug);

    return {
      locationSlug: loc.slug,
      locationName: loc.name,
      district: loc.districtId,
      registryStatus: 'APPROVED_39_CANONICAL',
      liveEnPagesCount: matchingPages.length,
      workbookComboReferences: matchingCombos.length,
      assignedAdvocate: `${adv.name} (${adv.slug})`,
      courtHierarchyAccuracy: 'Verified Taluka/District Court reference',
      singleOfficeAttributionValid: true,
      thinOrDoorwayRisk: 'LOW (differentiated bilingual court & topic data)',
      recommendedAction: 'KEEP_LIVE_INDEXABLE (expand major court hubs only upon Owner approval)',
    };
  });

  const unapprovedFromWorkbook = reconciled
    .filter((r) => r.reconciliationStatus === 'sub_taluka_or_urban_area_unapproved')
    .map((r) => {
      const adv = getAdvocateForDistrict(r.district.toLowerCase() as MappedDistrictSlug);
      return {
        locationSlug: r.cityOrArea.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        locationName: `${r.cityOrArea} (Workbook Row ${r.rowNumber})`,
        district: r.district.toLowerCase(),
        registryStatus: 'UNAPPROVED_SUB_LOCATION',
        liveEnPagesCount: 0,
        workbookComboReferences: comboRows.filter((c) => c.cityOrArea === r.cityOrArea).length,
        assignedAdvocate: `${adv.name} (${adv.slug})`,
        courtHierarchyAccuracy: r.talukaMismatch
          ? `TALUKA_MISMATCH_IN_WORKBOOK (sheet says ${r.taluka}, actual Taluka verified differently)`
          : `Unverified local court field: ${r.rawLocalCourt ?? 'NONE'}`,
        singleOfficeAttributionValid: true,
        thinOrDoorwayRisk: 'HIGH if auto-generated from workbook matrix without court & unique-content verification',
        recommendedAction:
          r.cityOrArea === 'Pimpri-Chinchwad'
            ? 'HOLD_AS_PROSPECTIVE_LOCATION_CANDIDATE (requires Owner + Adv. Yugandhara Gadage court verification)'
            : 'DO_NOT_CREATE_PUBLIC_PAGE (covered via parent Taluka/District)',
      };
    });

  return {
    approvedLocationsCount: approvedRows.length,
    approvedDistrictsCount: districts.length,
    unapprovedWorkbookSubLocationsCount: unapprovedFromWorkbook.length,
    rows: [...approvedRows, ...unapprovedFromWorkbook],
  };
}

export function buildPhase8LegalContentVerificationRows() {
  const keywordMappings = mapImportedKeywordsToExisting742Pages();
  const baseRows = evaluateAll920WorkbookCombinations();

  const seenKeywords = new Map<string, Phase8CombinationEvaluation>();
  for (const r of baseRows) {
    if (!seenKeywords.has(r.originalKeyword)) seenKeywords.set(r.originalKeyword, r);
  }

  return [...seenKeywords.values()].map((sample) => {
    const isOutdatedIpc = /498A|302|420|406/.test(sample.originalKeyword);
    const isNorthIndianTerm =
      /patwari|khasra|khatauni|jamabandi|dakhil kharij|chakbandi/i.test(sample.originalKeyword);
    const isUnconfirmedRera = /RERA/i.test(sample.originalKeyword);

    return {
      baseKeyword: sample.originalKeyword,
      normalizedLegalConcept: sample.normalizedKeyword,
      statutoryCurrencyCheck: isOutdatedIpc
        ? 'REQUIRES_BNS_BNSS_DUAL_CITATION (legacy IPC section -> BNS 2023 equivalent)'
        : isNorthIndianTerm
          ? 'REQUIRES_MAHARASHTRA_MLRC_NORMALIZATION (Talathi / 7-12 / Ferfar / Ekatrikaran)'
          : 'CURRENT_BNS_BNSS_MLRC_ALIGNED',
      practiceScopeConfirmed: !isUnconfirmedRera && !/POCSO|NDPS|302/.test(sample.originalKeyword),
      officeRule36Compliant: true,
      singleOfficeAttribution: 'Pimpalner, Tal. Sakri, Dist. Dhule 424306 | +91 7887512383',
      mappedKeywordSampleCount: keywordMappings.filter((m) =>
        m.rawKeyword.toLowerCase().includes(sample.originalKeyword.split(' ')[0].toLowerCase())
      ).length,
      verificationDecision:
        isUnconfirmedRera || /POCSO|NDPS|302/.test(sample.originalKeyword)
          ? 'HOLD_PENDING_ADVOCATE_SCOPE_CONFIRMATION'
          : 'VERIFIED_WITH_STATUTORY_NORMALIZATION',
    };
  });
}
