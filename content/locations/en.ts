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
  lead: 'Factual four-district jurisdiction directory for Shirsath & Associates across Dhule, Nandurbar (and Khandesh), Nashik, and Pune Districts in Maharashtra, detailing active advocate assignments and 39 city and taluka consultation pages.',
  breadcrumbLabel: 'Areas Served',
  activeSectionHeading: 'Covered Districts in Maharashtra',
  activeSectionDescription:
    'Service coverage across Dhule, Nandurbar (including Khandesh), Nashik, and Pune is mapped to assigned advocates of Shirsath & Associates.',
  plannedSectionHeading: 'City & Taluka Consultation Directory',
  plannedSectionDescription:
    'Browse individual city and taluka coverage pages mapped across all four districts: Dhule (4), Nashik (15), Pune (14), and Nandurbar (6).',
  talukasHeading: 'District City & Taluka Pages',
  activeStatusLabel: 'Assigned Advocate Coverage',
  plannedStatusLabel: 'Covered City / Taluka',
  pendingDistrictBannerHeading: 'Central Office Coordination Disclosure',
  pendingDistrictBannerBody:
    'Main office particulars are situated at Pimpalner, Tal. Sakri, Dist. Dhule 424306. Listing a district or taluka does not assert a standalone local branch street office in that town.',
  practiceLinksHeading: 'Published Practice Coverage in This District',
  advocatesHeading: 'Responsible Advocate for This District',
  officeRelationNote:
    'All consultations and enquiries are coordinated with the Pimpalner office (Pimpalner, Tal. Sakri, Dist. Dhule 424306) without claiming separate local branch offices in every covered district.',
  noConfirmedBranchNote:
    'Official office address: Pimpalner, Tal. Sakri, Dist. Dhule 424306. Listing a covered town or taluka reflects practice jurisdiction only and not a standalone street branch.',
  relatedDistrictsHeading: 'Four-District Registry Overview',
  seoTitle: 'Areas Served | Shirsath & Associates',
  seoDescription:
    'Four-district jurisdiction directory for Shirsath & Associates across Dhule, Nandurbar (Khandesh), Nashik, and Pune in Maharashtra.',
  districts: {
    dhule: {
      slug: 'dhule',
      name: 'Dhule',
      stateName: 'Maharashtra',
      regionLabel: 'North Maharashtra (Khandesh)',
      headline: 'Dhule District — 4 City & Taluka Consultation Pages',
      summary:
        'Shirsath & Associates is headquartered at Pimpalner, Tal. Sakri, Dist. Dhule 424306, under Principal Advocate Adv. Chandan D. Shirsath across civil, criminal, family, property, legal drafting, and banking matters.',
      judicialContextHeading: 'Dhule Judicial & Revenue Forum Context',
      judicialContext:
        'Representation and procedural filings across Dhule, Sakri (including Pimpalner), Shirpur, and Shindkheda primarily arise before the District & Sessions Court at Dhule, Civil Judges (Junior and Senior Division), Magisterial courts, Family Court proceedings, and competent Land Revenue authorities across Dhule District.',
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
      headline: 'Nashik District — 15 City & Taluka Consultation Pages',
      summary:
        'Legal representation and documentation review across Nashik District (15 cities and talukas), mapped to Adv. Himanshu Sonawane within Shirsath & Associates.',
      judicialContextHeading: 'Nashik District Courts & Jurisdictional Context',
      judicialContext:
        'Matters arising across Nashik City and its fourteen surrounding talukas are overseen under Adv. Himanshu Sonawane across civil, criminal, family, property, legal drafting, and banking domains. Consultations coordinate centrally with the official Pimpalner office without asserting a standalone Nashik street branch.',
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
      seoTitle: 'Nashik District Coverage | Shirsath & Associates',
      seoDescription:
        'Nashik District legal coverage by Adv. Himanshu Sonawane of Shirsath & Associates across all 15 cities and talukas in Maharashtra.',
    },
    pune: {
      slug: 'pune',
      name: 'Pune',
      stateName: 'Maharashtra',
      regionLabel: 'Western Maharashtra',
      headline: 'Pune District — 14 City & Taluka Consultation Pages',
      summary:
        'Legal representation and documentation review across Pune City and 13 Pune District talukas (14 locations total), mapped to Adv. Yugandhara Gadage within Shirsath & Associates.',
      judicialContextHeading: 'Pune District Courts & Jurisdictional Context',
      judicialContext:
        'Matters arising in Pune City and the thirteen surrounding Pune District talukas are overseen under Adv. Yugandhara Gadage across civil, criminal, family, property conveyance, legal drafting, and negotiable instrument proceedings. Consultations coordinate centrally with the Pimpalner office without claiming a separate standalone Pune street branch.',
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
      seoTitle: 'Pune District Coverage | Shirsath & Associates',
      seoDescription:
        'Pune District legal coverage by Adv. Yugandhara Gadage of Shirsath & Associates across Pune City and all 13 talukas.',
    },
    nandurbar: {
      slug: 'nandurbar',
      name: 'Nandurbar',
      stateName: 'Maharashtra',
      regionLabel: 'North Maharashtra (Khandesh)',
      headline: 'Nandurbar District — 6 Taluka Consultation Pages',
      summary:
        'Legal representation and documentation review across all 6 talukas of Nandurbar District in the Khandesh region, mapped to Principal Advocate Adv. Chandan D. Shirsath.',
      judicialContextHeading: 'Nandurbar District Courts & Khandesh Context',
      judicialContext:
        'Proceedings across Nandurbar, Shahada, Taloda, Navapur, Akkalkuwa, and Akrani within the Khandesh belt are handled under Adv. Chandan D. Shirsath, coordinating from the firm’s official office at Pimpalner, Tal. Sakri, Dist. Dhule 424306.',
      talukaNames: {
        nandurbar: 'Nandurbar',
        shahada: 'Shahada',
        taloda: 'Taloda',
        navapur: 'Navapur',
        akkalkuwa: 'Akkalkuwa',
        akrani: 'Akrani',
      },
      seoTitle: 'Nandurbar District Coverage | Shirsath & Associates',
      seoDescription:
        'Nandurbar District and Khandesh legal coverage by Adv. Chandan D. Shirsath of Shirsath & Associates across all 6 talukas.',
    },
  },
};
