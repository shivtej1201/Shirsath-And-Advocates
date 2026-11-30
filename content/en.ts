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
    { id: 'about', label: 'About', href: '/about/' },
    { id: 'advocates', label: 'Advocates', href: '/advocates/' },
    { id: 'practice', label: 'Practices', href: '/practice/' },
    { id: 'office', label: 'Office', href: '/office/' },
    { id: 'contact', label: 'Contact', href: '/contact/' },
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
      'Factual overview of the principal legal domains addressed by the practice, explaining the scope of matters, typical records involved, and procedural context.',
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
          'Professional work covers Civil Law, Criminal Law, Family Law, Property Law, Legal Drafting, and Banking & Finance, with clear scope boundaries documented on each dedicated practice page.',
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
    lead: 'Factual overview of the legal domains and procedural services undertaken by Shirsath & Associates across mapped Maharashtra court regions.',
    complianceNote:
      'The categories below set out factual descriptions of legal domains and procedural services without promotional claims or outcome assurances.',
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
        slug: 'civil-law',
        number: '01',
        title: 'Civil Law',
        shortSummary:
          'Civil suits, contractual disputes, injunctions, recovery proceedings, and appellate civil representation.',
        overview:
          'Civil Law encompasses non-criminal legal disputes between individuals, businesses, and institutions concerning contractual obligations, civil rights, declaratory reliefs, and monetary or proprietary remedies adjudicated before civil courts.',
        natureOfWorkHeading: 'Common Legal Matters',
        natureOfWork: [
          'Institution and defence of original civil suits, summary suits, and execution proceedings.',
          'Applications for temporary and permanent injunctions, specific performance, and declaratory reliefs.',
          'Property and contractual recovery disputes, partition suits, and boundary or easement claims.',
          'Civil appeals, revision petitions, and miscellaneous civil applications before competent courts.',
        ],
        servicesHeading: 'Scope of Professional Representation',
        servicesProvided: [
          'Drafting and filing of plaints, written statements, affidavits, and interlocutory applications.',
          'Issuance and reply to statutory and contractual legal notices.',
          'Court representation during framing of issues, evidence recording, and final arguments.',
          'Execution and enforcement proceedings following civil decrees.',
        ],
        documentationHeading: 'Typical Records Reviewed',
        typicalDocuments: [
          'Executed contracts, invoices, correspondence, and chronological factual timelines.',
          'Prior statutory or legal notices exchanged and postal/delivery acknowledgements.',
          'Certified copies of pleadings, interim orders, decrees, or revenue records where relevant.',
        ],
        proceduralContextHeading: 'General Procedural Context',
        proceduralContext:
          'Civil disputes are generally instituted in the court having pecuniary and territorial jurisdiction in accordance with the Code of Civil Procedure and applicable limitation statutes, progressing through pleadings, issues, evidence, and final hearing.',
        proceduralDisclaimer:
          'Note: Procedural steps and limitation periods vary by claim type and are subject to statutory amendment and verification.',
        relatedSlugs: ['property-law', 'legal-drafting', 'banking-finance'],
        seoTitle: 'Civil Law Practice | Shirsath & Associates',
        seoDescription:
          'Factual overview of civil litigation, suits, injunctions, and civil representation undertaken by Shirsath & Associates.',
      },
      {
        slug: 'criminal-law',
        number: '02',
        title: 'Criminal Law',
        shortSummary:
          'Bail proceedings, criminal trial defence, complaint cases, and statutory representation under criminal procedure.',
        overview:
          'Criminal Law involves proceedings initiated by the State or private complainants concerning alleged offences under penal statutes and criminal procedure, requiring strict adherence to procedural safeguards, evidentiary standards, and constitutional protections.',
        natureOfWorkHeading: 'Common Legal Matters',
        natureOfWork: [
          'Regular bail, anticipatory bail, and bail modification or cancellation proceedings.',
          'Criminal trial defence and prosecution assistance in magisterial and sessions matters.',
          'Proceedings under special penal enactments and dishonour of negotiable instruments.',
          'Criminal revisions, appeals, and miscellaneous applications before appellate forums.',
        ],
        servicesHeading: 'Scope of Professional Representation',
        servicesProvided: [
          'Scrutiny of First Information Reports, charge sheets, and remand papers.',
          'Drafting of bail applications, discharge applications, and criminal petitions.',
          'Cross-examination of witnesses and presentation of final legal arguments.',
          'Advisory review of criminal complaints and statutory notices.',
        ],
        documentationHeading: 'Typical Records Reviewed',
        typicalDocuments: [
          'First Information Report (FIR), remand applications, and station diary/case extracts.',
          'Charge sheet, witness statements, panchnamas, and seizure memoranda.',
          'Prior bail or court orders, summons, and relevant statutory correspondence.',
        ],
        proceduralContextHeading: 'General Procedural Context',
        proceduralContext:
          'Criminal proceedings follow structured statutory stages across investigation, bail scrutiny, cognizance, framing of charge, trial evidence, and appeal governed by applicable criminal procedure codes in force.',
        proceduralDisclaimer:
          'Note: Procedural rules and penal provisions depend on offence classification and statutory amendments, and remain subject to formal legal verification.',
        relatedSlugs: ['civil-law', 'family-law', 'banking-finance'],
        seoTitle: 'Criminal Law Practice | Shirsath & Associates',
        seoDescription:
          'Factual overview of criminal defence, bail applications, trials, and procedural representation at Shirsath & Associates.',
      },
      {
        slug: 'family-law',
        number: '03',
        title: 'Family Law',
        shortSummary:
          'Matrimonial proceedings, maintenance, custody, restitution, and family settlement documentation.',
        overview:
          'Family Law addresses statutory and personal-law matters arising within domestic and familial relationships, requiring discreet procedural handling across family courts and mediation forums.',
        natureOfWorkHeading: 'Common Legal Matters',
        natureOfWork: [
          'Petitions for divorce by mutual consent or contested matrimonial proceedings.',
          'Applications concerning maintenance, alimony, and interim support.',
          'Child custody, guardianship, and visitation proceedings.',
          'Proceedings under domestic protection and family welfare enactments.',
        ],
        servicesHeading: 'Scope of Professional Representation',
        servicesProvided: [
          'Drafting of matrimonial petitions, written replies, and consent terms.',
          'Representation during court-annexed mediation and settlement conferences.',
          'Preparation of family settlement memoranda and custody arrangements.',
          'Appellate and execution proceedings arising out of family court orders.',
        ],
        documentationHeading: 'Typical Records Reviewed',
        typicalDocuments: [
          'Marriage registration particulars, residential proof, and prior correspondence or notices.',
          'Income, expenditure, and asset disclosures required under judicial procedure.',
          'Relevant earlier court petitions, consent terms, or protection orders.',
        ],
        proceduralContextHeading: 'General Procedural Context',
        proceduralContext:
          'Matrimonial and custody matters typically proceed through petition filing, reconciliation or court-annexed mediation stages, interim applications, and evidentiary hearing before competent Family or Civil Courts.',
        proceduralDisclaimer:
          'Note: Governing rules differ across personal laws and special family statutes and are subject to verification in individual matters.',
        relatedSlugs: ['civil-law', 'property-law', 'legal-drafting'],
        seoTitle: 'Family Law Practice | Shirsath & Associates',
        seoDescription:
          'Factual overview of matrimonial, custody, maintenance, and family law representation at Shirsath & Associates.',
      },
      {
        slug: 'property-law',
        number: '04',
        title: 'Property Law',
        shortSummary:
          'Title and document review, partition suits, land disputes, tenancy matters, and immovable property documentation.',
        overview:
          'Property Law governs ownership, transfer, possession, inheritance, and encumbrances over immovable property, combining structured document due diligence and title scrutiny with civil and revenue litigation where disputes arise.',
        natureOfWorkHeading: 'Common Legal Matters',
        natureOfWork: [
          'Due diligence and title or document review across revenue records, 7/12 extracts, and mutation entries.',
          'Property disputes involving declaration of title, boundary claims, and recovery of possession.',
          'Partition suits among co-owners and succession-related property claims.',
          'Agreement-related drafting, registration-related legal documentation, and landlord-tenant disputes.',
        ],
        servicesHeading: 'Scope of Professional Representation',
        servicesProvided: [
          'Title and document review reports based strictly on furnished and public revenue records.',
          'Agreement-related drafting including sale agreements, gift deeds, partition deeds, release deeds, and lease instruments.',
          'Litigation representation in civil courts and revenue authorities in immovable property disputes.',
          'Preparation of registration-related legal documentation, public notices, and objections subject to statutory formalities.',
        ],
        documentationHeading: 'Typical Records Reviewed',
        typicalDocuments: [
          'Prior registered conveyances, sale deeds, partition deeds, and wills or probate orders (where probate is statutorily required).',
          'Revenue records including 7/12 extracts, property cards, mutation entries (Ferfar), and city survey extracts.',
          'Encumbrance records, development permissions, tax receipts, and existing tenancy or licence agreements.',
        ],
        proceduralContextHeading: 'General Procedural Context',
        proceduralContext:
          'Immovable property transactions and disputes involve verification under transfer, registration, stamp, and state land-revenue laws, with contested rights adjudicated before Civil Courts or competent Revenue Authorities.',
        proceduralDisclaimer:
          'Note: Scope of document scrutiny and registration-related work depends upon verified instructions and available public records; no specific historical search window is implied.',
        relatedSlugs: ['civil-law', 'legal-drafting', 'banking-finance'],
        seoTitle: 'Property Law Practice | Shirsath & Associates',
        seoDescription:
          'Factual overview of property due diligence, title review, partition disputes, and property documentation at Shirsath & Associates.',
      },
      {
        slug: 'legal-drafting',
        number: '05',
        title: 'Legal Drafting',
        shortSummary:
          'Preparation and review of agreements, legal notices, affidavits, declarations, and property-related documents.',
        overview:
          'Legal Drafting translates approved commercial, personal, and procedural instructions into clear, structured written instruments aligned with statutory formalities and factual record review, without implying automatic template issuance.',
        natureOfWorkHeading: 'Common Legal Matters',
        natureOfWork: [
          'Agreements including partnership deeds, commercial contracts, service agreements, and memoranda of understanding.',
          'Legal notices, statutory demand notices, replies, rejoinders, and formal legal correspondence.',
          'Affidavits, solemn declarations, indemnity bonds, powers of attorney, and settlement instruments.',
          'Property-related documents including sale agreements, leave-and-licence instruments, partition deeds, and release deeds.',
        ],
        servicesHeading: 'Scope of Professional Representation',
        servicesProvided: [
          'Bespoke drafting of agreements, affidavits, declarations, and legal correspondence strictly per client instructions.',
          'Clause-by-clause review of existing drafts and notices to identify ambiguities prior to execution.',
          'Preparation of property-related legal instruments, pleadings, written submissions, and statutory applications.',
          'Coordination regarding stamp duty considerations and execution formalities where approved.',
        ],
        documentationHeading: 'Typical Information & Records Needed',
        typicalDocuments: [
          'Clear written summary of agreed terms, obligations, timelines, and party particulars.',
          'Supporting underlying title deeds, corporate authorizations, or previous agreements being amended or terminated.',
          'Copies of any prior notices or formal legal correspondence requiring reply or statutory reference.',
        ],
        proceduralContextHeading: 'General Procedural Context',
        proceduralContext:
          'Written instruments must satisfy contract, registration, and stamp legislation in order to be legally enforceable or admissible in evidence; scope of drafting and execution depends on prior engagement.',
        proceduralDisclaimer:
          'Note: Inclusion of document categories describes general areas of drafting competence and does not imply automatic acceptance or preparation of every document type.',
        relatedSlugs: ['property-law', 'civil-law', 'banking-finance'],
        seoTitle: 'Legal Drafting Practice | Shirsath & Associates',
        seoDescription:
          'Factual overview of agreements, legal notices, affidavits, declarations, correspondence, and property-related legal drafting at Shirsath & Associates.',
      },
      {
        slug: 'banking-finance',
        number: '06',
        title: 'Banking & Finance',
        shortSummary:
          'Negotiable instruments proceedings, recovery matters, securitisation compliance, and financial documentation.',
        overview:
          'Banking & Finance covers legal issues arising out of credit facilities, security creation, recovery proceedings, and statutory compliance involving financial institutions, borrowers, and commercial entities.',
        natureOfWorkHeading: 'Common Legal Matters',
        natureOfWork: [
          'Proceedings under Section 138 of the Negotiable Instruments Act concerning cheque dishonour.',
          'Debt recovery claims, summary suits, and security enforcement defences.',
          'Review of loan agreements, mortgage deeds, hypothecation instruments, and guarantees.',
          'Advisory review of statutory demand notices and repayment settlement terms.',
        ],
        servicesHeading: 'Scope of Professional Representation',
        servicesProvided: [
          'Drafting and reply to statutory demand notices under negotiable instrument laws.',
          'Representation in recovery and dishonour proceedings before competent courts.',
          'Scrutiny of financial security documentation and title record review.',
          'Preparation of structured settlement agreements and discharge confirmations.',
        ],
        documentationHeading: 'Typical Records Reviewed',
        typicalDocuments: [
          'Dishonoured cheques, bank return memos, statutory demand notices, and postal proofs.',
          'Loan sanction letters, executed facility agreements, guarantee deeds, and security creation records.',
          'Certified statements of account, default notices, and repayment correspondence.',
        ],
        proceduralContextHeading: 'General Procedural Context',
        proceduralContext:
          'Financial recovery and negotiable instrument matters follow strict statutory notice windows, limitation rules, and documentary proof requirements before Magisterial, Civil, or statutory recovery forums.',
        proceduralDisclaimer:
          'Note: Statutory timelines for negotiable instruments and financial recovery proceedings are strict and vary based on forum and enactment.',
        relatedSlugs: ['civil-law', 'criminal-law', 'legal-drafting'],
        seoTitle: 'Banking & Finance Practice | Shirsath & Associates',
        seoDescription:
          'Factual overview of negotiable instruments, recovery proceedings, and financial documentation at Shirsath & Associates.',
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
          'Factual overview of Civil Law, Criminal Law, Family Law, Property Law, Legal Drafting, and Banking & Finance at Shirsath & Associates.',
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
