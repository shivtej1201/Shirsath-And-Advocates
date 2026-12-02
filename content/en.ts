import type { SiteContent } from '@/lib/types';
import { SITE_CONFIG } from '@/lib/constants';

export const en: SiteContent = {
  locale: 'en',
  htmlLang: 'en-IN',
  brand: {
    name: 'Shirsath & Associates',
    shortMark: 'S&A',
    subtitle: 'Advocates & Legal Associates',
    principalAdvocate: 'Adv. Chandan D. Shirsath',
    location: 'Pimpalner, Tal. Sakri, Dist. Dhule 424306 · Maharashtra',
    skipToContent: 'Skip to main content',
    openMenuLabel: 'Open navigation menu',
    closeMenuLabel: 'Close navigation menu',
    languageLabel: 'Language',
    switchLanguageLabel: 'Switch language',
    callAriaLabel: 'Call Shirsath & Associates',
    whatsappAriaLabel: 'WhatsApp Shirsath & Associates',
  },
  navigation: [
    { id: 'about', label: 'About', href: '/about' },
    { id: 'advocates', label: 'Advocates', href: '/advocates' },
    { id: 'practice', label: 'Practices', href: '/practice' },
    { id: 'office', label: 'Office', href: '/office' },
    { id: 'contact', label: 'Contact', href: '/contact' },
  ],
  footer: {
    organizationName: 'Shirsath & Associates',
    organizationDesignation: 'Advocates & Legal Associates',
    location: 'Pimpalner, Tal. Sakri, Dist. Dhule 424306',
    practiceSummary:
      'Serving Legal Needs Across Maharashtra — Taluka and District Courts in Dhule, Nandurbar (Khandesh), Nashik, and Pune, and the High Court at Aurangabad (Chhatrapati Sambhajinagar).',
    navigationHeading: 'Practice Directory',
    areasLinkLabel: 'Areas',
    legalResourcesLinkLabel: 'Legal Resources',
    declarationLinkLabel: 'Declaration',
    disclaimerNote:
      'Informational website presence only; content published here does not constitute legal advice or solicitation.',
    copyrightOwner: 'Shirsath & Associates',
  },
  breadcrumbs: {
    ariaLabel: 'Breadcrumb',
    home: 'Home',
    about: 'About',
    advocates: 'Advocates',
    practice: 'Practice',
    areas: 'Areas',
    legalResources: 'Legal Resources',
    office: 'Office',
    contact: 'Contact',
    declaration: 'Declaration',
  },
  home: {
    eyebrow: 'Serving Legal Needs Across Maharashtra.',
    title: 'Shirsath & Associates',
    subtitle: 'Advocates & Legal Associates',
    organizationDesignation: 'Advocates & Legal Associates',
    serviceScopeLabel:
      'Taluka & District Courts across Maharashtra · High Court, Aurangabad (Chhatrapati Sambhajinagar)',
    factualDescription:
      'A legal practice engaged in civil and criminal matters extending across various Taluka Courts and District Courts across Maharashtra (including Dhule, Nandurbar (Khandesh), Nashik, and Pune) as well as the High Court at Aurangabad (Chhatrapati Sambhajinagar).',
    primaryCta: 'Advocates & Coverage',
    secondaryCta: 'Areas of Practice',
    introEyebrow: 'About Shirsath & Associates',
    introHeading: 'Serving Legal Needs Across Maharashtra.',
    introBody: [
      'Our team is engaged in a range of legal matters encompassing Civil and Criminal Law, with professional practice extending across various Taluka and District Courts in Maharashtra. The practice includes legal research, drafting, court proceedings and assistance in matters relating to property disputes, family and matrimonial disputes, criminal proceedings, financial disputes and other civil matters. Each matter is approached with diligence, legal understanding and professional responsibility.',
      'Representation spans coordinated Taluka and District Court appearances overseen by dedicated counsel alongside matters before the High Court at Aurangabad (Chhatrapati Sambhajinagar).',
    ],
    introLinkLabel: 'About Shirsath & Associates',
    particularsHeading: 'Practice & Correspondence Overview',
    particulars: [
      { label: 'Organisation', value: 'Shirsath & Associates' },
      { label: 'Positioning', value: 'Serving Legal Needs Across Maharashtra.' },
      {
        label: 'Court Coverage',
        value:
          'Taluka & District Courts across Maharashtra · High Court, Aurangabad (Chhatrapati Sambhajinagar)',
      },
      { label: 'Availability', value: SITE_CONFIG.availability },
      { label: 'Office Hours', value: SITE_CONFIG.officeHours },
      { label: 'Languages', value: 'English, Hindi and Marathi' },
    ],
    teamEyebrow: 'Advocates & Representation',
    teamHeading: 'Advocates & Court Coverage',
    teamSummary:
      'Matters across Maharashtra courts are coordinated by Adv. Chandan D. Shirsath (Dhule, Nandurbar & Khandesh), Adv. Himanshu Sonawane (Nashik), and Adv. Yugandhara Gadage (Pune).',
    teamLinkLabel: 'View advocates & jurisdiction map',
    advocateLinkLabel: 'View advocate profile',
    practiceEyebrow: 'Practice Areas',
    practiceHeading: 'Areas of Legal Work',
    practiceDescription:
      'Shirsath & Associates is engaged in legal practice across various judicial forums in Maharashtra, with its principal professional presence in the Khandesh region and practice extending to other jurisdictions, subject to the nature of the matter and applicable court jurisdiction.',
    practiceViewAllLabel: 'Explore all practice areas',
    practiceItemLinkLabel: 'View scope',
    coverageEyebrow: 'Court Coverage & Office',
    coverageHeading: 'Taluka, District & High Court Coverage',
    coverageSummary:
      'Professional practice extending across Taluka Courts and District Courts in Dhule, Nandurbar (Khandesh), Nashik, and Pune, and the High Court at Aurangabad (Chhatrapati Sambhajinagar), overseen by assigned advocates.',
    officeLinkLabel: 'Office particulars',
    contactLinkLabel: 'Written enquiry',
    faqEyebrow: 'General Information',
    faqHeading: 'Frequently Asked Questions',
    faqDescription:
      'Factual answers regarding advocate jurisdiction, office hours, document readiness, and the informational boundary of this website.',
    faqs: [
      {
        question: 'Which advocates handle matters across Dhule, Nandurbar, Nashik, and Pune?',
        answer:
          'Adv. Chandan D. Shirsath oversees Dhule, Nandurbar, and the Khandesh region; Adv. Himanshu Sonawane oversees Nashik District; and Adv. Yugandhara Gadage oversees Pune District.',
      },
      {
        question: 'Where are office details and consultation timings listed?',
        answer:
          'Office hours are 08:00 AM – 7:00 PM on all days, while enquiry availability via telephone/WhatsApp (+91 7887512383) or the written form is accessible 24/7. Verified physical office address and correspondence details are set out in the Office Particulars section below and on the Office page.',
      },
      {
        question: 'How may an enquiry be submitted without sharing confidential details prematurely?',
        answer:
          'You may outline the general nature and district of the legal matter using the Contact page or WhatsApp (+91 7887512383) without transmitting privileged or sensitive records prior to formal engagement.',
      },
      {
        question: 'What general records assist in reviewing a matter initially?',
        answer:
          'Depending on the subject matter, chronological dates, prior notices, pleadings, contracts, or property extracts (such as 7/12 extracts where relevant) assist initial procedural assessment.',
      },
      {
        question: 'Does viewing this website or sending an enquiry establish an advocate-client relationship?',
        answer:
          'No. This website is strictly informational and does not constitute solicitation, legal advice, or an advocate-client relationship. Refer to the Professional Declaration page for complete terms.',
      },
    ],
    declarationEyebrow: 'Professional Notice',
    declarationHeading: 'Professional Declaration & Informational Scope',
    declarationSummary:
      'In accordance with professional standards governing legal practitioners in India, this website presents purely factual information and does not constitute solicitation or advertisement.',
    declarationLinkLabel: 'Read declaration notice',
  },
  about: {
    eyebrow: 'About the Practice',
    title: 'About Shirsath & Associates',
    lead: 'Shirsath & Associates is a legal practice based in Maharashtra, comprising a professional legal team engaged in civil and criminal matters, with professional practice extending across various Taluka and District Courts of Maharashtra. The practice is guided by the principles of legal integrity, diligence and professional responsibility.',
    sections: [
      {
        heading: '1. Practice Scope & Court Coverage',
        paragraphs: [
          'Practice engagement encompasses Taluka Courts and District Courts across Maharashtra — including Dhule, Nandurbar (and the broader Khandesh region), Nashik, and Pune — as well as matters before the High Court at Aurangabad (Chhatrapati Sambhajinagar).',
          'The office is situated at Pimpalner, Tal. Sakri, Dist. Dhule 424306 under Principal Advocate Adv. Chandan D. Shirsath, undertaking courtroom representation, statutory document scrutiny, and legal drafting without asserting separate physical branches at court complexes.',
        ],
      },
      {
        heading: '2. Professional Approach',
        paragraphs: [
          'Every matter begins with examination of available records, applicable statutory limitation periods, and procedural posture before advising on litigation or drafting options.',
          'Written submissions, notices, and transactional documents are prepared with clarity and procedural restraint, without speculative assurances regarding outcomes.',
        ],
      },
      {
        heading: '3. Advocates & Regional Responsibilities',
        paragraphs: [
          'Matters within Shirsath & Associates are allocated by district: Adv. Chandan D. Shirsath oversees Dhule District, Nandurbar District, and the Khandesh region; Adv. Himanshu Sonawane handles Nashik District; and Adv. Yugandhara Gadage handles Pune District.',
          'Each advocate profile publishes verified name, assigned regional court coverage, covered locations, and practice domains while omitting unverified Bar Council or academic fields not furnished for online disclosure.',
        ],
      },
      {
        heading: '4. Practice Areas',
        paragraphs: [
          'Professional work spans eight defined areas: Criminal Law & Litigation, Civil Law & Litigation, Property & Land Disputes, Family & Matrimonial Matters, High Court Matters (Bombay High Court, Bench at Aurangabad), Financial & Banking Matters, Legal Drafting & Documentation, and Legal Consultation & Opinions, subject to the nature of the matter and applicable court jurisdiction.',
        ],
      },
      {
        heading: '5. Taluka, District & High Court Coverage',
        paragraphs: [
          'Dedicated geographic pages cover courts, cities, and talukas across Maharashtra districts including Dhule, Nandurbar (Khandesh), Nashik, and Pune alongside appellate and writ representation. Legal practice extends to matters before the Bombay High Court, Bench at Aurangabad (Chhatrapati Sambhajinagar), including bail applications, writ petitions, Public Interest Litigations (PILs), criminal and civil appeals, and other constitutional and legal proceedings.',
          'Listing any taluka, district, or court bench identifies the geographic practice coverage overseen by our advocates through our office at Pimpalner, Tal. Sakri, Dist. Dhule 424306, and does not assert a standalone street office in every covered town.',
        ],
      },
      {
        heading: '6. Professional Standards & Confidentiality',
        paragraphs: [
          'Shirsath & Associates adheres strictly to non-solicitation rules, factual accuracy, separation between general 24/7 enquiry availability and fixed office hours (08:00 AM – 7:00 PM, all days), and confidentiality caution prior to formal engagement.',
        ],
      },
    ],
    identityHeading: 'Practice Identity & Office',
    identityItems: [
      { label: 'Organisation Name', value: 'Shirsath & Associates' },
      { label: 'Office Address', value: SITE_CONFIG.officeAddress },
      { label: 'Principal Advocate', value: 'Adv. Chandan D. Shirsath' },
      {
        label: 'Assigned Advocates & Coverage',
        value: 'Dhule, Nandurbar & Khandesh (Adv. Chandan D. Shirsath) · Nashik (Adv. Himanshu Sonawane) · Pune (Adv. Yugandhara Gadage)',
      },
    ],
    disclaimerHeading: 'Declaration & Disclaimer',
    disclaimerText:
      'The content on this page is informational only and does not create an advocate-client relationship or offer legal advice.',
    disclaimerLinkLabel: 'View full declaration page',
  },
  team: {
    eyebrow: 'Advocates Directory',
    title: 'Advocates & Regional Coverage',
    lead: 'Advocates of Shirsath & Associates and their assigned geographic responsibilities across Dhule, Nandurbar, Khandesh, Nashik, and Pune Districts.',
    overviewHeading: 'Geographic Attribution & Professional Disclosure',
    overviewParagraphs: [
      'Shirsath & Associates assigns clear district-level responsibility so prospective clients can identify the advocate overseeing matters in Dhule, Nandurbar (and Khandesh), Nashik, or Pune.',
      'Only factual particulars verified by the practice are displayed publicly. Bar Council enrolment particulars and undisclosed academic details or portraits are omitted unless explicitly provided for publication.',
    ],
    activeMembersHeading: 'Practising Advocates',
    pendingMembersHeading: 'Additional Particulars',
    pendingMembersNotice:
      'All public advocate profiles publish verified names, regional assignments, working languages, and central office correspondence particulars.',
    pendingCredentialsLabel: 'Enrolment & Qualification Records',
    pendingPositionDescription:
      'Additional statutory enrolment records are maintained at the office and are omitted from online publication unless furnished.',
    viewProfileLabel: 'View advocate profile & covered locations',
    coverageHeading: 'District & Practice Coverage',
    coverageDescription:
      'District assignments link directly to covered city and taluka pages across Maharashtra.',
    backToTeamLabel: 'Back to all advocates',
  },
  advocate: {
    eyebrow: 'Advocate Profile',
    pageTitle: 'Adv. Chandan D. Shirsath',
    pageLead:
      'Factual professional profile and assigned regional court coverage within Shirsath & Associates.',
    name: 'Adv. Chandan D. Shirsath',
    designation: 'Principal Advocate',
    organization: 'Shirsath & Associates',
    jurisdictionSummary: 'Covered Courts: Dhule, Nandurbar & Khandesh, Maharashtra',
    enrolmentNumberLabel: 'Enrolment Particulars',
    enrolmentNumberValue: 'Not listed publicly; available on office record.',
    enrolmentDateLabel: 'Enrolment Date',
    enrolmentDateValue: 'Not listed publicly.',
    barCouncilLabel: 'Bar Council',
    barCouncilValue: 'Not listed publicly.',
    barAssociationLabel: 'Bar Association',
    barAssociationValue: 'Not listed publicly.',
    qualificationsLabel: 'Qualifications',
    qualificationsValue: 'B.A. LL.B. | D.T.L. | LL.M.',
    llmStatusLabel: 'Postgraduate Law Degree',
    llmStatusValue: 'LL.M.',
    languagesLabel: 'Working Languages',
    languagesValue: 'English and Marathi',
    addressLabel: 'Central Correspondence Office',
    addressValue: SITE_CONFIG.officeAddress,
    practiceAreasLabel: 'Areas of Practice',
    verificationNote:
      'Disclosure Note: Only confirmed facts provided for publication are shown; Bar Council enrolment numbers and undisclosed particulars are intentionally omitted.',
    portraitSrc: '/images/advocate/advocate-placeholder.png',
    portraitAlt: 'Advocate profile placeholder frame — Official portrait omitted',
    portraitCaption: 'Advocate profile · Shirsath & Associates (Pimpalner, Tal. Sakri, Dist. Dhule 424306).',
    biographyHeading: 'Professional Profile',
    biographyParagraphs: [
      'Adv. Chandan D. Shirsath is the Principal Advocate at Shirsath & Associates, with a professional practice spanning civil and criminal law. Primarily appearing before Taluka Courts, subordinate courts, and District Courts of Dhule (including Sakri) and Nandurbar Districts, his professional practice extends across the Khandesh region of Maharashtra. His work reflects a focused approach towards legal representation, litigation, and matter-specific legal strategy.',
    ],
    credentialsHeading: 'Profile & Practice Particulars',
    practiceLinkLabel: 'Review practice areas',
    contactLinkLabel: 'Office & contact particulars',
  },
  practice: {
    eyebrow: 'Practice Information',
    title: 'Areas of Practice',
    lead: 'Shirsath & Associates is engaged in legal practice across various judicial forums in Maharashtra, with its principal professional presence in the Khandesh region and practice extending to other jurisdictions, subject to the nature of the matter and applicable court jurisdiction.',
    positioningStatement:
      'Engaged across Taluka Courts, District Courts in Maharashtra, and the Bombay High Court, Bench at Aurangabad, subject to the nature of the matter and applicable court jurisdiction.',
    complianceNote:
      'The eight practice categories below provide factual descriptions of legal proceedings, document examination, and drafting scope without promotional claims or outcome assurances.',
    scopeDisclaimer:
      'Legal procedures, limitation periods, and statutory rules are subject to legislative amendment and judicial interpretation; practice summaries provide general informational context and do not constitute legal advice.',
    legalInfoHeading: 'Legal Information Scope',
    legalInfoNote:
      'Statutory notes summarize general procedural context and are reviewed periodically; specific legal advice requires case-by-case examination of the relevant facts and documents.',
    overviewHeading: 'What This Area Involves',
    relatedHeading: 'Related Areas of Practice',
    backToAllLabel: 'All practice areas',
    detailLinkLabel: 'Read practice details',
    advocatesLinkLabel: 'Legal team & advocates',
    contactLinkLabel: 'Contact Shirsath & Associates',
    areas: [
      {
        slug: 'criminal-law',
        number: '01',
        title: 'Criminal Law & Litigation',
        shortTitle: 'Criminal Law',
        shortSummary:
          'Matters relating to criminal proceedings, including bail applications, anticipatory bail, regular bail, criminal trials, discharge applications, appeals, revisions and proceedings under special criminal laws.',
        geoQuestion: 'What does Criminal Law & Litigation cover at Shirsath & Associates?',
        geoAnswer:
          'Criminal Law & Litigation covers matters relating to criminal proceedings, including bail applications, anticipatory bail, regular bail, criminal trials, discharge applications, appeals, revisions and proceedings under special criminal laws.',
        overview:
          'Matters relating to criminal proceedings, including bail applications, anticipatory bail, regular bail, criminal trials, discharge applications, appeals, revisions and proceedings under special criminal laws, handled with strict attention to statutory safeguards and procedural standards.',
        natureOfWorkHeading: 'Common Legal Matters',
        natureOfWork: [
          'Anticipatory bail, regular bail, and bail modification or cancellation proceedings.',
          'Criminal trials before Magisterial and Sessions Courts across defended and complainant matters.',
          'Discharge applications, quashing preparation referrals, and proceedings under special criminal laws.',
          'Criminal appeals and criminal revision petitions arising out of subordinate court orders.',
        ],
        servicesHeading: 'Scope of Professional Representation',
        servicesProvided: [
          'Scrutiny of First Information Reports (FIRs), remand applications, and charge sheets.',
          'Preparation and argument of regular bail, anticipatory bail, and discharge applications.',
          'Trial representation including cross-examination of witnesses and final submissions.',
          'Drafting and prosecution of criminal appeals, revisions, and miscellaneous petitions.',
        ],
        documentationHeading: 'Typical Records Reviewed',
        typicalDocuments: [
          'First Information Report (FIR), remand papers, and station diary or case status extracts.',
          'Charge sheet, witness statements, panchnamas, and seizure memoranda.',
          'Prior bail or court orders, summons, and statutory correspondence.',
        ],
        proceduralContextHeading: 'General Procedural Context',
        proceduralContext:
          'Criminal proceedings follow structured statutory stages from investigation, arrest or remand scrutiny, and bail hearings through cognizance, framing of charge, trial evidence, and appeal under criminal procedure enactments in force.',
        proceduralDisclaimer:
          'Note: Procedural rules and penal provisions depend on offence classification and statutory amendments, and remain subject to verification in individual matters.',
        relatedSlugs: ['high-court-matters', 'civil-law', 'banking-finance', 'legal-consultation'],
        seoTitle: 'Criminal Law & Litigation | Shirsath & Associates',
        seoDescription:
          'Criminal Law & Litigation at Shirsath & Associates: bail, anticipatory bail, regular bail, criminal trials, discharge applications, appeals, and revisions.',
      },
      {
        slug: 'civil-law',
        number: '02',
        title: 'Civil Law & Litigation',
        shortTitle: 'Civil Law',
        shortSummary:
          'Civil disputes and proceedings relating to injunctions, recovery of money, specific performance, declaration, possession, contractual disputes, damages and civil appeals.',
        geoQuestion: 'What does Civil Law & Litigation cover at Shirsath & Associates?',
        geoAnswer:
          'Civil Law & Litigation addresses civil disputes and proceedings relating to injunctions, recovery of money, specific performance, declaration, possession, contractual disputes, damages and civil appeals.',
        overview:
          'Civil disputes and proceedings relating to injunctions, recovery of money, specific performance, declaration, possession, contractual disputes, damages and civil appeals, assessed against applicable limitation rules and evidentiary records.',
        natureOfWorkHeading: 'Common Legal Matters',
        natureOfWork: [
          'Injunctions (temporary and permanent), specific performance of contracts, and suits for declaration.',
          'Suits for recovery of money, summary suits, contractual disputes, and claims for civil damages.',
          'Disputes concerning civil possession, execution of decrees, and related interim reliefs.',
          'Civil appeals, revision petitions, and miscellaneous civil applications before competent forums.',
        ],
        servicesHeading: 'Scope of Professional Representation',
        servicesProvided: [
          'Drafting and filing of plaints, written statements, affidavits, and interlocutory applications.',
          'Issuance and reply to contractual and statutory civil legal notices.',
          'Representation at framing of issues, recording of evidence, and final civil arguments.',
          'Appellate and execution proceedings arising out of civil decrees and orders.',
        ],
        documentationHeading: 'Typical Records Reviewed',
        typicalDocuments: [
          'Executed contracts, invoices, correspondence, and chronological factual records.',
          'Prior legal notices exchanged along with postal or delivery acknowledgements.',
          'Certified copies of pleadings, interim orders, decrees, or supporting extracts.',
        ],
        proceduralContextHeading: 'General Procedural Context',
        proceduralContext:
          'Civil suits are instituted before the Civil Court possessing pecuniary and territorial jurisdiction under the Code of Civil Procedure and limitation legislation, progressing through pleadings, issues, evidence, and final adjudication.',
        proceduralDisclaimer:
          'Note: Procedural steps and limitation periods vary by claim type and remain subject to statutory amendment and verification.',
        relatedSlugs: ['property-law', 'high-court-matters', 'legal-drafting', 'legal-consultation'],
        seoTitle: 'Civil Law & Litigation | Shirsath & Associates',
        seoDescription:
          'Civil Law & Litigation at Shirsath & Associates: injunctions, recovery of money, specific performance, declaration, possession, contractual disputes, and appeals.',
      },
      {
        slug: 'property-law',
        number: '03',
        title: 'Property & Land Disputes',
        shortTitle: 'Property Law',
        shortSummary:
          'Legal matters concerning ownership, possession, title disputes, partition, inheritance, land records, mutation entries, property transactions and related revenue proceedings.',
        geoQuestion: 'What does Property & Land Disputes practice cover at Shirsath & Associates?',
        geoAnswer:
          'Property & Land Disputes encompasses legal matters concerning ownership, possession, title disputes, partition, inheritance, land records, mutation entries, property transactions and related revenue proceedings.',
        overview:
          'Legal matters concerning ownership, possession, title disputes, partition, inheritance, land records, mutation entries, property transactions and related revenue proceedings across Civil Courts and revenue authorities.',
        natureOfWorkHeading: 'Common Legal Matters',
        natureOfWork: [
          'Disputes relating to ownership, adverse or lawful possession, and civil declaration of title.',
          'Partition suits among co-owners, ancestral inheritance claims, and succession rights.',
          'Rectification and contest of land records, 7/12 extracts, property cards, and mutation entries (Ferfar).',
          'Property transactions documentation scrutiny and related proceedings before revenue authorities.',
        ],
        servicesHeading: 'Scope of Professional Representation',
        servicesProvided: [
          'Examination of chain of title and public revenue records based strictly on furnished documents.',
          'Preparation of partition deeds, sale agreements, release deeds, and transaction instruments.',
          'Litigation before Civil Courts for title, possession, and partition as well as revenue proceedings.',
          'Filing of objections, public notices, and statutory appeals before revenue officers.',
        ],
        documentationHeading: 'Typical Records Reviewed',
        typicalDocuments: [
          'Registered sale deeds, gift or partition deeds, wills, or succession documents.',
          'Revenue records including 7/12 extracts, mutation entries (Ferfar), property cards, and survey maps.',
          'Encumbrance records, tax receipts, and existing tenancy or transaction agreements.',
        ],
        proceduralContextHeading: 'General Procedural Context',
        proceduralContext:
          'Immovable property disputes involve verification under property transfer, registration, stamp, and Maharashtra land revenue laws, with contested rights adjudicated before competent Civil Courts or Revenue Authorities.',
        proceduralDisclaimer:
          'Note: Scope of document scrutiny and revenue or civil proceedings depends strictly on verified records; no uniform historical search window is implied.',
        relatedSlugs: ['civil-law', 'legal-drafting', 'legal-consultation'],
        seoTitle: 'Property & Land Disputes | Shirsath & Associates',
        seoDescription:
          'Property & Land Disputes at Shirsath & Associates: ownership, title disputes, partition, inheritance, land records, mutation entries, and revenue work.',
      },
      {
        slug: 'family-law',
        number: '04',
        title: 'Family & Matrimonial Matters',
        shortTitle: 'Family Law',
        shortSummary:
          'Legal proceedings concerning divorce, judicial separation, maintenance, domestic violence, child custody, matrimonial disputes and related family court proceedings.',
        geoQuestion: 'What does Family & Matrimonial Matters cover at Shirsath & Associates?',
        geoAnswer:
          'Family & Matrimonial Matters includes legal proceedings concerning divorce, judicial separation, maintenance, domestic violence, child custody, matrimonial disputes and related family court proceedings.',
        overview:
          'Legal proceedings concerning divorce, judicial separation, maintenance, domestic violence, child custody, matrimonial disputes and related family court proceedings conducted with confidentiality and procedural sensitivity.',
        natureOfWorkHeading: 'Common Legal Matters',
        natureOfWork: [
          'Mutual consent and contested petitions for divorce or judicial separation.',
          'Applications for interim and permanent maintenance, alimony, and domestic violence protections.',
          'Child custody, guardianship, and visitation petitions in matrimonial disputes.',
          'Related family court proceedings, reconciliation conferences, and decree enforcement.',
        ],
        servicesHeading: 'Scope of Professional Representation',
        servicesProvided: [
          'Drafting of matrimonial petitions, written statements, replies, and consent terms.',
          'Representation before Family Courts, Civil Courts, and Magisterial forums in maintenance or protection matters.',
          'Participation in court-annexed mediation and structured settlement documentation.',
          'Handling of appeals and execution arising out of family court orders.',
        ],
        documentationHeading: 'Typical Records Reviewed',
        typicalDocuments: [
          'Marriage certificate or registration records, address proofs, and prior correspondence.',
          'Mandatory income, expenditure, and asset disclosures required by court directions.',
          'Earlier court orders, consent terms, or protection petitions if previously instituted.',
        ],
        proceduralContextHeading: 'General Procedural Context',
        proceduralContext:
          'Matrimonial and custody disputes proceed under personal or special family enactments through filing, court-annexed counselling or mediation, interim maintenance scrutiny, and evidence before competent courts.',
        proceduralDisclaimer:
          'Note: Governing procedural rules vary across personal laws and special family statutes and remain subject to case-by-case legal verification.',
        relatedSlugs: ['civil-law', 'legal-drafting', 'legal-consultation'],
        seoTitle: 'Family & Matrimonial Matters | Shirsath & Associates',
        seoDescription:
          'Family & Matrimonial Matters at Shirsath & Associates: divorce, judicial separation, maintenance, domestic violence, child custody, and family court cases.',
      },
      {
        slug: 'high-court-matters',
        number: '05',
        title: 'High Court Matters',
        shortTitle: 'High Court Matters',
        shortSummary:
          'Proceedings before the Bombay High Court, Bench at Aurangabad, including bail applications, writ petitions, Public Interest Litigations (PILs), criminal and civil appeals, revisions and other constitutional remedies.',
        geoQuestion: 'Which High Court matters does Shirsath & Associates handle?',
        geoAnswer:
          'Proceedings before the Bombay High Court, Bench at Aurangabad, including bail applications, writ petitions, Public Interest Litigations (PILs), criminal and civil appeals, revisions and other constitutional remedies.',
        overview:
          'Proceedings before the Bombay High Court, Bench at Aurangabad, including bail applications, writ petitions, Public Interest Litigations (PILs), criminal and civil appeals, revisions and other constitutional remedies, subject to territorial and subject-matter jurisdiction.',
        natureOfWorkHeading: 'Common High Court Proceedings',
        natureOfWork: [
          'Regular and anticipatory bail applications before the Bombay High Court, Bench at Aurangabad.',
          'Writ petitions seeking constitutional or statutory reliefs against public authorities or orders.',
          'Public Interest Litigations (PILs) addressing public statutory compliance issues.',
          'Criminal appeals, civil appeals, second appeals, and statutory revisions from Taluka and District Courts.',
        ],
        servicesHeading: 'Scope of Professional Representation',
        servicesProvided: [
          'Preparation, filing, and pagination of writ petitions, bail petitions, appeals, and PILs per High Court Rules.',
          'Compilation of impugned Taluka and District Court orders, depositions, and statutory annexures.',
          'Representation at admission hearings, interim stay applications, and final disposal before the Bench at Aurangabad.',
          'Drafting of civil and criminal revision petitions and applications for constitutional remedies.',
        ],
        documentationHeading: 'Typical Records Reviewed',
        typicalDocuments: [
          'Certified copies of impugned judgments or orders passed by Taluka Courts, District Courts, or statutory authorities.',
          'FIR, charge sheet, prior Sessions bail rejection order (for High Court bail applications), or full trial pleadings.',
          'Statutory representations, government notifications, or public records supporting writ and PIL petitions.',
        ],
        proceduralContextHeading: 'Appellate & Constitutional Context',
        proceduralContext:
          'Matters progressing from Taluka Courts and District Courts within the jurisdiction of the Bombay High Court, Bench at Aurangabad (Chhatrapati Sambhajinagar), require strict compliance with Appellate Side Rules, limitation schedules, and complete record compilation.',
        proceduralDisclaimer:
          'Note: High Court appearances pertain specifically to proceedings within the jurisdiction of the Bombay High Court, Bench at Aurangabad, and do not imply a separate physical street office at court premises.',
        relatedSlugs: ['criminal-law', 'civil-law', 'property-law', 'legal-consultation'],
        seoTitle: 'High Court Matters | Shirsath & Associates',
        seoDescription:
          'High Court Matters before the Bombay High Court, Bench at Aurangabad: bail applications, writ petitions, PILs, appeals, revisions, and constitutional remedies.',
      },
      {
        slug: 'banking-finance',
        number: '06',
        title: 'Financial & Banking Matters',
        shortTitle: 'Banking & Finance',
        shortSummary:
          'Legal matters concerning recovery proceedings, cheque dishonour, loan disputes, financial transactions, banking-related disputes and proceedings before competent forums and authorities.',
        geoQuestion: 'What does Financial & Banking Matters cover at Shirsath & Associates?',
        geoAnswer:
          'Financial & Banking Matters covers legal matters concerning recovery proceedings, cheque dishonour, loan disputes, financial transactions, banking-related disputes and proceedings before competent forums and authorities.',
        overview:
          'Legal matters concerning recovery proceedings, cheque dishonour, loan disputes, financial transactions, banking-related disputes and proceedings before competent forums and authorities, guided by statutory timelines and documentary records.',
        natureOfWorkHeading: 'Common Legal Matters',
        natureOfWork: [
          'Cheque dishonour complaints and defence under Section 138 of the Negotiable Instruments Act.',
          'Recovery proceedings, summary suits, and security enforcement defences before competent courts.',
          'Loan disputes, guarantee enforcement issues, and commercial financial transaction disputes.',
          'Banking-related disputes and statutory representations before competent forums and authorities.',
        ],
        servicesHeading: 'Scope of Professional Representation',
        servicesProvided: [
          'Drafting and reply to statutory demand notices within mandatory timelines.',
          'Representation in cheque dishonour complaints, recovery claims, and loan disputes before competent forums.',
          'Review of sanction letters, loan agreements, mortgage deeds, and security documentation.',
          'Structuring and vetting of repayment settlement terms and discharge records.',
        ],
        documentationHeading: 'Typical Records Reviewed',
        typicalDocuments: [
          'Dishonoured cheques, bank return memoranda, demand notices, and postal dispatch proofs.',
          'Loan sanction letters, credit facility agreements, guarantees, and mortgage records.',
          'Certified statements of account, default notices, and financial correspondence.',
        ],
        proceduralContextHeading: 'General Procedural Context',
        proceduralContext:
          'Negotiable instrument complaints and financial recovery claims operate under strict statutory notice periods, territorial banking jurisdiction, and verified documentary accounts before Magisterial, Civil, or specialized recovery forums.',
        proceduralDisclaimer:
          'Note: Statutory limitation and notice windows for cheque dishonour and banking disputes are strict and depend on forum and enactment.',
        relatedSlugs: ['civil-law', 'criminal-law', 'legal-drafting', 'legal-consultation'],
        seoTitle: 'Financial & Banking Matters | Shirsath & Associates',
        seoDescription:
          'Financial & Banking Matters at Shirsath & Associates: recovery proceedings, cheque dishonour, loan disputes, financial transactions, and competent forum work.',
      },
      {
        slug: 'legal-drafting',
        number: '07',
        title: 'Legal Drafting & Documentation',
        shortTitle: 'Legal Drafting',
        shortSummary:
          'Preparation and vetting of legal documents, including agreements, contracts, notices, replies, pleadings, affidavits, applications, petitions, deeds and other legal instruments.',
        geoQuestion: 'What does Legal Drafting & Documentation cover at Shirsath & Associates?',
        geoAnswer:
          'Legal Drafting & Documentation covers preparation and vetting of legal documents, including agreements, contracts, notices, replies, pleadings, affidavits, applications, petitions, deeds and other legal instruments.',
        overview:
          'Preparation and vetting of legal documents, including agreements, contracts, notices, replies, pleadings, affidavits, applications, petitions, deeds and other legal instruments drafted clearly per factual instructions and statutory formalities.',
        natureOfWorkHeading: 'Common Instruments Prepared & Vetted',
        natureOfWork: [
          'Commercial and personal agreements, service contracts, partnership instruments, and MoUs.',
          'Statutory legal notices, formal demand letters, replies, and rejoinder correspondence.',
          'Court pleadings including plaints, written statements, affidavits, applications, and petitions.',
          'Conveyance, sale, partition, release, gift, leave-and-licence deeds, powers of attorney, and other legal instruments.',
        ],
        servicesHeading: 'Scope of Professional Representation',
        servicesProvided: [
          'Bespoke preparation of contracts, agreements, deeds, and notices aligned with party instructions.',
          'Clause-by-clause legal vetting of draft agreements, pleadings, and instruments prior to execution.',
          'Drafting of court applications, affidavits, petitions, and formal replies for pending proceedings.',
          'Verification of property schedules, stamp legislation points, and execution requirements.',
        ],
        documentationHeading: 'Typical Information & Records Needed',
        typicalDocuments: [
          'Written outline of agreed commercial or settlement terms, obligations, and party identities.',
          'Prior title deeds, contracts, corporate authorizations, or existing drafts submitted for vetting.',
          'Earlier legal notices, court orders, or correspondence requiring formal reply or pleading reference.',
        ],
        proceduralContextHeading: 'General Procedural Context',
        proceduralContext:
          'Executed contracts, deeds, pleadings, and affidavits must conform to contract, evidence, registration, and stamp duty statutes in order to remain clear, enforceable, and properly executed.',
        proceduralDisclaimer:
          'Note: Listing document categories sets out general drafting scope and does not imply automatic acceptance or preparation of every document type.',
        relatedSlugs: ['property-law', 'civil-law', 'banking-finance', 'legal-consultation'],
        seoTitle: 'Legal Drafting & Documentation | Shirsath & Associates',
        seoDescription:
          'Legal Drafting & Documentation at Shirsath & Associates: agreements, contracts, notices, replies, pleadings, affidavits, petitions, and deeds.',
      },
      {
        slug: 'legal-consultation',
        number: '08',
        title: 'Legal Consultation & Opinions',
        shortTitle: 'Legal Consultation',
        shortSummary:
          'Legal consultation and opinions concerning civil, criminal, property, family and financial matters, including examination of relevant documents, assessment of legal issues and guidance regarding available legal remedies.',
        geoQuestion: 'What does Legal Consultation & Opinions involve at Shirsath & Associates?',
        geoAnswer:
          'Legal Consultation & Opinions involves legal consultation and opinions concerning civil, criminal, property, family and financial matters, including examination of relevant documents, assessment of legal issues and guidance regarding available legal remedies.',
        overview:
          'Legal consultation and opinions concerning civil, criminal, property, family and financial matters, including examination of relevant documents, assessment of legal issues and guidance regarding available legal remedies prior to initiating or responding to proceedings.',
        natureOfWorkHeading: 'Scope of Consultation & Review',
        natureOfWork: [
          'Structured legal consultation across civil, criminal, property, family, and financial disputes.',
          'Examination of contracts, FIRs, pleadings, revenue extracts, notices, and prior court orders.',
          'Assessment of threshold legal issues including limitation, forum jurisdiction, and procedural posture.',
          'Objective legal opinions and guidance regarding available statutory and judicial remedies.',
        ],
        servicesHeading: 'Scope of Professional Engagement',
        servicesProvided: [
          'Scheduled office consultation and written matter review by prior coordination.',
          'Documentary scrutiny of primary records before advising on litigation or settlement pathways.',
          'Evaluation of appellate remedies, limitation periods, and interim procedural options.',
          'Written legal opinions grounded strictly in furnished facts and applicable enactments.',
        ],
        documentationHeading: 'Typical Records Examined',
        typicalDocuments: [
          'Complete chronological summary of events alongside relevant notices or correspondence.',
          'Contracts, property extracts (such as 7/12 extracts and registered deeds), or loan agreements.',
          'Copies of any existing FIR, summons, plaint, written statement, or judicial order.',
        ],
        proceduralContextHeading: 'Consultation & Engagement Boundaries',
        proceduralContext:
          'Legal opinions are rendered strictly upon examination of furnished records and applicable Maharashtra or central statutes, conducted by prior appointment at the Pimpalner office (08:00 AM – 7:00 PM) or coordinated written review.',
        proceduralDisclaimer:
          'Note: Seeking consultation or submitting a preliminary enquiry does not establish an advocate-client relationship or provide any assurance regarding case outcome; formal engagement follows verification of records.',
        relatedSlugs: ['civil-law', 'criminal-law', 'property-law', 'family-law'],
        seoTitle: 'Legal Consultation & Opinions | Shirsath & Associates',
        seoDescription:
          'Legal Consultation & Opinions at Shirsath & Associates on civil, criminal, property, family, and financial document review and legal remedies.',
      },
    ],
  },
  office: {
    eyebrow: 'Official Office',
    title: 'Office & Correspondence Particulars',
    lead: 'Official office address, contact telephone and WhatsApp details, availability, office hours, and jurisdiction clarification for Shirsath & Associates.',
    name: 'Shirsath & Associates',
    location: SITE_CONFIG.officeAddress,
    addressLabel: 'Office Address',
    addressValue: SITE_CONFIG.officeAddress,
    phoneLabel: 'Mobile',
    phoneValue: SITE_CONFIG.officePhoneDisplay,
    whatsappLabel: 'WhatsApp',
    emailLabel: 'Email',
    emailValue: 'No public office email is published; use written enquiry or +91 7887512383.',
    availabilityLabel: 'Availability',
    availabilityValue: SITE_CONFIG.availability,
    timingsLabel: 'Office Hours',
    timingsValue: SITE_CONFIG.officeHours,
    languagesLabel: 'Languages',
    languagesValue: 'English, Hindi and Marathi',
    mapHeading: 'Office Address & Practice Coverage Clarification',
    mapDescription:
      'Main office situated at Pimpalner, Tal. Sakri, Dist. Dhule 424306. Availability (24/7) reflects general enquiry accessibility via telephone, WhatsApp, or the Contact form, whereas Office Hours are 08:00 AM – 7:00 PM, All days. Coverage across Nandurbar, Khandesh, Nashik, and Pune does not imply separate standalone local street offices in each town.',
    mapLinkLabel: 'View Office Location on Map',
    mapUrl: SITE_CONFIG.googleMapsUrl || null,
    imageSrc: '/images/office/office-placeholder.png',
    imageAlt: 'Shirsath & Associates office visual — Pimpalner, Tal. Sakri, Dist. Dhule 424306',
    imageCaption: 'Office: Pimpalner, Tal. Sakri, Dist. Dhule 424306.',
    verificationNotice:
      'Please note: Availability is 24/7 for enquiry coordination and Office Hours are 08:00 AM – 7:00 PM on all days. Sending an enquiry or WhatsApp message does not establish an advocate-client relationship or guarantee an immediate personal advocate response.',
    detailsHeading: 'Office Particulars',
    directionsLabel: 'Coverage & Appointment Coordination',
    directionsValue:
      'Consultations and document reviews are scheduled by prior coordination at Pimpalner, Tal. Sakri, Dist. Dhule 424306, or through the assigned advocate for Dhule, Nandurbar, Khandesh, Nashik, or Pune.',
    multiDistrictOfficeNote:
      'Coverage Clarification: The office address is Pimpalner, Tal. Sakri, Dist. Dhule 424306. Listing cities and talukas in Dhule, Nandurbar, Nashik, and Pune reflects covered practice regions overseen by the assigned advocate and does not imply standalone physical branches in every city.',
    declarationHeading: 'Professional Declaration',
    declarationSummary:
      'Viewing office information or initiating contact does not establish an advocate-client relationship.',
    declarationLinkLabel: 'Read declaration page',
    contactLinkLabel: 'Send a written enquiry',
  },
  contact: {
    eyebrow: 'Official Correspondence',
    title: 'Contact Shirsath & Associates',
    lead: 'Submit a factual written enquiry to Shirsath & Associates. Please refrain from transmitting confidential or privileged case details prior to formal engagement.',
    formHeading: 'Written Enquiry Form',
    detailsHeading: 'Office Particulars',
    officeMapLinkLabel: 'Office particulars & verification status',
    declarationReminder:
      'Submitting this form or communicating through WhatsApp or telephone does not by itself create an advocate-client relationship. Please avoid sending confidential or highly sensitive information before appropriate engagement is established.',
    declarationLinkLabel: 'Review professional declaration',
    fields: {
      name: 'Full Name',
      namePlaceholder: 'Enter your full name',
      email: 'Email Address',
      emailPlaceholder: 'you@example.com',
      phone: 'Phone Number',
      phonePlaceholder: '+91 XXXXX XXXXX',
      subject: 'Subject (Optional)',
      subjectPlaceholder: 'Brief subject of your enquiry',
      preferredLanguage: 'Preferred Language',
      preferredLanguageOptions: {
        en: 'English',
        mr: 'Marathi (मराठी)',
      },
      message: 'Enquiry Message',
      messagePlaceholder:
        'State the general nature of your enquiry without sharing confidential documents or sensitive facts.',
      consent:
        'I acknowledge that this website provides factual information only, that submitting an enquiry does not establish an advocate-client relationship, and that I have avoided including confidential case details.',
      confidentialityNotice:
        'Important Notice: Submitting this form does not create an advocate-client relationship. Please do not include confidential or highly sensitive information.',
      submit: 'Submit Enquiry',
      submitting: 'Submitting Enquiry…',
      successTitle: 'Enquiry Received',
      successMessage:
        'Thank you for contacting Shirsath & Associates. Your enquiry has been recorded and an acknowledgement has been dispatched to your email address.',
      errorTitle: 'Unable to Submit Enquiry',
      errorFallback:
        'Your enquiry could not be processed at this moment. Please check your details and try again later.',
    },
  },
  entryDisclaimer: {
    eyebrow: 'Professional Notice',
    organizationSubtitle: 'Advocates & Legal Associates · Pimpalner, Tal. Sakri, Dist. Dhule 424306',
    title: 'Informational Notice & Professional Declaration',
    noticeParagraphs: [
      'This website provides general factual information about Shirsath & Associates, its advocates, practice areas, and geographic coverage without solicitation or advertisement.',
      'The material published here does not constitute legal advice, and viewing this website or sending an enquiry does not create an advocate-client relationship.',
    ],
    provisionalNotice:
      'Published in adherence to non-solicitation rules for legal practitioners in India.',
    readDeclarationLabel: 'Read full declaration',
    checkboxLabel: 'I have read and understood this notice and wish to proceed.',
    validationError:
      'Please tick the confirmation box above to acknowledge this notice before proceeding.',
    proceedLabel: 'I Understand & Proceed',
    declineLabel: 'Decline & Exit',
    declinedHeading: 'Access Declined',
    declinedBody:
      'You have elected not to proceed to the informational website of Shirsath & Associates.',
    declinedInstruction:
      'You may close this browser tab, navigate back to your previous page, or review the professional notice again below.',
    reopenNoticeLabel: 'Review Professional Notice',
    goBackLabel: 'Return to Previous Page',
  },
  directConnect: {
    pillLabel: 'Direct Connect',
    openAriaLabel: 'Direct Connect',
    closeAriaLabel: 'Close Direct Connect menu',
    menuAriaLabel: 'Direct Connect channels',
    whatsappLabel: 'WhatsApp',
    whatsappAriaLabel: 'WhatsApp Shirsath & Associates on 7887512383',
    emailLabel: 'Email',
    emailAriaLabel: 'Email Shirsath & Associates',
    channelsPendingNote:
      'Use the Contact page or call 7887512383 for office correspondence.',
    notice:
      'Communication through WhatsApp, email, or this website does not by itself create an advocate-client relationship. Avoid sharing confidential information.',
  },
  declaration: {
    eyebrow: 'Regulatory & Informational Notice',
    title: 'Professional Declaration & Disclaimer',
    lead: 'Informational declaration setting out non-solicitation, confidentiality, and engagement boundaries for visitors to Shirsath & Associates.',
    approvalBannerHeading: 'Notice — Bar Council Compliance & Scope',
    approvalBannerBody:
      'In accordance with professional standards prohibiting advertisement or solicitation by advocates in India, this website presents purely factual information regarding the firm, its advocates, practice areas, and office particulars at Pimpalner, Tal. Sakri, Dist. Dhule 424306.',
    statements: [
      {
        heading: '1. No Solicitation or Advertisement',
        body: 'This website is intended solely to furnish factual information about Shirsath & Associates and its advocates. Nothing on this website should be construed as solicitation, invitation, or advertisement of legal services.',
      },
      {
        heading: '2. Informational Purpose Only',
        body: 'Descriptions of legal practice areas and district coverage are general factual overviews and do not constitute legal advice or legal opinion. Specific advice requires review of relevant facts and documents.',
      },
      {
        heading: '3. No Advocate-Client Relationship',
        body: 'Accessing this website or initiating communication through the Contact form, telephone, or WhatsApp does not create an advocate-client relationship between the visitor and Shirsath & Associates or any advocate.',
      },
      {
        heading: '4. Confidentiality & Enquiry Boundaries',
        body: 'General enquiry availability (24/7) and fixed office hours (08:00 AM – 7:00 PM, all days) do not imply immediate personal response or urgent engagement. Please do not transmit confidential or privileged details prior to formal engagement.',
      },
      {
        heading: '5. Written Enquiry Data Handling',
        body: 'Contact particulars submitted through the Contact form are used strictly to coordinate your enquiry and are not published publicly or shared with third parties outside necessary enquiry delivery.',
      },
    ],
    backHomeLabel: 'Return to Home',
  },
  notFound: {
    eyebrow: '404 · Page Not Found',
    title: 'The requested page could not be located.',
    description:
      'The link you followed may have moved or does not correspond to a published page within Shirsath & Associates.',
    homeLabel: 'Return to Home',
    practiceLabel: 'Areas of Practice',
    contactLabel: 'Contact Office',
  },
  seo: {
    defaultTitle: 'Shirsath & Associates | Serving Legal Needs Across Maharashtra',
    defaultDescription:
      'Shirsath & Associates — Serving Legal Needs Across Maharashtra across Taluka Courts, District Courts, and the High Court at Aurangabad (Chhatrapati Sambhajinagar).',
    pages: {
      home: {
        title: 'Shirsath & Associates | Serving Legal Needs Across Maharashtra',
        description:
          'Legal practice in Maharashtra covering Civil & Criminal Law across Taluka Courts, District Courts, and the High Court at Aurangabad (Chhatrapati Sambhajinagar).',
      },
      about: {
        title: 'About | Shirsath & Associates',
        description:
          'About Shirsath & Associates: professional legal team across Taluka Courts, District Courts, and the High Court at Aurangabad (Chhatrapati Sambhajinagar).',
      },
      advocates: {
        title: 'Advocates & Regional Coverage | Shirsath & Associates',
        description:
          'Directory of advocates at Shirsath & Associates serving across Taluka and District Courts in Dhule, Nandurbar, Nashik, and Pune, and the High Court at Aurangabad.',
      },
      advocateProfile: {
        title: 'Adv. Chandan D. Shirsath | Shirsath & Associates',
        description:
          'Factual profile of Principal Advocate Adv. Chandan D. Shirsath covering Dhule, Nandurbar, and Khandesh at Shirsath & Associates.',
      },
      practice: {
        title: 'Practices | Shirsath & Associates',
        description:
          '8 legal practice areas at Shirsath & Associates across Maharashtra and Khandesh, subject to the nature of the matter and applicable court jurisdiction.',
      },
      office: {
        title: 'Office Particulars | Shirsath & Associates',
        description:
          'Official office address (Pimpalner, Tal. Sakri, Dist. Dhule 424306), mobile/WhatsApp (+91 7887512383), availability (24/7), and office hours (08:00 AM – 7:00 PM).',
      },
      contact: {
        title: 'Contact | Shirsath & Associates',
        description:
          'Submit a written enquiry or reach Shirsath & Associates at Pimpalner, Tal. Sakri, Dist. Dhule 424306 (Mobile/WhatsApp: +91 7887512383).',
      },
      declaration: {
        title: 'Professional Declaration | Shirsath & Associates',
        description:
          'Statutory declaration and informational boundary notice confirming no legal solicitation or advocate-client relationship by Shirsath & Associates.',
      },
    },
  },
};
