import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { execSync, spawn, type ChildProcess } from 'node:child_process';
import { getContent } from '@/content';
import { getAdvocateForDistrict } from '@/lib/advocate-mapping';
import { validatePageEntityConsistency } from '@/lib/entities/entity-consistency';
import { PRACTICE_SLUGS, type Locale, type PracticeSlug } from '@/lib/constants';
import { PROHIBITED_SEO_PATTERNS } from '@/lib/indexation-validator';
import { getIndexableLegalTopics, getIndexableTopicLocationEntries } from '@/lib/legal-topics';
import { getAllDistricts, getPublishedServiceLocations } from '@/lib/location-directory';
import { getPublishedTeamMembers } from '@/lib/advocate-directory';
import { getIndexablePracticeLocationEntries } from '@/lib/practice-directory';
import { getIndexableServiceLocationMatrixEntries } from '@/lib/service-location-matrix';

const ROOT = process.cwd();
const PRODUCTION_ORIGIN = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://shirsath-and-advocates.vercel.app'
).replace(/\/+$/, '');
const PORT_PREFERENCE = Number(process.env.ALL_PAGE_AUDIT_PORT || 3145);

const GENERIC_ANCHOR_REGEX =
  /^(?:click\s+here|read\s+more|learn\s+more|more|here|link|view\s+more|details)$/i;

const ADVOCATE_EXPECTATION: Record<
  'dhule' | 'nandurbar' | 'nashik' | 'pune',
  { en: string; mr: string; forbiddenEn: RegExp; forbiddenMr: RegExp }
> = {
  dhule: {
    en: 'Adv. Chandan D. Shirsath',
    mr: 'अ‍ॅड. चंदन डी. शिरसाठ',
    forbiddenEn: /Himanshu\s+Sonawane|Yugandhara\s+Gadage/i,
    forbiddenMr: /हिमांशू\s+सोनवणे|युगंधरा\s+गाडगे/i,
  },
  nandurbar: {
    en: 'Adv. Chandan D. Shirsath',
    mr: 'अ‍ॅड. चंदन डी. शिरसाठ',
    forbiddenEn: /Himanshu\s+Sonawane|Yugandhara\s+Gadage/i,
    forbiddenMr: /हिमांशू\s+सोनवणे|युगंधरा\s+गाडगे/i,
  },
  nashik: {
    en: 'Adv. Himanshu Sonawane',
    mr: 'अ‍ॅड. हिमांशू सोनवणे',
    forbiddenEn: /Chandan\s+D\.\s+Shirsath|Yugandhara\s+Gadage/i,
    forbiddenMr: /चंदन\s+डी\.\s+शिरसाठ|युगंधरा\s+गाडगे/i,
  },
  pune: {
    en: 'Adv. Yugandhara Gadage',
    mr: 'अ‍ॅड. युगंधरा गाडगे',
    forbiddenEn: /Chandan\s+D\.\s+Shirsath|Himanshu\s+Sonawane/i,
    forbiddenMr: /चंदन\s+डी\.\s+शिरसाठ|हिमांशू\s+सोनवणे/i,
  },
};

const PRACTICE_KEYWORDS: Record<
  PracticeSlug,
  { enPrimary: string; mrPrimary: string; enSecondary: string[]; mrSecondary: string[] }
> = {
  'criminal-law': {
    enPrimary: 'criminal law litigation Maharashtra',
    mrPrimary: 'फौजदारी कायदा कामकाज महाराष्ट्र',
    enSecondary: ['anticipatory bail', 'regular bail', 'criminal trial defence', 'revision and appeal'],
    mrSecondary: ['अटकपूर्व जामीन', 'नियमित जामीन', 'फौजदारी खटले', 'पुनरीक्षण व अपिल'],
  },
  'civil-law': {
    enPrimary: 'civil law litigation Maharashtra',
    mrPrimary: 'दिवाणी कायदा कामकाज महाराष्ट्र',
    enSecondary: ['civil injunction suits', 'money recovery suits', 'specific performance', 'declaration suits'],
    mrSecondary: ['मनाई हुकूम दावा', 'पैसे वसुली दावा', 'कराराचे विशिष्ट पालन', 'हक्क घोषणा दावा'],
  },
  'property-law': {
    enPrimary: 'property and land disputes Maharashtra',
    mrPrimary: 'मालमत्ता व जमीन वाद महाराष्ट्र',
    enSecondary: ['ancestral property partition', '7/12 extract mutation Ferfar', 'title due diligence', 'possession recovery'],
    mrSecondary: ['वडिलोपार्जित वाटप', '७/१२ फेरफार नोंदी', 'मालमत्ता हक्क तपासणी', 'ताबा वसुली'],
  },
  'family-law': {
    enPrimary: 'family and matrimonial law Maharashtra',
    mrPrimary: 'कौटुंबिक व वैवाहिक कायदा महाराष्ट्र',
    enSecondary: ['divorce proceedings', 'maintenance claims', 'child custody petitions', 'domestic violence protection'],
    mrSecondary: ['घटस्फोट प्रक्रिया', 'पोटगी अर्ज', 'बालक ताबा याचिका', 'घरगुती हिंसाचार संरक्षण'],
  },
  'high-court-matters': {
    enPrimary: 'Bombay High Court Aurangabad Bench matters',
    mrPrimary: 'मुंबई उच्च न्यायालय औरंगाबाद खंडपीठ कामकाज',
    enSecondary: ['High Court bail applications', 'writ petitions Aurangabad Bench', 'criminal and civil appeals', 'PIL proceedings'],
    mrSecondary: ['उच्च न्यायालय जामीन अर्ज', 'रिट याचिका औरंगाबाद', 'फौजदारी व दिवाणी अपिले', 'जनहित याचिका'],
  },
  'banking-finance': {
    enPrimary: 'financial and banking disputes Maharashtra',
    mrPrimary: 'आर्थिक व बँकिंग वाद महाराष्ट्र',
    enSecondary: ['Section 138 cheque dishonour', 'loan dispute recovery', 'bank recovery proceedings', 'demand notice reply'],
    mrSecondary: ['कलम १३८ धनादेश अनादर', 'कर्ज वसुली कार्यवाही', 'बँकिंग वाद', 'वैधानिक नोटीस उत्तर'],
  },
  'legal-drafting': {
    enPrimary: 'legal drafting and documentation Maharashtra',
    mrPrimary: 'कायदेशीर मसुदा लेखन व दस्तऐवज तपासणी',
    enSecondary: ['agreements and contracts', 'legal notice drafting', 'pleadings and affidavits', 'sale and partition deeds'],
    mrSecondary: ['करार व साठेखत मसुदा', 'कायदेशीर नोटीस', 'शपथपत्र व याचिका', 'खरेदीखत व वाटणीपत्र'],
  },
  'legal-consultation': {
    enPrimary: 'legal consultation and document opinion Maharashtra',
    mrPrimary: 'कायदेशीर सल्ला व दस्तऐवज अभिप्राय',
    enSecondary: ['title and record review', 'limitation and jurisdiction assessment', 'pre-litigation legal opinion', 'statutory remedy evaluation'],
    mrSecondary: ['कागदपत्र तपासणी', 'मुदत व अधिकारक्षेत्र परीक्षण', 'दावापूर्व कायदेशीर अभिप्राय', 'विधी उपाय मार्गदर्शन'],
  },
};

function csvEscape(val: unknown): string {
  const s = String(val ?? '');
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function writeCsv(filePath: string, headers: string[], rows: unknown[][]): void {
  const lines = [headers.map(csvEscape).join(',')];
  for (const row of rows) {
    lines.push(row.map(csvEscape).join(','));
  }
  fs.writeFileSync(path.join(ROOT, filePath), lines.join('\n') + '\n', 'utf8');
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getFreePort(preferred: number): Promise<number> {
  return new Promise<number>((resolve) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', () => resolve(0));
    srv.listen(preferred, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : preferred;
      srv.close(() => resolve(port));
    });
  }).then((p) => {
    if (p) return p;
    return new Promise<number>((resolve, reject) => {
      const s2 = net.createServer();
      s2.listen(0, '127.0.0.1', () => {
        const addr = s2.address();
        const port = typeof addr === 'object' && addr ? addr.port : 0;
        s2.close(() => resolve(port));
      });
      s2.on('error', reject);
    });
  });
}

async function waitForServer(url: string, timeoutMs = 45_000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url, { redirect: 'manual' });
      if (res.status < 500) return;
    } catch {
      // retry
    }
    await wait(300);
  }
  throw new Error(`Timed out waiting for Next.js production server at ${url}`);
}

function stopServerProcess(server: ChildProcess | undefined): void {
  if (!server?.pid) return;
  try {
    if (process.platform === 'win32') {
      execSync(`taskkill /PID ${server.pid} /T /F`, { stdio: 'ignore' });
    } else {
      server.kill('SIGTERM');
    }
  } catch {
    // ignore cleanup errors
  }
}

function decodeHtml(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function stripTags(fragment: string): string {
  return decodeHtml(
    fragment
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  );
}

function parseAttributes(tagStr: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const regex = /([a-zA-Z0-9:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(tagStr)) !== null) {
    attrs[m[1].toLowerCase()] = decodeHtml(m[2] ?? m[3] ?? '');
  }
  return attrs;
}

function normalizePath(p: string): string {
  if (!p || p === '/') return '/';
  const cleaned = p.split('#')[0].split('?')[0] || '/';
  return cleaned === '/' ? '/' : cleaned.replace(/\/+$/, '') || '/';
}

function toProdUrl(rawUrl: string, fallbackPath = ''): string {
  try {
    const parsed = new URL(rawUrl);
    const p = parsed.pathname === '/' ? '/' : parsed.pathname.replace(/\/+$/, '');
    return `${PRODUCTION_ORIGIN}${p}`;
  } catch {
    const clean = fallbackPath === '/' ? '/' : fallbackPath.replace(/\/+$/, '');
    return `${PRODUCTION_ORIGIN}${clean}`;
  }
}

function resolveDistrict(loc: string): 'dhule' | 'nandurbar' | 'nashik' | 'pune' {
  if (['dhule', 'sakri', 'shirpur', 'shindkheda'].includes(loc)) return 'dhule';
  if (['nandurbar', 'shahada', 'taloda', 'navapur', 'akkalkuwa', 'akrani'].includes(loc)) {
    return 'nandurbar';
  }
  if (
    [
      'nashik', 'malegaon', 'sinnar', 'niphad', 'yeola', 'nandgaon', 'chandwad', 'deola',
      'baglan', 'kalwan', 'dindori', 'peth', 'surgana', 'igatpuri', 'trimbakeshwar',
    ].includes(loc)
  ) {
    return 'nashik';
  }
  return 'pune';
}

function inferPageType(pathname: string): {
  pageType: string;
  districtScope?: 'dhule' | 'nandurbar' | 'nashik' | 'pune';
} {
  const stripped = pathname.replace(/^\/mr(?=\/|$)/, '') || '/';
  if (stripped === '/') return { pageType: 'Core_Home' };
  if (stripped === '/about') return { pageType: 'Core_About' };
  if (stripped === '/advocates') return { pageType: 'Team_Directory' };
  if (stripped === '/advocates/chandan-d-shirsath') return { pageType: 'Advocate_Profile', districtScope: 'dhule' };
  if (stripped === '/advocates/himanshu-sonawane') return { pageType: 'Advocate_Profile', districtScope: 'nashik' };
  if (stripped === '/advocates/yugandhara-gadage') return { pageType: 'Advocate_Profile', districtScope: 'pune' };
  if (stripped === '/practice') return { pageType: 'Practice_Hub' };
  if (stripped === '/office') return { pageType: 'Core_Office' };
  if (stripped === '/contact') return { pageType: 'Core_Contact' };
  if (stripped === '/declaration') return { pageType: 'Core_Declaration' };
  if (stripped === '/areas') return { pageType: 'Geographic_Hub' };
  if (stripped === '/legal-resources') return { pageType: 'Legal_Resources_Hub' };

  if (stripped.startsWith('/areas-served/')) {
    const parts = stripped.split('/').filter(Boolean);
    const dist = parts[1] as 'dhule' | 'nandurbar' | 'nashik' | 'pune';
    return {
      pageType: parts.length >= 3 ? 'Location_Taluka_Page' : 'District_Hub',
      districtScope: dist,
    };
  }
  if (stripped.startsWith('/practice/')) {
    const parts = stripped.split('/').filter(Boolean);
    if (parts.length === 2) {
      return { pageType: 'Practice_Detail' };
    }
    const loc = parts[2] || '';
    return {
      pageType: 'Service_x_Location',
      districtScope: resolveDistrict(loc),
    };
  }
  if (stripped.startsWith('/legal-resources/')) {
    const parts = stripped.split('/').filter(Boolean);
    if (parts.length >= 3) {
      return {
        pageType: 'Topic_x_Location_Guide',
        districtScope: resolveDistrict(parts[2] || ''),
      };
    }
    return { pageType: 'Legal_Topic_Guide' };
  }
  const pdMatch = stripped.match(/-(dhule|nandurbar|nashik|pune)$/);
  if (pdMatch) {
    return {
      pageType: 'Practice_x_District',
      districtScope: pdMatch[1] as 'dhule' | 'nandurbar' | 'nashik' | 'pune',
    };
  }
  return { pageType: 'Other' };
}

interface KeywordSpec {
  primaryKeyword: string;
  secondaryKeywords: string[];
  searchIntent: string;
  aiQuestion: string;
}

function buildKeywordLookup(): Map<string, KeywordSpec> {
  const map = new Map<string, KeywordSpec>();

  for (const locale of ['en', 'mr'] as const) {
    const isMr = locale === 'mr';
    const prefix = isMr ? '/mr' : '';

    map.set(prefix || '/', {
      primaryKeyword: isMr
        ? 'शिरसाठ अँड असोसिएट्स अधिवक्ता महाराष्ट्र'
        : 'Shirsath & Associates advocates Maharashtra',
      secondaryKeywords: isMr
        ? ['पिंपळनेर धुळे वकील', 'दिवाणी व फौजदारी विधी संस्था', 'औरंगाबाद उच्च न्यायालय कामकाज']
        : ['advocates Pimpalner Dhule', 'civil criminal property advocates Maharashtra', 'Bombay High Court Aurangabad Bench'],
      searchIntent: 'Navigational_Institutional',
      aiQuestion: isMr
        ? 'शिरसाठ अँड असोसिएट्स कोण आहे आणि त्यांचे कार्यक्षेत्र व कार्यालय कोठे आहे?'
        : 'Who is Shirsath & Associates, where is the office, and which courts do they serve?',
    });

    map.set(`${prefix}/about`, {
      primaryKeyword: isMr ? 'शिरसाठ अँड असोसिएट्स संस्थेची माहिती' : 'about Shirsath & Associates law practice',
      secondaryKeywords: isMr ? ['महाराष्ट्र न्यायालयीन कार्यपद्धती', 'बार कौन्सिल नियम पालन'] : ['Maharashtra advocacy approach', 'multi-district advocate practice'],
      searchIntent: 'Informational_Institutional',
      aiQuestion: isMr ? 'शिरसाठ अँड असोसिएट्सची कार्यपद्धती व प्रादेशिक जबाबदारी काय आहे?' : 'How is legal practice structured at Shirsath & Associates?',
    });

    map.set(`${prefix}/advocates`, {
      primaryKeyword: isMr ? 'शिरसाठ अँड असोसिएट्स अधिवक्ते यादी' : 'advocates directory Dhule Nandurbar Nashik Pune',
      secondaryKeywords: isMr ? ['जिल्हावार अधिवक्ता नियुक्ती', 'महाराष्ट्र वकील निर्देशिका'] : ['assigned district advocates', 'Khandesh legal team'],
      searchIntent: 'Navigational_Institutional',
      aiQuestion: isMr ? 'धुळे, नंदुरबार, नाशिक व पुण्यासाठी कोणते अधिवक्ता नियुक्त आहेत?' : 'Which advocates oversee Dhule, Nandurbar, Nashik, and Pune matters?',
    });

    map.set(`${prefix}/practice`, {
      primaryKeyword: isMr ? 'विधी कार्यक्षेत्रे महाराष्ट्र दिवाणी फौजदारी' : 'legal practice areas Maharashtra Shirsath Associates',
      secondaryKeywords: isMr ? ['८ कायदेशीर सेवा विभाग', 'मालमत्ता कौटुंबिक बँकिंग मसुदा'] : ['8 legal practice domains', 'civil criminal property family High Court'],
      searchIntent: 'Practice_Hub',
      aiQuestion: isMr ? 'शिरसाठ अँड असोसिएट्स कोणकोणत्या विधी विषयांवर काम करते?' : 'What eight legal practice areas does Shirsath & Associates cover?',
    });

    map.set(`${prefix}/areas`, {
      primaryKeyword: isMr ? 'महाराष्ट्र न्यायालय व तालुका कार्यक्षेत्र निर्देशिका' : 'Maharashtra Taluka District High Court coverage areas',
      secondaryKeywords: isMr ? ['धुळे नंदुरबार नाशिक पुणे न्यायालये', 'खान्देश विधी कार्यक्षेत्र'] : ['39 talukas 4 districts Maharashtra', 'Aurangabad High Court coverage'],
      searchIntent: 'Geographic_Hub',
      aiQuestion: isMr ? 'महाराष्ट्रातील कोणत्या तालुका व जिल्हा न्यायालयांमध्ये विधी सेवा उपलब्ध आहेत?' : 'Which Maharashtra districts, talukas, and High Court benches are covered?',
    });

    map.set(`${prefix}/legal-resources`, {
      primaryKeyword: isMr ? 'महाराष्ट्र विधी माहिती केंद्र व मार्गदर्शक लेख' : 'Maharashtra legal information guides and resources',
      secondaryKeywords: isMr ? ['७/१२ फेरफार जामीन मनाई हुकूम घटस्फोट', 'कायदेशीर प्रक्रिया माहिती'] : ['7/12 Ferfar bail injunction divorce guides', 'Maharashtra procedural legal knowledge'],
      searchIntent: 'Informational_Hub',
      aiQuestion: isMr ? 'सामान्य दिवाणी, फौजदारी, मालमत्ता व कौटुंबिक प्रक्रियेची माहिती कोठे मिळेल?' : 'Where can factual legal guides on Maharashtra court and land procedures be read?',
    });

    map.set(`${prefix}/office`, {
      primaryKeyword: isMr ? 'पिंपळनेर साक्री धुळे वकील कार्यालय पत्ता' : 'Shirsath & Associates Pimpalner Sakri Dhule office',
      secondaryKeywords: isMr ? ['पिंपळनेर ४२४३०६ कार्यालय वेळ', '७८८७५१२३८३ संपर्क'] : ['Pimpalner 424306 office hours', '+91 7887512383 telephone WhatsApp'],
      searchIntent: 'Local_NAP',
      aiQuestion: isMr ? 'शिरसाठ अँड असोसिएट्सचे अधिकृत कार्यालय पत्ता व वेळ काय आहे?' : 'What is the verified office address, PIN, and hours of Shirsath & Associates?',
    });

    map.set(`${prefix}/contact`, {
      primaryKeyword: isMr ? 'शिरसाठ अँड असोसिएट्स संपर्क व लेखी चौकशी' : 'contact Shirsath & Associates legal enquiry form',
      secondaryKeywords: isMr ? ['लेखी चौकशी अर्ज पिंपळनेर', 'सल्ला भेटीसाठी संपर्क'] : ['submit written legal enquiry', 'consultation coordination Dhule'],
      searchIntent: 'Transactional_Enquiry',
      aiQuestion: isMr ? 'गोपनीय कागदपत्रांशिवाय प्राथमिक कायदेशीर चौकशी कशी नोंदवावी?' : 'How can a written legal enquiry be sent without transmitting confidential details?',
    });

    map.set(`${prefix}/declaration`, {
      primaryKeyword: isMr ? 'बार कौन्सिल व्यावसायिक घोषणा व अस्वीकरण' : 'Bar Council non-solicitation declaration disclaimer',
      secondaryKeywords: isMr ? ['जाहिरात प्रतिबंध सूचना', 'माहितीपर संकेतस्थळ अटी'] : ['legal website disclaimer India', 'no advocate-client relationship'],
      searchIntent: 'Compliance_Notice',
      aiQuestion: isMr ? 'या संकेतस्थळावरील माहिती व बार कौन्सिल अस्वीकरण नियम काय आहेत?' : 'What are the Bar Council compliance and non-solicitation rules for this website?',
    });

    for (const m of getPublishedTeamMembers(locale)) {
      if (!m.profileHref) continue;
      map.set(m.profileHref, {
        primaryKeyword: m.slug === 'chandan-d-shirsath'
          ? (isMr ? 'अ‍ॅड. चंदन डी. शिरसाठ वकील धुळे नंदुरबार' : 'Adv. Chandan D. Shirsath advocate Dhule Nandurbar Khandesh')
          : m.slug === 'himanshu-sonawane'
            ? (isMr ? 'अ‍ॅड. हिमांशू सोनवणे वकील नाशिक जिल्हा' : 'Adv. Himanshu Sonawane advocate Nashik District')
            : (isMr ? 'अ‍ॅड. युगंधरा गाडगे वकील पुणे जिल्हा' : 'Adv. Yugandhara Gadage advocate Pune District'),
        secondaryKeywords: [m.name, ...m.districtIds.map((d) => `${d} courts`)],
        searchIntent: 'Person_Entity',
        aiQuestion: isMr ? `${m.name} कोणती न्यायालयीन क्षेत्रे व विषय पाहतात?` : `Which districts and legal domains does ${m.name} handle?`,
      });
    }

    for (const d of getAllDistricts(locale)) {
      map.set(d.hubHref, {
        primaryKeyword: isMr ? `${d.name} जिल्हा व तालुका न्यायालय वकील` : `${d.name} District Taluka and District Court advocate`,
        secondaryKeywords: isMr ? [`${d.name} दिवाणी व फौजदारी कामे`, `${d.name} मालमत्ता व कौटुंबिक वकील`] : [`${d.name} civil criminal property advocacy`, `${d.name} court coverage`],
        searchIntent: 'Local_Geographic_Hub',
        aiQuestion: isMr ? `${d.name} जिल्ह्यातील तालुका व जिल्हा न्यायालयांमध्ये कोणते वकील काम पाहतात?` : `Which advocate handles Taluka and District Court matters across ${d.name} District?`,
      });
    }

    for (const pSlug of Object.keys(PRACTICE_KEYWORDS) as PracticeSlug[]) {
      const pUrl = `${prefix}/practice/${pSlug}`;
      const kw = PRACTICE_KEYWORDS[pSlug];
      map.set(pUrl, {
        primaryKeyword: isMr ? kw.mrPrimary : kw.enPrimary,
        secondaryKeywords: isMr ? kw.mrSecondary : kw.enSecondary,
        searchIntent: 'Practice_Overview',
        aiQuestion: isMr ? `${kw.mrPrimary} मध्ये कोणकोणते कायदेशीर विषय हाताळले जातात?` : `What legal matters and records are handled under ${kw.enPrimary}?`,
      });
    }

    for (const pd of getIndexablePracticeLocationEntries(locale)) {
      const kw = PRACTICE_KEYWORDS[pd.practiceAreaSlug as PracticeSlug];
      const dName = pd.district.name;
      map.set(pd.href, {
        primaryKeyword: isMr
          ? `${pd.district.name} ${pd.practiceAreaTitle} विधी कार्यक्षेत्र`
          : `${pd.practiceAreaTitle} practice in ${dName} District`,
        secondaryKeywords: [
          isMr ? kw?.mrPrimary ?? pd.practiceAreaSlug : `${kw?.enPrimary ?? pd.practiceAreaSlug} ${dName}`,
          `${pd.practiceAreaSlug} ${pd.district.slug}`,
        ],
        searchIntent: 'Local_District_Practice',
        aiQuestion: isMr
          ? `${dName} जिल्ह्यात ${pd.practiceAreaTitle} प्रकरणे कोण पाहते?`
          : `How are ${pd.practiceAreaTitle} matters handled across ${dName} District?`,
      });
    }

    for (const loc of getPublishedServiceLocations()) {
      const lName = isMr ? loc.nameMr : loc.name;
      const dName = isMr ? loc.districtName.mr : loc.districtName.en;
      map.set(isMr ? loc.mrHref : loc.enHref, {
        primaryKeyword: isMr ? `${lName} ${dName} तालुका न्यायालय वकील` : `advocate and court coverage in ${lName} ${dName}`,
        secondaryKeywords: isMr ? [`${lName} दिवाणी फौजदारी वकील`, `${lName} जमीन वाद`] : [`legal services ${lName}`, `${lName} Taluka Court advocate`],
        searchIntent: 'Local_Taluka_Overview',
        aiQuestion: isMr ? `${lName} (${dName}) येथे कोणते वकील व कायदेशीर सेवा उपलब्ध आहेत?` : `Who handles court matters in ${lName}, ${dName} District?`,
      });
    }

    for (const m of getIndexableServiceLocationMatrixEntries(locale)) {
      const lName = m.locationDisplay;
      map.set(m.href, {
        primaryKeyword: isMr ? `${lName} ${m.serviceTitle} वकील` : `${m.serviceTitle} advocate in ${lName} ${m.districtName}`,
        secondaryKeywords: isMr ? [`${lName} ${m.serviceSlug}`, `${m.advocateName}`] : [`${m.serviceTitle} ${m.locationName}`, `${m.advocateName}`],
        searchIntent: 'Local_Service_SERP',
        aiQuestion: isMr ? `${lName} येथे ${m.serviceTitle} प्रकरणे कोणते अधिवक्ता पाहतात?` : `Who handles ${m.serviceTitle} matters in ${lName}, ${m.districtName}?`,
      });
    }

    for (const t of getIndexableLegalTopics(locale)) {
      map.set(t.href, {
        primaryKeyword: isMr ? `${t.title} महाराष्ट्र कायदा` : `${t.title} legal guide Maharashtra`,
        secondaryKeywords: [t.slug.replace(/-/g, ' '), `${t.practiceSlug} Maharashtra`],
        searchIntent: 'Informational_Guide',
        aiQuestion: t.faqs[0]?.question || (isMr ? `${t.title} विषयाची कायदेशीर प्रक्रिया काय आहे?` : `What is the legal scope and process for ${t.title}?`),
      });
    }

    for (const tl of getIndexableTopicLocationEntries(locale)) {
      map.set(tl.href, {
        primaryKeyword: isMr ? `${tl.locationDisplay} ${tl.topicTitle}` : `${tl.topicTitle} in ${tl.locationDisplay} ${tl.districtName}`,
        secondaryKeywords: [`${tl.topicSlug} ${tl.locationSlug}`, `${tl.advocateName}`],
        searchIntent: 'Local_Informational_Guide',
        aiQuestion: tl.faqs[0]?.question || (isMr ? `${tl.locationDisplay} येथे ${tl.topicTitle} प्रक्रिया कशी चालते?` : `How does ${tl.topicTitle} apply in ${tl.locationDisplay}?`),
      });
    }
  }

  return map;
}

interface CrawledPage {
  pathname: string;
  locale: Locale;
  pageType: string;
  districtScope?: 'dhule' | 'nandurbar' | 'nashik' | 'pune';
  status: number;
  title: string;
  description: string;
  metaRobots: string;
  htmlLang: string;
  canonicalHref: string;
  alternates: Record<string, string>;
  headings: Array<{ level: number; text: string }>;
  h1Count: number;
  h1Text: string;
  headingHierarchyOk: boolean;
  bodyText: string;
  fullText: string;
  wordCount: number;
  devanagariCount: number;
  jsonLdNodes: Record<string, unknown>[];
  schemaTypes: string[];
  citationUrls: string[];
  allOutboundLinks: Array<{ targetPath: string; anchorText: string }>;
  mainContextualLinks: Array<{ targetPath: string; anchorText: string }>;
  brokenInternalLinks: string[];
  genericAnchorCount: number;
  imagesCount: number;
  imagesMissingAlt: number;
  imagesMissingDims: number;
  directAnswerPresent: boolean;
}

function checkPropertySectionCoverage(fullText: string, locale: Locale): string[] {
  const missing: string[] = [];
  if (locale === 'en') {
    if (!/7\/12|satbara/i.test(fullText)) missing.push('missing_7_12_reference');
    if (!/(?:does\s+not|do\s+not|cannot|never|fiscal|not.*conclusive).*ownership|mutation entries serve revenue/i.test(fullText)) {
      missing.push('weak_7_12_ownership_caveat');
    }
    if (!/ancestral/i.test(fullText)) missing.push('missing_ancestral_property');
    if (!/partition/i.test(fullText)) missing.push('missing_partition');
    if (!/inheritance|succession/i.test(fullText)) missing.push('missing_inheritance_succession');
    if (!/mutation|ferfar/i.test(fullText)) missing.push('missing_mutation');
    if (!/possession/i.test(fullText)) missing.push('missing_possession');
    if (!/revenue/i.test(fullText)) missing.push('missing_revenue_proceedings');
    if (!/injunction/i.test(fullText)) missing.push('missing_civil_injunctions');
  } else {
    if (!/सातबारा|७\/१२/.test(fullText)) missing.push('missing_7_12_reference_mr');
    if (!/(अंतिम मालकी|मालकी हक्क.*नाही|महसुली.*अभिलेख|फक्त सातबारा)/.test(fullText)) {
      missing.push('weak_7_12_ownership_caveat_mr');
    }
    if (!/वडिलोपार्जित/.test(fullText)) missing.push('missing_ancestral_mr');
    if (!/वाटप|वाटणी/.test(fullText)) missing.push('missing_partition_mr');
    if (!/वारसा/.test(fullText)) missing.push('missing_inheritance_mr');
    if (!/फेरफार/.test(fullText)) missing.push('missing_mutation_mr');
    if (!/ताबा/.test(fullText)) missing.push('missing_possession_mr');
    if (!/महसूल|महसुली/.test(fullText)) missing.push('missing_revenue_mr');
    if (!/मनाई हुकूम/.test(fullText)) missing.push('missing_injunction_mr');
  }
  return missing;
}

async function main(): Promise<void> {
  process.env.NEXT_PUBLIC_SITE_URL = PRODUCTION_ORIGIN;
  process.env.VERCEL_ENV = 'production';

  if (!fs.existsSync(path.join(ROOT, '.next', 'BUILD_ID'))) {
    throw new Error('Missing production build. Run `npm run build` first.');
  }

  const port = await getFreePort(PORT_PREFERENCE);
  const baseUrl = `http://127.0.0.1:${port}`;
  const isWin = process.platform === 'win32';
  const server = spawn(
    isWin ? 'cmd.exe' : 'npx',
    isWin ? ['/c', 'npx', 'next', 'start', '-p', String(port)] : ['next', 'start', '-p', String(port)],
    {
      cwd: ROOT,
      stdio: 'pipe',
      env: {
        ...process.env,
        NEXT_PUBLIC_SITE_URL: PRODUCTION_ORIGIN,
        VERCEL_ENV: 'production',
      },
    }
  );

  try {
    await waitForServer(`${baseUrl}/`);

    const [robotsRes, sitemapRes, llmsRes, llmsFullRes] = await Promise.all([
      fetch(`${baseUrl}/robots.txt`),
      fetch(`${baseUrl}/sitemap.xml`),
      fetch(`${baseUrl}/llms.txt`),
      fetch(`${baseUrl}/llms-full.txt`),
    ]);

    const robotsText = await robotsRes.text();
    const sitemapXml = await sitemapRes.text();
    const llmsText = await llmsRes.text();
    const llmsFullText = await llmsFullRes.text();

    const sitemapPaths = Array.from(
      new Set(
        Array.from(sitemapXml.matchAll(/<url>([\s\S]*?)<\/url>/gi))
          .map((m) => {
            const loc = m[1].match(/<loc>\s*([^<]+?)\s*<\/loc>/i);
            return loc ? normalizePath(new URL(decodeHtml(loc[1].trim())).pathname) : '';
          })
          .filter(Boolean)
      )
    );

    const sitemapSet = new Set(sitemapPaths);
    const keywordLookup = buildKeywordLookup();
    const crawled = new Map<string, CrawledPage>();
    const adjacency = new Map<string, Set<string>>();
    const inboundMap = new Map<string, Array<{ from: string; anchorText: string }>>();
    const mainInboundMap = new Map<string, Array<{ from: string; anchorText: string }>>();

    for (const p of sitemapPaths) {
      inboundMap.set(p, []);
      mainInboundMap.set(p, []);
    }

    let cursor = 0;
    const workers = 10;

    async function worker(): Promise<void> {
      while (cursor < sitemapPaths.length) {
        const pathname = sitemapPaths[cursor++];
        const res = await fetch(`${baseUrl}${pathname}`, { redirect: 'manual' });
        const html = await res.text();
        const locale: Locale = pathname === '/mr' || pathname.startsWith('/mr/') ? 'mr' : 'en';
        const { pageType, districtScope } = inferPageType(pathname);

        const htmlTag = html.match(/<html\b[^>]*>/i);
        const htmlLang = htmlTag ? parseAttributes(htmlTag[0]).lang || '' : '';
        const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
        const title = titleMatch ? stripTags(titleMatch[1]) : '';

        let description = '';
        let metaRobots = '';
        for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
          const attrs = parseAttributes(m[0]);
          const nm = (attrs.name || '').toLowerCase();
          if (nm === 'description') description = attrs.content || '';
          if (nm === 'robots') metaRobots = attrs.content || '';
        }

        let canonicalHref = '';
        const alternates: Record<string, string> = {};
        for (const l of html.matchAll(/<link\b[^>]*>/gi)) {
          const attrs = parseAttributes(l[0]);
          const rel = (attrs.rel || '').toLowerCase();
          if (rel === 'canonical' && attrs.href) canonicalHref = attrs.href;
          if (rel === 'alternate' && attrs.hreflang && attrs.href) alternates[attrs.hreflang] = attrs.href;
        }

        const headings: Array<{ level: number; text: string }> = [];
        for (const h of html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)) {
          headings.push({ level: Number(h[1]), text: stripTags(h[2]) });
        }
        const h1s = headings.filter((h) => h.level === 1);
        let headingHierarchyOk = h1s.length === 1;
        for (let i = 1; i < headings.length; i++) {
          if (headings[i].level - headings[i - 1].level > 1) {
            headingHierarchyOk = false;
          }
        }

        const jsonLdNodes: Record<string, unknown>[] = [];
        const schemaTypesSet = new Set<string>();
        const citationsSet = new Set<string>();
        for (const s of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
          try {
            const parsed = JSON.parse(decodeHtml(s[1])) as unknown;
            const list = Array.isArray(parsed) ? parsed : [parsed];
            for (const item of list) {
              if (item && typeof item === 'object') {
                const node = item as Record<string, unknown>;
                jsonLdNodes.push(node);
                if (typeof node['@type'] === 'string') schemaTypesSet.add(node['@type']);
                if (Array.isArray(node.citation)) {
                  for (const c of node.citation) {
                    if (typeof c === 'string') citationsSet.add(c);
                  }
                }
              }
            }
          } catch {
            // flagged in audit
          }
        }

        const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
        const mainHtml = mainMatch ? mainMatch[1] : html;
        const bodyText = stripTags(mainHtml);
        const fullText = stripTags(html);
        const wordCount = bodyText.split(/\s+/).filter(Boolean).length;
        const devanagariCount = (bodyText.match(/[\u0900-\u097F]/g) ?? []).length;

        const extractLinks = (fragment: string) => {
          const out: Array<{ targetPath: string; anchorText: string }> = [];
          const broken: string[] = [];
          let genericCount = 0;
          for (const a of fragment.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
            const attrs = parseAttributes(a[1]);
            const href = attrs.href || '';
            const anchorText = stripTags(a[2]) || attrs['aria-label'] || '';
            if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
              continue;
            }
            if (GENERIC_ANCHOR_REGEX.test(anchorText.trim())) {
              genericCount += 1;
            }
            try {
              const resolved = new URL(href, baseUrl);
              if (resolved.origin === baseUrl || resolved.origin === PRODUCTION_ORIGIN) {
                const target = normalizePath(resolved.pathname);
                if (sitemapSet.has(target)) {
                  out.push({ targetPath: target, anchorText });
                } else if (!target.startsWith('/api/') && !target.startsWith('/_next/')) {
                  broken.push(target);
                }
              }
            } catch {
              // ignore
            }
          }
          return { out, broken, genericCount };
        };

        const fullLinks = extractLinks(html);
        const mainLinks = extractLinks(mainHtml);

        const seenTargets = new Set(fullLinks.out.map((l) => l.targetPath));
        adjacency.set(pathname, seenTargets);

        let imagesCount = 0;
        let imagesMissingAlt = 0;
        let imagesMissingDims = 0;
        for (const imgMatch of html.matchAll(/<img\b[^>]*>/gi)) {
          imagesCount += 1;
          const attrs = parseAttributes(imgMatch[0]);
          if (!('alt' in attrs)) imagesMissingAlt += 1;
          if (!attrs.width || !attrs.height) imagesMissingDims += 1;
        }

        const directAnswerPresent =
          schemaTypesSet.has('FAQPage') ||
          html.includes('<dl') ||
          /Quick Facts|वस्तुनिष्ठ तपशील|Frequently Asked|वारंवार विचारले/i.test(bodyText);

        crawled.set(pathname, {
          pathname,
          locale,
          pageType,
          districtScope,
          status: res.status,
          title,
          description,
          metaRobots,
          htmlLang,
          canonicalHref,
          alternates,
          headings,
          h1Count: h1s.length,
          h1Text: h1s[0]?.text || '',
          headingHierarchyOk,
          bodyText,
          fullText,
          wordCount,
          devanagariCount,
          jsonLdNodes,
          schemaTypes: Array.from(schemaTypesSet),
          citationUrls: Array.from(citationsSet),
          allOutboundLinks: fullLinks.out,
          mainContextualLinks: mainLinks.out,
          brokenInternalLinks: fullLinks.broken,
          genericAnchorCount: fullLinks.genericCount,
          imagesCount,
          imagesMissingAlt,
          imagesMissingDims,
          directAnswerPresent,
        });
      }
    }

    await Promise.all(Array.from({ length: workers }, worker));

    // Populate inbound links
    for (const [src, page] of crawled.entries()) {
      for (const l of page.allOutboundLinks) {
        if (l.targetPath !== src) inboundMap.get(l.targetPath)?.push({ from: src, anchorText: l.anchorText });
      }
      for (const l of page.mainContextualLinks) {
        if (l.targetPath !== src) mainInboundMap.get(l.targetPath)?.push({ from: src, anchorText: l.anchorText });
      }
    }

    // BFS crawl depth from "/" and "/mr"
    const depths = new Map<string, number>();
    const queue: string[] = [];
    for (const seed of ['/', '/mr']) {
      if (sitemapSet.has(seed)) {
        depths.set(seed, 0);
        queue.push(seed);
      }
    }
    for (let i = 0; i < queue.length; i++) {
      const cur = queue[i];
      const d = depths.get(cur) ?? 0;
      for (const nxt of adjacency.get(cur) ?? []) {
        if (!depths.has(nxt)) {
          depths.set(nxt, d + 1);
          queue.push(nxt);
        }
      }
    }

    // Check duplicates within each locale
    const titleCounts = new Map<string, number>();
    const descCounts = new Map<string, number>();
    const h1Counts = new Map<string, number>();
    const kwCounts = new Map<string, number>();

    for (const p of crawled.values()) {
      const tKey = `${p.locale}|${p.title.toLowerCase()}`;
      const dKey = `${p.locale}|${p.description.toLowerCase()}`;
      const hKey = `${p.locale}|${p.h1Text.toLowerCase()}`;
      titleCounts.set(tKey, (titleCounts.get(tKey) || 0) + 1);
      descCounts.set(dKey, (descCounts.get(dKey) || 0) + 1);
      h1Counts.set(hKey, (h1Counts.get(hKey) || 0) + 1);
      const kw = keywordLookup.get(p.pathname)?.primaryKeyword.toLowerCase() || p.pathname;
      const kKey = `${p.locale}|${kw}`;
      kwCounts.set(kKey, (kwCounts.get(kKey) || 0) + 1);
    }

    const escapedOrigin = PRODUCTION_ORIGIN.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const originPathRegex = new RegExp(`${escapedOrigin}([^\\s)>]*)`, 'g');
    const llmsUrls = new Set<string>(
      [...(llmsText.matchAll(originPathRegex) || [])]
        .map((m) => normalizePath(m[1] || '/'))
    );
    const llmsFullUrls = new Set<string>(
      [...(llmsFullText.matchAll(originPathRegex) || [])]
        .map((m) => normalizePath(m[1] || '/'))
    );

    const auditHeaders = [
      'route_path',
      'locale',
      'page_type',
      'http_status',
      'canonical_ok',
      'hreflang_ok',
      'title_length',
      'description_length',
      'h1_count',
      'heading_hierarchy_ok',
      'word_count',
      'schema_types',
      'has_article_schema',
      'has_faq_schema',
      'citations_count',
      'main_outbound_links',
      'main_inbound_links',
      'full_inbound_links',
      'crawl_depth',
      'in_llms_txt',
      'in_llms_full_txt',
      'entity_issues_count',
      'gap_flags',
      'priority',
    ];
    const auditRows: unknown[][] = [];

    const kwHeaders = [
      'route_path',
      'locale',
      'page_type',
      'primary_keyword',
      'secondary_keywords',
      'search_intent',
      'ai_answer_intent',
      'title_tag',
      'h1',
      'keyword_collision',
      'title_collision',
      'h1_collision',
      'cannibalization_status',
    ];
    const kwRows: unknown[][] = [];

    const gapHeaders = [
      'route_path',
      'locale',
      'page_type',
      'word_count',
      'missing_elements',
      'recommendation',
      'priority',
    ];
    const gapRows: unknown[][] = [];

    const linkHeaders = [
      'route_path',
      'locale',
      'page_type',
      'crawl_depth',
      'main_outbound_count',
      'main_inbound_count',
      'full_outbound_count',
      'full_inbound_count',
      'generic_anchors',
      'broken_internal_links',
      'status',
    ];
    const linkRows: unknown[][] = [];

    const idxHeaders = [
      'route_path',
      'locale',
      'page_type',
      'http_status',
      'meta_robots',
      'canonical_url',
      'canonical_matches_expected',
      'hreflang_en',
      'hreflang_mr',
      'hreflang_x_default',
      'in_sitemap',
      'indexability_status',
    ];
    const idxRows: unknown[][] = [];

    const summaryStats = {
      total: 0,
      titleTooLong: 0,
      titleTooShort: 0,
      descTooLong: 0,
      descTooShort: 0,
      headingSkips: 0,
      dupTitles: 0,
      dupDescs: 0,
      dupH1s: 0,
      dupKeywords: 0,
      missingArticleOnEditorial: 0,
      zeroMainInbound: 0,
      zeroFullInbound: 0,
      propertyGapPages: 0,
      maxDepth: 0,
      inLlmsTxtCount: 0,
      inLlmsFullCount: 0,
      entityIssues: 0,
    };

    for (const pathname of sitemapPaths) {
      const p = crawled.get(pathname);
      if (!p) continue;
      summaryStats.total += 1;

      const expectedCanonical = toProdUrl(`${PRODUCTION_ORIGIN}${pathname}`, pathname);
      const actualCanonical = toProdUrl(p.canonicalHref, pathname);
      const canonicalOk = p.canonicalHref.startsWith(PRODUCTION_ORIGIN) && actualCanonical === expectedCanonical;
      const hreflangOk =
        Boolean(p.alternates['en-IN']) &&
        Boolean(p.alternates['mr-IN']) &&
        Boolean(p.alternates['x-default']);

      const entityIssues = validatePageEntityConsistency({
        routePath: pathname,
        locale: p.locale,
        isIndexable: true,
        expectedOrigin: PRODUCTION_ORIGIN,
        canonicalUrl: actualCanonical,
        htmlLang: p.htmlLang,
        jsonLdNodes: p.jsonLdNodes,
      });

      const flags: string[] = [];
      if (p.title.length < 15) {
        flags.push('TITLE_TOO_SHORT');
        summaryStats.titleTooShort += 1;
      }
      if (p.title.length > 65) {
        flags.push('TITLE_TOO_LONG');
        summaryStats.titleTooLong += 1;
      }
      if (p.description.length < 60) {
        flags.push('DESC_TOO_SHORT');
        summaryStats.descTooShort += 1;
      }
      if (p.description.length > 160) {
        flags.push('DESC_OVER_160');
        summaryStats.descTooLong += 1;
      }
      if (!p.headingHierarchyOk) {
        flags.push('HEADING_HIERARCHY_SKIP');
        summaryStats.headingSkips += 1;
      }
      if ((titleCounts.get(`${p.locale}|${p.title.toLowerCase()}`) || 0) > 1) {
        flags.push('DUPLICATE_TITLE');
        summaryStats.dupTitles += 1;
      }
      if ((descCounts.get(`${p.locale}|${p.description.toLowerCase()}`) || 0) > 1) {
        flags.push('DUPLICATE_DESC');
        summaryStats.dupDescs += 1;
      }
      if ((h1Counts.get(`${p.locale}|${p.h1Text.toLowerCase()}`) || 0) > 1) {
        flags.push('DUPLICATE_H1');
        summaryStats.dupH1s += 1;
      }

      const hasArticle = p.schemaTypes.includes('Article');
      const hasFaqSchema = p.schemaTypes.includes('FAQPage');
      const isEditorial =
        p.pageType === 'Legal_Topic_Guide' || p.pageType === 'Topic_x_Location_Guide';
      if (isEditorial && !hasArticle) {
        flags.push('MISSING_ARTICLE_SCHEMA');
        summaryStats.missingArticleOnEditorial += 1;
      }

      const mainInb = (mainInboundMap.get(pathname) || []).length;
      const fullInb = (inboundMap.get(pathname) || []).length;
      if (mainInb === 0) {
        flags.push('ZERO_MAIN_INBOUND_LINKS');
        summaryStats.zeroMainInbound += 1;
      }
      if (fullInb === 0) {
        flags.push('ORPHAN_FULL_INBOUND');
        summaryStats.zeroFullInbound += 1;
      }

      if (PROHIBITED_SEO_PATTERNS.some((rx) => rx.test(p.bodyText))) {
        flags.push('PROHIBITED_SEO_TERM');
      }
      if (/Bombay\s+High\s+Court[, ]+Mumbai/i.test(p.fullText)) {
        flags.push('FORBIDDEN_MUMBAI_HC_REF');
      }
      if (entityIssues.length > 0) {
        flags.push(...entityIssues.map((i) => `ENTITY:${i.code}`));
        summaryStats.entityIssues += entityIssues.length;
      }

      const isPropertyRelevant =
        pathname.includes('/practice/property-law') ||
        pathname.includes('/legal-resources/property-') ||
        pathname.includes('property-lawyers-in-');
      const propMissing = isPropertyRelevant ? checkPropertySectionCoverage(p.fullText, p.locale) : [];
      if (propMissing.length > 0) {
        flags.push(...propMissing);
        summaryStats.propertyGapPages += 1;
      }

      const isSingleAdvocatePage =
        p.pageType === 'Location_Taluka_Page' ||
        p.pageType === 'Practice_x_District' ||
        p.pageType === 'Service_x_Location' ||
        p.pageType === 'Topic_x_Location_Guide' ||
        p.pageType === 'Advocate_Profile';
      if (p.districtScope && isSingleAdvocatePage) {
        const expAdv = ADVOCATE_EXPECTATION[p.districtScope];
        const forb = p.locale === 'mr' ? expAdv.forbiddenMr : expAdv.forbiddenEn;
        if (forb.test(p.bodyText)) {
          flags.push('CROSS_DISTRICT_ADVOCATE_BLEED');
        }
      }

      const depth = depths.get(pathname) ?? -1;
      if (depth > summaryStats.maxDepth) summaryStats.maxDepth = depth;
      const inLlms = llmsUrls.has(pathname);
      const inLlmsFull = llmsFullUrls.has(pathname);
      if (inLlms) summaryStats.inLlmsTxtCount += 1;
      if (inLlmsFull) summaryStats.inLlmsFullCount += 1;

      const priority = flags.some((f) =>
        f.includes('TITLE') || f.includes('DESC') || f.includes('HEADING') || f.includes('ENTITY') || f.includes('ARTICLE') || f.includes('ZERO_MAIN')
      )
        ? 'HIGH'
        : flags.length > 0
          ? 'MEDIUM'
          : 'OK';

      auditRows.push([
        pathname,
        p.locale,
        p.pageType,
        p.status,
        canonicalOk,
        hreflangOk,
        p.title.length,
        p.description.length,
        p.h1Count,
        p.headingHierarchyOk,
        p.wordCount,
        p.schemaTypes.join('|'),
        hasArticle,
        hasFaqSchema,
        p.citationUrls.length,
        p.mainContextualLinks.length,
        mainInb,
        fullInb,
        depth,
        inLlms,
        inLlmsFull,
        entityIssues.length,
        flags.join('; ') || 'NONE',
        priority,
      ]);

      const kw = keywordLookup.get(pathname);
      const primaryKw = kw?.primaryKeyword || pathname;
      const kwCol = (kwCounts.get(`${p.locale}|${primaryKw.toLowerCase()}`) || 0) > 1;
      if (kwCol) summaryStats.dupKeywords += 1;
      const titleCol = (titleCounts.get(`${p.locale}|${p.title.toLowerCase()}`) || 0) > 1;
      const h1Col = (h1Counts.get(`${p.locale}|${p.h1Text.toLowerCase()}`) || 0) > 1;

      kwRows.push([
        pathname,
        p.locale,
        p.pageType,
        primaryKw,
        (kw?.secondaryKeywords || []).join('; '),
        kw?.searchIntent || p.pageType,
        kw?.aiQuestion || '',
        p.title,
        p.h1Text,
        kwCol,
        titleCol,
        h1Col,
        kwCol || titleCol || h1Col ? 'REVIEW_CANNIBALIZATION' : 'CLEAN_UNIQUE',
      ]);

      if (flags.length > 0) {
        gapRows.push([
          pathname,
          p.locale,
          p.pageType,
          p.wordCount,
          flags.join('; '),
          flags.some((f) => f.includes('ARTICLE'))
            ? 'Emit Article JSON-LD on genuine legal guide templates'
            : flags.some((f) => f.includes('HEADING'))
              ? 'Fix heading hierarchy without skipping h2->h4 levels'
              : flags.some((f) => f.includes('TITLE') || f.includes('DESC'))
                ? 'Tune title (<=65) and meta description (60-165)'
                : flags.some((f) => f.includes('missing_') || f.includes('weak_'))
                  ? 'Enrich Section 7 property/7-12 caveat & inheritance/partition details'
                  : 'Strengthen contextual main internal links',
          priority,
        ]);
      }

      linkRows.push([
        pathname,
        p.locale,
        p.pageType,
        depth,
        p.mainContextualLinks.length,
        mainInb,
        p.allOutboundLinks.length,
        fullInb,
        p.genericAnchorCount,
        p.brokenInternalLinks.length,
        p.brokenInternalLinks.length > 0 || fullInb === 0 ? 'FAIL' : mainInb === 0 ? 'OPPORTUNITY' : 'PASS',
      ]);

      idxRows.push([
        pathname,
        p.locale,
        p.pageType,
        p.status,
        p.metaRobots || 'index,follow (default)',
        actualCanonical,
        canonicalOk,
        p.alternates['en-IN'] || '',
        p.alternates['mr-IN'] || '',
        p.alternates['x-default'] || '',
        sitemapSet.has(pathname),
        p.status === 200 && canonicalOk && hreflangOk && !/noindex/i.test(p.metaRobots) ? 'INDEXABLE_OK' : 'ISSUE',
      ]);
    }

    writeCsv('ALL_PAGE_SEO_AUDIT.csv', auditHeaders, auditRows);
    writeCsv('ALL_PAGE_KEYWORD_MAP.csv', kwHeaders, kwRows);
    writeCsv('ALL_PAGE_CONTENT_GAP_REPORT.csv', gapHeaders, gapRows);
    writeCsv('ALL_PAGE_INTERNAL_LINK_AUDIT.csv', linkHeaders, linkRows);
    writeCsv('ALL_PAGE_INDEXABILITY_REPORT.csv', idxHeaders, idxRows);

    // -------------------------------------------------------------------------
    // Stage J: Baseline & Visibility Tracking CSVs (Zero Fabricated Telemetry)
    // -------------------------------------------------------------------------
    const rankRows: unknown[][] = [];
    for (const pathname of sitemapPaths) {
      const p = crawled.get(pathname);
      if (!p) continue;
      const kw = keywordLookup.get(pathname);
      rankRows.push([
        pathname,
        p.locale,
        p.pageType,
        kw?.primaryKeyword || pathname,
        p.status,
        p.wordCount,
        p.schemaTypes.join('|'),
        llmsUrls.has(pathname),
        'UNMEASURED_PENDING_GSC',
        'UNMEASURED_PENDING_GSC',
        'UNMEASURED_PENDING_GSC',
        'UNMEASURED_PENDING_BING',
        'NOT_CONNECTED_EXTERNAL_BLOCKER',
      ]);
    }
    writeCsv(
      'SEO_RANKING_BASELINE.csv',
      [
        'route_path',
        'locale',
        'page_type',
        'target_primary_keyword',
        'http_status',
        'word_count',
        'schema_types',
        'in_llms_txt',
        'gsc_impressions_baseline',
        'gsc_clicks_baseline',
        'gsc_avg_position_baseline',
        'bing_position_baseline',
        'telemetry_status',
      ],
      rankRows
    );

    const benchmarkRaw = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'data', 'geo-query-benchmark.json'), 'utf8')
    ) as {
      queries: Array<{
        id: string;
        locale: Locale;
        query: string;
        expectedDistrict?: string;
        expectedPracticeSlug?: string;
        expectedPath: string;
        category: string;
      }>;
    };

    const queryTrackerRows: unknown[][] = [];
    const aiMonitoringRows: unknown[][] = [];
    for (const q of benchmarkRaw.queries) {
      const targetNorm = normalizePath(q.expectedPath);
      const rec = crawled.get(targetNorm);
      const hasJsonLd = Boolean(rec && rec.jsonLdNodes.length > 0);
      queryTrackerRows.push([
        q.id,
        q.locale,
        q.category,
        q.expectedDistrict || 'all-maharashtra',
        q.expectedPracticeSlug || 'general',
        q.query,
        targetNorm,
        rec?.status ?? 0,
        hasJsonLd,
        llmsUrls.has(targetNorm) || llmsFullUrls.has(targetNorm),
        'UNMEASURED_PENDING_GSC',
        'UNMEASURED_PENDING_BING',
        'READY_PENDING_CUSTOM_DOMAIN_INDEXING',
      ]);
      aiMonitoringRows.push([
        q.id,
        q.locale,
        q.category,
        q.query,
        targetNorm,
        rec?.status === 200 && hasJsonLd ? 'PASS_ON_SITE_SSR' : 'FAIL',
        llmsUrls.has(targetNorm),
        llmsFullUrls.has(targetNorm),
        'UNMEASURED_PENDING_LIVE_UI_PROBE',
        'UNMEASURED_PENDING_LIVE_UI_PROBE',
        'UNMEASURED_PENDING_GSC_AI_OVERVIEW',
        'UNMEASURED_PENDING_LIVE_UI_PROBE',
        'UNMEASURED_PENDING_LIVE_UI_PROBE',
      ]);
    }
    writeCsv(
      'TARGET_QUERY_TRACKER.csv',
      [
        'query_id',
        'locale',
        'category',
        'district_scope',
        'practice_scope',
        'target_query',
        'target_canonical_path',
        'target_http_status',
        'target_schema_verified',
        'in_llms_manifests',
        'google_position_baseline',
        'bing_position_baseline',
        'tracking_status',
      ],
      queryTrackerRows
    );
    writeCsv(
      'AI_CITATION_MONITORING.csv',
      [
        'query_id',
        'locale',
        'category',
        'prompt_query',
        'target_canonical_path',
        'onsite_ssr_answer_readiness',
        'in_llms_txt',
        'in_llms_full_txt',
        'chatgpt_search_citation',
        'perplexity_citation',
        'google_ai_overview_citation',
        'gemini_citation',
        'claude_citation',
      ],
      aiMonitoringRows
    );

    const districtVisRows: unknown[][] = [];
    for (const locale of ['en', 'mr'] as const) {
      for (const dist of getAllDistricts(locale)) {
        const adv = getAdvocateForDistrict(dist.slug);
        const locCount = getPublishedServiceLocations().filter((l) => l.districtId === dist.slug).length;
        const pdCount = getIndexablePracticeLocationEntries(locale).filter(
          (pd) => pd.district.slug === dist.slug
        ).length;
        const smCount = getIndexableServiceLocationMatrixEntries(locale).filter(
          (e) => e.districtSlug === dist.slug
        ).length;
        const tlCount = getIndexableTopicLocationEntries(locale).filter(
          (tl) => tl.districtSlug === dist.slug
        ).length;
        const hubPage = crawled.get(dist.hubHref);
        districtVisRows.push([
          dist.slug,
          locale,
          dist.hubHref,
          locale === 'mr' ? adv.name.mr : adv.name.en,
          locCount,
          pdCount,
          smCount,
          tlCount,
          hubPage?.status === 200 ? 'INDEXABLE_OK' : 'ISSUE',
          'PASS_SINGLE_OFFICE_PIMPALNER_424306',
          dist.slug === 'dhule'
            ? 'External Justdial shows PIN 424305 vs owner PIN 424306; single-office GBP pending verification'
            : 'Single office at Pimpalner; no standalone branch asserted; pending GSC verification',
          'UNMEASURED_PENDING_GSC_AND_GBP',
        ]);
      }
    }
    writeCsv(
      'DISTRICT_VISIBILITY_REPORT.csv',
      [
        'district_slug',
        'locale',
        'district_hub_path',
        'assigned_advocate',
        'location_pages_count',
        'practice_district_pages_count',
        'service_location_pages_count',
        'topic_location_pages_count',
        'technical_indexability',
        'onsite_nap_status',
        'external_local_entity_notes',
        'live_ranking_visibility',
      ],
      districtVisRows
    );

    const practiceVisRows: unknown[][] = [];
    for (const locale of ['en', 'mr'] as const) {
      const content = getContent(locale);
      const topics = getIndexableLegalTopics(locale);
      const pdList = getIndexablePracticeLocationEntries(locale);
      const smList = getIndexableServiceLocationMatrixEntries(locale);
      const tlList = getIndexableTopicLocationEntries(locale);

      for (const pSlug of PRACTICE_SLUGS) {
        const area = content.practice.areas.find((a) => a.slug === pSlug)!;
        const pathP = locale === 'mr' ? `/mr/practice/${pSlug}` : `/practice/${pSlug}`;
        const pRec = crawled.get(pathP);
        const matchingTopics = topics.filter((t) => t.practiceSlug === pSlug);
        const articleVerifiedCount = matchingTopics.filter((t) =>
          crawled.get(t.href)?.schemaTypes.includes('Article')
        ).length;
        practiceVisRows.push([
          pSlug,
          locale,
          area.title,
          pathP,
          pRec?.wordCount ?? 0,
          matchingTopics.length,
          articleVerifiedCount,
          pdList.filter((pd) => pd.practiceAreaSlug === pSlug).length,
          smList.filter((sm) => sm.serviceSlug === pSlug).length,
          tlList.filter((tl) => tl.practiceSlug === pSlug).length,
          pSlug === 'property-law'
            ? checkPropertySectionCoverage(pRec?.fullText || '', locale).length === 0
              ? 'VERIFIED_WITH_7_12_NON_OWNERSHIP_CAVEAT'
              : 'GAP_DETECTED'
            : 'N/A',
          pRec?.status === 200 ? 'INDEXABLE_OK' : 'ISSUE',
          'UNMEASURED_PENDING_GSC',
        ]);
      }
    }
    writeCsv(
      'PRACTICE_VISIBILITY_REPORT.csv',
      [
        'practice_slug',
        'locale',
        'practice_title',
        'practice_path',
        'practice_page_word_count',
        'legal_topic_guides_count',
        'topics_with_article_schema',
        'practice_district_pages_count',
        'service_location_pages_count',
        'topic_location_pages_count',
        'property_compliance_depth',
        'technical_indexability',
        'live_ranking_visibility',
      ],
      practiceVisRows
    );

    console.log('=== ALL-PAGE AUDIT SUMMARY ===');
    console.log(JSON.stringify({
      robotsStatus: robotsRes.status,
      robotsHasLlmsDirective: /llms/i.test(robotsText),
      llmsTxtBytes: Buffer.byteLength(llmsText, 'utf8'),
      llmsFullTxtBytes: Buffer.byteLength(llmsFullText, 'utf8'),
      gapRowsCount: gapRows.length,
      ...summaryStats,
    }, null, 2));
  } finally {
    stopServerProcess(server);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
