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
    location: 'Maharashtra, India',
    skipToContent: 'Skip to main content',
    openMenuLabel: 'Open navigation menu',
    closeMenuLabel: 'Close navigation menu',
    languageLabel: 'Language',
    switchLanguageLabel: 'Switch language',
  },
  navigation: [
    { id: 'home', label: 'Home', href: '/' },
    { id: 'about', label: 'About', href: '/about/' },
    { id: 'advocates', label: 'Advocates', href: '/advocates/' },
    { id: 'practice', label: 'Practice Areas', href: '/practice/' },
    { id: 'areas-served', label: 'Areas Served', href: '/areas-served/' },
    { id: 'office', label: 'Office', href: '/office/' },
    { id: 'contact', label: 'Contact', href: '/contact/' },
  ],
  footer: {
    organizationName: 'Shirsath & Associates',
    organizationDesignation: 'Advocates & Legal Associates',
    location: 'Maharashtra, India',
    practiceSummary: 'Multi-district legal practice structured across a four-district framework.',
    navigationHeading: 'Practice Directory',
    areasServedLinkLabel: 'Areas Served',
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
    areasServed: 'Areas Served',
    office: 'Office',
    contact: 'Contact',
    declaration: 'Declaration',
  },
  home: {
    eyebrow: 'Legal Practice · Multi-District Framework',
    title: 'Shirsath & Associates',
    subtitle: 'Advocates & Legal Practitioners',
    organizationDesignation: 'Professional Legal Practice',
    serviceScopeLabel: 'Four-District Framework · 4–5 Advocate Team Structure',
    factualDescription:
      'An independent multi-district legal practice operating through a structured team of advocates across approved practice areas in Maharashtra.',
    primaryCta: 'Legal Team & Advocates',
    secondaryCta: 'Areas of Practice',
    introEyebrow: 'Organization Overview',
    introHeading: 'Measured representation grounded in statutory precision and procedural discipline.',
    introBody: [
      'Shirsath & Associates functions as a coordinated legal practice structured around a four-district framework and a team model encompassing four to five advocate positions.',
      'This website provides strictly factual information regarding the organization, its advocates, core areas of legal practice, district verification status, and official office correspondence.',
    ],
    introLinkLabel: 'About Shirsath & Associates',
    particularsHeading: 'Organization Particulars',
    particulars: [
      { label: 'Organization', value: 'Shirsath & Associates' },
      { label: 'Practice Model', value: 'Team-based multi-district legal practice (4–5 advocate framework)' },
      { label: 'Jurisdiction Framework', value: 'Four-district service framework in Maharashtra' },
      { label: 'Languages', value: 'English and Marathi' },
      {
        label: 'Team Credentials',
        value: 'Bar Council enrolment & degrees published upon verification',
      },
      {
        label: 'Office Particulars',
        value: 'Street address, timings & contact details disclosed upon confirmation',
      },
    ],
    teamEyebrow: 'Legal Team',
    teamHeading: 'Advocates & Professional Team',
    teamSummary:
      'Shirsath & Associates operates through a structured 4–5 advocate team framework covering verified legal work across approved districts. Individual profiles and enrolment credentials appear strictly upon formal verification.',
    teamLinkLabel: 'View all advocates & team framework',
    advocateLinkLabel: 'View principal advocate profile',
    practiceEyebrow: 'Practice Areas',
    practiceHeading: 'Areas of Legal Work',
    practiceDescription:
      'Factual overview of the principal legal domains addressed by the practice, outlining the nature of matters and professional services undertaken.',
    practiceViewAllLabel: 'Explore all practice areas',
    practiceItemLinkLabel: 'View scope',
    coverageEyebrow: 'Multi-District Coverage & Office',
    coverageHeading: 'Four-District Framework & Official Office',
    coverageSummary:
      'Service availability is organized across four districts in Maharashtra, combining verified district representation in Dhule with approved city and taluka consultation coverage across Nashik, Pune, and Nandurbar.',
    officeLinkLabel: 'Office information',
    contactLinkLabel: 'Official enquiry',
    faqEyebrow: 'General Information',
    faqHeading: 'Frequently Asked Questions',
    faqDescription:
      'Factual answers regarding organization structure, district coverage, general document readiness, and the informational boundary of this website.',
    faqs: [
      {
        question: 'What areas of practice are addressed by Shirsath & Associates?',
        answer:
          'The practice addresses civil litigation, criminal defence and procedural representation, family law matters, property documentation and disputes, legal drafting, and banking and finance matters across verified jurisdictions.',
      },
      {
        question: 'How is multi-district coverage structured and published?',
        answer:
          'Coverage is structured across four districts in Maharashtra: Dhule, Nashik, Pune, and Nandurbar. Verified practice-area representation operates in Dhule District alongside 35 approved city and taluka service pages across Nashik, Pune, and Nandurbar without implying local branch street offices.',
      },
      {
        question: 'How can enquiries be addressed to the office?',
        answer:
          'Written enquiries regarding general practice information or appointment coordination may be submitted through the Contact page, without attaching confidential or privileged case records prior to formal engagement.',
      },
      {
        question: 'What general records are useful prior to an initial discussion?',
        answer:
          'Depending on the subject matter, organized copies of prior notices, pleadings, contracts, revenue or title extracts (such as 7/12 extracts where relevant), and chronological dates assist factual record review.',
      },
      {
        question: 'Does accessing this website establish an advocate-client relationship or provide legal advice?',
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
    eyebrow: 'About the Organization',
    title: 'About Shirsath & Associates',
    lead: 'Factual overview of Shirsath & Associates, our structured multi-district practice model, team of advocates, and commitment to clear procedural communication.',
    sections: [
      {
        heading: '1. Who We Are',
        paragraphs: [
          'Shirsath & Associates is a structured legal practice organized around a collaborative associates model rather than a single-practitioner presence.',
          'Operating within Maharashtra, the practice combines statutory review, structured drafting, and courtroom advocacy across civil, criminal, family, property, legal drafting, and banking and financial domains.',
        ],
      },
      {
        heading: '2. Professional Approach',
        paragraphs: [
          'Every matter is examined through careful scrutiny of factual records, applicable statutory frameworks, and procedural timelines prior to advising or preparing pleadings.',
          'Written submissions, notices, and transactional instruments are drafted with clarity and restraint so parties understand procedural posture without ambiguity or speculative assurances.',
        ],
      },
      {
        heading: '3. Team of Advocates',
        paragraphs: [
          'The organizational team model comprises four to five advocate positions led by Principal Advocate Adv. Chandan D. Shirsath alongside associate advocate roles.',
          'In strict compliance with factual verification standards, additional associate names, academic credentials, and Bar Council enrolments are published on the Advocates directory only after official verification.',
        ],
      },
      {
        heading: '4. Practice Areas',
        paragraphs: [
          'Legal representation covers Civil Law, Criminal Law, Family Law, Property Law, Legal Drafting, and Banking & Finance, with clear scope boundaries documented on each dedicated practice page.',
        ],
      },
      {
        heading: '5. Four-District Service Coverage',
        paragraphs: [
          'Geographic coverage is architected across a four-district framework comprising Dhule, Nashik, Pune, and Nandurbar Districts in Maharashtra.',
          'Verified district representation operates in Dhule District, while 35 approved city and taluka consultation pages are published across Nashik, Pune, and Nandurbar; district-wide regional hubs remain subject to consolidated confirmation.',
        ],
      },
      {
        heading: '6. Professional Standards',
        paragraphs: [
          'Shirsath & Associates adheres strictly to non-solicitation rules, verification-gated disclosure of particulars, confidentiality boundaries on correspondence, and transparent jurisdictional notices.',
        ],
      },
    ],
    identityHeading: 'Organization Identity',
    identityItems: [
      { label: 'Organization Name', value: 'Shirsath & Associates' },
      { label: 'Practice Structure', value: 'Multi-district legal practice (4–5 advocate team model)' },
      { label: 'Principal Leadership', value: 'Adv. Chandan D. Shirsath' },
      {
        label: 'Geographic Coverage',
        value: 'Dhule District (Verified Hub) · 35 Active City & Taluka Pages (Nashik, Pune, Nandurbar)',
      },
    ],
    disclaimerHeading: 'Declaration & Disclaimer',
    disclaimerText:
      'The content on this page is informational only and does not create an advocate-client relationship or offer legal advice.',
    disclaimerLinkLabel: 'View full declaration page',
  },
  team: {
    eyebrow: 'Legal Team Registry',
    title: 'Advocates & Professional Team',
    lead: 'Factual overview of the Shirsath & Associates legal team structured across four to five advocate positions covering our approved practice areas and verified districts.',
    overviewHeading: 'Team Structure & Verification Policy',
    overviewParagraphs: [
      'Shirsath & Associates is organized as a collaborative practice incorporating principal leadership and associate advocate positions across designated district jurisdictions and practice domains.',
      'Individual advocate profiles, Bar Council enrolment particulars, academic degrees, and photographs are published only after formal verification. Unconfirmed team positions are listed strictly as organizational slots without unverified names.',
    ],
    activeMembersHeading: 'Published Advocate Profiles',
    pendingMembersHeading: 'Practice Team Positions (Awaiting Individual Verification)',
    pendingMembersNotice:
      'In accordance with factual publication controls, associate names, Bar Council particulars, photographs, and individual profile pages are withheld until formally confirmed by the firm.',
    pendingCredentialsLabel: 'Credentials & Enrolment Status',
    pendingPositionDescription:
      'Team position reserved within the Shirsath & Associates multi-district practice; individual counsel particulars will be published upon verification.',
    viewProfileLabel: 'View verified profile',
    coverageHeading: 'Verified Practice & District Attribution',
    coverageDescription:
      'Active representation across approved districts and practice categories reflects verified coverage entries only.',
    backToTeamLabel: 'Back to all advocates',
  },
  advocate: {
    eyebrow: 'Legal Team · Profile',
    pageTitle: 'Adv. Chandan D. Shirsath',
    pageLead:
      'Factual professional profile and verification-gated credential registry within Shirsath & Associates.',
    name: 'Adv. Chandan D. Shirsath',
    designation: 'Principal Advocate',
    organization: 'Shirsath & Associates',
    jurisdictionSummary: 'Verified District Coverage: Dhule, Maharashtra',
    enrolmentNumberLabel: 'Enrolment Number',
    enrolmentNumberValue: 'Enrolment number pending final verification.',
    enrolmentDateLabel: 'Enrolment Date',
    enrolmentDateValue: 'Enrolment date pending final verification.',
    barCouncilLabel: 'Bar Council',
    barCouncilValue: 'Bar Council registration particulars pending confirmation.',
    barAssociationLabel: 'Bar Association',
    barAssociationValue: 'Bar Association membership details pending confirmation.',
    qualificationsLabel: 'Educational Qualifications',
    qualificationsValue:
      'Verified academic and legal degrees will be published upon final confirmation.',
    llmStatusLabel: 'LL.M. Status',
    llmStatusValue: 'LL.M. degree particulars pending confirmation.',
    languagesLabel: 'Working Languages',
    languagesValue: 'English and Marathi',
    addressLabel: 'Office Correspondence',
    addressValue:
      'Official office street address particulars remain pending final verification.',
    practiceAreasLabel: 'Professional Practice Areas',
    verificationNote:
      'Compliance Note: Unverified enrolment numbers, academic degrees, and association memberships are intentionally withheld pending formal owner verification.',
    portraitSrc: '/images/advocate/advocate-placeholder.png',
    portraitAlt: 'Shirsath & Associates verified counsel portrait frame for Adv. Chandan D. Shirsath',
    portraitCaption: 'Advocate portrait to be supplied prior to publication.',
    biographyHeading: 'Professional Profile',
    biographyParagraphs: [
      'Adv. Chandan D. Shirsath serves as Principal Advocate at Shirsath & Associates.',
      'Working within the team framework across verified district jurisdiction, the practice addresses civil, criminal, family, property, legal drafting, and banking and finance matters grounded in statutory compliance and factual record scrutiny.',
    ],
    credentialsHeading: 'Credentials & Practice Particulars',
    practiceLinkLabel: 'Review practice areas',
    contactLinkLabel: 'Official correspondence',
  },
  practice: {
    eyebrow: 'Practice Information',
    title: 'Areas of Practice',
    lead: 'Factual overview of the legal domains and procedural services undertaken by Shirsath & Associates across verified jurisdictions.',
    complianceNote:
      'The categories below set out factual descriptions of legal domains and procedural services without promotional claims or outcome assurances.',
    scopeDisclaimer:
      'Legal procedures, limitation periods, and statutory rules are subject to legislative amendment and judicial interpretation; practice summaries provide general informational context and do not constitute legal advice.',
    legalInfoHeading: 'Legal Information Scope',
    legalInfoNote:
      'Detailed statutory notes or educational resources corresponding to individual practice areas are added only following factual verification and owner approval.',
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
          'Prior registered conveyances, sale deeds, partition deeds, and wills or probate orders.',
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
    lead: 'Official office details, correspondence instructions, and multi-district verification boundary for Shirsath & Associates.',
    name: 'Shirsath & Associates',
    location: 'Maharashtra, India',
    addressLabel: 'Office Address',
    addressValue:
      'Office street address and suite details to be updated upon final owner confirmation.',
    phoneLabel: 'Telephone',
    phoneValue: 'Office telephone number to be updated prior to publication.',
    emailLabel: 'Electronic Mail',
    emailValue: 'Official office email to be updated prior to publication.',
    timingsLabel: 'Office Timings',
    timingsValue: 'Office timings to be confirmed prior to publication.',
    mapHeading: 'Location & Jurisdiction Boundary',
    mapDescription:
      'An exact street-level map reference will be published once official office address particulars are verified. Coverage across multiple districts does not imply separate physical branch offices in every covered district.',
    mapLinkLabel: 'View Office Location on Map',
    mapUrl: SITE_CONFIG.googleMapsUrl || null,
    imageSrc: '/images/office/office-placeholder.png',
    imageAlt: 'Shirsath & Associates office visual pending official office photography',
    imageCaption: 'Official office photography will be published upon verification.',
    verificationNotice:
      'Verification Notice: Street address, direct telephone number, official email, and consultation timings remain marked for verification and will be updated upon official confirmation.',
    detailsHeading: 'Office Particulars',
    directionsLabel: 'Jurisdiction Coverage & Appointments',
    directionsValue:
      'Physical consultations and record reviews are coordinated strictly per confirmed office particulars once verified.',
    multiDistrictOfficeNote:
      'Important Notice: Shirsath & Associates provides legal consultation coverage across Dhule District and activated city and taluka locations in Nashik, Pune, and Nandurbar; listing a service location does not represent a separate physical branch office.',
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
      'Submitting this form does not create an advocate-client relationship. Please do not include confidential or highly sensitive information.',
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
    organizationSubtitle: 'Advocates & Legal Associates · Maharashtra',
    title: 'Informational Notice & Professional Declaration',
    noticeParagraphs: [
      'This website is intended to provide general factual information about Shirsath & Associates and its advocates without solicitation or advertisement.',
      'The information available on this website does not constitute legal advice and accessing or using this website does not create an advocate-client relationship.',
    ],
    provisionalNotice:
      'Notice: Formal professional declaration wording remains subject to final owner confirmation.',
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
  quickContact: {
    pillLabel: 'Quick Contact',
    modalTitle: 'Contact Shirsath & Associates',
    closeLabel: 'Close quick contact panel',
    locationLabel: 'Location Context',
    practiceLabel: 'Practice Area',
    generalPracticeFallback: 'Multi-District Legal Practice',
    advocateLabel: 'Verified Team Coverage',
    pendingCoverageLabel: 'Specific branch counsel and office details for this district are awaiting confirmation.',
    callLabel: 'Call Office',
    emailLabel: 'Email Office',
    contactFormLabel: 'Contact Form',
    notice:
      'Submitting this form does not create an advocate-client relationship. Please do not include confidential or highly sensitive information.',
    channelsPendingNote:
      'Direct tel: and mailto: channels appear once official office phone and email particulars are confirmed.',
  },
  declaration: {
    eyebrow: 'Regulatory & Informational Notice',
    title: 'Professional Declaration & Disclaimer',
    lead: 'Informational professional declaration summarizing non-solicitation and educational boundaries; formal binding text remains subject to final owner confirmation.',
    approvalBannerHeading: 'Notice — Owner Declaration Confirmation Status',
    approvalBannerBody:
      'Per Bar Council non-solicitation standards, the formal binding professional declaration wording is maintained under owner confirmation. The summary below states only the factual informational boundaries of this website.',
    statements: [
      {
        heading: '1. No Solicitation or Advertisement',
        body: 'This website is intended solely to furnish factual information about Shirsath & Associates and its advocates. Nothing on this website should be construed as solicitation, invitation, or advertisement of legal services.',
      },
      {
        heading: '2. Informational Purpose Only',
        body: 'Materials describing legal practice areas and district verification status are general factual overviews and do not constitute formal legal advice or legal opinion.',
      },
      {
        heading: '3. No Advocate-Client Relationship',
        body: 'Accessing this website or submitting an enquiry through the contact page does not create an advocate-client relationship between the visitor and Shirsath & Associates or any advocate.',
      },
      {
        heading: '4. Confidentiality Caution',
        body: 'Visitors are requested not to transmit confidential, privileged, or time-sensitive case information through the online contact form unless expressly instructed following formal engagement.',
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
    defaultTitle: 'Shirsath & Associates | Advocates & Legal Practice',
    defaultDescription:
      'Official informational website for Shirsath & Associates, detailing its team of advocates, six practice areas, and four-district service framework in Maharashtra.',
    pages: {
      home: {
        title: 'Shirsath & Associates | Advocates & Legal Practice',
        description:
          'Official informational website for Shirsath & Associates, presenting verified legal team particulars, six practice domains, and four-district framework coverage.',
      },
      about: {
        title: 'About | Shirsath & Associates',
        description:
          'Overview of Shirsath & Associates, team of advocates, professional approach, multi-district coverage model, and standards.',
      },
      advocates: {
        title: 'Advocates & Legal Team | Shirsath & Associates',
        description:
          'Team directory for Shirsath & Associates presenting verified advocate profile particulars, reserved team positions, and practice coverage.',
      },
      advocateProfile: {
        title: 'Adv. Chandan D. Shirsath | Shirsath & Associates',
        description:
          'Principal Advocate profile of Adv. Chandan D. Shirsath within the Shirsath & Associates legal team.',
      },
      practice: {
        title: 'Practice Areas | Shirsath & Associates',
        description:
          'Factual overview of Civil Law, Criminal Law, Family Law, Property Law, Legal Drafting, and Banking & Finance at Shirsath & Associates.',
      },
      office: {
        title: 'Office | Shirsath & Associates',
        description:
          'Official office status, verification notice, and correspondence guidelines for Shirsath & Associates.',
      },
      contact: {
        title: 'Contact | Shirsath & Associates',
        description:
          'Submit a written enquiry and review official correspondence rules for Shirsath & Associates.',
      },
      declaration: {
        title: 'Professional Declaration | Shirsath & Associates',
        description:
          'Statutory declaration and informational boundary notice confirming no legal solicitation or advocate-client relationship by Shirsath & Associates.',
      },
    },
  },
};
