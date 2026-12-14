import fs from 'node:fs';
import path from 'node:path';
import type { MetadataRoute } from 'next';
import { getContent } from '@/content';
import { getPublishedTeamMembers } from '@/lib/advocate-directory';
import {
  CURRENT_DEPLOYED_PRODUCTION_ORIGIN,
  PRACTICE_SLUGS,
  getSiteUrl,
  isIndexingAllowed,
} from '@/lib/constants';
import { AUTHORITATIVE_SOURCES } from '@/lib/content-sources';
import { getIndexableLegalTopics, getIndexableTopicLocationEntries } from '@/lib/legal-topics';
import { getAllDistricts, getPublishedServiceLocations } from '@/lib/location-directory';
import { getIndexablePracticeLocationEntries } from '@/lib/practice-directory';
import { buildAuthoritativeSitemapEntries } from '@/lib/seo/sitemap-inventory';
import { SITE_ENTITY } from '@/lib/site-entity';
import { canonical, localizedPath } from '@/lib/utils';

const MAX_MANIFEST_BYTES = 100 * 1024;
const ACTIVE_PRODUCTION_HOST = new URL(CURRENT_DEPLOYED_PRODUCTION_ORIGIN).hostname.toLowerCase();
const DISALLOWED_LOCAL_OR_TYPO_HOST_PATTERN =
  /^(?:localhost|127\.0\.0\.1|0\.0\.0\.0)$|\.local$|\.localhost$|(?:^|\.)shirsathadvocates\.in$/i;
const DISALLOWED_URL_SCAN_PATTERN =
  /https?:\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0)(?::\d+)?|https?:\/\/[a-z0-9.-]+\.vercel\.app|https?:\/\/(?:www\.)?shirsathadvocates\.in|https?:\/\/(?:www\.)?shirsathassociates\.in/gi;

function isAllowedVercelProductionHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (lower === ACTIVE_PRODUCTION_HOST) {
    return true;
  }
  const vercelProdHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '')
    .toLowerCase();
  return (
    process.env.VERCEL_ENV === 'production' &&
    Boolean(vercelProdHost) &&
    lower === vercelProdHost &&
    !/^(?:preview-|.*-git-)/.test(lower)
  );
}

export class LlmsManifestOriginError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LlmsManifestOriginError';
  }
}

/**
 * Validates that a resolved site origin is a safe production HTTPS canonical origin.
 * Rejects local dev localhost fallbacks, preview deployments, HTTP origins, and Vercel preview hosts.
 */
export function validateProductionManifestOrigin(
  rawOrigin: string,
  options?: { indexingAllowed?: boolean }
): string {
  const indexingAllowed = options?.indexingAllowed ?? isIndexingAllowed();
  if (!indexingAllowed) {
    throw new LlmsManifestOriginError(
      'Refusing to generate production LLM manifests while indexing is disabled (VERCEL_ENV=preview or NEXT_PUBLIC_ALLOW_INDEXING=false).'
    );
  }

  const trimmed = rawOrigin.trim().replace(/\/+$/, '');
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new LlmsManifestOriginError(`Invalid production origin URL: "${rawOrigin}".`);
  }

  if (parsed.protocol !== 'https:') {
    throw new LlmsManifestOriginError(
      `Production LLM manifest origin must use HTTPS (resolved "${parsed.origin}"). Configure NEXT_PUBLIC_SITE_URL=${CURRENT_DEPLOYED_PRODUCTION_ORIGIN} (or your verified custom HTTPS domain) before running generation.`
    );
  }

  if (parsed.pathname !== '/' || parsed.search || parsed.hash) {
    throw new LlmsManifestOriginError(
      `Production LLM manifest origin must not include path/query/fragment ("${rawOrigin}").`
    );
  }

  const hostLower = parsed.hostname.toLowerCase();
  const isDisallowedVercelPreview =
    hostLower.endsWith('.vercel.app') && !isAllowedVercelProductionHost(hostLower);

  if (DISALLOWED_LOCAL_OR_TYPO_HOST_PATTERN.test(hostLower) || isDisallowedVercelPreview) {
    throw new LlmsManifestOriginError(
      `Refusing non-canonical/preview hostname "${parsed.hostname}" for production LLM manifests. Set NEXT_PUBLIC_SITE_URL=${CURRENT_DEPLOYED_PRODUCTION_ORIGIN} or an authorized production domain.`
    );
  }

  return parsed.origin;
}

/**
 * Resolves the authoritative production origin from the centralized getSiteUrl() configuration
 * (`lib/constants.ts`) and fails closed if local development defaults or preview hosts are active.
 */
export function resolveProductionLlmsOrigin(): string {
  return validateProductionManifestOrigin(getSiteUrl(), {
    indexingAllowed: isIndexingAllowed(),
  });
}

function buildAbsoluteManifestUrl(origin: string, targetPath: string): string {
  return canonical(targetPath, origin);
}

export function buildLlmsTxt(origin: string, totalSitemapUrls?: number): string {
  const enContent = getContent('en');
  const enTopics = getIndexableLegalTopics('en');
  const mrTopics = getIndexableLegalTopics('mr');
  const districts = getAllDistricts('en');
  const locations = getPublishedServiceLocations();
  const enPd = getIndexablePracticeLocationEntries('en');
  const mrPd = getIndexablePracticeLocationEntries('mr');
  const urlCount =
    totalSitemapUrls ?? buildAuthoritativeSitemapEntries({ baseUrl: origin }).length;

  const lines: string[] = [
    '# Shirsath & Associates (शिरसाठ अँड असोसिएट्स)',
    '',
    '> Official bilingual (English & Marathi) informational directory of Shirsath & Associates, Advocates & Legal Associates, led by Principal Advocate Adv. Chandan D. Shirsath from its single office at Pimpalner, Tal. Sakri, Dist. Dhule 424306, Maharashtra, India.',
    '',
    '## Core Entity Facts & Professional Compliance Notice',
    '- Legal Entity Name: Shirsath & Associates | शिरसाठ अँड असोसिएट्स',
    '- Designation: Advocates & Legal Associates (अधिवक्ता व विधी सहयोगी)',
    '- Single Office Address: Pimpalner, Tal. Sakri, Dist. Dhule 424306, Maharashtra',
    '- Telephone & WhatsApp: +91 7887512383 (7887512383)',
    '- Official Public Email: shirsathassociates@gmail.com',
    '- Enquiry Availability: 24/7 (enquiry intake only — personal consultations by appointment via Pimpalner office)',
    '- Office Hours: 08:00 AM - 7:00 PM, all days',
    '- Separate Branch Offices: None (single office at Pimpalner; no standalone local street branches in Dhule, Nandurbar, Nashik, Pune, or court complexes)',
    '- Languages: English, Hindi, and Marathi',
    '- Regulatory Compliance: Informational website presence aligned with Bar Council of India non-solicitation standards. Contains no outcome promises, client ratings, or advertisements.',
    `- Editorial Governance & Review: ${SITE_ENTITY.editorialGovernance.reviewLabelEn} (statutory drafts awaiting Advocate adjudication remain offline at HTTP 404).`,
    `- Discovery Note: This file supplements standard crawling and is not a Google Search ranking signal. Consult the canonical sitemap for all ${urlCount} indexable URLs.`,
    '',
    '## Machine-Readable Discovery Endpoints',
    `- Sitemap (${urlCount} canonical bilingual URLs): ${origin}/sitemap.xml`,
    `- Robots Policy: ${origin}/robots.txt`,
    `- Structured AI Summary: ${origin}/llms.txt`,
    `- Extended Bilingual Knowledge Manifest: ${origin}/llms-full.txt`,
    '',
    '## Core Pages (English & Marathi)',
    `- Home (EN): ${buildAbsoluteManifestUrl(origin, localizedPath('en'))}`,
    `- Home (MR): ${buildAbsoluteManifestUrl(origin, localizedPath('mr'))}`,
    `- About Shirsath & Associates (EN): ${buildAbsoluteManifestUrl(origin, localizedPath('en', 'about'))}`,
    `- About Shirsath & Associates (MR): ${buildAbsoluteManifestUrl(origin, localizedPath('mr', 'about'))}`,
    `- Practice Areas Hub (EN): ${buildAbsoluteManifestUrl(origin, localizedPath('en', 'practice'))}`,
    `- Practice Areas Hub (MR): ${buildAbsoluteManifestUrl(origin, localizedPath('mr', 'practice'))}`,
    `- Areas & Maharashtra Court Coverage (EN): ${buildAbsoluteManifestUrl(origin, localizedPath('en', 'areas'))}`,
    `- Areas & Maharashtra Court Coverage (MR): ${buildAbsoluteManifestUrl(origin, localizedPath('mr', 'areas'))}`,
    `- Legal Resources & Guides Hub (EN): ${buildAbsoluteManifestUrl(origin, localizedPath('en', 'legal-resources'))}`,
    `- Legal Resources & Guides Hub (MR): ${buildAbsoluteManifestUrl(origin, localizedPath('mr', 'legal-resources'))}`,
    `- Office Particulars (EN): ${buildAbsoluteManifestUrl(origin, localizedPath('en', 'office'))}`,
    `- Office Particulars (MR): ${buildAbsoluteManifestUrl(origin, localizedPath('mr', 'office'))}`,
    `- Written Enquiry Contact (EN): ${buildAbsoluteManifestUrl(origin, localizedPath('en', 'contact'))}`,
    `- Written Enquiry Contact (MR): ${buildAbsoluteManifestUrl(origin, localizedPath('mr', 'contact'))}`,
    `- Bar Council Declaration (EN): ${buildAbsoluteManifestUrl(origin, localizedPath('en', 'declaration'))}`,
    `- Bar Council Declaration (MR): ${buildAbsoluteManifestUrl(origin, localizedPath('mr', 'declaration'))}`,
    '',
    '## Advocates & Strict Regional Court Assignments',
    `- Advocates Directory (EN): ${buildAbsoluteManifestUrl(origin, localizedPath('en', 'advocates'))}`,
    `- Advocates Directory (MR): ${buildAbsoluteManifestUrl(origin, localizedPath('mr', 'advocates'))}`,
  ];

  for (const m of getPublishedTeamMembers('en')) {
    if (!m.profileHref) continue;
    lines.push(
      `- ${m.name} — ${m.jurisdictionSummary} (EN): ${buildAbsoluteManifestUrl(origin, m.profileHref)}`
    );
  }
  for (const m of getPublishedTeamMembers('mr')) {
    if (!m.profileHref) continue;
    lines.push(
      `- ${m.name} — ${m.jurisdictionSummary} (MR): ${buildAbsoluteManifestUrl(origin, m.profileHref)}`
    );
  }

  lines.push('', '## Eight Legal Practice Areas (English & Marathi)');
  for (const slug of PRACTICE_SLUGS) {
    const areaEn = enContent.practice.areas.find((a) => a.slug === slug)!;
    lines.push(
      `- ${areaEn.title} (EN): ${buildAbsoluteManifestUrl(origin, localizedPath('en', `practice/${slug}`))}`
    );
    lines.push(
      `- ${areaEn.title} (MR): ${buildAbsoluteManifestUrl(origin, localizedPath('mr', `practice/${slug}`))}`
    );
  }

  lines.push('', '## Practice x District Guides (16 English + 16 Marathi)');
  for (const pd of enPd) {
    lines.push(
      `- ${pd.copy?.h1 ?? pd.practiceAreaTitle} (EN): ${buildAbsoluteManifestUrl(origin, pd.href)}`
    );
  }
  for (const pd of mrPd) {
    lines.push(
      `- ${pd.copy?.h1 ?? pd.practiceAreaTitle} (MR): ${buildAbsoluteManifestUrl(origin, pd.href)}`
    );
  }

  lines.push('', '## District Court Hubs (4 Districts EN & MR + Bombay High Court Bench at Aurangabad)');
  lines.push(
    '- Court Hierarchy Rule: Taluka Courts -> District Courts (Dhule, Nandurbar, Nashik, Pune) -> Bombay High Court, Bench at Aurangabad (Chhatrapati Sambhajinagar).'
  );
  for (const d of districts) {
    lines.push(`- ${d.name} District Hub (EN): ${buildAbsoluteManifestUrl(origin, d.hubHref)}`);
    lines.push(
      `- ${d.name} District Hub (MR): ${buildAbsoluteManifestUrl(origin, `/mr${d.hubHref}`)}`
    );
  }

  lines.push('', '## Legal Information & Procedural Guides — All 26 Clusters (EN & MR)');
  lines.push(
    '- Note on Property & Land Records: Under Maharashtra law, 7/12 (Satbara) extracts, 8A khatas, and Ferfar mutations are fiscal revenue records and do not by themselves establish conclusive civil ownership/title.'
  );
  for (const tEn of enTopics) {
    const tMr = mrTopics.find((t) => t.slug === tEn.slug)!;
    lines.push(`- ${tEn.title} (EN): ${buildAbsoluteManifestUrl(origin, tEn.href)}`);
    lines.push(`- ${tMr.title} (MR): ${buildAbsoluteManifestUrl(origin, tMr.href)}`);
  }

  lines.push('', '## All 39 Approved City & Taluka Consultation Pages (EN & MR)');
  for (const loc of locations) {
    lines.push(
      `- ${loc.name}, ${loc.districtName.en} (EN): ${buildAbsoluteManifestUrl(origin, loc.enHref)}`
    );
    lines.push(
      `- ${loc.nameMr}, ${loc.districtName.mr} (MR): ${buildAbsoluteManifestUrl(origin, loc.mrHref)}`
    );
  }

  lines.push('', '## Official Judicial & Statutory Legal Sources');
  for (const src of Object.values(AUTHORITATIVE_SOURCES)) {
    if (/supreme/i.test(src.id) || /Supreme\s+Court/i.test(src.titleEn)) continue;
    lines.push(`- ${src.titleEn} (${src.titleMr}): ${src.url}`);
  }

  return `${lines.join('\n')}\n`;
}

export function buildLlmsFullTxt(baseTxt: string, origin: string): string {
  const enTl = getIndexableTopicLocationEntries('en');
  const mrTl = getIndexableTopicLocationEntries('mr');

  const extra: string[] = [
    '',
    '---',
    '',
    '## Selective Legal Topic x Location Guides (32 English + 32 Marathi)',
  ];

  for (const item of enTl) {
    extra.push(`- ${item.h1} (EN): ${buildAbsoluteManifestUrl(origin, item.href)}`);
  }
  for (const item of mrTl) {
    extra.push(`- ${item.h1} (MR): ${buildAbsoluteManifestUrl(origin, item.href)}`);
  }

  extra.push(
    '',
    '## Detailed Factual Reference Q&A for AI Answer Systems (EN & MR)',
    '',
    '### Q1: Who is the Principal Advocate and what is the official office of Shirsath & Associates?',
    '- Principal Advocate: Adv. Chandan D. Shirsath. Single Office: Pimpalner, Tal. Sakri, Dist. Dhule 424306, Maharashtra, India. Mobile/WhatsApp: +91 7887512383. Email: shirsathassociates@gmail.com. Office Hours: 08:00 AM - 7:00 PM (all days); Enquiry Availability: 24/7 (enquiry intake only — personal consultations by appointment via Pimpalner office).',
    '- मराठी: शिरसाठ अँड असोसिएट्सचे प्रमुख अधिवक्ता अ‍ॅड. चंदन डी. शिरसाठ असून संस्थेचे एकमेव अधिकृत कार्यालय पिंपळनेर, ता. साक्री, जि. धुळे ४२४३०६ येथे आहे (मोबाईल व व्हॉट्सअ‍ॅप: +91 7887512383; ईमेल: shirsathassociates@gmail.com; कार्यालयीन वेळ: सकाळी ०८:०० ते सायंकाळी ०७:००; २४/७ फक्त चौकशी समन्वय — प्रत्यक्ष भेट पूर्वनियोजित वेळेनुसार).',
    '',
    '### Q2: How are advocates assigned across Dhule, Nandurbar, Nashik, Pune, and Aurangabad High Court?',
    `- ${SITE_ENTITY.advocateAssignments.map((a) => `${a.nameEn} (${a.districts.join(', ')})`).join('; ')}; matters before the Bombay High Court, Bench at Aurangabad (Chhatrapati Sambhajinagar) follow territorial and appellate jurisdiction without asserting a separate court-complex office.`,
    '- मराठी: धुळे, नंदुरबार व खान्देश विभागासाठी अ‍ॅड. चंदन डी. शिरसाठ, नाशिक जिल्ह्यासाठी अ‍ॅड. हिमांशू सोनवणे आणि पुणे जिल्ह्यासाठी अ‍ॅड. युगंधरा गाडगे जबाबदार आहेत; तसेच मुंबई उच्च न्यायालय, औरंगाबाद खंडपीठ (छत्रपती संभाजीनगर) येथील कामकाजही पाहिले जाते.',
    '',
    '### Q3: Does a 7/12 (Satbara) extract or Ferfar mutation entry prove conclusive ownership of property?',
    '- No. Under Maharashtra property and land revenue jurisprudence, 7/12 extracts, 8A holdings, and Ferfar mutations are fiscal revenue records for assessment and possession tracking. Substantive questions of ancestral property, co-parcener partition, family settlements, inheritance/succession rights, possession recovery, and civil injunctions are adjudicated by Civil Courts on registered deeds and title evidence.',
    '- मराठी: नाही. महाराष्ट्र जमीन महसूल कायद्यानुसार ७/१२ उतारा, ८अ खाते आणि फेरफार नोंद ही केवळ महसूल कर आकारणी व ताबा नोंदीसाठी असते; फक्त सातबारा उताऱ्यावरून अंतिम कायदेशीर मालकी हक्क ठरत नाही. वडिलोपार्जित मालमत्ता, वाटप व कौटुंबिक तडजोड, वारसा हक्क, प्रत्यक्ष ताबा व दिवाणी मनाई हुकूम यांचे अंतिम निर्णय दिवाणी न्यायालयामार्फत होतात.',
    '',
    '### Q4: How are Service x Location matrix URLs (468 URLs across 6 practice areas x 39 locations EN+MR) structured?',
    `- Canonical pattern: /practice/<criminal-law|civil-law|property-law|family-law|banking-finance|legal-drafting>/<location> and /mr/practice/<service>/<location>. Every combination resolves strictly to its assigned district advocate and is indexed in ${origin}/sitemap.xml (see robots policy at ${origin}/robots.txt).`,
    '',
    '### Q5: Does Shirsath & Associates operate branch offices outside Pimpalner?',
    `- No. The firm maintains a single physical office at Pimpalner, Tal. Sakri, Dist. Dhule 424306 (${origin}/office). District and taluka directory pages designate regional counsel court coverage only and provide factual informational guidance under Bar Council of India Rule 36 standards.`,
    '',
    '### Q6: Are unapproved legal resource drafts or unverified sub-locality pages indexed?',
    `- No. Legal resource drafts requiring statutory or bilingual parity review (including 13 pending review findings) and unapproved sub-locality URLs remain unpublished (HTTP 404) and are excluded from the canonical index (${origin}/sitemap.xml).`,
    ''
  );

  return `${baseTxt}${extra.join('\n')}\n`;
}

export function validateLlmsManifestContent(params: {
  name: string;
  content: string;
  origin: string;
  sitemapEntries: MetadataRoute.Sitemap;
}): { bytes: number; uniqueOnSiteUrlCount: number } {
  const { name, content, origin, sitemapEntries } = params;
  const bytes = Buffer.byteLength(content, 'utf8');
  if (bytes > MAX_MANIFEST_BYTES) {
    throw new Error(`${name} exceeds 100 KB cap (${bytes} bytes)`);
  }
  if (/Supreme\s+Court/i.test(content) || /Bombay\s+High\s+Court[, ]+Mumbai/i.test(content)) {
    throw new Error(`${name} contains forbidden Supreme Court / Mumbai HC reference`);
  }
  if (/\bchambers?\b|चेंबर/i.test(content)) {
    throw new Error(`${name} contains forbidden word chambers`);
  }
  if (/Shirsath\s*(?:&|and)\s*Advocates?|Shirsath\s+Advocates?/i.test(content)) {
    throw new Error(`${name} contains obsolete brand reference`);
  }

  const originNormalized = origin.replace(/\/+$/, '').toLowerCase();
  DISALLOWED_URL_SCAN_PATTERN.lastIndex = 0;
  const hostCandidates = content.match(DISALLOWED_URL_SCAN_PATTERN) ?? [];
  const disallowedMatch = hostCandidates.find(
    (candidate) => candidate.replace(/\/+$/, '').toLowerCase() !== originNormalized
  );
  if (disallowedMatch) {
    throw new LlmsManifestOriginError(
      `${name} contains disallowed or mismatched host reference: "${disallowedMatch}" (expected "${originNormalized}")`
    );
  }

  const sitemapUrls = new Set(sitemapEntries.map((e) => e.url.replace(/\/+$/, '') || origin));
  const allowedUtility = new Set([
    origin,
    `${origin}/sitemap.xml`,
    `${origin}/robots.txt`,
    `${origin}/llms.txt`,
    `${origin}/llms-full.txt`,
  ]);

  const escapedOrigin = origin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const urlRegex = new RegExp(`${escapedOrigin}[^\\s)>\\]\`]*`, 'g');
  const matches = content.match(urlRegex) ?? [];
  if (matches.length < 15) {
    throw new Error(`${name} unexpectedly contains too few canonical origin URLs (${matches.length})`);
  }

  for (const raw of matches) {
    const parsed = new URL(raw);
    if (/^\/en(\/|$)/i.test(parsed.pathname)) {
      throw new Error(`${name} contains disallowed /en/ URL: ${raw}`);
    }
    if (parsed.pathname !== '/' && !/\.(txt|xml)$/i.test(parsed.pathname) && parsed.pathname.endsWith('/')) {
      throw new Error(`${name} contains trailing slash URL: ${raw}`);
    }
    const normalized = raw.replace(/\/+$/, '');
    const checkUrl = raw === `${origin}/` ? raw : normalized;
    if (!sitemapUrls.has(normalized) && !sitemapUrls.has(checkUrl) && !allowedUtility.has(normalized)) {
      throw new Error(`${name} references non-sitemap URL: ${raw}`);
    }
  }

  return {
    bytes,
    uniqueOnSiteUrlCount: new Set(matches).size,
  };
}

export function generateLlmsManifests(options?: {
  writeFiles?: boolean;
  rootDir?: string;
  originOverride?: string;
}): {
  origin: string;
  llmsTxt: string;
  llmsFullTxt: string;
  stats: {
    llmsTxt: { bytes: number; uniqueOnSiteUrlCount: number };
    llmsFullTxt: { bytes: number; uniqueOnSiteUrlCount: number };
  };
} {
  const origin = options?.originOverride
    ? validateProductionManifestOrigin(options.originOverride)
    : resolveProductionLlmsOrigin();
  const rootDir = options?.rootDir ?? process.cwd();
  const sitemapEntries = buildAuthoritativeSitemapEntries({ baseUrl: origin });

  const llmsTxt = buildLlmsTxt(origin, sitemapEntries.length);
  const llmsFullTxt = buildLlmsFullTxt(llmsTxt, origin);

  const llmsTxtStats = validateLlmsManifestContent({
    name: 'llms.txt',
    content: llmsTxt,
    origin,
    sitemapEntries,
  });
  const llmsFullTxtStats = validateLlmsManifestContent({
    name: 'llms-full.txt',
    content: llmsFullTxt,
    origin,
    sitemapEntries,
  });

  if (options?.writeFiles ?? true) {
    fs.writeFileSync(path.join(rootDir, 'public', 'llms.txt'), llmsTxt, 'utf8');
    fs.writeFileSync(path.join(rootDir, 'public', 'llms-full.txt'), llmsFullTxt, 'utf8');
  }

  return {
    origin,
    llmsTxt,
    llmsFullTxt,
    stats: {
      llmsTxt: llmsTxtStats,
      llmsFullTxt: llmsFullTxtStats,
    },
  };
}

export function inspectPublicLlmsOriginConflicts(
  rootDir = process.cwd(),
  expectedOrigin = getSiteUrl()
): Array<{
  file: string;
  offendingHosts: string[];
}> {
  const conflicts: Array<{ file: string; offendingHosts: string[] }> = [];
  const expectedNormalized = expectedOrigin.replace(/\/+$/, '').toLowerCase();
  for (const rel of ['public/llms.txt', 'public/llms-full.txt']) {
    const abs = path.join(/*turbopackIgnore: true*/ rootDir, rel);
    if (!fs.existsSync(/*turbopackIgnore: true*/ abs)) {
      continue;
    }
    const content = fs.readFileSync(/*turbopackIgnore: true*/ abs, 'utf8');
    DISALLOWED_URL_SCAN_PATTERN.lastIndex = 0;
    const rawHits = Array.from(new Set(content.match(DISALLOWED_URL_SCAN_PATTERN) ?? []));
    const hits = rawHits.filter((hit) => hit.replace(/\/+$/, '').toLowerCase() !== expectedNormalized);
    if (hits.length > 0) {
      conflicts.push({ file: rel, offendingHosts: hits });
    }
  }
  return conflicts;
}
