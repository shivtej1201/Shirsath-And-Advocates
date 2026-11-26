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
    { id: 'home', label: 'Home', href: '/en/' },
    { id: 'about', label: 'About', href: '/en/about/' },
    { id: 'advocate', label: 'Advocate', href: '/en/advocate/' },
    { id: 'practice', label: 'Practice', href: '/en/practice/' },
    { id: 'office', label: 'Office', href: '/en/office/' },
    { id: 'contact', label: 'Contact', href: '/en/contact/' },
  ],
  footer: {
    chamberName: 'Shirsath & Advocates',
    location: 'Dhule, Maharashtra',
    principalAdvocate: 'Adv. Chandan D. Shirsath',
    navigationHeading: 'Chamber Directory',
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
    advocateEyebrow: 'Principal Advocate',
    advocateHeading: 'Adv. Chandan D. Shirsath',
    advocateSummary:
      'Principal Advocate at Shirsath & Advocates, Dhule, Maharashtra. Detailed enrolment credentials, Bar Council particulars, and verified qualifications are maintained in the advocate profile.',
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
    declarationEyebrow: 'Professional Notice',
    declarationHeading: 'Professional Declaration & Informational Scope',
    declarationSummary:
      'In accordance with professional standards governing legal practitioners in India, this website presents purely factual information and does not constitute solicitation or advertisement.',
    declarationLinkLabel: 'Read declaration notice',
  },
  about: {
    eyebrow: 'About the Chamber',
    title: 'Shirsath & Advocates',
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
        natureOfWorkHeading: 'Nature of Legal Work',
        natureOfWork: [
          'Institution and defence of original civil suits, summary suits, and execution proceedings.',
          'Applications for temporary and permanent injunctions, specific performance, and declaratory reliefs.',
          'Civil appeals, revision petitions, and miscellaneous civil applications before competent courts.',
          'Review of commercial agreements, notices, and civil evidentiary records prior to filing.',
        ],
        servicesHeading: 'Professional Services Provided',
        servicesProvided: [
          'Drafting and filing of plaints, written statements, affidavits, and interlocutory applications.',
          'Issuance and reply to statutory and contractual legal notices.',
          'Court representation during framing of issues, evidence recording, and final arguments.',
          'Execution and enforcement proceedings following civil decrees.',
        ],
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
        natureOfWorkHeading: 'Nature of Legal Work',
        natureOfWork: [
          'Regular bail, anticipatory bail, and bail modification or cancellation proceedings.',
          'Criminal trial defence and prosecution assistance in magisterial and sessions matters.',
          'Proceedings under special penal enactments and dishonour of negotiable instruments.',
          'Criminal revisions, appeals, and miscellaneous applications before appellate forums.',
        ],
        servicesHeading: 'Professional Services Provided',
        servicesProvided: [
          'Scrutiny of First Information Reports, charge sheets, and remand papers.',
          'Drafting of bail applications, discharge applications, and criminal petitions.',
          'Cross-examination of witnesses and presentation of final legal arguments.',
          'Advisory review of criminal complaints and statutory notices.',
        ],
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
        natureOfWorkHeading: 'Nature of Legal Work',
        natureOfWork: [
          'Petitions for divorce by mutual consent or contested matrimonial proceedings.',
          'Applications concerning maintenance, alimony, and interim support.',
          'Child custody, guardianship, and visitation proceedings.',
          'Proceedings under domestic protection and family welfare enactments.',
        ],
        servicesHeading: 'Professional Services Provided',
        servicesProvided: [
          'Drafting of matrimonial petitions, written replies, and consent terms.',
          'Representation during court-annexed mediation and settlement conferences.',
          'Preparation of family settlement memoranda and custody arrangements.',
          'Appellate and execution proceedings arising out of family court orders.',
        ],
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
          'Title verification, partition suits, land disputes, tenancy matters, and immovable property documentation.',
        overview:
          'Property Law governs ownership, transfer, possession, inheritance, and encumbrances over immovable property, combining meticulous title scrutiny with civil and revenue litigation where disputes arise.',
        natureOfWorkHeading: 'Nature of Legal Work',
        natureOfWork: [
          'Title verification and examination of revenue records, 7/12 extracts, and mutation entries.',
          'Partition, possession, boundary, and declaration of title suits.',
          'Landlord-tenant disputes, eviction proceedings, and leave-and-licence matters.',
          'Revenue appeals and proceedings concerning agricultural and non-agricultural land.',
        ],
        servicesHeading: 'Professional Services Provided',
        servicesProvided: [
          'Title due diligence reports and chain-of-title verification.',
          'Drafting of sale deeds, gift deeds, partition deeds, release deeds, and lease agreements.',
          'Litigation representation in civil and revenue property disputes.',
          'Public notices, objections, and title clarification correspondence.',
        ],
        relatedSlugs: ['civil-law', 'legal-drafting', 'banking-finance'],
        seoTitle: 'Property Law Practice | Shirsath & Advocates, Dhule',
        seoDescription:
          'Factual overview of immovable property disputes, title verification, and property documentation at Shirsath & Advocates, Dhule.',
      },
      {
        slug: 'legal-drafting',
        number: '05',
        title: 'Legal Drafting',
        shortSummary:
          'Preparation and review of agreements, conveyancing instruments, affidavits, and statutory notices.',
        overview:
          'Legal Drafting focuses on translating commercial, personal, and procedural intent into precise, enforceable written instruments that reflect applicable statutory requirements and minimize ambiguity.',
        natureOfWorkHeading: 'Nature of Legal Work',
        natureOfWork: [
          'Commercial contracts, partnership deeds, service agreements, and memoranda of understanding.',
          'Conveyancing instruments including sale agreements, powers of attorney, wills, and trust deeds.',
          'Statutory legal notices, replies, rejoinders, and formal compliance representations.',
          'Affidavits, indemnity bonds, declarations, and settlement deeds.',
        ],
        servicesHeading: 'Professional Services Provided',
        servicesProvided: [
          'Custom drafting of bilateral and multilateral agreements tailored to factual terms.',
          'Clause-by-clause review and risk identification of existing draft contracts.',
          'Preparation of pleadings, written submissions, and statutory applications.',
          'Verification of execution formalities, stamp duty considerations, and registration prerequisites.',
        ],
        relatedSlugs: ['property-law', 'civil-law', 'banking-finance'],
        seoTitle: 'Legal Drafting Services | Shirsath & Advocates, Dhule',
        seoDescription:
          'Factual overview of contracts, conveyancing instruments, affidavits, and legal drafting undertaken by Shirsath & Advocates, Dhule.',
      },
      {
        slug: 'banking-finance',
        number: '06',
        title: 'Banking & Finance',
        shortSummary:
          'Negotiable instruments proceedings, recovery matters, securitisation compliance, and financial documentation.',
        overview:
          'Banking & Finance covers legal issues arising out of credit facilities, security creation, recovery proceedings, and statutory compliance involving financial institutions, borrowers, and commercial entities.',
        natureOfWorkHeading: 'Nature of Legal Work',
        natureOfWork: [
          'Proceedings under Section 138 of the Negotiable Instruments Act concerning cheque dishonour.',
          'Debt recovery claims, summary suits, and security enforcement defences.',
          'Review of loan agreements, mortgage deeds, hypothecation instruments, and guarantees.',
          'Advisory review of statutory demand notices and repayment settlement terms.',
        ],
        servicesHeading: 'Professional Services Provided',
        servicesProvided: [
          'Drafting and reply to statutory demand notices under negotiable instrument laws.',
          'Representation in recovery and dishonour proceedings before competent courts.',
          'Scrutiny of financial security documentation and title search coordination.',
          'Preparation of structured settlement agreements and discharge confirmations.',
        ],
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
          'Office location and correspondence particulars for Shirsath & Advocates in Dhule, Maharashtra.',
      },
      contact: {
        title: 'Contact | Shirsath & Advocates',
        description:
          'Written enquiry and chamber contact details for Shirsath & Advocates in Dhule, Maharashtra.',
      },
      declaration: {
        title: 'Professional Declaration | Shirsath & Advocates',
        description:
          'Professional declaration and informational scope notice for Shirsath & Advocates, Dhule, Maharashtra.',
      },
    },
  },
};
