import type { PracticeSlug } from '@/lib/constants';
import { AUTHORITATIVE_SOURCES } from '@/lib/content-sources';

export interface SourceRegistryRecord {
  id: string;
  topic: string;
  practiceDomains: readonly PracticeSlug[];
  source: string;
  url: string;
  dateChecked: string;
  relevantClaim: string;
}

const VERIFIED_CHECK_DATE = '2026-12-01';

/**
 * Authoritative primary-source registry (§12) backed directly by `AUTHORITATIVE_SOURCES`.
 * Records the exact institutional publisher, URL, verification date, and factual legal claim
 * supported across English and Marathi informational pages without duplicate source URLs.
 */
export const SOURCE_REGISTRY: readonly SourceRegistryRecord[] = [
  {
    id: AUTHORITATIVE_SOURCES.bombayHighCourt.id,
    topic: 'High Court Matters, Writ Petitions (Art. 226/227), Bail, Appeals & Revisions',
    practiceDomains: ['high-court-matters', 'criminal-law', 'civil-law'],
    source: AUTHORITATIVE_SOURCES.bombayHighCourt.publisherEn,
    url: AUTHORITATIVE_SOURCES.bombayHighCourt.url,
    dateChecked: VERIFIED_CHECK_DATE,
    relevantClaim:
      'Appellate, writ, bail, PIL, and revision jurisdiction of the High Court of Judicature at Bombay, Bench at Aurangabad (Chhatrapati Sambhajinagar), covering subordinate courts in Marathwada and Khandesh districts.',
  },
  {
    id: AUTHORITATIVE_SOURCES.ecourtsServices.id,
    topic: 'CNR Case Status, Cause Lists, Bail, Trial Stages & Jurisdiction Filings',
    practiceDomains: [
      'criminal-law',
      'civil-law',
      'property-law',
      'family-law',
      'high-court-matters',
      'banking-finance',
      'legal-drafting',
      'legal-consultation',
    ],
    source: AUTHORITATIVE_SOURCES.ecourtsServices.publisherEn,
    url: AUTHORITATIVE_SOURCES.ecourtsServices.url,
    dateChecked: VERIFIED_CHECK_DATE,
    relevantClaim:
      'National eCourts digital infrastructure publishing daily cause lists, orders, CNR status, and Taluka/District Court hierarchy across Maharashtra.',
  },
  {
    id: AUTHORITATIVE_SOURCES.dhuleDistrictCourt.id,
    topic: 'Dhule, Sakri (Pimpalner), Shirpur & Shindkheda Judicial Forums',
    practiceDomains: ['criminal-law', 'civil-law', 'property-law', 'family-law', 'banking-finance', 'legal-drafting'],
    source: AUTHORITATIVE_SOURCES.dhuleDistrictCourt.publisherEn,
    url: AUTHORITATIVE_SOURCES.dhuleDistrictCourt.url,
    dateChecked: VERIFIED_CHECK_DATE,
    relevantClaim:
      'Official judicial directory for Taluka Courts at Sakri, Shirpur, and Shindkheda alongside Dhule District, Family, and Sessions Courts.',
  },
  {
    id: AUTHORITATIVE_SOURCES.nandurbarDistrictCourt.id,
    topic: 'Nandurbar, Shahada, Taloda, Navapur, Akkalkuwa & Akrani Judicial Forums',
    practiceDomains: ['criminal-law', 'civil-law', 'property-law', 'family-law', 'banking-finance', 'legal-drafting'],
    source: AUTHORITATIVE_SOURCES.nandurbarDistrictCourt.publisherEn,
    url: AUTHORITATIVE_SOURCES.nandurbarDistrictCourt.url,
    dateChecked: VERIFIED_CHECK_DATE,
    relevantClaim:
      'Official judicial directory for taluka courts across Shahada, Taloda, Navapur, Akkalkuwa, and Akrani (Dhadgaon) alongside Nandurbar District & Sessions Court.',
  },
  {
    id: AUTHORITATIVE_SOURCES.nashikDistrictCourt.id,
    topic: 'Nashik City, Malegaon, Sinnar, Niphad, Yeola & 15 Taluka Judicial Forums',
    practiceDomains: ['criminal-law', 'civil-law', 'property-law', 'family-law', 'banking-finance', 'legal-drafting'],
    source: AUTHORITATIVE_SOURCES.nashikDistrictCourt.publisherEn,
    url: AUTHORITATIVE_SOURCES.nashikDistrictCourt.url,
    dateChecked: VERIFIED_CHECK_DATE,
    relevantClaim:
      'Official judicial directory for subordinate taluka courts including Malegaon, Sinnar, Niphad, Yeola, Satana (Baglan), Kalwan, and Igatpuri alongside Nashik District & Sessions Court.',
  },
  {
    id: AUTHORITATIVE_SOURCES.puneDistrictCourt.id,
    topic: 'Pune City, Haveli, Baramati, Maval, Mulshi, Khed & 14 Pune Courts',
    practiceDomains: ['criminal-law', 'civil-law', 'property-law', 'family-law', 'banking-finance', 'legal-drafting'],
    source: AUTHORITATIVE_SOURCES.puneDistrictCourt.publisherEn,
    url: AUTHORITATIVE_SOURCES.puneDistrictCourt.url,
    dateChecked: VERIFIED_CHECK_DATE,
    relevantClaim:
      'Official judicial directory for Shivajinagar District & Family Courts alongside Pune City and 13 suburban/rural taluka court complexes.',
  },
  {
    id: AUTHORITATIVE_SOURCES.indiaCode.id,
    topic: 'BNS 2023, BNSS 2023, BSA 2023, CPC, Specific Relief Act, NI Act Sec. 138, PWDVA & MLRC',
    practiceDomains: [
      'criminal-law',
      'civil-law',
      'property-law',
      'family-law',
      'high-court-matters',
      'banking-finance',
      'legal-drafting',
      'legal-consultation',
    ],
    source: AUTHORITATIVE_SOURCES.indiaCode.publisherEn,
    url: AUTHORITATIVE_SOURCES.indiaCode.url,
    dateChecked: VERIFIED_CHECK_DATE,
    relevantClaim:
      'Primary authoritative statutory text for Bharatiya Nagarik Suraksha Sanhita (BNSS), BNS, BSA, Civil Procedure Code, Negotiable Instruments Act Sec. 138, Hindu Marriage Act, PWDVA 2005, Limitation Act 1963, and Specific Relief Act 1963.',
  },
  {
    id: AUTHORITATIVE_SOURCES.mahabhulekh.id,
    topic: 'Property Mutation (Ferfar), 7/12 (Satbara) Extracts, 8A & Land Record Scrutiny',
    practiceDomains: ['property-law', 'legal-drafting', 'legal-consultation'],
    source: AUTHORITATIVE_SOURCES.mahabhulekh.publisherEn,
    url: AUTHORITATIVE_SOURCES.mahabhulekh.url,
    dateChecked: VERIFIED_CHECK_DATE,
    relevantClaim:
      'Official Maharashtra Revenue Department record repository for Satbara (7/12), Khata 8A, and digital mutation verification across rural and semi-urban talukas.',
  },
  {
    id: AUTHORITATIVE_SOURCES.maharashtraLegalServices.id,
    topic: 'Pre-Litigation Conciliation, Lok Adalat & Legal Remedy Orientation',
    practiceDomains: ['family-law', 'civil-law', 'banking-finance', 'legal-consultation'],
    source: AUTHORITATIVE_SOURCES.maharashtraLegalServices.publisherEn,
    url: AUTHORITATIVE_SOURCES.maharashtraLegalServices.url,
    dateChecked: VERIFIED_CHECK_DATE,
    relevantClaim:
      'Official Maharashtra State Legal Services Authority guidance covering Lok Adalat settlement, mediation mechanisms, and compounding resolution.',
  },
  {
    id: AUTHORITATIVE_SOURCES.barCouncilOfIndia.id,
    topic: 'Bar Council Rule 36 & Professional Non-Solicitation Standards',
    practiceDomains: ['legal-consultation', 'legal-drafting'],
    source: AUTHORITATIVE_SOURCES.barCouncilOfIndia.publisherEn,
    url: AUTHORITATIVE_SOURCES.barCouncilOfIndia.url,
    dateChecked: VERIFIED_CHECK_DATE,
    relevantClaim:
      'Statutory professional conduct rule prohibiting solicitation, advertisement, outcome assurances, or promotional ranking claims by Indian advocates.',
  },
  {
    id: AUTHORITATIVE_SOURCES.barCouncilMahGoa.id,
    topic: 'State Bar Council Conduct Governance (Maharashtra & Goa)',
    practiceDomains: ['legal-consultation', 'legal-drafting'],
    source: AUTHORITATIVE_SOURCES.barCouncilMahGoa.publisherEn,
    url: AUTHORITATIVE_SOURCES.barCouncilMahGoa.url,
    dateChecked: VERIFIED_CHECK_DATE,
    relevantClaim:
      'State regulatory body governing advocates practising across Maharashtra district courts and Bombay High Court benches.',
  },
];

export function getSourceRegistryEntries(): readonly SourceRegistryRecord[] {
  return SOURCE_REGISTRY;
}

export function getSourceRegistryForPractice(practiceSlug: PracticeSlug): SourceRegistryRecord[] {
  return SOURCE_REGISTRY.filter((entry) => entry.practiceDomains.includes(practiceSlug));
}
