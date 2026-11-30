/**
 * Court Hierarchy Consistency Audit (`audit:court-hierarchy`)
 *
 * Verifies globally across source content, UI templates, JSON-LD, and built HTML routes
 * that court-level sequences follow the bottom-up professional hierarchy:
 *   Taluka Courts -> District Courts -> High Court
 *   (तालुका न्यायालये -> जिल्हा न्यायालये -> उच्च न्यायालय)
 *
 * Detects any reversed High Court -> District -> Taluka or District -> Taluka court lists.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SOURCE_DIRS = ['app', 'components', 'content', 'lib'];
const BUILT_HTML_DIR = path.join(ROOT, '.next', 'server', 'app');

const SENTENCE_RULES = [
  {
    id: 'EN_HIGH_BEFORE_DISTRICT_OR_TALUKA',
    language: 'en',
    description: 'High Court must appear after Taluka/District Courts when listed together.',
    regex:
      /\bHigh\s+Courts?\b[^.\n;]{0,220}\b(?:District\s*(?:&|and|,)?\s*Taluka|District\s+Courts?|Taluka\s+Courts?|District\s+or\s+Taluka)\b/i,
  },
  {
    id: 'EN_HIGH_COURT_BENCH_BEFORE_LOWER',
    language: 'en',
    description: 'Court bench reference must not precede district/taluka in a hierarchy list.',
    regex:
      /\bcourt\s+bench\s*,\s*district\s*,\s*or\s+taluka\b|\bHigh\s+Court\s*\/\s*Sessions\b/i,
  },
  {
    id: 'EN_DISTRICT_BEFORE_TALUKA_COURTS',
    language: 'en',
    description: 'District Courts must not precede Taluka/subordinate courts in court lists.',
    regex:
      /\bDistrict\s*(?:&|and|,)\s*Taluka(?:\s*(?:and|,)?\s*subordinate)?\s+Courts?\b|\bDistrict\s*,\s*Taluka\s*,\s*and\s+subordinate\s+courts\b/i,
  },
  {
    id: 'EN_SESSIONS_BEFORE_TALUKA_JMFC',
    language: 'en',
    description: 'District & Sessions / Family HQ forum must follow taluka JMFC/Civil forums in district summaries.',
    regex:
      /\b(?:District\s*&\s*Sessions\s+Court|Family\s+Courts?\s+at\s+(?:Pune|Nashik))\b[^.\n;]{0,180}\b(?:taluka|Magisterial|Civil\s+Courts?\s+in\s+outer|Civil\s+Courts?\s+at\s+(?:Malegaon|Haveli))\b/i,
  },
  {
    id: 'EN_CIVIL_SENIOR_BEFORE_JUNIOR',
    language: 'en',
    description: 'Civil Judge divisions should progress Junior -> Senior before District Court.',
    regex: /\bCivil\s+Judges?\s*\(\s*Senior\s*(?:Division\s*)?(?:\/|and)\s*Junior/i,
  },
  {
    id: 'MR_HIGH_BEFORE_DISTRICT_OR_TALUKA',
    language: 'mr',
    description: 'मराठीत तालुका व जिल्हा न्यायालये आधी व उच्च न्यायालय नंतर असावे.',
    regex:
      /(?:मुंबई\s+)?उच्च\s+न्यायाल[याये][^.\n;]{0,240}(?:जिल्हा\s*(?:व|आणि|,)?\s*तालुका|जिल्हा\s+न्यायाल|तालुका\s+न्यायाल|तालुका\s*(?:व|आणि)\s*जिल्हा\s+न्यायाल)/u,
  },
  {
    id: 'MR_DISTRICT_BEFORE_TALUKA_COURTS',
    language: 'mr',
    description: 'मराठीत जिल्हा व तालुका न्यायालये असा उलटा क्रम नसावा (तालुका व जिल्हा न्यायालये वापरावे).',
    regex:
      /जिल्हा\s*(?:व|आणि|,)\s*तालुका(?:\s*(?:व|आणि)\s*अधीनस्थ)?\s*(?:न्यायाल|कोर्ट|पोलीस)|जिल्हा\s*,\s*तालुका\s*(?:व|आणि)\s*अधीनस्थ\s+न्यायाल/u,
  },
  {
    id: 'MR_SESSIONS_BEFORE_TALUKA_COURTS',
    language: 'mr',
    description: 'जिल्हा व सत्र किंवा मुख्य कौटुंबिक न्यायालयापूर्वी तालुका/दिवाणी न्यायालये नमूद करावीत.',
    regex:
      /(?:जिल्हा\s*व\s*सत्र\s+न्यायालय|पुणे\s+कौटुंबिक\s+न्यायालय|नाशिक\s+कौटुंबिक\s+न्यायालय)[^.\n;]{0,180}(?:तालुका\s+(?:दिवाणी\s+)?न्यायाल|मालेगाव[^.\n;]{0,60}न्यायदंडाधिकारी|शहादा[^.\n;]{0,80}न्यायदंडाधिकारी)/u,
  },
  {
    id: 'MR_CIVIL_SENIOR_BEFORE_JUNIOR',
    language: 'mr',
    description: 'दिवाणी न्यायाधीश (कनिष्ठ व वरिष्ठ स्तर) असा क्रम ठेवावा.',
    regex: /दिवाणी\s+न्यायाधीश\s*\(\s*वरिष्ठ\s*(?:व|आणि)\s*कनिष्ठ/u,
  },
];

function walkFiles(dir, extensions, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, extensions, out);
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

function splitClauses(text) {
  return text
    .replace(/\r/g, '\n')
    .split(/(?<!\bAdv|\bDist|\bTal|\bNo)\.\s+|[;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/(?:p|div|li|dd|dt|h1|h2|h3|h4|section|article|blockquote|title)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/[ \t]+/g, ' ');
}

function auditSourceFiles() {
  const findings = [];
  const checkedFiles = [];

  for (const dir of SOURCE_DIRS) {
    const absDir = path.join(ROOT, dir);
    for (const filePath of walkFiles(absDir, ['.ts', '.tsx'])) {
      const rel = path.relative(ROOT, filePath).replace(/\\/g, '/');
      checkedFiles.push(rel);
      const raw = fs.readFileSync(filePath, 'utf8');
      const lines = raw.split(/\r?\n/);

      for (let i = 0; i < lines.length; i += 1) {
        const trimmed = lines[i].trim();
        if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('*')) continue;

        for (const clause of splitClauses(trimmed)) {
          for (const rule of SENTENCE_RULES) {
            const match = clause.match(rule.regex);
            if (match) {
              findings.push({
                layer: 'source',
                file: `${rel}:${i + 1}`,
                ruleId: rule.id,
                snippet: match[0].slice(0, 180),
              });
            }
          }
        }
      }
    }
  }

  // Structural DOM/JSX order verification on Home & Areas court hierarchy sections
  const officePreviewPath = path.join(ROOT, 'components/home/OfficePreview.tsx');
  if (fs.existsSync(officePreviewPath)) {
    const src = fs.readFileSync(officePreviewPath, 'utf8');
    const districtIdx = src.indexOf('allDistricts.map');
    const highCourtIdx = src.indexOf('High Court, Aurangabad (Chhatrapati Sambhajinagar)');
    if (districtIdx === -1 || highCourtIdx === -1 || highCourtIdx < districtIdx) {
      findings.push({
        layer: 'jsx-order',
        file: 'components/home/OfficePreview.tsx',
        ruleId: 'HOME_OFFICE_PREVIEW_CARD_ORDER',
        snippet: 'District & Taluka cards must render before High Court callout in OfficePreview.',
      });
    }
  }

  const areasPagePath = path.join(ROOT, 'app/[locale]/areas/page.tsx');
  if (fs.existsSync(areasPagePath)) {
    const src = fs.readFileSync(areasPagePath, 'utf8');
    const districtCardIdx = src.indexOf('copy.districtCourtsHeading');
    const highCourtCardIdx = src.indexOf('copy.highCourtHeading');
    if (districtCardIdx === -1 || highCourtCardIdx === -1 || highCourtCardIdx < districtCardIdx) {
      findings.push({
        layer: 'jsx-order',
        file: 'app/[locale]/areas/page.tsx',
        ruleId: 'AREAS_HIERARCHY_CARD_ORDER',
        snippet: 'Taluka & District card must render before High Court card on /areas/.',
      });
    }
  }

  return { checkedFileCount: checkedFiles.length, findings };
}

function auditBuiltHtmlPages() {
  const findings = [];
  if (!fs.existsSync(BUILT_HTML_DIR)) {
    return { builtCheckedCount: 0, builtSkippedReason: 'No .next/server/app directory found; run next build first.', findings };
  }

  const htmlFiles = walkFiles(BUILT_HTML_DIR, ['.html']).filter(
    (f) => !path.basename(f).startsWith('_')
  );

  for (const htmlFile of htmlFiles) {
    const rel = path.relative(BUILT_HTML_DIR, htmlFile).replace(/\\/g, '/');
    const html = fs.readFileSync(htmlFile, 'utf8');

    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([\s\S]*?)["'][^>]*>/i);
    const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
    const footerMatch = html.match(/<footer[^>]*>([\s\S]*?)<\/footer>/i);

    const blocks = [
      titleMatch ? titleMatch[1] : '',
      descMatch ? descMatch[1] : '',
      mainMatch ? stripTags(mainMatch[1]) : stripTags(html),
      footerMatch ? stripTags(footerMatch[1]) : '',
    ].filter(Boolean);

    for (const block of blocks) {
      for (const clause of splitClauses(block)) {
        for (const rule of SENTENCE_RULES) {
          const match = clause.match(rule.regex);
          if (match) {
            findings.push({
              layer: 'built-html',
              file: rel,
              ruleId: rule.id,
              snippet: match[0].slice(0, 180),
            });
          }
        }
      }
    }

    // Verify JSON-LD LegalService.areaServed never puts High Court ahead of verified districts
    const ldScripts = Array.from(
      html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)
    );
    for (const m of ldScripts) {
      try {
        const parsed = JSON.parse(m[1]);
        const nodes = Array.isArray(parsed) ? parsed : [parsed];
        for (const node of nodes) {
          if (node?.['@type'] === 'LegalService' && Array.isArray(node.areaServed)) {
            const hcIndex = node.areaServed.findIndex((item) =>
              String(item?.name || '').includes('Aurangabad')
            );
            const lastNonHcIndex = node.areaServed.reduce(
              (acc, item, idx) =>
                !String(item?.name || '').includes('Aurangabad') ? idx : acc,
              -1
            );
            if (hcIndex !== -1 && lastNonHcIndex > hcIndex) {
              findings.push({
                layer: 'json-ld',
                file: rel,
                ruleId: 'JSONLD_AREA_SERVED_ORDER',
                snippet: 'LegalService.areaServed listed High Court before district entries.',
              });
            }
          }
        }
      } catch {
        // Ignore unparseable script blocks
      }
    }
  }

  return { builtCheckedCount: htmlFiles.length, findings };
}

function main() {
  const sourceResult = auditSourceFiles();
  const htmlResult = auditBuiltHtmlPages();
  const allFindings = [...sourceResult.findings, ...htmlResult.findings];

  const report = {
    status: allFindings.length === 0 ? 'PASS' : 'FAIL',
    requiredHierarchy: 'Taluka Courts -> District Courts -> High Court',
    sourceFilesChecked: sourceResult.checkedFileCount,
    builtHtmlPagesChecked: htmlResult.builtCheckedCount,
    ...(htmlResult.builtSkippedReason ? { note: htmlResult.builtSkippedReason } : {}),
    violationCount: allFindings.length,
    violations: allFindings,
  };

  console.log(JSON.stringify(report, null, 2));
  if (allFindings.length > 0) {
    process.exit(1);
  }
}

main();
