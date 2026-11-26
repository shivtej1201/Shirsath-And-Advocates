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
  chamberOfficeNote: string;
  noConfirmedBranchNote: string;
  seoTitle: string;
  seoDescription: string;
  districts: Record<DistrictLocalizedCopy['slug'], DistrictLocalizedCopy>;
}

export const areasServedEn: AreasServedContent = {
  eyebrow: 'Geographic Coverage Registry',
  title: 'Areas Served & Chamber Jurisdiction',
  lead: 'Factual geographic registry distinguishing active chamber coverage in Dhule, Maharashtra from planned regional districts awaiting verification.',
  breadcrumbLabel: 'Areas Served',
  activeSectionHeading: 'Verified Active Jurisdiction',
  activeSectionDescription:
    'The chamber currently maintains active verified coverage in Dhule, led by Principal Advocate Adv. Chandan D. Shirsath.',
  plannedSectionHeading: 'Regional Districts Under Verification',
  plannedSectionDescription:
    'The following districts and talukas are documented strictly as planning inputs and are excluded from active service claims unless verified and approved.',
  talukasHeading: 'Taluka Jurisdiction Planning Status',
  activeStatusLabel: 'Active Verified Coverage',
  plannedStatusLabel: 'Planned / Pending Verification',
  pendingDistrictBannerHeading: 'Coverage Status: Pending Verification (Non-Indexed)',
  pendingDistrictBannerBody:
    'Active advocate assignment, office presence, and service availability in this district have not yet been verified or approved for public publication. No chamber branch office exists outside confirmed particulars.',
  practiceLinksHeading: 'Published Practice Areas in This Jurisdiction',
  advocatesHeading: 'Verified Advocate Coverage',
  chamberOfficeNote:
    'Chamber correspondence and consultations operate through the Dhule office, Maharashtra.',
  noConfirmedBranchNote:
    'No separate branch office is maintained in this district. Written enquiries may be directed to the Dhule chamber.',
  seoTitle: 'Areas Served | Shirsath & Advocates, Dhule',
  seoDescription:
    'Geographic jurisdiction overview for Shirsath & Advocates in Dhule, Maharashtra, alongside regional verification status.',
  districts: {
    dhule: {
      slug: 'dhule',
      name: 'Dhule',
      stateName: 'Maharashtra',
      regionLabel: 'North Maharashtra (Khandesh)',
      headline: 'Legal Chamber Coverage in Dhule District',
      summary:
        'Shirsath & Advocates maintains its principal chamber presence in Dhule, Maharashtra, handling civil, criminal, family, property, legal drafting, and banking matters across competent courts in Dhule.',
      judicialContextHeading: 'Dhule Judicial & Revenue Forum Context',
      judicialContext:
        'Representation and procedural filings in Dhule primarily arise before the District & Sessions Court, courts of Civil Judges (Junior and Senior Division), Magisterial courts, Family Court proceedings, and competent Land Revenue authorities across Dhule District.',
      talukaNames: {
        dhule: 'Dhule',
        sakri: 'Sakri (Planned — Pending Verification)',
        shirpur: 'Shirpur (Planned — Pending Verification)',
        shindkheda: 'Shindkheda (Planned — Pending Verification)',
      },
      seoTitle: 'Dhule District Coverage | Shirsath & Advocates',
      seoDescription:
        'Verified advocate representation and practice overview for Shirsath & Advocates in Dhule District, Maharashtra.',
    },
    nashik: {
      slug: 'nashik',
      name: 'Nashik',
      stateName: 'Maharashtra',
      regionLabel: 'North Maharashtra',
      headline: 'Nashik District — Planned Regional Coverage',
      summary:
        'Planning reference for Nashik District; individual taluka coverage and advocate representation await formal chamber verification.',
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
      seoTitle: 'Nashik Coverage Status (Pending Verification) | Shirsath & Advocates',
      seoDescription:
        'Planning status notice for Nashik District coverage at Shirsath & Advocates.',
    },
    pune: {
      slug: 'pune',
      name: 'Pune',
      stateName: 'Maharashtra',
      regionLabel: 'Western Maharashtra',
      headline: 'Pune District — Planned Regional Coverage',
      summary:
        'Planning reference for Pune District; practice-location coverage and advocate particulars remain under verification.',
      judicialContextHeading: 'Regional Verification Status',
      judicialContext:
        'Coverage across Pune City and surrounding talukas remains in pending review and is not published as active chamber representation.',
      talukaNames: {
        'pune-city': 'Pune City',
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
      seoTitle: 'Pune Coverage Status (Pending Verification) | Shirsath & Advocates',
      seoDescription:
        'Planning status notice for Pune District coverage at Shirsath & Advocates.',
    },
    nandurbar: {
      slug: 'nandurbar',
      name: 'Nandurbar',
      stateName: 'Maharashtra',
      regionLabel: 'North Maharashtra (Khandesh)',
      headline: 'Nandurbar District — Planned Regional Coverage',
      summary:
        'Planning reference for Nandurbar District; service coverage and advocate particulars await chamber confirmation.',
      judicialContextHeading: 'Regional Verification Status',
      judicialContext:
        'Coverage in Nandurbar District and its talukas remains under formal chamber review prior to approval.',
      talukaNames: {
        nandurbar: 'Nandurbar',
        shahada: 'Shahada',
        taloda: 'Taloda',
        navapur: 'Navapur',
        akkalkuwa: 'Akkalkuwa',
        akrani: 'Akrani',
      },
      seoTitle: 'Nandurbar Coverage Status (Pending Verification) | Shirsath & Advocates',
      seoDescription:
        'Planning status notice for Nandurbar District coverage at Shirsath & Advocates.',
    },
  },
};
