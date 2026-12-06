import { SITE_CONFIG } from '@/lib/constants';
import { validateExternalHttpsUrl } from '../url-safety';
import type {
  BacklinkAssessmentRecord,
  NapDirectoryAuditRecord,
  SanitizedBrandMentionRecord,
} from './types';

/**
 * Strips untrusted HTML tags, script/style payloads, javascript: URIs, and event
 * handlers before storing or displaying third-party mention or snippet text.
 */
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

  let status: NapDirectoryAuditRecord['discrepancyStatus'] = 'consistent';
  const notes: string[] = [];

  if (claimsBranch) {
    status = 'false_branch_claim';
    notes.push('External listing falsely implies a separate physical branch office.');
  } else if (pin && pin !== '424306') {
    status = 'pin_mismatch';
    notes.push(`Observed PIN '${pin}' contradicts verified owner Pimpalner PIN '424306'.`);
  } else if (phoneDigits && phoneDigits !== '7887512383') {
    status = 'phone_mismatch';
    notes.push(`Observed phone contradicts verified office line '${SITE_CONFIG.officePhoneDisplay}'.`);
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
      claimsExternalBranch: claimsBranch,
      discrepancyStatus: status,
      discrepancyNotes: notes.join(' '),
    },
  };
}

export function getBaselineNapListingsAndSources() {
  const baselineNap: NapDirectoryAuditRecord[] = [
    {
      directoryName: 'Justdial (Pimpalner)',
      listingUrl: 'https://www.justdial.com/',
      observedName: SITE_CONFIG.siteName,
      observedAddress: 'Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra',
      observedPin: '424305',
      observedPhone: SITE_CONFIG.officePhoneDisplay,
      claimsExternalBranch: false,
      discrepancyStatus: 'pin_mismatch',
      discrepancyNotes:
        "Observed PIN '424305' (logged 2026-12-03) contradicts verified owner Pimpalner PIN '424306'. Queued for owner-approved manual correction.",
    },
    {
      directoryName: 'Official Website Canonical Office',
      listingUrl: 'https://shirsathassociates.in/office',
      observedName: SITE_CONFIG.siteName,
      observedAddress: SITE_CONFIG.officeAddress,
      observedPin: '424306',
      observedPhone: SITE_CONFIG.officePhoneDisplay,
      claimsExternalBranch: false,
      discrepancyStatus: 'consistent',
      discrepancyNotes: 'Primary canonical source of truth (Pimpalner 424306).',
    },
  ];

  const officialSources = [
    {
      sourceName: 'Bar Council of Maharashtra & Goa',
      sourceUrl: 'https://barcouncilmahgoa.org/',
      category: 'bar_council',
      jurisdiction: 'Maharashtra & Goa',
      verificationNote: 'Statutory advocate enrollment regulatory body.',
    },
    {
      sourceName: 'eCourts District Court Dhule',
      sourceUrl: 'https://dhule.dcourts.gov.in/',
      category: 'ecourts',
      jurisdiction: 'Dhule & Sakri Taluka',
      verificationNote: 'Official judiciary portal covering Pimpalner/Sakri & Dhule courts.',
    },
    {
      sourceName: 'India Code — Ministry of Law & Justice',
      sourceUrl: 'https://www.indiacode.nic.in/',
      category: 'india_code',
      jurisdiction: 'All India',
      verificationNote: 'Official enacted central & state statutes repository.',
    },
  ];

  return { baselineNap, officialSources };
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

  const isGovOrEdu =
    parsed.hostname.endsWith('.gov.in') ||
    parsed.hostname.endsWith('.nic.in') ||
    parsed.hostname.endsWith('.org');

  const qualityTier: BacklinkAssessmentRecord['qualityTier'] =
    riskFlags.length > 0
      ? 'toxic_risk'
      : isGovOrEdu
        ? 'authoritative'
        : 'neutral';

  return {
    ok: true,
    assessment: {
      sourceUrl: urlCheck.normalizedUrl,
      targetPath: input.targetPath.startsWith('/') ? input.targetPath : `/${input.targetPath}`,
      sourceDomain: parsed.hostname.toLowerCase(),
      anchorTextSanitized,
      qualityTier,
      riskFlags,
    },
  };
}
