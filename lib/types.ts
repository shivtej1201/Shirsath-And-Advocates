import type { Locale, PracticeSlug } from './constants';

export interface NavigationItem {
  id: 'home' | 'about' | 'advocate' | 'practice' | 'office' | 'contact';
  label: string;
  href: string;
}

export interface Advocate {
  name: string;
  designation: string;
  chamber: string;
  location: string;
  enrolmentNumberLabel: string;
  enrolmentNumberValue: string;
  enrolmentDateLabel: string;
  enrolmentDateValue: string;
  barCouncilLabel: string;
  barCouncilValue: string;
  barAssociationLabel: string;
  barAssociationValue: string;
  qualificationsLabel: string;
  qualificationsValue: string;
  llmStatusLabel: string;
  llmStatusValue: string;
  languagesLabel: string;
  languagesValue: string;
  addressLabel: string;
  addressValue: string;
  practiceAreasLabel: string;
  verificationNote: string;
  portraitSrc: string;
  portraitAlt: string;
  portraitCaption: string;
}

export interface PracticeArea {
  slug: PracticeSlug;
  number: string;
  title: string;
  shortSummary: string;
  overview: string;
  natureOfWorkHeading: string;
  natureOfWork: string[];
  servicesHeading: string;
  servicesProvided: string[];
  documentationHeading: string;
  typicalDocuments: string[];
  proceduralContextHeading: string;
  proceduralContext: string;
  proceduralDisclaimer: string;
  relatedSlugs: PracticeSlug[];
  seoTitle: string;
  seoDescription: string;
}

export interface DisclaimerModalContent {
  eyebrow: string;
  chamberSubtitle: string;
  title: string;
  noticeParagraphs: string[];
  provisionalNotice: string;
  readDeclarationLabel: string;
  checkboxLabel: string;
  validationError: string;
  proceedLabel: string;
  declineLabel: string;
  declinedHeading: string;
  declinedBody: string;
  declinedInstruction: string;
  reopenNoticeLabel: string;
  goBackLabel: string;
}

export interface Office {
  name: string;
  location: string;
  addressLabel: string;
  addressValue: string;
  phoneLabel: string;
  phoneValue: string;
  emailLabel: string;
  emailValue: string;
  timingsLabel: string;
  timingsValue: string;
  mapHeading: string;
  mapDescription: string;
  mapLinkLabel: string;
  mapUrl: string;
  imageSrc: string;
  imageAlt: string;
  imageCaption: string;
  verificationNotice: string;
}

export interface ContactFieldLabels {
  name: string;
  namePlaceholder: string;
  email: string;
  emailPlaceholder: string;
  phone: string;
  phonePlaceholder: string;
  subject: string;
  subjectPlaceholder: string;
  preferredLanguage: string;
  preferredLanguageOptions: {
    en: string;
    mr: string;
  };
  message: string;
  messagePlaceholder: string;
  consent: string;
  confidentialityNotice: string;
  submit: string;
  submitting: string;
  successTitle: string;
  successMessage: string;
  errorTitle: string;
  errorFallback: string;
}

export interface QuickContactContent {
  pillLabel: string;
  modalTitle: string;
  closeLabel: string;
  locationLabel: string;
  practiceLabel: string;
  generalPracticeFallback: string;
  advocateLabel: string;
  pendingCoverageLabel: string;
  callLabel: string;
  emailLabel: string;
  contactFormLabel: string;
  notice: string;
  channelsPendingNote: string;
}

export interface SiteContent {
  locale: Locale;
  htmlLang: string;
  brand: {
    name: string;
    shortMark: string;
    subtitle: string;
    principalAdvocate: string;
    location: string;
    skipToContent: string;
    openMenuLabel: string;
    closeMenuLabel: string;
    languageLabel: string;
    switchLanguageLabel: string;
  };
  navigation: NavigationItem[];
  footer: {
    chamberName: string;
    chamberDesignation: string;
    location: string;
    principalAdvocate: string;
    navigationHeading: string;
    areasServedLinkLabel: string;
    declarationLinkLabel: string;
    disclaimerNote: string;
    copyrightOwner: string;
  };
  breadcrumbs: {
    ariaLabel: string;
    home: string;
    about: string;
    advocate: string;
    practice: string;
    office: string;
    contact: string;
    declaration: string;
  };
  home: {
    eyebrow: string;
    title: string;
    subtitle: string;
    chamberDesignation: string;
    chamberLocation: string;
    factualDescription: string;
    primaryCta: string;
    secondaryCta: string;
    introEyebrow: string;
    introHeading: string;
    introBody: string[];
    introLinkLabel: string;
    particularsHeading: string;
    particulars: {
      label: string;
      value: string;
    }[];
    advocateEyebrow: string;
    advocateHeading: string;
    advocateSummary: string;
    advocateLinkLabel: string;
    practiceEyebrow: string;
    practiceHeading: string;
    practiceDescription: string;
    practiceViewAllLabel: string;
    practiceItemLinkLabel: string;
    officeEyebrow: string;
    officeHeading: string;
    officeSummary: string;
    officeLinkLabel: string;
    contactLinkLabel: string;
    faqEyebrow: string;
    faqHeading: string;
    faqDescription: string;
    faqs: {
      question: string;
      answer: string;
    }[];
    declarationEyebrow: string;
    declarationHeading: string;
    declarationSummary: string;
    declarationLinkLabel: string;
  };
  about: {
    eyebrow: string;
    title: string;
    lead: string;
    sections: {
      heading: string;
      paragraphs: string[];
    }[];
    identityHeading: string;
    identityItems: {
      label: string;
      value: string;
    }[];
    disclaimerHeading: string;
    disclaimerText: string;
    disclaimerLinkLabel: string;
  };
  advocate: Advocate & {
    eyebrow: string;
    pageTitle: string;
    pageLead: string;
    biographyHeading: string;
    biographyParagraphs: string[];
    credentialsHeading: string;
    practiceLinkLabel: string;
    contactLinkLabel: string;
  };
  practice: {
    eyebrow: string;
    title: string;
    lead: string;
    complianceNote: string;
    scopeDisclaimer: string;
    legalInfoHeading: string;
    legalInfoNote: string;
    overviewHeading: string;
    relatedHeading: string;
    backToAllLabel: string;
    detailLinkLabel: string;
    advocateLinkLabel: string;
    contactLinkLabel: string;
    areas: PracticeArea[];
  };
  office: Office & {
    eyebrow: string;
    title: string;
    lead: string;
    detailsHeading: string;
    directionsLabel: string;
    directionsValue: string;
    declarationHeading: string;
    declarationSummary: string;
    declarationLinkLabel: string;
    contactLinkLabel: string;
  };
  contact: {
    eyebrow: string;
    title: string;
    lead: string;
    formHeading: string;
    detailsHeading: string;
    officeMapLinkLabel: string;
    declarationReminder: string;
    declarationLinkLabel: string;
    fields: ContactFieldLabels;
  };
  entryDisclaimer: DisclaimerModalContent;
  quickContact: QuickContactContent;
  declaration: {
    eyebrow: string;
    title: string;
    lead: string;
    approvalBannerHeading: string;
    approvalBannerBody: string;
    statements: {
      heading: string;
      body: string;
    }[];
    backHomeLabel: string;
  };
  notFound: {
    eyebrow: string;
    title: string;
    description: string;
    homeLabel: string;
    practiceLabel: string;
    contactLabel: string;
  };
  seo: {
    defaultTitle: string;
    defaultDescription: string;
    pages: Record<
      'home' | 'about' | 'advocate' | 'practice' | 'office' | 'contact' | 'declaration',
      {
        title: string;
        description: string;
      }
    >;
  };
}
