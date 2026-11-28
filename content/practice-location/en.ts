export interface PracticeLocationCopy {
  slug: string;
  eyebrow: string;
  h1: string;
  subtitle: string;
  introParagraphs: string[];
  workHeading: string;
  workItems: string[];
  forumHeading: string;
  forumParagraph: string;
  recordsHeading: string;
  recordsItems: string[];
  locationContextHeading: string;
  locationContextParagraph: string;
  officeRelationNote: string;
  seoTitle: string;
  seoDescription: string;
}

export interface PracticeLocationPendingUi {
  pendingEyebrow: string;
  pendingTitlePrefix: string;
  pendingLead: string;
  pendingNoticeHeading: string;
  pendingNoticeBody: string;
  returnAreasLabel: string;
  returnPracticeLabel: string;
  relatedHeading: string;
  districtHubLinkLabel: string;
  advocatesHeading: string;
  contactSectionHeading: string;
  contactSectionBody: string;
  contactCtaLabel: string;
  declarationDisclaimer: string;
}

export interface PracticeLocationBundle {
  ui: PracticeLocationPendingUi;
  pages: Record<string, PracticeLocationCopy>;
}

export const practiceLocationEn: PracticeLocationBundle = {
  ui: {
    pendingEyebrow: 'Pending Regional Verification · Non-Indexed Preview',
    pendingTitlePrefix: 'Coverage Under Review',
    pendingLead:
      'Requested practice and regional coverage has not yet been approved for publication. Active representation details are published only after verification.',
    pendingNoticeHeading: 'Verification Pending — Not Active Service Coverage',
    pendingNoticeBody:
      'In accordance with factual publication standards, no advocate affiliation, branch office, or active representation claim is asserted for this district until formal verification is complete.',
    returnAreasLabel: 'View Areas Served Registry',
    returnPracticeLabel: 'View Approved Practice Areas',
    relatedHeading: 'Related Practice Coverage in District',
    districtHubLinkLabel: 'Explore Dhule District coverage',
    advocatesHeading: 'Verified Advocate Coverage',
    contactSectionHeading: 'Official Correspondence',
    contactSectionBody:
      'Formal enquiries regarding verified practice areas or office appointments may be submitted through the Shirsath & Associates contact page. Submitting an enquiry does not establish an advocate-client relationship.',
    contactCtaLabel: 'Open Written Enquiry Form',
    declarationDisclaimer:
      'Informational overview only; does not constitute legal advice, solicitation, or outcome assurance.',
  },
  pages: {
    'criminal-lawyers-in-dhule': {
      slug: 'criminal-lawyers-in-dhule',
      eyebrow: 'Criminal Law · Dhule District, Maharashtra',
      h1: 'Criminal Lawyers in Dhule',
      subtitle: 'Shirsath & Associates — Criminal Trial, Bail & Procedural Representation in Dhule',
      introParagraphs: [
        'Criminal Law representation by Shirsath & Associates in Dhule District centres on procedural compliance, evidentiary scrutiny, and statutory advocacy across Magisterial and Sessions proceedings.',
        'Coordinated under Principal Advocate Adv. Chandan D. Shirsath within our Dhule District coverage, matters are assessed strictly on First Information Reports, remand papers, charge sheets, and applicable penal provisions.',
      ],
      workHeading: 'Scope of Criminal Proceedings Handled in Dhule',
      workItems: [
        'Regular bail, anticipatory bail, and applications for modification or cancellation of bail conditions.',
        'Trial defence and complaint representation in Magisterial and Sessions cases in Dhule courts.',
        'Negotiable Instruments Act Section 138 cheque dishonour complaints and statutory defence.',
        'Criminal revisions, appeals against conviction or interlocutory orders, and discharge applications.',
      ],
      forumHeading: 'Criminal Court & Procedural Context in Dhule',
      forumParagraph:
        'Matters arising within Dhule District typically progress through police station remand productions, judicial magistrate cognizance, bail hearings, and Sessions Court trials or appeals. Timely scrutiny of arrest memos and remand records is central to defence preparation.',
      recordsHeading: 'Key Criminal Records Reviewed',
      recordsItems: [
        'First Information Report (FIR), complaint copies, and arrest or remand orders.',
        'Final report / charge sheet under criminal procedure, spot panchnamas, and witness statements.',
        'Previous bail orders, statutory demand notices (for Section 138), and surety documentation.',
      ],
      locationContextHeading: 'Dhule District Service Context',
      locationContextParagraph:
        'This verified service page reflects active Dhule District coverage delivered by Shirsath & Associates without relying on unverified satellite listings or intermediary panels.',
      officeRelationNote:
        'Matters are coordinated through verified Shirsath & Associates office correspondence particulars.',
      seoTitle: 'Criminal Lawyers in Dhule | Shirsath & Associates',
      seoDescription:
        'Factual overview of criminal defence, bail applications, and trial representation by Shirsath & Associates in Dhule District.',
    },
    'civil-lawyers-in-dhule': {
      slug: 'civil-lawyers-in-dhule',
      eyebrow: 'Civil Law · Dhule District, Maharashtra',
      h1: 'Civil Lawyers in Dhule',
      subtitle: 'Shirsath & Associates — Civil Suits, Injunctions & Recovery Proceedings in Dhule',
      introParagraphs: [
        'Civil litigation handled by Shirsath & Associates in Dhule District addresses private disputes involving contractual obligations, injunctions, recovery claims, and civil declaratory rights.',
        'Within verified Dhule coverage led by Adv. Chandan D. Shirsath, underlying agreements, notices, and limitation timelines are reviewed prior to instituting or defending plaints, written statements, or appellate filings.',
      ],
      workHeading: 'Scope of Civil Litigation in Dhule',
      workItems: [
        'Original civil suits, summary suits, and specific performance suits arising from written or commercial agreements.',
        'Temporary and permanent injunctions to preserve disputed rights or restrain unlawful interference.',
        'Monetary recovery claims, mesne profits applications, and civil execution proceedings.',
        'Civil appeals, miscellaneous civil appeals, and revision applications.',
      ],
      forumHeading: 'Civil Court Jurisdiction in Dhule',
      forumParagraph:
        'Civil actions in Dhule are governed by pecuniary and territorial limits before Civil Judges (Junior and Senior Division) and the District Court in Dhule, following Code of Civil Procedure stages from pleadings to execution.',
      recordsHeading: 'Relevant Civil Documentation',
      recordsItems: [
        'Signed agreements, invoices, ledgers, and correspondence establishing civil obligations.',
        'Statutory or contractual notices with dispatch receipts and reply letters.',
        'Certified court orders, plaints, written statements, or prior decree copies.',
      ],
      locationContextHeading: 'Dhule District Service Context',
      locationContextParagraph:
        'Civil advisory, drafting, and courtroom appearances for Dhule District matters are coordinated by Shirsath & Associates under approved district coverage.',
      officeRelationNote:
        'Civil case records and appointments are managed through confirmed office correspondence particulars.',
      seoTitle: 'Civil Lawyers in Dhule | Shirsath & Associates',
      seoDescription:
        'Factual overview of civil litigation, suits, injunctions, and civil appeals addressed by Shirsath & Associates in Dhule District, Maharashtra.',
    },
    'family-lawyers-in-dhule': {
      slug: 'family-lawyers-in-dhule',
      eyebrow: 'Family Law · Dhule District, Maharashtra',
      h1: 'Family Lawyers in Dhule',
      subtitle: 'Shirsath & Associates — Matrimonial, Custody & Maintenance Representation in Dhule',
      introParagraphs: [
        'Family Law work by Shirsath & Associates in Dhule District deals with matrimonial petitions, child custody, maintenance claims, and settlement terms under applicable personal and secular family statutes.',
        'Proceedings are handled with procedural discretion across reconciliation conferences, court-annexed mediation, and contested family hearings in Dhule.',
      ],
      workHeading: 'Scope of Family Law Work in Dhule',
      workItems: [
        'Mutual-consent divorce petitions and contested matrimonial proceedings on statutory grounds.',
        'Interim and final maintenance or alimony proceedings across family and magisterial forums.',
        'Child custody, guardianship, and structured visitation applications.',
        'Proceedings under domestic protection enactments and drafting of consent terms.',
      ],
      forumHeading: 'Family Proceedings & Mediation Context in Dhule',
      forumParagraph:
        'Family matters in Dhule involve mandatory or court-encouraged reconciliation and mediation intervals alongside formal evidentiary stages before competent Family or Civil Courts.',
      recordsHeading: 'Core Matrimonial & Family Records',
      recordsItems: [
        'Marriage registration certificate, identity particulars, and proof of shared residence.',
        'Financial income/expenditure affidavits required by court directives.',
        'Prior notices, mediation terms, or earlier orders passed between parties.',
      ],
      locationContextHeading: 'Dhule District Service Context',
      locationContextParagraph:
        'Representation and structured documentation for Dhule District family law proceedings are coordinated under Adv. Chandan D. Shirsath within Shirsath & Associates.',
      officeRelationNote:
        'Consultations for family matters are arranged through verified office correspondence particulars.',
      seoTitle: 'Family Lawyers in Dhule | Shirsath & Associates',
      seoDescription:
        'Factual information on matrimonial, custody, maintenance, and family law representation at Shirsath & Associates in Dhule District, Maharashtra.',
    },
    'property-lawyers-in-dhule': {
      slug: 'property-lawyers-in-dhule',
      eyebrow: 'Property Law · Dhule District, Maharashtra',
      h1: 'Property Lawyers in Dhule',
      subtitle: 'Shirsath & Associates — Property Disputes, Partition & Title Document Review in Dhule',
      introParagraphs: [
        'Property Law practice at Shirsath & Associates in Dhule District spans immovable property litigation, co-owner partition claims, revenue appeals, and scrutiny of Maharashtra title and land-revenue records.',
        'Every property instruction—whether transactional document review or contested title suit—proceeds strictly on certified instruments and furnished revenue records without generalized guarantees.',
      ],
      workHeading: 'Scope of Property Law Work in Dhule',
      workItems: [
        'Due diligence and document review covering 7/12 extracts (Satbara), Property Cards, and mutation entries (Ferfar).',
        'Co-parcener and co-owner partition suits, boundary disputes, and declaration or possession suits.',
        'Drafting and review of sale agreements, partition deeds, gift deeds, release deeds, and leave-and-licence instruments.',
        'Landlord-tenant eviction proceedings and agricultural/non-agricultural revenue matters.',
      ],
      forumHeading: 'Revenue & Civil Property Forums in Dhule',
      forumParagraph:
        'Property matters in Dhule involve coordination across Civil Courts for title, partition, and injunction decrees as well as Tahsil and Sub-Divisional revenue authorities for mutation and land-record disputes.',
      recordsHeading: 'Immovable Property Records Examined',
      recordsItems: [
        'Registered conveyances, prior sale deeds, wills, release deeds, and gift instruments.',
        'Current and historical 7/12 extracts, 8A extracts, city survey Property Cards, and Ferfar registers.',
        'Encumbrance records, demarcation maps, municipal tax receipts, and tenancy agreements.',
      ],
      locationContextHeading: 'Dhule District Service Context',
      locationContextParagraph:
        'Property record reviews and civil/revenue appearances in Dhule District are conducted by Adv. Chandan D. Shirsath under verified district coverage.',
      officeRelationNote:
        'Document inspection appointments are scheduled through verified Shirsath & Associates contact pathways.',
      seoTitle: 'Property Lawyers in Dhule | Shirsath & Associates',
      seoDescription:
        'Factual overview of property due diligence, title review, partition disputes, and land documentation by Shirsath & Associates in Dhule District, Maharashtra.',
    },
  },
};
