import zlib from 'node:zlib';
import { detectCannibalizationGroups } from './cannibalization';
import { detectContentOpportunities } from './content-gap';
import { getGeoBenchmarkSummary } from './geo-monitor';
import { getLocalSeoIntelligenceSummary } from './local-intelligence';
import { buildCanonicalSeoPageRecords } from './page-sync';
import { getAllProviderStatuses } from './providers/status';
import { buildTrackedQuerySeedCatalog } from './ranking-engine';
import { generateRecommendationsFromOpportunities } from './recommendations';
import { getTechnicalMonitorSnapshot } from './technical-monitor';
import {
  buildBaselineGrowthDiffCatalog,
} from './growth/diff-workflow';
import { buildCanonicalAuthorityEntityGraph } from './authority/entity-graph';
import { getBaselineNapListingsAndSources } from './authority/nap-and-backlinks';
import { buildBaselineExternalActionsQueue } from './authority/review-workflow';
import { evaluatePostPublicationImpact } from './growth/impact-tracker';
import {
  buildVerifiedStatutorySourceLedger,
  generateInternalLinkRecommendations,
} from './growth/sources-and-links';

export type ExportCellValue = string | number | boolean | Date | null | undefined;

export interface ExportSheetDefinition {
  name: string;
  headers: string[];
  rows: ExportCellValue[][];
}

export type SeoExportScope =
  | 'all'
  | 'pages'
  | 'queries'
  | 'opportunities'
  | 'recommendations'
  | 'geo'
  | 'local'
  | 'technical'
  | 'growth'
  | 'authority';

export type SeoExportFormat = 'csv' | 'xlsx';

const FORMULA_TRIGGER_REGEX = /^[=+\-@\t\r]/;

/**
 * Neutralizes untrusted spreadsheet string values that could trigger formula
 * evaluation in Excel, Google Sheets, or LibreOffice Calc.
 */
export function neutralizeSpreadsheetString(value: string): string {
  const sanitized = sanitizeXmlText(value);
  if (sanitized.length === 0) {
    return '';
  }
  return FORMULA_TRIGGER_REGEX.test(sanitized) ? `'${sanitized}` : sanitized;
}

function sanitizeXmlText(value: string): string {
  // Remove disallowed XML 1.0 control characters while preserving \t \n \r and all Unicode (e.g., Devanagari)
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '');
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatCsvCell(value: ExportCellValue): string {
  if (value === null || value === undefined) {
    return '';
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(value) : '';
  }
  if (typeof value === 'boolean') {
    return value ? 'TRUE' : 'FALSE';
  }
  if (value instanceof Date) {
    return Number.isFinite(value.getTime()) ? value.toISOString().slice(0, 10) : '';
  }
  const safe = neutralizeSpreadsheetString(String(value));
  const needsQuotes =
    safe.includes(',') || safe.includes('"') || safe.includes('\n') || safe.includes('\r');
  if (!needsQuotes) {
    return safe;
  }
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * Generates an RFC-4180 compliant CSV buffer prefixed with UTF-8 BOM so Excel
 * renders English and Devanagari (Marathi) characters cleanly.
 */
export function buildCsvBuffer(sheet: ExportSheetDefinition): Buffer {
  const lines: string[] = [];
  lines.push(sheet.headers.map((h) => formatCsvCell(h)).join(','));
  for (const row of sheet.rows) {
    lines.push(sheet.headers.map((_, idx) => formatCsvCell(row[idx])).join(','));
  }
  const utf8WithBom = `\uFEFF${lines.join('\r\n')}\r\n`;
  return Buffer.from(utf8WithBom, 'utf8');
}

function columnIndexToLetters(zeroBasedCol: number): string {
  let n = zeroBasedCol + 1;
  let letters = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    letters = String.fromCharCode(65 + rem) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return letters;
}

function sanitizeSheetName(raw: string, usedNames: Set<string>): string {
  let cleaned = sanitizeXmlText(raw)
    .replace(/[\\/?*[\]:]/g, ' ')
    .trim()
    .slice(0, 31);
  if (!cleaned) {
    cleaned = 'Sheet';
  }
  let candidate = cleaned;
  let suffix = 2;
  while (usedNames.has(candidate.toLowerCase())) {
    const tag = `_${suffix}`;
    candidate = `${cleaned.slice(0, Math.max(1, 31 - tag.length))}${tag}`;
    suffix += 1;
  }
  usedNames.add(candidate.toLowerCase());
  return candidate;
}

function dateToExcelSerial(date: Date): number {
  const utcDateMs = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes(),
    date.getUTCSeconds()
  );
  const excelEpochMs = Date.UTC(1899, 11, 30);
  return (utcDateMs - excelEpochMs) / 86_400_000;
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buffer: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    crc = CRC32_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

interface ZipEntryInput {
  name: string;
  data: Buffer;
}

function buildZipArchive(entries: ZipEntryInput[]): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  const now = new Date();
  const dosTime =
    ((now.getHours() & 0x1f) << 11) |
    ((now.getMinutes() & 0x3f) << 5) |
    ((now.getSeconds() >> 1) & 0x1f);
  const dosDate =
    (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) |
    (((now.getMonth() + 1) & 0xf) << 5) |
    (now.getDate() & 0x1f);

  for (const entry of entries) {
    const fileNameBuf = Buffer.from(entry.name, 'utf8');
    const uncompressed = entry.data;
    const compressed = zlib.deflateRawSync(uncompressed, { level: 6 });
    const checksum = crc32(uncompressed);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4); // version needed 2.0
    localHeader.writeUInt16LE(0x0800, 6); // UTF-8 filename flag
    localHeader.writeUInt16LE(8, 8); // compression: DEFLATE
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(checksum, 14);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(uncompressed.length, 22);
    localHeader.writeUInt16LE(fileNameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28); // extra len

    localParts.push(localHeader, fileNameBuf, compressed);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4); // version made by
    centralHeader.writeUInt16LE(20, 6); // version needed
    centralHeader.writeUInt16LE(0x0800, 8); // UTF-8 flag
    centralHeader.writeUInt16LE(8, 10); // DEFLATE
    centralHeader.writeUInt16LE(dosTime, 12);
    centralHeader.writeUInt16LE(dosDate, 14);
    centralHeader.writeUInt32LE(checksum, 16);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(uncompressed.length, 24);
    centralHeader.writeUInt16LE(fileNameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30); // extra len
    centralHeader.writeUInt16LE(0, 32); // comment len
    centralHeader.writeUInt16LE(0, 34); // disk start
    centralHeader.writeUInt16LE(0, 36); // internal attrs
    centralHeader.writeUInt32LE(0, 38); // external attrs
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, fileNameBuf);
    offset += localHeader.length + fileNameBuf.length + compressed.length;
  }

  const centralDirectory = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDirectory.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDirectory, eocd]);
}

/**
 * Generates a compliant OOXML multi-sheet .xlsx workbook natively in TypeScript
 * without external spreadsheet npm dependencies.
 */
export function buildXlsxBuffer(sheets: ExportSheetDefinition[]): Buffer {
  const effectiveSheets =
    sheets.length > 0
      ? sheets
      : [{ name: 'Summary', headers: ['Status'], rows: [['No rows available']] }];

  const usedSheetNames = new Set<string>();
  const normalizedSheets = effectiveSheets.map((s) => ({
    ...s,
    safeName: sanitizeSheetName(s.name, usedSheetNames),
  }));

  const sharedStrings: string[] = [];
  const sharedStringIndex = new Map<string, number>();

  const internString = (raw: string): number => {
    const safe = neutralizeSpreadsheetString(raw);
    const existing = sharedStringIndex.get(safe);
    if (existing !== undefined) {
      return existing;
    }
    const idx = sharedStrings.length;
    sharedStrings.push(safe);
    sharedStringIndex.set(safe, idx);
    return idx;
  };

  // Pre-build worksheet XML documents
  const worksheetXmls: string[] = normalizedSheets.map((sheet) => {
    const allRows: ExportCellValue[][] = [sheet.headers, ...sheet.rows];
    const colWidths = sheet.headers.map((h) => Math.max(12, Math.min(44, h.length + 4)));

    const rowXmlChunks: string[] = [];

    for (let rIdx = 0; rIdx < allRows.length; rIdx += 1) {
      const rowNum = rIdx + 1;
      const isHeader = rIdx === 0;
      const row = allRows[rIdx];
      const cellXmlChunks: string[] = [];

      for (let cIdx = 0; cIdx < sheet.headers.length; cIdx += 1) {
        const ref = `${columnIndexToLetters(cIdx)}${rowNum}`;
        const val = row[cIdx];

        if (val === null || val === undefined) {
          continue;
        }

        if (isHeader) {
          const sIdx = internString(String(val));
          cellXmlChunks.push(`<c r="${ref}" t="s" s="1"><v>${sIdx}</v></c>`);
          continue;
        }

        if (typeof val === 'number') {
          if (!Number.isFinite(val)) {
            continue;
          }
          colWidths[cIdx] = Math.max(colWidths[cIdx], Math.min(20, String(val).length + 3));
          cellXmlChunks.push(`<c r="${ref}" s="0"><v>${val}</v></c>`);
          continue;
        }

        if (typeof val === 'boolean') {
          cellXmlChunks.push(`<c r="${ref}" t="b" s="0"><v>${val ? 1 : 0}</v></c>`);
          continue;
        }

        if (val instanceof Date) {
          if (!Number.isFinite(val.getTime())) {
            continue;
          }
          colWidths[cIdx] = Math.max(colWidths[cIdx], 14);
          const serial = dateToExcelSerial(val);
          cellXmlChunks.push(`<c r="${ref}" s="2"><v>${serial}</v></c>`);
          continue;
        }

        const strVal = String(val);
        colWidths[cIdx] = Math.max(colWidths[cIdx], Math.min(48, strVal.length + 3));
        const sIdx = internString(strVal);
        cellXmlChunks.push(`<c r="${ref}" t="s" s="0"><v>${sIdx}</v></c>`);
      }

      rowXmlChunks.push(`<row r="${rowNum}">${cellXmlChunks.join('')}</row>`);
    }

    const colsXml = colWidths
      .map(
        (width, idx) =>
          `<col min="${idx + 1}" max="${idx + 1}" width="${width.toFixed(1)}" customWidth="1"/>`
      )
      .join('');

    return [
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">',
      `<cols>${colsXml}</cols>`,
      `<sheetData>${rowXmlChunks.join('')}</sheetData>`,
      '</worksheet>',
    ].join('');
  });

  const sharedStringsXml = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    `<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${sharedStrings.length}" uniqueCount="${sharedStrings.length}">`,
    ...sharedStrings.map((s) => `<si><t xml:space="preserve">${escapeXml(s)}</t></si>`),
    '</sst>',
  ].join('');

  const stylesXml = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">',
    '<numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy-mm-dd"/></numFmts>',
    '<fonts count="2">',
    '<font><sz val="11"/><name val="Calibri"/></font>',
    '<font><b/><sz val="11"/><color rgb="FF171717"/><name val="Calibri"/></font>',
    '</fonts>',
    '<fills count="3">',
    '<fill><patternFill patternType="none"/></fill>',
    '<fill><patternFill patternType="gray125"/></fill>',
    '<fill><patternFill patternType="solid"><fgColor rgb="FFF2EADF"/><bgColor indexed="64"/></patternFill></fill>',
    '</fills>',
    '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>',
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>',
    '<cellXfs count="3">',
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>',
    '<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>',
    '<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>',
    '</cellXfs>',
    '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>',
    '</styleSheet>',
  ].join('');

  const workbookXml = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">',
    '<sheets>',
    ...normalizedSheets.map(
      (s, i) =>
        `<sheet name="${escapeXml(s.safeName)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`
    ),
    '</sheets>',
    '</workbook>',
  ].join('');

  const workbookRelsXml = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
    ...normalizedSheets.map(
      (_, i) =>
        `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`
    ),
    `<Relationship Id="rId${normalizedSheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>`,
    `<Relationship Id="rId${normalizedSheets.length + 2}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>`,
    '</Relationships>',
  ].join('');

  const rootRelsXml = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>',
    '</Relationships>',
  ].join('');

  const contentTypesXml = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">',
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>',
    '<Default Extension="xml" ContentType="application/xml"/>',
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>',
    '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>',
    '<Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>',
    ...normalizedSheets.map(
      (_, i) =>
        `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
    ),
    '</Types>',
  ].join('');

  const entries: ZipEntryInput[] = [
    { name: '[Content_Types].xml', data: Buffer.from(contentTypesXml, 'utf8') },
    { name: '_rels/.rels', data: Buffer.from(rootRelsXml, 'utf8') },
    { name: 'xl/workbook.xml', data: Buffer.from(workbookXml, 'utf8') },
    { name: 'xl/_rels/workbook.xml.rels', data: Buffer.from(workbookRelsXml, 'utf8') },
    { name: 'xl/styles.xml', data: Buffer.from(stylesXml, 'utf8') },
    { name: 'xl/sharedStrings.xml', data: Buffer.from(sharedStringsXml, 'utf8') },
    ...worksheetXmls.map((xml, i) => ({
      name: `xl/worksheets/sheet${i + 1}.xml`,
      data: Buffer.from(xml, 'utf8'),
    })),
  ];

  return buildZipArchive(entries);
}

export async function buildSeoCommandCenterExportSheets(
  scope: SeoExportScope
): Promise<ExportSheetDefinition[]> {
  const generatedAt = new Date();
  const pages = buildCanonicalSeoPageRecords();
  const providers = await getAllProviderStatuses();
  const queries = buildTrackedQuerySeedCatalog();
  const opportunities = detectContentOpportunities({});
  const recommendations = generateRecommendationsFromOpportunities(opportunities);
  const geo = getGeoBenchmarkSummary();
  const local = getLocalSeoIntelligenceSummary();
  const technical = getTechnicalMonitorSnapshot();
  const cannibalization = detectCannibalizationGroups({
    providerCode: 'google_search_console',
    observations: [],
  });

  const summarySheet: ExportSheetDefinition = {
    name: 'Summary',
    headers: ['Metric', 'Value', 'Status_or_Note', 'As_Of_Date'],
    rows: [
      ['Canonical Indexable Pages', pages.length, 'EN + MR verified sitemap inventory', generatedAt],
      ['English Pages', pages.filter((p) => p.locale === 'en').length, '/en canonical namespace', generatedAt],
      ['Marathi Pages', pages.filter((p) => p.locale === 'mr').length, '/mr canonical namespace', generatedAt],
      ['Tracked Seed Queries', queries.length, 'Non-brand & brand intent registry', generatedAt],
      ['Open Technical Issues', technical.openIssuesCount, '7 static + structural gates checked', generatedAt],
      ['GEO Benchmark Queries', geo.totalQueries, 'Manual AI search audit ledger', generatedAt],
      ['Districts / Locations', `${local.districts.length} / ${local.locations.length}`, local.singleOfficeRule.verifiedAddress, generatedAt],
      ...providers.map((p) => [
        `Provider: ${p.displayName}`,
        p.status,
        p.note,
        generatedAt,
      ]),
    ],
  };

  const pagesSheet: ExportSheetDefinition = {
    name: 'Pages_742',
    headers: [
      'Canonical_Path',
      'Locale',
      'Page_Type',
      'District',
      'Practice',
      'Title',
      'H1',
      'Health_Score',
      'Search_Metrics_Status',
      'Word_Count',
      'Indexability',
    ],
    rows: pages.map((p) => [
      p.canonicalPath,
      p.locale,
      p.pageType,
      p.districtSlug ?? '',
      p.practiceSlug ?? '',
      p.title,
      p.h1,
      p.healthScore,
      p.healthBreakdown.searchPerformanceStatus,
      p.wordCount,
      p.indexabilityStatus,
    ]),
  };

  const queriesSheet: ExportSheetDefinition = {
    name: 'Tracked_Queries',
    headers: ['Query_Text', 'Locale', 'District', 'Practice', 'Brand_Class', 'Search_Intent', 'Source', 'Target_Path'],
    rows: queries.map((q) => [
      q.queryText,
      q.locale,
      q.districtSlug ?? '',
      q.practiceSlug ?? '',
      q.brandClass,
      q.searchIntent,
      q.source,
      q.targetPath,
    ]),
  };

  const opportunitiesSheet: ExportSheetDefinition = {
    name: 'Opportunities',
    headers: ['Opportunity_Key', 'Source', 'Type', 'Target_Path', 'Locale', 'Priority_Score', 'Status', 'Query'],
    rows: opportunities.map((o) => [
      o.opportunityKey,
      o.source,
      o.opportunityType,
      o.targetPath,
      o.locale,
      o.priorityScore,
      o.status,
      o.queryText ?? '',
    ]),
  };

  const recommendationsSheet: ExportSheetDefinition = {
    name: 'Recommendations',
    headers: ['Rec_Code', 'Affected_Path', 'Category', 'Priority', 'Compliance_Status', 'Approval_Status', 'Implementation_Status', 'Recommended_Change'],
    rows: recommendations.map((r) => [
      r.recCode,
      r.affectedPath,
      r.category,
      r.priority,
      r.complianceStatus,
      r.approvalStatus,
      r.implementationStatus,
      r.recommendedChange,
    ]),
  };

  const geoSheet: ExportSheetDefinition = {
    name: 'GEO_Benchmarks',
    headers: ['Benchmark_ID', 'Query_Text', 'Locale', 'Category', 'Expected_Path', 'Expected_Advocate', 'AI_Mention_Status', 'SSR_Crawl_Ready'],
    rows: geo.items.slice(0, 500).map((b) => [
      b.id,
      b.query,
      b.locale,
      b.category,
      b.expectedPath,
      b.expectedAdvocate,
      b.aiMentionStatus,
      b.ssrRetrievalReady,
    ]),
  };

  const localSheet: ExportSheetDefinition = {
    name: 'Local_Districts_39',
    headers: ['Type', 'Slug', 'Name_EN', 'Name_MR', 'Assigned_Advocate_EN', 'Assigned_Advocate_MR', 'Indexable', 'Office_PIN_Compliance'],
    rows: [
      ...local.districts.map((d) => [
        'district',
        d.districtSlug,
        d.districtNameEn,
        d.districtNameMr,
        d.assignedAdvocateEn,
        d.assignedAdvocateMr,
        true,
        local.singleOfficeRule.verifiedPin,
      ]),
      ...local.locations.map((l) => [
        'location',
        l.locationSlug,
        l.nameEn,
        l.nameMr,
        l.assignedAdvocateEn,
        l.assignedAdvocateMr,
        l.indexable,
        local.singleOfficeRule.verifiedPin,
      ]),
    ],
  };

  const technicalSheet: ExportSheetDefinition = {
    name: 'Technical_Issues',
    headers: ['Issue_Key', 'Type', 'Severity', 'Status', 'Affected_Path', 'Note'],
    rows:
      technical.issues.length > 0
        ? technical.issues.map((i) => [
            i.issueKey,
            i.issueType,
            i.severity,
            i.status,
            i.affectedPath,
            JSON.stringify(i.evidence),
          ])
        : [['NONE', 'baseline_audit', 'low', 'resolved', '/', 'All 742 canonical pages passed static audit.']],
  };

  const cannibalizationSheet: ExportSheetDefinition = {
    name: 'Cannibalization',
    headers: ['Provider', 'Query_Text', 'Locale', 'Competing_Paths', 'Intent_Overlap', 'Recommended_Action', 'Status'],
    rows:
      cannibalization.length > 0
        ? cannibalization.map((c) => [
            c.providerCode,
            c.queryText,
            c.locale,
            c.competingPaths.join(' | '),
            c.intentOverlapScore,
            c.recommendedAction,
            c.status,
          ])
        : [['google_search_console', 'N/A', 'en', '', 0, 'Awaiting connected GSC/Bing observations.', 'open']],
  };

  switch (scope) {
    case 'pages':
      return [pagesSheet];
    case 'queries':
      return [queriesSheet, cannibalizationSheet];
    case 'opportunities':
      return [opportunitiesSheet, recommendationsSheet];
    case 'recommendations':
      return [recommendationsSheet];
    case 'geo':
      return [geoSheet];
    case 'local':
      return [localSheet];
    case 'technical':
      return [technicalSheet];
    case 'growth': {
      const diffs = buildBaselineGrowthDiffCatalog();
      const sources = buildVerifiedStatutorySourceLedger();
      const links = generateInternalLinkRecommendations(50);
      const impact = diffs.map((d) => evaluatePostPublicationImpact({ diff: d, windowDays: 28 }));
      return [
        {
          name: 'Growth_Diffs_11State',
          headers: ['Diff_Code', 'Canonical_Path', 'Locale', 'Field', 'Score_100', 'State', 'Before', 'After'],
          rows: diffs.map((d) => [
            d.diffCode,
            d.canonicalPath,
            d.locale,
            d.targetField,
            d.opportunityScore,
            d.workflowState,
            d.beforeContent,
            d.afterContent,
          ]),
        },
        {
          name: 'Source_Ledger',
          headers: ['Canonical_Path', 'Source_Title', 'Source_URL', 'Tier', 'Status'],
          rows: sources.map((s) => [s.canonicalPath, s.sourceTitle, s.sourceUrl, s.authorityTier, s.status]),
        },
        {
          name: 'Internal_Links',
          headers: ['Source_Path', 'Target_Path', 'Locale', 'Anchor_Text', 'Priority_Score', 'Status'],
          rows: links.map((l) => [l.sourcePath, l.targetPath, l.locale, l.anchorText, l.priorityScore, l.status]),
        },
        {
          name: 'Impact_Tracker',
          headers: ['Diff_Code', 'Canonical_Path', 'Window_Days', 'Measurement_Status', 'Outcome', 'Notes'],
          rows: impact.map((m) => [m.diffCode, m.canonicalPath, m.windowDays, m.measurementStatus, m.learningOutcome, m.notes]),
        },
      ];
    }
    case 'authority': {
      const graph = buildCanonicalAuthorityEntityGraph();
      const napSources = getBaselineNapListingsAndSources();
      const actions = buildBaselineExternalActionsQueue();
      return [
        {
          name: 'Entity_Graph',
          headers: ['Node_Key', 'Type', 'Label_EN', 'Label_MR', 'Canonical_URL', 'Verified_At'],
          rows: graph.nodes.map((n) => [
            n.nodeKey,
            n.nodeType,
            n.labelEn,
            n.labelMr,
            n.canonicalUrl,
            n.verifiedAt,
          ]),
        },
        {
          name: 'NAP_Listings_424306',
          headers: ['Directory', 'Listing_URL', 'Observed_PIN', 'Branch_Claim', 'Status', 'Last_Checked', 'Notes'],
          rows: napSources.baselineNap.map((n) => [
            n.directoryName,
            n.listingUrl,
            n.observedPin ?? '',
            n.claimsExternalBranch,
            n.discrepancyStatus,
            n.lastCheckedAt,
            n.discrepancyNotes,
          ]),
        },
        {
          name: 'Official_Sources',
          headers: ['Source_Name', 'URL', 'Category', 'Topic', 'Jurisdiction', 'Last_Verified', 'Notice'],
          rows: napSources.officialSources.map((s) => [
            s.sourceName,
            s.sourceUrl,
            s.category,
            s.topic,
            s.jurisdiction,
            s.lastVerifiedAt,
            s.nonEndorsementNotice,
          ]),
        },
        {
          name: 'Reputation_Risks',
          headers: ['Risk_Key', 'Classification', 'Severity', 'Verification_Status', 'Detected_At', 'Description'],
          rows: napSources.reputationObservations.map((r) => [
            r.riskKey,
            r.classification,
            r.severity,
            r.verificationStatus,
            r.detectedAt,
            r.description,
          ]),
        },
        {
          name: 'External_Review_Actions',
          headers: ['Action_Code', 'Type', 'Platform', 'Compliance', 'State', 'Before', 'After'],
          rows: actions.map((a) => [
            a.actionCode,
            a.actionType,
            a.platformOrUrl,
            a.complianceStatus,
            a.workflowState,
            a.beforeValue,
            a.afterValue,
          ]),
        },
      ];
    }
    case 'all':
    default:
      return [
        summarySheet,
        pagesSheet,
        queriesSheet,
        opportunitiesSheet,
        recommendationsSheet,
        geoSheet,
        localSheet,
        technicalSheet,
        cannibalizationSheet,
      ];
  }
}

export async function generateSeoCommandCenterExport(params: {
  format: SeoExportFormat;
  scope: SeoExportScope;
}): Promise<{
  buffer: Buffer;
  contentType: string;
  filename: string;
}> {
  const sheets = await buildSeoCommandCenterExportSheets(params.scope);
  const stamp = new Date().toISOString().slice(0, 10);

  if (params.format === 'csv') {
    const targetSheet =
      params.scope === 'all' && sheets.length > 1 ? sheets[1] : sheets[0];
    return {
      buffer: buildCsvBuffer(targetSheet),
      contentType: 'text/csv; charset=utf-8',
      filename: `shirsath-seo-${params.scope}-${stamp}.csv`,
    };
  }

  return {
    buffer: buildXlsxBuffer(sheets),
    contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    filename: `shirsath-seo-${params.scope}-${stamp}.xlsx`,
  };
}
