import fs from 'node:fs';
import path from 'node:path';
import sitemap from '@/app/sitemap';
import { getContent } from '@/content';
import { getPublishedTeamMembers } from '@/lib/advocate-directory';
import { AUTHORITATIVE_SOURCES } from '@/lib/content-sources';
import { getIndexableLegalTopics, getIndexableTopicLocationEntries } from '@/lib/legal-topics';
import { getAllDistricts, getPublishedServiceLocations } from '@/lib/location-directory';
import { getIndexablePracticeLocationEntries } from '@/lib/practice-directory';
import { PRACTICE_SLUGS } from '@/lib/constants';
import { SITE_ENTITY } from '@/lib/site-entity';

const PRODUCTION_ORIGIN = 'https://shirsath-and-advocates.vercel.app';
const ROOT = process.cwd();

function buildLlmsTxt(): string {
  const enContent = getContent('en');
  const enTopics = getIndexableLegalTopics('en');
  const mrTopics = getIndexableLegalTopics('mr');
  const districts = getAllDistricts('en');
  const locations = getPublishedServiceLocations();
  const enPd = getIndexablePracticeLocationEntries('en');
  const mrPd = getIndexablePracticeLocationEntries('mr');

  const lines: string[] = [
    '# Shirsath & Associates (शिरसाठ अँड असोसिएट्स)',
    '',
    '> Official bilingual (English & Marathi) informational directory of Shirsath & Associates, Advocates & Legal Associates, led by Principal Advocate Adv. Chandan D. Shirsath from its single office at Pimpalner, Tal. Sakri, Dist. Dhule 424306, Maharashtra, India.',
    '',
    '## Core Entity Facts & Professional Compliance Notice',
    `- Legal Entity Name: Shirsath & Associates | शिरसाठ अँड असोसिएट्स`,
    `- Designation: Advocates & Legal Associates (अधिवक्ता व विधी सहयोगी)`,
    `- Single Office Address: Pimpalner, Tal. Sakri, Dist. Dhule 424306, Maharashtra`,
    `- Telephone & WhatsApp: +91 7887512383 (7887512383)`,
    `- Enquiry Availability: 24/7 via telephone, WhatsApp, and online Contact form`,
    `- Office Hours: 08:00 AM - 7:00 PM, all days`,
    `- Separate Branch Offices: None (single office at Pimpalner; no standalone local street branches in Dhule, Nandurbar, Nashik, Pune, or court complexes)`,
    `- Languages: English, Hindi, and Marathi`,
    `- Regulatory Compliance: Informational website presence aligned with Bar Council of India non-solicitation standards. Contains no outcome promises, client ratings, or advertisements.`,
    `- Discovery Note: This file supplements standard crawling and is not a Google Search ranking signal. Consult the canonical sitemap for all 742 indexable URLs.`,
    '',
    '## Machine-Readable Discovery Endpoints',
    `- Sitemap (742 canonical bilingual URLs): ${PRODUCTION_ORIGIN}/sitemap.xml`,
    `- Robots Policy: ${PRODUCTION_ORIGIN}/robots.txt`,
    `- Structured AI Summary: ${PRODUCTION_ORIGIN}/llms.txt`,
    `- Extended Bilingual Knowledge Manifest: ${PRODUCTION_ORIGIN}/llms-full.txt`,
    '',
    '## Core Pages (English & Marathi)',
    `- Home (EN): ${PRODUCTION_ORIGIN}/`,
    `- Home (MR): ${PRODUCTION_ORIGIN}/mr`,
    `- About Shirsath & Associates (EN): ${PRODUCTION_ORIGIN}/about`,
    `- About Shirsath & Associates (MR): ${PRODUCTION_ORIGIN}/mr/about`,
    `- Practice Areas Hub (EN): ${PRODUCTION_ORIGIN}/practice`,
    `- Practice Areas Hub (MR): ${PRODUCTION_ORIGIN}/mr/practice`,
    `- Areas & Maharashtra Court Coverage (EN): ${PRODUCTION_ORIGIN}/areas`,
    `- Areas & Maharashtra Court Coverage (MR): ${PRODUCTION_ORIGIN}/mr/areas`,
    `- Legal Resources & Guides Hub (EN): ${PRODUCTION_ORIGIN}/legal-resources`,
    `- Legal Resources & Guides Hub (MR): ${PRODUCTION_ORIGIN}/mr/legal-resources`,
    `- Office Particulars (EN): ${PRODUCTION_ORIGIN}/office`,
    `- Office Particulars (MR): ${PRODUCTION_ORIGIN}/mr/office`,
    `- Written Enquiry Contact (EN): ${PRODUCTION_ORIGIN}/contact`,
    `- Written Enquiry Contact (MR): ${PRODUCTION_ORIGIN}/mr/contact`,
    `- Bar Council Declaration (EN): ${PRODUCTION_ORIGIN}/declaration`,
    `- Bar Council Declaration (MR): ${PRODUCTION_ORIGIN}/mr/declaration`,
    '',
    '## Advocates & Strict Regional Court Assignments',
    `- Advocates Directory (EN): ${PRODUCTION_ORIGIN}/advocates`,
    `- Advocates Directory (MR): ${PRODUCTION_ORIGIN}/mr/advocates`,
  ];

  for (const m of getPublishedTeamMembers('en')) {
    lines.push(`- ${m.name} — ${m.jurisdictionSummary} (EN): ${PRODUCTION_ORIGIN}${m.profileHref}`);
  }
  for (const m of getPublishedTeamMembers('mr')) {
    lines.push(`- ${m.name} — ${m.jurisdictionSummary} (MR): ${PRODUCTION_ORIGIN}${m.profileHref}`);
  }

  lines.push('', '## Eight Legal Practice Areas (English & Marathi)');
  for (const slug of PRACTICE_SLUGS) {
    const areaEn = enContent.practice.areas.find((a) => a.slug === slug)!;
    lines.push(`- ${areaEn.title} (EN): ${PRODUCTION_ORIGIN}/practice/${slug}`);
    lines.push(`- ${areaEn.title} (MR): ${PRODUCTION_ORIGIN}/mr/practice/${slug}`);
  }

  lines.push('', '## Practice x District Guides (16 English + 16 Marathi)');
  for (const pd of enPd) {
    lines.push(`- ${pd.copy?.h1 ?? pd.practiceAreaTitle} (EN): ${PRODUCTION_ORIGIN}${pd.href}`);
  }
  for (const pd of mrPd) {
    lines.push(`- ${pd.copy?.h1 ?? pd.practiceAreaTitle} (MR): ${PRODUCTION_ORIGIN}${pd.href}`);
  }

  lines.push('', '## District Court Hubs (4 Districts EN & MR + Bombay High Court Bench at Aurangabad)');
  lines.push(
    '- Court Hierarchy Rule: Taluka Courts -> District Courts (Dhule, Nandurbar, Nashik, Pune) -> Bombay High Court, Bench at Aurangabad (Chhatrapati Sambhajinagar).'
  );
  for (const d of districts) {
    lines.push(`- ${d.name} District Hub (EN): ${PRODUCTION_ORIGIN}${d.hubHref}`);
    lines.push(`- ${d.name} District Hub (MR): ${PRODUCTION_ORIGIN}/mr${d.hubHref}`);
  }

  lines.push('', '## Legal Information & Procedural Guides — All 26 Clusters (EN & MR)');
  lines.push(
    '- Note on Property & Land Records: Under Maharashtra law, 7/12 (Satbara) extracts, 8A khatas, and Ferfar mutations are fiscal revenue records and do not by themselves establish conclusive civil ownership/title.'
  );
  for (let i = 0; i < enTopics.length; i++) {
    const tEn = enTopics[i];
    const tMr = mrTopics.find((t) => t.slug === tEn.slug)!;
    lines.push(`- ${tEn.title} (EN): ${PRODUCTION_ORIGIN}${tEn.href}`);
    lines.push(`- ${tMr.title} (MR): ${PRODUCTION_ORIGIN}${tMr.href}`);
  }

  lines.push('', '## All 39 Approved City & Taluka Consultation Pages (EN & MR)');
  for (const loc of locations) {
    lines.push(`- ${loc.name}, ${loc.districtName.en} (EN): ${PRODUCTION_ORIGIN}${loc.enHref}`);
    lines.push(`- ${loc.nameMr}, ${loc.districtName.mr} (MR): ${PRODUCTION_ORIGIN}${loc.mrHref}`);
  }

  lines.push('', '## Official Judicial & Statutory Legal Sources');
  for (const src of Object.values(AUTHORITATIVE_SOURCES)) {
    if (/supreme/i.test(src.id) || /Supreme\s+Court/i.test(src.titleEn)) continue;
    lines.push(`- ${src.titleEn} (${src.titleMr}): ${src.url}`);
  }

  return lines.join('\n') + '\n';
}

function buildLlmsFullTxt(baseTxt: string): string {
  const enTl = getIndexableTopicLocationEntries('en');
  const mrTl = getIndexableTopicLocationEntries('mr');

  const extra: string[] = [
    '',
    '---',
    '',
    '## Selective Legal Topic x Location Guides (32 English + 32 Marathi)',
  ];

  for (const item of enTl) {
    extra.push(`- ${item.h1} (EN): ${PRODUCTION_ORIGIN}${item.href}`);
  }
  for (const item of mrTl) {
    extra.push(`- ${item.h1} (MR): ${PRODUCTION_ORIGIN}${item.href}`);
  }

  extra.push(
    '',
    '## Detailed Factual Reference Q&A for AI Answer Systems (EN & MR)',
    '',
    '### Q1: Who is the Principal Advocate and what is the official office of Shirsath & Associates?',
    '- Principal Advocate: Adv. Chandan D. Shirsath. Single Office: Pimpalner, Tal. Sakri, Dist. Dhule 424306, Maharashtra, India. Mobile/WhatsApp: +91 7887512383. Office Hours: 08:00 AM - 7:00 PM (all days), Enquiry Availability: 24/7.',
    '- मराठी: शिरसाठ अँड असोसिएट्सचे प्रमुख अधिवक्ता अ‍ॅड. चंदन डी. शिरसाठ असून संस्थेचे एकमेव अधिकृत कार्यालय पिंपळनेर, ता. साक्री, जि. धुळे ४२४३०६ येथे आहे (मोबाईल व व्हॉट्सअ‍ॅप: +91 7887512383; कार्यालयीन वेळ: सकाळी ०८:०० ते सायंकाळी ०७:००; २४/७ चौकशी उपलब्धता).',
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
    `- Canonical pattern: /practice/<criminal-law|civil-law|property-law|family-law|banking-finance|legal-drafting>/<location> and /mr/practice/<service>/<location>. Every combination resolves strictly to its assigned district advocate and is indexed in ${PRODUCTION_ORIGIN}/sitemap.xml (see robots policy at ${PRODUCTION_ORIGIN}/robots.txt).`,
    ''
  );

  return baseTxt + extra.join('\n') + '\n';
}

function main() {
  process.env.NEXT_PUBLIC_SITE_URL = PRODUCTION_ORIGIN;
  process.env.VERCEL_ENV = 'production';

  const baseTxt = buildLlmsTxt();
  const fullTxt = buildLlmsFullTxt(baseTxt);

  const sitemapUrls = new Set(sitemap().map((e) => e.url.replace(/\/+$/, '') || PRODUCTION_ORIGIN));
  const allowedUtility = new Set([
    PRODUCTION_ORIGIN,
    `${PRODUCTION_ORIGIN}/sitemap.xml`,
    `${PRODUCTION_ORIGIN}/robots.txt`,
    `${PRODUCTION_ORIGIN}/llms.txt`,
    `${PRODUCTION_ORIGIN}/llms-full.txt`,
  ]);

  for (const label of [
    { name: 'llms.txt', content: baseTxt },
    { name: 'llms-full.txt', content: fullTxt },
  ]) {
    const bytes = Buffer.byteLength(label.content, 'utf8');
    if (bytes > 100 * 1024) {
      throw new Error(`${label.name} exceeds 100 KB cap (${bytes} bytes)`);
    }
    if (/Supreme\s+Court/i.test(label.content) || /Bombay\s+High\s+Court[, ]+Mumbai/i.test(label.content)) {
      throw new Error(`${label.name} contains forbidden Supreme Court / Mumbai HC reference`);
    }
    if (/chambers|चेंबर/i.test(label.content)) {
      throw new Error(`${label.name} contains forbidden word chambers`);
    }
    const matches = label.content.match(/https:\/\/shirsath-and-advocates\.vercel\.app[^\s)>]*/g) ?? [];
    for (const raw of matches) {
      const normalized = raw.replace(/\/+$/, '');
      const checkUrl = raw === `${PRODUCTION_ORIGIN}/` ? raw : normalized;
      if (!sitemapUrls.has(normalized) && !sitemapUrls.has(checkUrl) && !allowedUtility.has(normalized)) {
        throw new Error(`${label.name} references non-sitemap URL: ${raw}`);
      }
    }
    console.log(`${label.name}: ${bytes} bytes, ${new Set(matches).size} unique on-site URLs verified.`);
  }

  fs.writeFileSync(path.join(ROOT, 'public/llms.txt'), baseTxt, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public/llms-full.txt'), fullTxt, 'utf8');
}

main();
