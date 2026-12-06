import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import {
  decryptCredentialPayload,
  encryptCredentialPayload,
  SeoCryptoConfigurationError,
  SeoCryptoDecryptionError,
} from '@/lib/seo-intelligence/crypto';
import {
  getRolePermissions,
  resolveAuthorizedAdminRecord,
  verifyCronSecret,
} from '@/lib/seo-intelligence/auth';
import { buildCanonicalSeoPageRecords } from '@/lib/seo-intelligence/page-sync';
import { redactSensitiveString, redactSensitiveValue } from '@/lib/observability/logger';

describe('Command Center Stage 1 — Schema, Crypto, RBAC & 742-Page Sync', () => {
  it('encrypts and decrypts OAuth credentials cleanly using AES-256-GCM across 64-hex, base64, and key rotation', () => {
    const hexKey = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
    const b64Key = Buffer.from('A'.repeat(32), 'utf8').toString('base64');
    const secretPayload = {
      accessToken: 'ya29.test-access-token',
      refreshToken: '1//0gTestRefreshToken',
      expiresAt: '2026-12-07T12:00:00Z',
    };

    const envelope = encryptCredentialPayload(secretPayload, {
      key: hexKey,
      keyVersion: 'v1',
      aad: 'google_search_console',
    });
    expect(envelope.startsWith('v1:')).toBe(true);
    expect(envelope).not.toContain('ya29.');
    expect(envelope).not.toContain('1//0g');

    const decoded = decryptCredentialPayload<typeof secretPayload>(envelope, {
      key: hexKey,
      aad: 'google_search_console',
    });
    expect(decoded.keyVersion).toBe('v1');
    expect(decoded.data).toEqual(secretPayload);

    expect(() =>
      decryptCredentialPayload(envelope, { key: b64Key, aad: 'google_search_console' })
    ).toThrow(SeoCryptoDecryptionError);

    expect(() =>
      decryptCredentialPayload(envelope, { key: hexKey, aad: 'bing_webmaster' })
    ).toThrow(SeoCryptoDecryptionError);

    const parts = envelope.split(':');
    parts[3] = `${parts[3].slice(0, -2)}AA`;
    expect(() =>
      decryptCredentialPayload(parts.join(':'), { key: hexKey, aad: 'google_search_console' })
    ).toThrow(SeoCryptoDecryptionError);

    expect(() =>
      encryptCredentialPayload(secretPayload, { key: 'short' })
    ).toThrow(SeoCryptoConfigurationError);
  });

  it('enforces RBAC allowlist roles, denies inactive/unallowlisted users, and verifies CRON_SECRET safely', () => {
    expect(getRolePermissions('owner').canManageAdminUsers).toBe(true);
    expect(getRolePermissions('admin').canApproveChanges).toBe(true);
    expect(getRolePermissions('admin').canManageAdminUsers).toBe(false);
    expect(getRolePermissions('analyst').canRunWorkers).toBe(true);
    expect(getRolePermissions('analyst').canApproveChanges).toBe(false);
    expect(getRolePermissions('reviewer').canApproveChanges).toBe(true);
    expect(getRolePermissions('reviewer').canRunWorkers).toBe(false);

    const deniedNull = resolveAuthorizedAdminRecord({ record: null });
    expect(deniedNull.ok).toBe(false);

    const deniedInactive = resolveAuthorizedAdminRecord({
      record: {
        id: 'u1',
        auth_user_id: 'a1',
        email: 'admin@example.com',
        display_name: 'Admin',
        role: 'owner',
        active: false,
      },
    });
    expect(deniedInactive.ok).toBe(false);

    const deniedAnalystApprove = resolveAuthorizedAdminRecord({
      record: {
        id: 'u2',
        auth_user_id: 'a2',
        email: 'analyst@example.com',
        display_name: 'Analyst',
        role: 'analyst',
        active: true,
      },
      requiredPermission: 'canApproveChanges',
    });
    expect(deniedAnalystApprove).toMatchObject({ ok: false, status: 403, errorCode: 'INSUFFICIENT_ROLE' });

    const allowedOwner = resolveAuthorizedAdminRecord({
      record: {
        id: 'u3',
        auth_user_id: 'a3',
        email: 'owner@example.com',
        display_name: 'Owner',
        role: 'owner',
        active: true,
      },
      requiredPermission: 'canApproveChanges',
    });
    expect(allowedOwner.ok).toBe(true);

    const validCronReq = new Request('https://example.com/api/seo/cron/daily', {
      headers: { authorization: 'Bearer super-secret-cron-key-123456' },
    });
    const badCronReq = new Request('https://example.com/api/seo/cron/daily', {
      headers: { authorization: 'Bearer wrong-secret' },
    });
    expect(verifyCronSecret(validCronReq, 'super-secret-cron-key-123456')).toBe(true);
    expect(verifyCronSecret(badCronReq, 'super-secret-cron-key-123456')).toBe(false);
    expect(verifyCronSecret(validCronReq, 'too-short')).toBe(false);
  });

  it('builds all 742 canonical EN+MR page records matching sitemap.xml 1-to-1 without fake performance scores', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsath-and-advocates.vercel.app';
    const records = buildCanonicalSeoPageRecords('https://shirsath-and-advocates.vercel.app');
    const sitemapUrls = new Set(sitemap().map((s) => new URL(s.url).pathname));

    expect(records).toHaveLength(742);
    expect(sitemapUrls.size).toBe(742);

    const enRecords = records.filter((r) => r.locale === 'en');
    const mrRecords = records.filter((r) => r.locale === 'mr');
    expect(enRecords).toHaveLength(371);
    expect(mrRecords).toHaveLength(371);

    for (const r of records) {
      expect(r.canonicalPath.startsWith('/en')).toBe(false);
      expect(sitemapUrls.has(r.canonicalPath)).toBe(true);
      expect(r.healthBreakdown.searchPerformance).toBeNull();
      expect(r.healthBreakdown.searchPerformanceStatus).toBe('unavailable');
      expect(r.healthScore).toBeGreaterThanOrEqual(75);
      expect(r.healthScore).toBeLessThanOrEqual(100);
    }
  });

  it('validates Command Center SQL migration isolates PII tables, applies strict RLS, and protects audit logs', () => {
    const sqlPath = path.join(
      process.cwd(),
      'supabase',
      'migrations',
      '202612060001_seo_command_center.sql'
    );
    const sql = fs.readFileSync(sqlPath, 'utf8');

    const expectedTables = [
      'seo_admin_users',
      'seo_search_providers',
      'seo_provider_connections',
      'seo_search_properties',
      'seo_page_inventory',
      'seo_query_registry',
      'seo_page_keyword_mappings',
      'seo_search_query_observations',
      'seo_page_performance_observations',
      'seo_url_inspection_records',
      'seo_ranking_snapshots',
      'seo_technical_issues',
      'seo_cannibalization_groups',
      'seo_content_opportunities',
      'seo_optimization_recommendations',
      'seo_ai_visibility_observations',
      'seo_worker_runs',
      'seo_audit_logs',
    ];
    for (const t of expectedTables) {
      expect(sql).toContain(`public.${t}`);
      expect(sql).toContain(`'${t}'`);
    }

    expect(sql).not.toMatch(/REFERENCES\s+public\.(?:clients|enquiries|consent_events)/i);
    expect(sql).toContain('ENABLE ROW LEVEL SECURITY');
    expect(sql).toContain('REVOKE ALL ON TABLE');
    expect(sql).toContain('trg_seo_audit_logs_immutable');

    expect(redactSensitiveString('Token ya29.abc_123 and 1//0g_xyz')).not.toContain('ya29.');
    expect(
      redactSensitiveValue({ access_token: 'secret', ok: true, count: 4 })
    ).toEqual({ access_token: '[REDACTED]', ok: true, count: 4 });
  });
});
