import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildCsvBuffer,
  buildXlsxBuffer,
  generateSeoCommandCenterExport,
  neutralizeSpreadsheetString,
} from '@/lib/seo-intelligence/exports';

describe('Command Center Stage 10A — Native CSV & Multi-Sheet OOXML XLSX Exports', () => {
  it('neutralizes formula injection payloads while keeping normal Marathi text and numeric values intact', () => {
    expect(neutralizeSpreadsheetString('=CMD("calc")')).toBe('\'=CMD("calc")');
    expect(neutralizeSpreadsheetString('+1+1')).toBe("'+1+1");
    expect(neutralizeSpreadsheetString('-2+3')).toBe("'-2+3");
    expect(neutralizeSpreadsheetString('@SUM(A1:A2)')).toBe("'@SUM(A1:A2)");
    expect(neutralizeSpreadsheetString('\t=HYPERLINK()')).toBe("'\t=HYPERLINK()");
    expect(neutralizeSpreadsheetString('शिरसाठ अँड असोसिएट्स')).toBe('शिरसाठ अँड असोसिएट्स');

    const csv = buildCsvBuffer({
      name: 'FormulaCheck',
      headers: ['Title', 'Metric', 'Delta'],
      rows: [
        ['=CMD("pwn")', 100, -12.5],
        ['पिंपळनेर कायदा सल्ला केंद्र, साक्री', 742, 0.85],
      ],
    });

    // Starts with UTF-8 BOM
    expect(csv.subarray(0, 3).equals(Buffer.from([0xef, 0xbb, 0xbf]))).toBe(true);
    const decoded = csv.toString('utf8');
    expect(decoded).toContain('\'=CMD(""pwn"")');
    expect(decoded).toContain('"-12.5"'.replace(/"/g, '') ? '-12.5' : '-12.5');
    expect(decoded).toContain('"पिंपळनेर कायदा सल्ला केंद्र, साक्री"');
  });

  it('builds a multi-sheet OOXML .xlsx workbook with string, numeric, date, boolean, and Marathi Unicode cells verifiable by openpyxl 3.1.5', () => {
    const testDate = new Date(Date.UTC(2026, 11, 7));
    const buffer = buildXlsxBuffer([
      {
        name: 'Summary',
        headers: ['Metric', 'Value', 'Active', 'Observed_Date', 'Untrusted_Input'],
        rows: [
          ['742 Pages EN+MR', 742, true, testDate, '=SUM(1,2)'],
          ['मराठी स्थानिक कव्हरेज (पिंपळनेर ४२४३०६)', -3.5, false, testDate, 'Safe Note'],
        ],
      },
      {
        name: 'Marathi_Districts',
        headers: ['District_EN', 'District_MR', 'Locations'],
        rows: [
          ['Dhule', 'धुळे जिल्हा', 12],
          ['Nandurbar', 'नंदुरबार जिल्हा', 9],
        ],
      },
    ]);

    // ZIP magic bytes PK\x03\x04
    expect(buffer.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]))).toBe(true);

    const pythonPath = 'C:\\Python313\\python.exe';
    if (fs.existsSync(pythonPath)) {
      const tmpXlsx = path.join(os.tmpdir(), `shirsath-test-${Date.now()}.xlsx`);
      fs.writeFileSync(tmpXlsx, buffer);
      try {
        const inspectPy = [
          'import json, openpyxl',
          `wb = openpyxl.load_workbook(r"${tmpXlsx}", data_only=False)`,
          'summary = wb["Summary"]',
          'marathi = wb["Marathi_Districts"]',
          'out = {',
          '  "sheetnames": wb.sheetnames,',
          '  "a2": summary["A2"].value,',
          '  "b2": summary["B2"].value,',
          '  "c2": summary["C2"].value,',
          '  "d2_iso": str(summary["D2"].value)[:10],',
          '  "e2": summary["E2"].value,',
          '  "a3": summary["A3"].value,',
          '  "b3": summary["B3"].value,',
          '  "m_b2": marathi["B2"].value,',
          '}',
          'print(json.dumps(out, ensure_ascii=False))',
        ].join('\n');

        const rawJson = execFileSync(pythonPath, ['-c', inspectPy], { encoding: 'utf8' });
        const parsed = JSON.parse(rawJson) as {
          sheetnames: string[];
          a2: string;
          b2: number;
          c2: boolean;
          d2_iso: string;
          e2: string;
          a3: string;
          b3: number;
          m_b2: string;
        };

        expect(parsed.sheetnames).toEqual(['Summary', 'Marathi_Districts']);
        expect(parsed.a2).toBe('742 Pages EN+MR');
        expect(parsed.b2).toBe(742);
        expect(parsed.c2).toBe(true);
        expect(parsed.d2_iso).toBe('2026-12-07');
        expect(parsed.e2).toBe("'=SUM(1,2)");
        expect(parsed.a3).toBe('मराठी स्थानिक कव्हरेज (पिंपळनेर ४२४३०६)');
        expect(parsed.b3).toBe(-3.5);
        expect(parsed.m_b2).toBe('धुळे जिल्हा');
      } finally {
        fs.rmSync(tmpXlsx, { force: true });
      }
    }
  });

  it('generates the full 742-page multi-sheet Command Center export cleanly', async () => {
    const result = await generateSeoCommandCenterExport({ format: 'xlsx', scope: 'all' });
    expect(result.filename.endsWith('.xlsx')).toBe(true);
    expect(result.buffer.byteLength).toBeGreaterThan(15_000);

    const csvResult = await generateSeoCommandCenterExport({ format: 'csv', scope: 'pages' });
    expect(csvResult.filename.endsWith('.csv')).toBe(true);
    const lines = csvResult.buffer.toString('utf8').trimEnd().split('\r\n');
    expect(lines.length).toBe(743); // 1 header + 742 canonical EN+MR pages
  });
});
