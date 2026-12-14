import { CURRENT_DEPLOYED_PRODUCTION_ORIGIN, SITE_CONFIG, getSiteUrl } from '@/lib/constants';
import { validateExternalHttpsUrl } from '../url-safety';
import type {
  BacklinkAssessmentRecord,
  BacklinkCategory,
  NapDirectoryAuditRecord,
  OfficialLegalSourceRecord,
  ReputationRiskObservationRecord,
  SanitizedBrandMentionRecord,
} from './types';

export function sanitizeUntrustedHtmlText(raw: string, maxLength = 600): string {
  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/javascript:/gi, '')
    .replace(/on[a-z]+\s*=/gi, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function auditNapDirectoryListing(input: {
  directoryName: string;
  listingUrl: string;
  observedName: string;
  observedAddress: string;
  observedPin?: string | null;
  observedPhone?: string | null;
  observedWebsiteUrl?: string | null;
  isDuplicateListing?: boolean;
  claimsExternalBranch?: boolean;
}):
  | { ok: true; record: NapDirectoryAuditRecord }
  | { ok: false; errorCode: string; message: string } {
  const urlCheck = validateExternalHttpsUrl(input.listingUrl);
  if (!urlCheck.valid || !urlCheck.normalizedUrl) {
    return {
      ok: false,
      errorCode: 'UNSAFE_URL',
      message: urlCheck.reason ?? 'Listing URL failed SSRF HTTPS validation.',
    };
  }

  const safeName = sanitizeUntrustedHtmlText(input.observedName, 200);
  const safeAddress = sanitizeUntrustedHtmlText(input.observedAddress, 350);
  const pin = input.observedPin?.trim() || null;
  const phoneDigits = input.observedPhone ? input.observedPhone.replace(/\D/g, '').slice(-10) : null;
  const claimsBranch = Boolean(input.claimsExternalBranch);
  const nowIso = new Date().toISOString();

  let status: NapDirectoryAuditRecord['discrepancyStatus'] = 'consistent';
  const notes: string[] = [];

  if (claimsBranch) {
    status = 'false_branch_claim';
    notes.push('External listing falsely implies a separate physical branch office.');
  } else if (input.isDuplicateListing) {
    status = 'duplicate_listing';
    notes.push('Duplicate external directory profile flagged for owner consolidation.');
  } else if (pin && pin !== '424306') {
    status = 'pin_mismatch';
    notes.push(`Observed PIN '${pin}' contradicts verified owner Pimpalner PIN '424306'.`);
  } else if (phoneDigits && phoneDigits !== '7887512383') {
    status = 'phone_mismatch';
    notes.push(`Observed phone contradicts verified office line '${SITE_CONFIG.officePhoneDisplay}'.`);
  } else if (!safeName.toLowerCase().includes('shirsath & associates')) {
    status = 'name_mismatch';
    notes.push(`Observed firm name '${safeName}' differs from canonical '${SITE_CONFIG.siteName}'.`);
  } else if (
    input.observedWebsiteUrl &&
    !input.observedWebsiteUrl.includes('shirsath')
  ) {
    status = 'website_url_mismatch';
    notes.push('Observed external website link does not point to canonical firm host.');
  } else if (!safeAddress.toLowerCase().includes('pimpalner')) {
    status = 'address_mismatch';
    notes.push('Observed address omits verified Pimpalner, Tal. Sakri, Dist. Dhule office.');
  } else {
    notes.push('Consistent with verified Pimpalner (424306) single-office record.');
  }

  return {
    ok: true,
    record: {
      directoryName: sanitizeUntrustedHtmlText(input.directoryName, 120),
      listingUrl: urlCheck.normalizedUrl,
      observedName: safeName,
      observedAddress: safeAddress,
      observedPin: pin,
      observedPhone: input.observedPhone?.trim() || null,
      observedWebsiteUrl: input.observedWebsiteUrl?.trim() || null,
      isDuplicateListing: Boolean(input.isDuplicateListing),
      claimsExternalBranch: claimsBranch,
      discrepancyStatus: status,
      discrepancyNotes: notes.join(' '),
      lastCheckedAt: nowIso,
    },
  };
}

export function getBaselineNapListingsAndSources(): {
  baselineNap: NapDirectoryAuditRecord[];
  officialSources: OfficialLegalSourceRecord[];
  reputationObservations: ReputationRiskObservationRecord[];
} {
  const checkedIso = '2026-12-06T00:00:00.000Z';
  const rawOrigin = getSiteUrl();
  const officialOrigin = rawOrigin.startsWith('https://')
    ? rawOrigin
    : CURRENT_DEPLOYED_PRODUCTION_ORIGIN;
  const baselineNap: NapDirectoryAuditRecord[] = [
    {
      directoryName: 'Justdial (Pimpalner)',
      listingUrl: 'https://www.justdial.com/',
      observedName: SITE_CONFIG.siteName,
      observedAddress: 'Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra',
      observedPin: '424305',
      observedPhone: SITE_CONFIG.officePhoneDisplay,
      observedWebsiteUrl: null,
      isDuplicateListing: false,
      claimsExternalBranch: false,
      discrepancyStatus: 'pin_mismatch',
      discrepancyNotes:
        "Observed PIN '424305' (returned in 2026-12-03 search grounding) contradicts verified owner Pimpalner PIN '424306'. Queued for owner-approved manual correction.",
      lastCheckedAt: checkedIso,
    },
    {
      directoryName: 'Official Website Canonical Office',
      listingUrl: `${officialOrigin}/office`,
      observedName: SITE_CONFIG.siteName,
      observedAddress: SITE_CONFIG.officeAddress,
      observedPin: '424306',
      observedPhone: SITE_CONFIG.officePhoneDisplay,
      observedWebsiteUrl: `${officialOrigin}/`,
      isDuplicateListing: false,
      claimsExternalBranch: false,
      discrepancyStatus: 'consistent',
      discrepancyNotes: 'Primary canonical source of truth (Pimpalner 424306).',
      lastCheckedAt: checkedIso,
    },
  ];

  const officialSources: OfficialLegalSourceRecord[] = [
    {
      sourceName: 'India Code — Ministry of Law & Justice',
      sourceUrl: 'https://www.indiacode.nic.in/',
      topic: 'Enacted Central & State Statutes (BNS, BNSS, BSA, CPC, HMA, NI Act)',
      publicationDate: '2024-07-01',
      category: 'india_code',
      jurisdiction: 'All India',
      nonEndorsementNotice: 'Statutory reference only; no official affiliation implied.',
      verificationNote: 'Verified official statutory corpus.',
      lastVerifiedAt: checkedIso,
    },
    {
      sourceName: 'Government of Maharashtra Portal',
      sourceUrl: 'https://www.maharashtra.gov.in/',
      topic: 'Maharashtra State Notifications & Gazettes',
      publicationDate: '2026-01-01',
      category: 'maharashtra_govt',
      jurisdiction: 'Maharashtra',
      nonEndorsementNotice: 'Public government portal citation; no official affiliation implied.',
      verificationNote: 'Verified official state portal.',
      lastVerifiedAt: checkedIso,
    },
    {
      sourceName: 'eCourts Services India & District Judiciary Portals',
      sourceUrl: 'https://dhule.dcourts.gov.in/',
      topic: 'Taluka & District Courts Cause Lists & Case Status (Dhule, Nandurbar, Nashik, Pune)',
      publicationDate: null,
      category: 'district_judiciary',
      jurisdiction: 'Dhule, Sakri, Nandurbar, Nashik, Pune',
      nonEndorsementNotice: 'Official judiciary informational resource; no affiliation implied.',
      verificationNote: 'Verified judiciary portal.',
      lastVerifiedAt: checkedIso,
    },
    {
      sourceName: 'High Court of Judicature at Bombay (Aurangabad Bench Reference)',
      sourceUrl: 'https://bombayhighcourt.nic.in/',
      topic: 'Appellate & Writ Filing Rules and Practice Notes',
      publicationDate: null,
      category: 'bombay_high_court',
      jurisdiction: 'Maharashtra',
      nonEndorsementNotice: 'Reference only; independent legal representation.',
      verificationNote: 'Verified High Court portal.',
      lastVerifiedAt: checkedIso,
    },
    {
      sourceName: 'Mahabhulekh — Official Maharashtra Land Records',
      sourceUrl: 'https://bhulekh.mahabhumi.gov.in/',
      topic: 'Digital 7/12 Extract & Mutation Records (Revenue reference caveats)',
      publicationDate: null,
      category: 'land_records',
      jurisdiction: 'Maharashtra',
      nonEndorsementNotice: 'Fiscal revenue records only; not title adjudication.',
      verificationNote: 'Verified official revenue portal.',
      lastVerifiedAt: checkedIso,
    },
    {
      sourceName: 'Bar Council of Maharashtra & Goa',
      sourceUrl: 'https://barcouncilmahgoa.org/',
      topic: 'Advocate Regulatory Compliance & Rule 36 Conduct',
      publicationDate: null,
      category: 'bar_council',
      jurisdiction: 'Maharashtra & Goa',
      nonEndorsementNotice: 'Regulatory body reference.',
      verificationNote: 'Verified bar council portal.',
      lastVerifiedAt: checkedIso,
    },
  ];

  const reputationObservations: ReputationRiskObservationRecord[] = [
    {
      riskKey: 'OBS-JUSTDIAL-PIN-424305',
      classification: 'correction_required',
      severity: 'medium',
      description:
        'Unverified third-party directory listing displays PIN 424305 instead of verified Pimpalner office PIN 424306.',
      evidenceUrl: 'https://www.justdial.com/',
      verificationStatus: 'verified_issue',
      detectedAt: '2026-12-03T00:00:00.000Z',
      lastVerifiedAt: checkedIso,
    },
  ];

  return { baselineNap, officialSources, reputationObservations };
}

export function createSanitizedBrandMention(input: {
  sourceUrl: string;
  titleRaw: string;
  snippetRaw: string;
  mentionType: SanitizedBrandMentionRecord['mentionType'];
  observedAt: string;
}):
  | { ok: true; mention: SanitizedBrandMentionRecord }
  | { ok: false; errorCode: string; message: string } {
  const urlCheck = validateExternalHttpsUrl(input.sourceUrl);
  if (!urlCheck.valid || !urlCheck.normalizedUrl) {
    return {
      ok: false,
      errorCode: 'UNSAFE_URL',
      message: urlCheck.reason ?? 'Mention URL failed SSRF validation.',
    };
  }

  const parsed = new URL(urlCheck.normalizedUrl);
  const titleSanitized = sanitizeUntrustedHtmlText(input.titleRaw, 220);
  const snippetSanitized = sanitizeUntrustedHtmlText(input.snippetRaw, 600);

  let sentimentOrAccuracy: SanitizedBrandMentionRecord['sentimentOrAccuracy'] = 'accurate';
  if (snippetSanitized.includes('424305')) {
    sentimentOrAccuracy = 'inaccurate_nap';
  } else if (/branch office in (pune|nashik)/i.test(snippetSanitized)) {
    sentimentOrAccuracy = 'risk_flag';
  }

  return {
    ok: true,
    mention: {
      sourceDomain: parsed.hostname.toLowerCase(),
      sourceUrl: urlCheck.normalizedUrl,
      titleSanitized,
      snippetSanitized,
      mentionType: input.mentionType,
      sentimentOrAccuracy,
      verificationStatus: 'unverified_snippet',
      observedAt: input.observedAt,
    },
  };
}

const TOXIC_BACKLINK_PATTERNS = [
  /casino|gambling|betting|poker/i,
  /pharma|viagra|cialis/i,
  /cheap-backlinks|buy-links|link-farm|pbn/i,
  /100%\s*(?:guarantee|win|bail)/i,
];

export function assessBacklinkQuality(input: {
  sourceUrl: string;
  targetPath: string;
  anchorTextRaw: string;
  relAttribute?: string;
  linkStatus?: 'active' | 'lost' | 'broken';
}):
  | { ok: true; assessment: BacklinkAssessmentRecord }
  | { ok: false; errorCode: string; message: string } {
  const urlCheck = validateExternalHttpsUrl(input.sourceUrl);
  if (!urlCheck.valid || !urlCheck.normalizedUrl) {
    return {
      ok: false,
      errorCode: 'UNSAFE_URL',
      message: urlCheck.reason ?? 'Backlink URL failed SSRF HTTPS validation.',
    };
  }

  const parsed = new URL(urlCheck.normalizedUrl);
  const anchorTextSanitized = sanitizeUntrustedHtmlText(input.anchorTextRaw, 180);
  const riskFlags: string[] = [];

  for (const rx of TOXIC_BACKLINK_PATTERNS) {
    if (rx.test(parsed.hostname) || rx.test(parsed.pathname) || rx.test(anchorTextSanitized)) {
      riskFlags.push(`Matched risk signature: ${rx.source}`);
    }
  }

  const host = parsed.hostname.toLowerCase();
  const isGovJudiciary =
    host.endsWith('.gov.in') ||
    host.endsWith('.nic.in') ||
    host.includes('dcourts.gov.in');
  const isBarOrLegal =
    host.includes('barcouncil') ||
    /law|legal|advocate|indiankanoon/i.test(host);

  let category: BacklinkCategory = 'unverified';
  if (riskFlags.length > 0) category = 'suspicious';
  else if (isGovJudiciary) category = 'gov_judiciary';
  else if (isBarOrLegal) category = 'relevant_legal_reference';
  else if (/justdial|sulekha|indiamart|yellowpages/i.test(host)) category = 'local_citation';
  else if (/directory|listing/i.test(host)) category = 'professional_directory';
  else if (/news|times|express|lokmat|sakal/i.test(host)) category = 'editorial_mention';

  const qualityTier: BacklinkAssessmentRecord['qualityTier'] =
    riskFlags.length > 0
      ? 'toxic_risk'
      : isGovJudiciary || isBarOrLegal
        ? 'authoritative'
        : 'neutral';

  return {
    ok: true,
    assessment: {
      sourceUrl: urlCheck.normalizedUrl,
      targetPath: input.targetPath.startsWith('/') ? input.targetPath : `/${input.targetPath}`,
      sourceDomain: host,
      anchorTextSanitized,
      category,
      linkStatus: input.linkStatus ?? 'active',
      qualityTier,
      riskFlags,
      lastVerifiedAt: new Date().toISOString(),
    },
  };
}
