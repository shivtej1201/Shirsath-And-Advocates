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
  eyebrow: 'Four-District Jurisdiction Directory',
  title: 'Areas Served & Multi-District Coverage',
  lead: 'Factual four-district jurisdiction directory for Shirsath & Associates across Maharashtra, detailing verified Dhule District representation alongside 35 active city and taluka consultation pages in Nashik, Pune, and Nandurbar.',
  breadcrumbLabel: 'Areas Served',
  activeSectionHeading: 'Verified Active Service Districts',
  activeSectionDescription:
    'Service coverage in the districts below is verified and published through our approved advocates and practice teams.',
  plannedSectionHeading: 'Regional Districts & Citywise Service Locations',
  plannedSectionDescription:
    'District-wide summary hubs remain non-indexed pending confirmation of standalone physical branch offices, while all 35 individual city and taluka consultation pages across Nashik (15), Pune (14), and Nandurbar (6) are active below.',
  talukasHeading: 'District Taluka Coverage Reference',
  activeStatusLabel: 'Active Verified Coverage',
  plannedStatusLabel: 'Regional Hub (Citywise Pages Active)',
  pendingDistrictBannerHeading: 'District Overview Hub (Non-Indexed) · Citywise Pages Active',
  pendingDistrictBannerBody:
    'District-wide overview pages remain non-indexed because no standalone physical branch office is listed for this district. All individual city and taluka consultation pages linked below are verified and published.',
  practiceLinksHeading: 'Published Practice Coverage in This District',
  advocatesHeading: 'Verified Team Coverage',
  officeRelationNote:
    'Correspondence and consultations follow verified Shirsath & Associates office particulars without implying separate branch offices in every covered district.',
  noConfirmedBranchNote:
    'No separate physical branch office is published for this district. Written enquiries may be addressed through the contact page.',
  relatedDistrictsHeading: 'Four-District Registry Overview',
  seoTitle: 'Areas Served | Shirsath & Associates',
  seoDescription:
    'Four-district jurisdiction overview for Shirsath & Associates covering Dhule District and 35 active Nashik, Pune, and Nandurbar locations.',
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
        sakri: 'Sakri',
        shirpur: 'Shirpur',
        shindkheda: 'Shindkheda',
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
      headline: 'Nashik District — Regional Hub & 15 Active Locations',
      summary:
        'Regional overview hub for Nashik District within Shirsath & Associates. While district-wide hub indexing awaits standalone branch confirmation, all 15 city and taluka consultation pages in Nashik District are active.',
      judicialContextHeading: 'District Hub & Citywise Coverage Status',
      judicialContext:
        'All 15 Nashik city and taluka consultation pages listed below are active and accessible for civil, criminal, family, property, drafting, and banking enquiries. No unverified standalone local street branch is published.',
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
      seoTitle: 'Nashik District Regional Overview | Shirsath & Associates',
      seoDescription:
        'Regional overview and active citywise legal consultation directory for 15 locations in Nashik District, Maharashtra.',
    },
    pune: {
      slug: 'pune',
      name: 'Pune',
      stateName: 'Maharashtra',
      regionLabel: 'Western Maharashtra',
      headline: 'Pune District — Regional Hub & 14 Active Locations',
      summary:
        'Regional overview hub for Pune District within Shirsath & Associates. Standalone district branch office verification remains open while all 14 Pune city and taluka consultation pages are active below.',
      judicialContextHeading: 'District Hub & Citywise Coverage Status',
      judicialContext:
        'All 14 Pune city and taluka consultation pages listed below are active and accessible for legal consultation enquiries. No unverified local branch street address is claimed.',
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
      seoTitle: 'Pune District Regional Overview | Shirsath & Associates',
      seoDescription:
        'Regional overview and active citywise legal consultation directory for 14 locations in Pune District, Maharashtra.',
    },
    nandurbar: {
      slug: 'nandurbar',
      name: 'Nandurbar',
      stateName: 'Maharashtra',
      regionLabel: 'North Maharashtra (Khandesh)',
      headline: 'Nandurbar District — Regional Hub & 6 Active Locations',
      summary:
        'Regional overview hub for Nandurbar District within Shirsath & Associates. Standalone district branch confirmation remains open while all 6 Nandurbar taluka consultation pages are active below.',
      judicialContextHeading: 'District Hub & Citywise Coverage Status',
      judicialContext:
        'All 6 Nandurbar city and taluka consultation pages listed below are active and accessible for legal consultation enquiries. No unverified local branch office address is asserted.',
      talukaNames: {
        nandurbar: 'Nandurbar',
        shahada: 'Shahada',
        taloda: 'Taloda',
        navapur: 'Navapur',
        akkalkuwa: 'Akkalkuwa',
        akrani: 'Akrani',
      },
      seoTitle: 'Nandurbar District Regional Overview | Shirsath & Associates',
      seoDescription:
        'Regional overview and active citywise legal consultation directory for 6 locations in Nandurbar District, Maharashtra.',
    },
  },
};
