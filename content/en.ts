import type { SiteContent } from '@/lib/types';
import { SITE_CONFIG } from '@/lib/constants';

export const en: SiteContent = {
  locale: 'en',
  htmlLang: 'en-IN',
  brand: {
    name: 'Shirsath & Advocates',
    shortMark: 'S&A',
    subtitle: 'Dhule, Maharashtra',
    principalAdvocate: 'Adv. Chandan D. Shirsath',
    location: 'Dhule, Maharashtra',
    skipToContent: 'Skip to main content',
    openMenuLabel: 'Open navigation menu',
    closeMenuLabel: 'Close navigation menu',
    languageLabel: 'Language',
    switchLanguageLabel: 'Switch language',
  },
  navigation: [
    { id: 'home', label: 'Home', href: '/' },
    { id: 'about', label: 'About', href: '/about/' },
    { id: 'advocate', label: 'Advocate', href: '/advocate/' },
    { id: 'practice', label: 'Practice', href: '/practice/' },
    { id: 'office', label: 'Office', href: '/office/' },
    { id: 'contact', label: 'Contact', href: '/contact/' },
  ],
  footer: {
    chamberName: 'Shirsath & Advocates',
    chamberDesignation: "Advocates' Chambers",
    location: 'Dhule, Maharashtra',
    principalAdvocate: 'Adv. Chandan D. Shirsath',
    navigationHeading: 'Chamber Directory',
    areasServedLinkLabel: 'Areas Served',
    declarationLinkLabel: 'Declaration',
    disclaimerNote:
      'Informational chamber presence only. Formal professional declaration text is subject to final approval prior to production launch.',
    copyrightOwner: 'Shirsath & Advocates',
  },
  breadcrumbs: {
    ariaLabel: 'Breadcrumb',
    home: 'Home',
    about: 'About',
    advocate: 'Advocate',
    practice: 'Practice',
    office: 'Office',
    contact: 'Contact',
    declaration: 'Declaration',
  },
  home: {
    eyebrow: 'Legal Chamber · Dhule, Maharashtra',
    title: 'Shirsath & Advocates',
    subtitle: 'Adv. Chandan D. Shirsath',
    chamberDesignation: "Advocates' Chambers",
    chamberLocation: 'Dhule, Maharashtra',
    factualDescription:
      'An independent legal practice chamber in Dhule, Maharashtra, providing factual information regarding its principal advocate, areas of legal work, and chamber office.',
    primaryCta: 'Principal Advocate Profile',
    secondaryCta: 'Areas of Practice',
    introEyebrow: 'Chamber Overview',
    introHeading: 'Measured representation grounded in statutory precision and procedural discipline.',
    introBody: [
      'Shirsath & Advocates operates as a professional legal chamber in Dhule, Maharashtra, under the principal stewardship of Adv. Chandan D. Shirsath.',
      'This website serves exclusively as an informational resource for litigants, institutions, and visitors seeking verified details regarding the chamber, its scope of practice, and office correspondence.',
    ],
    introLinkLabel: 'Read about the chamber',
    particularsHeading: 'Professional Particulars',
    particulars: [
      { label: 'Name', value: 'Adv. Chandan D. Shirsath' },
      { label: 'Practice', value: 'Advocate' },
      { label: 'Location', value: 'Dhule, Maharashtra' },
      {
        label: 'Languages',
        value: 'English & Marathi (subject to final confirmation)',
      },
      {
        label: 'Enrolment & Bar Council',
        value: 'Pending final chamber verification',
      },
      {
        label: 'Qualifications',
        value: 'Pending final chamber verification',
      },
    ],
    advocateEyebrow: 'Principal Advocate',
    advocateHeading: 'Adv. Chandan D. Shirsath',
    advocateSummary:
      'Principal Advocate at Shirsath & Advocates, Dhule, Maharashtra. Enrolment credentials, Bar Council particulars, and verified academic qualifications remain subject to final chamber confirmation on the advocate profile.',
    advocateLinkLabel: 'View full advocate profile',
    practiceEyebrow: 'Practice Areas',
    practiceHeading: 'Areas of Legal Work',
    practiceDescription:
      'Factual overview of the principal legal domains addressed by the chamber, outlining the nature of matters and professional services undertaken.',
    practiceViewAllLabel: 'Explore all practice areas',
    practiceItemLinkLabel: 'View scope',
    officeEyebrow: 'Chamber Office',
    officeHeading: 'Office in Dhule, Maharashtra',
    officeSummary:
      'Situated in Dhule, Maharashtra. Detailed chamber street address, verified contact particulars, and confirmed office hours are published in the office directory.',
    officeLinkLabel: 'Office information',
    contactLinkLabel: 'Chamber enquiry',
    faqEyebrow: 'General Information',
    faqHeading: 'Frequently Asked Questions',
    faqDescription:
      'Factual answers regarding chamber scope, location, general document readiness, and the informational boundary of this website.',
    faqs: [
      {
        question: 'What areas of practice are addressed by the Chambers?',
        answer:
          'The chamber handles civil litigation, criminal defence and procedural representation, family law matters, property documentation and disputes, legal drafting, and banking and finance matters in Dhule, Maharashtra.',
      },
      {
        question: 'Where is the chamber office located?',
        answer:
          'Shirsath & Advocates operates in Dhule, Maharashtra. Confirmed street address details, telephone number, and office hours remain pending final chamber verification before production publication.',
      },
      {
        question: 'How can I contact the Chambers?',
        answer:
          'Written enquiries regarding general chamber particulars or office availability may be submitted through the Contact page, without attaching confidential or privileged case records prior to formal engagement.',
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
    eyebrow: 'About the Chamber',
    title: 'About Shirsath & Advocates',
    lead: 'A factual overview of the chamber’s professional identity, structured approach to legal proceedings, and commitment to clear communication.',
    sections: [
      {
        heading: 'Chamber Introduction',
        paragraphs: [
          'Shirsath & Advocates is a legal chamber based in Dhule, Maharashtra, led by Principal Advocate Adv. Chandan D. Shirsath.',
          'The chamber maintains an orderly practice focused on civil litigation, criminal defence and representation, family matters, property documentation and disputes, legal drafting, and banking and financial matters.',
        ],
      },
      {
        heading: 'Professional Approach',
        paragraphs: [
          'Every matter is examined through careful review of factual records, statutory frameworks, and procedural timelines before determining the appropriate legal course.',
          'Documentation, pleadings, and written opinions are prepared with clarity and restraint so clients understand the procedural posture of their matter without ambiguity.',
        ],
      },
      {
        heading: 'Practice Philosophy',
        paragraphs: [
          'Legal representation requires candour regarding procedural risks, evidentiary requirements, and statutory remedies. The chamber avoids speculative assurances and confines every engagement to verifiable legal principles.',
        ],
      },
    ],
    identityHeading: 'Professional Identity',
    identityItems: [
      { label: 'Chamber Name', value: 'Shirsath & Advocates' },
      { label: 'Principal Advocate', value: 'Adv. Chandan D. Shirsath' },
      { label: 'Location', value: 'Dhule, Maharashtra, India' },
      {
        label: 'Practice Structure',
        value: 'Independent Legal Practice Chamber (Factual history pending chamber confirmation)',
      },
    ],
    disclaimerHeading: 'Declaration & Disclaimer',
    disclaimerText:
      'The content on this page is informational only and does not create an advocate-client relationship or offer legal advice.',
    disclaimerLinkLabel: 'View full declaration page',
  },
  advocate: {
    eyebrow: 'Principal Advocate',
    pageTitle: 'Adv. Chandan D. Shirsath',
    pageLead:
      'Factual professional profile and verified-pending credential registry for the Principal Advocate of Shirsath & Advocates, Dhule.',
    name: 'Adv. Chandan D. Shirsath',
    designation: 'Principal Advocate',
    chamber: 'Shirsath & Advocates',
    location: 'Dhule, Maharashtra',
    enrolmentNumberLabel: 'Enrolment Number',
    enrolmentNumberValue: 'Enrolment number pending final chamber verification prior to launch.',
    enrolmentDateLabel: 'Enrolment Date',
    enrolmentDateValue: 'Enrolment date pending final chamber verification prior to launch.',
    barCouncilLabel: 'Bar Council',
    barCouncilValue: 'Bar Council registration particulars pending chamber confirmation.',
    barAssociationLabel: 'Bar Association',
    barAssociationValue: 'Bar Association membership details pending chamber confirmation.',
    qualificationsLabel: 'Educational Qualifications',
    qualificationsValue:
      'Verified academic and legal degrees will be published upon final chamber confirmation.',
    llmStatusLabel: 'LL.M. Status',
    llmStatusValue: 'LL.M. degree status pending final chamber confirmation.',
    languagesLabel: 'Working Languages',
    languagesValue: 'English and Marathi (subject to final chamber confirmation).',
    addressLabel: 'Professional Address',
    addressValue:
      'Dhule, Maharashtra (Specific chamber street address pending final confirmation prior to launch).',
    practiceAreasLabel: 'Professional Practice Areas',
    verificationNote:
      'Compliance Note: Unverified enrolment numbers, academic degrees, and association memberships are intentionally withheld pending formal verification by the Principal Advocate.',
    portraitSrc: '/images/advocate/advocate-placeholder.png',
    portraitAlt: 'Shirsath & Advocates architectural frame placeholder for Adv. Chandan D. Shirsath portrait',
    portraitCaption: 'Principal Advocate portrait to be supplied by the chamber.',
    biographyHeading: 'Professional Profile',
    biographyParagraphs: [
      'Adv. Chandan D. Shirsath serves as the Principal Advocate of Shirsath & Advocates in Dhule, Maharashtra.',
      'The chamber undertakes advisory, drafting, and court representation work across civil, criminal, family, property, legal drafting, and banking and finance matters, grounded in statutory compliance and factual record review.',
    ],
    credentialsHeading: 'Credentials & Chamber Particulars',
    practiceLinkLabel: 'Review practice areas',
    contactLinkLabel: 'Chamber correspondence',
  },
  practice: {
    eyebrow: 'Practice Information',
    title: 'Areas of Practice',
    lead: 'Practice information describing the nature of legal work undertaken by Shirsath & Advocates in Dhule, Maharashtra.',
    complianceNote:
      'The categories below set out factual descriptions of legal domains and procedural services without promotional claims or outcome assurances.',
    scopeDisclaimer:
      'Legal procedures, limitation periods, and statutory rules are subject to legislative amendment and judicial interpretation; all practice summaries are informational only and pending final chamber legal review.',
    legalInfoHeading: 'Legal Information Scope',
    legalInfoNote:
      'Detailed statutory notes or educational resources corresponding to individual practice areas are added only following factual verification and Principal Advocate approval.',
    overviewHeading: 'What This Area Involves',
    relatedHeading: 'Related Areas of Practice',
    backToAllLabel: 'All practice areas',
    detailLinkLabel: 'Read practice details',
    advocateLinkLabel: 'Principal Advocate profile',
    contactLinkLabel: 'Contact the chamber',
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
        seoTitle: 'Civil Law Practice | Shirsath & Advocates, Dhule',
        seoDescription:
          'Factual overview of civil litigation, suits, injunctions, and civil representation undertaken by Shirsath & Advocates in Dhule, Maharashtra.',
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
        seoTitle: 'Criminal Law Practice | Shirsath & Advocates, Dhule',
        seoDescription:
          'Factual overview of criminal defence, bail applications, trials, and procedural representation at Shirsath & Advocates, Dhule.',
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
        seoTitle: 'Family Law Practice | Shirsath & Advocates, Dhule',
        seoDescription:
          'Factual overview of matrimonial, custody, maintenance, and family law representation at Shirsath & Advocates, Dhule.',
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
        seoTitle: 'Property Law Practice | Shirsath & Advocates, Dhule',
        seoDescription:
          'Factual overview of property due diligence, title review, partition disputes, and property documentation at Shirsath & Advocates, Dhule.',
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
        seoTitle: 'Legal Drafting Services | Shirsath & Advocates, Dhule',
        seoDescription:
          'Factual overview of agreements, legal notices, affidavits, declarations, correspondence, and property-related legal drafting at Shirsath & Advocates, Dhule.',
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
        seoTitle: 'Banking & Finance Practice | Shirsath & Advocates, Dhule',
        seoDescription:
          'Factual overview of negotiable instruments, recovery proceedings, and financial documentation at Shirsath & Advocates, Dhule.',
      },
    ],
  },
  office: {
    eyebrow: 'Chamber Office',
    title: 'Dhule Chamber Office',
    lead: 'Official location and correspondence particulars for Shirsath & Advocates in Dhule, Maharashtra.',
    name: 'Shirsath & Advocates',
    location: 'Dhule, Maharashtra, India',
    addressLabel: 'Office Address',
    addressValue:
      'Dhule, Maharashtra (Exact chamber street address and suite details to be updated upon final confirmation).',
    phoneLabel: 'Telephone',
    phoneValue: 'Chamber telephone number to be updated prior to publication.',
    emailLabel: 'Electronic Mail',
    emailValue: 'Official chamber email to be updated prior to publication.',
    timingsLabel: 'Office Timings',
    timingsValue: 'Office timings to be confirmed prior to publication.',
    mapHeading: 'Geographic Location',
    mapDescription:
      'The chamber operates from Dhule, Maharashtra. An exact street-level map pin will be published once the chamber street address is confirmed.',
    mapLinkLabel: 'View Dhule, Maharashtra on Google Maps',
    mapUrl: SITE_CONFIG.googleMapsUrl,
    imageSrc: '/images/office/office-placeholder.png',
    imageAlt: 'Shirsath & Advocates chamber placeholder graphic for Dhule, Maharashtra',
    imageCaption: 'Chamber office photography to be supplied prior to launch.',
    verificationNotice:
      'Placeholder Notice: Street address, direct telephone number, official email, and office timings remain marked for verification and will be updated before production release.',
    detailsHeading: 'Office Particulars',
    directionsLabel: 'Directions & Proximity',
    directionsValue:
      'Specific street directions and court-precinct landmarks in Dhule will be published once the chamber street address is confirmed.',
    declarationHeading: 'Professional Declaration',
    declarationSummary:
      'Viewing office information or initiating contact does not establish an advocate-client relationship.',
    declarationLinkLabel: 'Read declaration page',
    contactLinkLabel: 'Send a written enquiry',
  },
  contact: {
    eyebrow: 'Chamber Correspondence',
    title: 'Contact Shirsath & Advocates',
    lead: 'Submit a factual written enquiry to the chamber. Please refrain from transmitting confidential or privileged case details prior to formal engagement.',
    formHeading: 'Written Enquiry Form',
    detailsHeading: 'Chamber Particulars',
    officeMapLinkLabel: 'Office location & directions',
    declarationReminder:
      'Submitting this form does not create an advocate-client relationship, nor does it guarantee immediate response or legal representation.',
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
        'Important Notice: Do not include confidential legal information, sensitive personal identification numbers, or privileged case records in this form.',
      submit: 'Submit Enquiry',
      submitting: 'Submitting Enquiry…',
      successTitle: 'Enquiry Received',
      successMessage:
        'Thank you for contacting Shirsath & Advocates. Your enquiry has been recorded and an acknowledgement has been dispatched to your email address.',
      errorTitle: 'Unable to Submit Enquiry',
      errorFallback:
        'Your enquiry could not be processed at this moment. Please check your details and try again later.',
    },
  },
  entryDisclaimer: {
    eyebrow: 'Professional Notice',
    chamberSubtitle: "Advocates' Chambers · Dhule, Maharashtra",
    title: 'Informational Notice & Professional Declaration',
    noticeParagraphs: [
      'This website is intended to provide general factual information about Shirsath & Advocates and Adv. Chandan D. Shirsath in Dhule, Maharashtra, without solicitation or advertisement.',
      'The information available on this website does not constitute legal advice and accessing or using this website does not create an advocate-client relationship.',
    ],
    provisionalNotice:
      'Provisional Notice: Formal professional declaration wording remains subject to final approval by Adv. Chandan D. Shirsath prior to production launch.',
    readDeclarationLabel: 'Read full declaration',
    checkboxLabel: 'I have read and understood this notice and wish to proceed.',
    validationError:
      'Please tick the confirmation box above to acknowledge this notice before proceeding.',
    proceedLabel: 'I Understand & Proceed',
    declineLabel: 'Decline & Exit',
    declinedHeading: 'Access Declined',
    declinedBody:
      'You have elected not to proceed to the informational website of Shirsath & Advocates, Dhule.',
    declinedInstruction:
      'You may close this browser tab, navigate back to your previous page, or review the professional notice again below.',
    reopenNoticeLabel: 'Review Professional Notice',
    goBackLabel: 'Return to Previous Page',
  },
  quickContact: {
    pillLabel: 'Quick Contact',
    modalTitle: 'Quick Contact',
    closeLabel: 'Close quick contact panel',
    locationLabel: 'Location',
    practiceLabel: 'Practice Area',
    generalPracticeFallback: 'Chamber Legal Practice',
    advocateLabel: 'Verified Advocate',
    pendingCoverageLabel: 'Advocate coverage verification pending for this location.',
    callLabel: 'Call Chamber',
    emailLabel: 'Email Chamber',
    contactFormLabel: 'Contact Form',
    notice:
      'Submitting this form does not create an advocate-client relationship. Please do not include confidential or highly sensitive information.',
    channelsPendingNote:
      'Direct tel: and mailto: options appear once chamber phone and email particulars are confirmed.',
  },
  declaration: {
    eyebrow: 'Regulatory & Informational Notice',
    title: 'Professional Declaration & Disclaimer',
    lead: 'Provisional informational declaration awaiting final legal text approval by Adv. Chandan D. Shirsath prior to production launch.',
    approvalBannerHeading: 'Draft Notice — Pending Final Chamber Approval',
    approvalBannerBody:
      'Per chamber compliance policy, the final binding Bar Council / professional declaration text must be supplied and approved by the Principal Advocate prior to production publication. The summary below states only the factual informational boundaries of this V1 build.',
    statements: [
      {
        heading: '1. No Solicitation or Advertisement',
        body: 'This website is intended solely to furnish factual information about Shirsath & Advocates and Adv. Chandan D. Shirsath in Dhule, Maharashtra. Nothing on this website should be construed as solicitation, invitation, or advertisement of legal services.',
      },
      {
        heading: '2. Informational Purpose Only',
        body: 'Materials describing legal practice areas are general, factual overviews of the nature of legal work undertaken by the chamber and do not constitute formal legal advice or legal opinion.',
      },
      {
        heading: '3. No Advocate-Client Relationship',
        body: 'Accessing this website or submitting an enquiry through the contact page does not create an advocate-client relationship between the visitor and Shirsath & Advocates or Adv. Chandan D. Shirsath.',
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
      'The link you followed may have moved or does not correspond to a published page within Shirsath & Advocates.',
    homeLabel: 'Return to Home',
    practiceLabel: 'Areas of Practice',
    contactLabel: 'Contact Chamber',
  },
  seo: {
    defaultTitle: 'Shirsath & Advocates | Dhule, Maharashtra',
    defaultDescription:
      'Factual legal chamber website for Shirsath & Advocates and Principal Advocate Adv. Chandan D. Shirsath in Dhule, Maharashtra.',
    pages: {
      home: {
        title: 'Shirsath & Advocates | Dhule, Maharashtra',
        description:
          'Official informational website of Shirsath & Advocates, led by Principal Advocate Adv. Chandan D. Shirsath in Dhule, Maharashtra.',
      },
      about: {
        title: 'About the Chamber | Shirsath & Advocates',
        description:
          'Overview of Shirsath & Advocates, professional approach, and legal practice philosophy in Dhule, Maharashtra.',
      },
      advocate: {
        title: 'Adv. Chandan D. Shirsath | Shirsath & Advocates',
        description:
          'Principal Advocate profile of Adv. Chandan D. Shirsath at Shirsath & Advocates, Dhule, Maharashtra.',
      },
      practice: {
        title: 'Areas of Practice | Shirsath & Advocates',
        description:
          'Factual overview of Civil Law, Criminal Law, Family Law, Property Law, Legal Drafting, and Banking & Finance at Shirsath & Advocates.',
      },
      office: {
        title: 'Shirsath & Advocates | Office in Dhule',
        description:
          'Dhule office location notice, map reference, correspondence channels, and pending street and timing particulars for Shirsath & Advocates.',
      },
      contact: {
        title: 'Contact | Shirsath & Advocates',
        description:
          'Submit a written chamber enquiry and review correspondence instructions and office particulars for Shirsath & Advocates in Dhule, Maharashtra.',
      },
      declaration: {
        title: 'Professional Declaration | Shirsath & Advocates',
        description:
          'Statutory declaration and informational boundary notice confirming no legal solicitation or advocate-client relationship by Shirsath & Advocates.',
      },
    },
  },
};
