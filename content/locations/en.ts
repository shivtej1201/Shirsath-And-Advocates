export interface DistrictLocalizedCopy {
  slug: 'dhule' | 'nashik' | 'pune' | 'nandurbar';
  name: string;
  stateName: string;
  regionLabel: string;
  headline: string;
  summary: string;
  judicialContextHeading: string;
  judicialContext: string;
  talukaNames: Record<string, string>;
  seoTitle: string;
  seoDescription: string;
}

export interface AreasServedContent {
  eyebrow: string;
  title: string;
  lead: string;
  breadcrumbLabel: string;
  activeSectionHeading: string;
  activeSectionDescription: string;
  plannedSectionHeading: string;
  plannedSectionDescription: string;
  talukasHeading: string;
  activeStatusLabel: string;
  plannedStatusLabel: string;
  pendingDistrictBannerHeading: string;
  pendingDistrictBannerBody: string;
  practiceLinksHeading: string;
  advocatesHeading: string;
  officeRelationNote: string;
  noConfirmedBranchNote: string;
  relatedDistrictsHeading: string;
  seoTitle: string;
  seoDescription: string;
  districts: Record<DistrictLocalizedCopy['slug'], DistrictLocalizedCopy>;
}

export const areasServedEn: AreasServedContent = {
  eyebrow: 'Four-District Jurisdiction Registry',
  title: 'Areas Served & Multi-District Coverage',
  lead: 'Factual four-district jurisdiction registry for Shirsath & Associates, distinguishing currently verified service coverage in Dhule District from regional districts awaiting verification.',
  breadcrumbLabel: 'Areas Served',
  activeSectionHeading: 'Verified Active Service Districts',
  activeSectionDescription:
    'Service coverage in the districts below is verified and published through our approved advocates and practice teams.',
  plannedSectionHeading: 'Regional Districts Under Verification',
  plannedSectionDescription:
    'The following districts and talukas belong to the four-district planning framework and remain excluded from active service claims unless verified and approved.',
  talukasHeading: 'Taluka Jurisdiction Planning Status',
  activeStatusLabel: 'Active Verified Coverage',
  plannedStatusLabel: 'Planned / Pending Verification',
  pendingDistrictBannerHeading: 'Coverage Status: Pending Verification (Non-Indexed)',
  pendingDistrictBannerBody:
    'Active advocate assignment, office presence, and service availability in this district have not yet been verified or approved for public publication. No branch office is asserted unless formally confirmed.',
  practiceLinksHeading: 'Published Practice Coverage in This District',
  advocatesHeading: 'Verified Team Coverage',
  officeRelationNote:
    'Correspondence and consultations follow verified Shirsath & Associates office particulars without implying separate branch offices in every covered district.',
  noConfirmedBranchNote:
    'No separate physical branch office is published for this district. Written enquiries may be addressed through the contact page.',
  relatedDistrictsHeading: 'Four-District Registry Overview',
  seoTitle: 'Areas Served | Shirsath & Associates',
  seoDescription:
    'Four-district geographic jurisdiction overview for Shirsath & Associates across Maharashtra, showing verified and pending district verification status.',
  districts: {
    dhule: {
      slug: 'dhule',
      name: 'Dhule',
      stateName: 'Maharashtra',
      regionLabel: 'North Maharashtra (Khandesh)',
      headline: 'Legal Service Coverage in Dhule District',
      summary:
        'Shirsath & Associates maintains verified active legal representation in Dhule District, Maharashtra, across civil, criminal, family, property, legal drafting, and banking matters.',
      judicialContextHeading: 'Dhule Judicial & Revenue Forum Context',
      judicialContext:
        'Representation and procedural filings in Dhule primarily arise before the District & Sessions Court, courts of Civil Judges (Junior and Senior Division), Magisterial courts, Family Court proceedings, and competent Land Revenue authorities across Dhule District.',
      talukaNames: {
        dhule: 'Dhule',
        sakri: 'Sakri (Planned — Pending Verification)',
        shirpur: 'Shirpur (Planned — Pending Verification)',
        shindkheda: 'Shindkheda (Planned — Pending Verification)',
      },
      seoTitle: 'Dhule District Coverage | Shirsath & Associates',
      seoDescription:
        'Verified advocate representation and approved practice-area overview for Shirsath & Associates in Dhule District, Maharashtra.',
    },
    nashik: {
      slug: 'nashik',
      name: 'Nashik',
      stateName: 'Maharashtra',
      regionLabel: 'North Maharashtra',
      headline: 'Nashik District — Planned Regional Coverage',
      summary:
        'Planning reference for Nashik District within the four-district framework; taluka coverage and advocate particulars await formal verification.',
      judicialContextHeading: 'Regional Verification Status',
      judicialContext:
        'Coverage in Nashik District and its fifteen talukas remains in pending review until corresponding advocate associations are verified and approved.',
      talukaNames: {
        nashik: 'Nashik',
        malegaon: 'Malegaon',
        sinnar: 'Sinnar',
        niphad: 'Niphad',
        yeola: 'Yeola',
        nandgaon: 'Nandgaon',
        chandwad: 'Chandwad',
        deola: 'Deola',
        baglan: 'Baglan',
        kalwan: 'Kalwan',
        dindori: 'Dindori',
        peth: 'Peth',
        surgana: 'Surgana',
        igatpuri: 'Igatpuri',
        trimbakeshwar: 'Trimbakeshwar',
      },
      seoTitle: 'Nashik Coverage Status (Pending Verification) | Shirsath & Associates',
      seoDescription:
        'Planning status notice for Nashik District coverage at Shirsath & Associates.',
    },
    pune: {
      slug: 'pune',
      name: 'Pune',
      stateName: 'Maharashtra',
      regionLabel: 'Western Maharashtra',
      headline: 'Pune District — Planned Regional Coverage',
      summary:
        'Planning reference for Pune District within the four-district framework; practice-location coverage and team particulars remain under verification.',
      judicialContextHeading: 'Regional Verification Status',
      judicialContext:
        'Coverage across Pune City and surrounding talukas remains in pending review and is not published as active service representation.',
      talukaNames: {
        pune: 'Pune',
        haveli: 'Haveli',
        maval: 'Maval',
        mulshi: 'Mulshi',
        shirur: 'Shirur',
        baramati: 'Baramati',
        daund: 'Daund',
        indapur: 'Indapur',
        bhor: 'Bhor',
        velhe: 'Velhe',
        purandar: 'Purandar',
        khed: 'Khed',
        junnar: 'Junnar',
        ambegaon: 'Ambegaon',
      },
      seoTitle: 'Pune Coverage Status (Pending Verification) | Shirsath & Associates',
      seoDescription:
        'Planning status notice for Pune District coverage at Shirsath & Associates.',
    },
    nandurbar: {
      slug: 'nandurbar',
      name: 'Nandurbar',
      stateName: 'Maharashtra',
      regionLabel: 'North Maharashtra (Khandesh)',
      headline: 'Nandurbar District — Planned Regional Coverage',
      summary:
        'Planning reference for Nandurbar District within the four-district framework; service coverage and advocate particulars await verification.',
      judicialContextHeading: 'Regional Verification Status',
      judicialContext:
        'Coverage in Nandurbar District and its talukas remains under formal review prior to approval.',
      talukaNames: {
        nandurbar: 'Nandurbar',
        shahada: 'Shahada',
        taloda: 'Taloda',
        navapur: 'Navapur',
        akkalkuwa: 'Akkalkuwa',
        akrani: 'Akrani',
      },
      seoTitle: 'Nandurbar Coverage Status (Pending Verification) | Shirsath & Associates',
      seoDescription:
        'Planning status notice for Nandurbar District coverage at Shirsath & Associates.',
    },
  },
};
