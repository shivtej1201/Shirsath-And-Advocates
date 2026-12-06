import { getAdvocateForDistrict, getAdvocateForLocation } from '@/lib/advocate-mapping';
import { SITE_CONFIG } from '@/lib/constants';
import { getAllDistricts, getAllServiceLocations } from '@/lib/location-directory';

export interface LocalDistrictIntelligence {
  districtSlug: string;
  districtNameEn: string;
  districtNameMr: string;
  assignedAdvocateEn: string;
  assignedAdvocateMr: string;
  locationCount: number;
  indexableLocationCount: number;
  singleOfficeRuleCompliant: boolean;
  verifiedOfficeAddress: string;
  verifiedPhone: string;
  externalNotes: string;
}

export interface LocalLocationIntelligence {
  locationSlug: string;
  nameEn: string;
  nameMr: string;
  districtSlug: string;
  assignedAdvocateEn: string;
  assignedAdvocateMr: string;
  enHref: string;
  mrHref: string;
  indexable: boolean;
}

export function getLocalSeoIntelligenceSummary(): {
  singleOfficeRule: {
    verifiedAddress: string;
    verifiedPin: string;
    verifiedPhone: string;
    officeHours: string;
    enquiryAvailability: string;
    hasStandaloneBranches: false;
    knownExternalDiscrepancy: string;
  };
  districts: LocalDistrictIntelligence[];
  locations: LocalLocationIntelligence[];
} {
  const enDistricts = getAllDistricts('en');
  const mrDistrictsBySlug = new Map(getAllDistricts('mr').map((d) => [d.slug, d]));
  const allLocations = getAllServiceLocations();

  const districts: LocalDistrictIntelligence[] = enDistricts.map((d) => {
    const adv = getAdvocateForDistrict(d.slug);
    const distLocs = allLocations.filter((l) => l.districtId === d.slug);
    return {
      districtSlug: d.slug,
      districtNameEn: d.name,
      districtNameMr: mrDistrictsBySlug.get(d.slug)?.name ?? d.name,
      assignedAdvocateEn: adv.name.en,
      assignedAdvocateMr: adv.name.mr,
      locationCount: distLocs.length,
      indexableLocationCount: distLocs.filter((l) => l.isIndexable).length,
      singleOfficeRuleCompliant: true,
      verifiedOfficeAddress: SITE_CONFIG.officeAddress,
      verifiedPhone: SITE_CONFIG.officePhoneDisplay,
      externalNotes:
        d.slug === 'dhule'
          ? 'Verified on-site PIN 424306 (known external Justdial discrepancy 424305 logged for owner correction).'
          : 'Jurisdictional court coverage coordinated via central Pimpalner office; no standalone district street branch claimed.',
    };
  });

  const locations: LocalLocationIntelligence[] = allLocations.map((loc) => {
    const adv = getAdvocateForLocation(loc.districtId, loc.slug);
    return {
      locationSlug: loc.slug,
      nameEn: loc.name,
      nameMr: loc.nameMr,
      districtSlug: loc.districtId,
      assignedAdvocateEn: adv.name.en,
      assignedAdvocateMr: adv.name.mr,
      enHref: loc.enHref,
      mrHref: loc.mrHref,
      indexable: loc.isIndexable,
    };
  });

  return {
    singleOfficeRule: {
      verifiedAddress: SITE_CONFIG.officeAddress,
      verifiedPin: '424306',
      verifiedPhone: SITE_CONFIG.officePhoneDisplay,
      officeHours: SITE_CONFIG.officeHours,
      enquiryAvailability: SITE_CONFIG.availability,
      hasStandaloneBranches: false,
      knownExternalDiscrepancy:
        'External third-party Justdial listing observed on 2026-12-03 displays PIN 424305 vs verified owner PIN 424306.',
    },
    districts,
    locations,
  };
}
