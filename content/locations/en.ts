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
  courtHierarchyEyebrow?: string;
  courtHierarchyHeading?: string;
  courtHierarchySummary?: string;
  highCourtHeading?: string;
  highCourtName?: string;
  highCourtDetail?: string;
  districtCourtsHeading?: string;
  districtCourtsDetail?: string;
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
  eyebrow: 'Maharashtra Jurisdiction & Court Coverage',
  title: 'Areas & Maharashtra Court Coverage',
  lead: 'Serving Legal Needs Across Maharashtra — structured coverage across Taluka and District Courts in Dhule, Nandurbar (Khandesh), Nashik, and Pune, and the High Court at Aurangabad (Chhatrapati Sambhajinagar) with assigned counsel.',
  breadcrumbLabel: 'Areas',
  courtHierarchyEyebrow: 'Location & Court Hierarchy',
  courtHierarchyHeading: 'Taluka, District & High Courts in Maharashtra',
  courtHierarchySummary:
    'Professional practice spans Taluka Courts and District Courts across Maharashtra alongside appellate and writ representation at the High Court Bench. Reference to court venues indicates professional appearance coverage and does not assert a physical branch office at any court complex.',
  highCourtHeading: 'High Court — Aurangabad',
  highCourtName: 'Bombay High Court, Bench at Aurangabad (Chhatrapati Sambhajinagar)',
  highCourtDetail:
    'Legal practice extends to matters before the Bombay High Court, Bench at Aurangabad, including bail applications, writ petitions, Public Interest Litigations (PILs), criminal and civil appeals, and other constitutional and legal proceedings.',
  districtCourtsHeading: 'Taluka & District Courts across Maharashtra',
  districtCourtsDetail:
    'Original civil suits, criminal defence and bail, matrimonial proceedings, property documentation, and revenue matters across Taluka, Magisterial, Family, Sessions, and District Courts in Dhule, Nandurbar, Nashik, Pune, and adjoining venues.',
  activeSectionHeading: 'Covered Districts in Maharashtra',
  activeSectionDescription:
    'Professional practice extending across Taluka and District Courts in Dhule, Nandurbar (including Khandesh), Nashik, and Pune is mapped to assigned advocates of Shirsath & Associates.',
  plannedSectionHeading: 'City & Taluka Consultation Directory',
  plannedSectionDescription:
    'Browse individual city and taluka coverage pages mapped across Dhule, Nashik, Pune, and Nandurbar.',
  talukasHeading: 'District City & Taluka Pages',
  activeStatusLabel: 'Assigned Advocate Coverage',
  plannedStatusLabel: 'Covered City / Taluka',
  pendingDistrictBannerHeading: 'Jurisdictional Coverage Disclosure',
  pendingDistrictBannerBody:
    'Listing a taluka, district, or High Court bench indicates practice coverage by assigned counsel and does not assert a standalone local street branch at every venue. Official office particulars appear on the Office page.',
  practiceLinksHeading: 'Published Practice Coverage in This District',
  advocatesHeading: 'Responsible Advocate for This District',
  officeRelationNote:
    'Listing any district, court, or city indicates assigned advocate practice coverage across Maharashtra and does not imply separate standalone branch offices at each venue. Office details appear on the Office page.',
  noConfirmedBranchNote:
    'Listing a covered court, town, or taluka reflects practice jurisdiction only and not a standalone street branch; see the Office page for official office particulars.',
  relatedDistrictsHeading: 'Maharashtra Coverage Directory',
  seoTitle: 'Areas & Court Coverage Across Maharashtra | Shirsath & Associates',
  seoDescription:
    'Jurisdiction directory for Shirsath & Associates covering Taluka and District Courts across Maharashtra and the High Court at Aurangabad (Chhatrapati Sambhajinagar).',
  districts: {
    dhule: {
      slug: 'dhule',
      name: 'Dhule',
      stateName: 'Maharashtra',
      regionLabel: 'North Maharashtra (Khandesh)',
      headline: 'Dhule District — Taluka & District Court Coverage',
      summary:
        'Shirsath & Associates undertakes civil, criminal, family, property, legal drafting, and banking matters across Dhule District under Principal Advocate Adv. Chandan D. Shirsath.',
      judicialContextHeading: 'Dhule Judicial & Revenue Forum Context',
      judicialContext:
        'Representation and procedural filings across Dhule, Sakri, Shirpur, and Shindkheda primarily arise before Civil Judges (Junior and Senior Division), Magisterial courts, Family Court proceedings, competent Land Revenue authorities, and the District & Sessions Court at Dhule.',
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
      headline: 'Nashik District — Taluka & District Court Coverage',
      summary:
        'Legal representation and documentation review across Nashik City and surrounding Nashik District taluka courts, mapped to Adv. Himanshu Sonawane within Shirsath & Associates.',
      judicialContextHeading: 'Nashik District Courts & Coverage Context',
      judicialContext:
        'Matters arising across Nashik City and surrounding talukas are overseen under Adv. Himanshu Sonawane across civil, criminal, family, property, legal drafting, and banking domains without asserting a standalone Nashik street branch.',
      talukaNames: {
        nashik: 'Nashik',
        malegaon: 'Malegaon',
        sinnar: 'Sinnar',
        niphad: 'Niphad',
        yeola: 'Yeola',
        nandgaon: 'Nandgaon',
        chandwad: 'Chandwad',
        deola: 'Deola',
        baglan: 'Satana',
        kalwan: 'Kalwan',
        dindori: 'Dindori',
        peth: 'Peth',
        surgana: 'Surgana',
        igatpuri: 'Igatpuri',
        trimbakeshwar: 'Trimbakeshwar',
      },
      seoTitle: 'Nashik District Coverage | Shirsath & Associates',
      seoDescription:
        'Nashik District legal coverage by Adv. Himanshu Sonawane of Shirsath & Associates across Nashik City and taluka courts in Maharashtra.',
    },
    pune: {
      slug: 'pune',
      name: 'Pune',
      stateName: 'Maharashtra',
      regionLabel: 'Western Maharashtra',
      headline: 'Pune District — Taluka & District Court Coverage',
      summary:
        'Legal representation and documentation review across Pune City and surrounding Pune District taluka courts, mapped to Adv. Yugandhara Gadage within Shirsath & Associates.',
      judicialContextHeading: 'Pune District Courts & Jurisdictional Context',
      judicialContext:
        'Matters arising in Pune City and surrounding Pune District talukas are overseen under Adv. Yugandhara Gadage across civil, criminal, family, property conveyance, legal drafting, and negotiable instrument proceedings without claiming a separate standalone Pune street branch.',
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
        'Pune District legal coverage by Adv. Yugandhara Gadage of Shirsath & Associates across Pune City and Pune taluka courts.',
    },
    nandurbar: {
      slug: 'nandurbar',
      name: 'Nandurbar',
      stateName: 'Maharashtra',
      regionLabel: 'North Maharashtra (Khandesh)',
      headline: 'Nandurbar District — Taluka & District Court Coverage',
      summary:
        'Legal representation and documentation review across Nandurbar District taluka courts in the Khandesh region, mapped to Principal Advocate Adv. Chandan D. Shirsath.',
      judicialContextHeading: 'Nandurbar District Courts & Khandesh Context',
      judicialContext:
        'Proceedings across Nandurbar, Shahada, Taloda, Navapur, Akkalkuwa, and Akrani within the Khandesh belt are handled under Adv. Chandan D. Shirsath across Taluka, Civil, Magisterial, Land Revenue, and District Court forums.',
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
        'Nandurbar District and Khandesh legal coverage by Adv. Chandan D. Shirsath of Shirsath & Associates across Nandurbar courts.',
    },
  },
};
