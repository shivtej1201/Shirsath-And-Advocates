import fs from 'node:fs';
import path from 'node:path';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import nextConfig from '@/next.config';
import {
  sanitizeAnalyticsParams,
  trackAnalyticsEvent,
  trackContactInteraction,
} from '@/lib/analytics';

vi.mock('next/script', () => ({
  default: ({
    id,
    src,
    strategy,
    children,
  }: {
    id?: string;
    src?: string;
    strategy?: string;
    children?: React.ReactNode;
  }) =>
    React.createElement(
      'script',
      { id, src, 'data-strategy': strategy },
      children
    ),
}));

import {
  GoogleTagManager,
  getConfiguredGtmId,
} from '@/components/analytics/GoogleTagManager';

function collectAppTsxFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectAppTsxFiles(full, acc);
    } else if (/\.tsx$/.test(entry.name)) {
      acc.push(full);
    }
  }
  return acc;
}

describe('Google Tag Manager integration & PII/CSP protections', () => {
  const originalEnv = { ...process.env };
  const originalWindow = globalThis.window;
  const originalDocument = globalThis.document;

  afterEach(() => {
    process.env = { ...originalEnv };
    if (originalWindow === undefined) {
      // @ts-expect-error restore missing DOM global in node environment
      delete globalThis.window;
    } else {
      globalThis.window = originalWindow;
    }
    if (originalDocument === undefined) {
      // @ts-expect-error restore missing DOM global in node environment
      delete globalThis.document;
    } else {
      globalThis.document = originalDocument;
    }
    vi.restoreAllMocks();
  });

  it('documents NEXT_PUBLIC_GTM_ID in .env.example and validates GTM container format', () => {
    const envExample = fs.readFileSync(path.join(process.cwd(), '.env.example'), 'utf8');
    expect(envExample).toMatch(/^NEXT_PUBLIC_GTM_ID=GTM-PB95HD25$/m);

    process.env.NEXT_PUBLIC_GTM_ID = 'GTM-PB95HD25';
    expect(getConfiguredGtmId()).toBe('GTM-PB95HD25');

    process.env.NEXT_PUBLIC_GTM_ID = 'javascript:alert(1)';
    expect(getConfiguredGtmId()).toBeUndefined();

    delete process.env.NEXT_PUBLIC_GTM_ID;
    expect(getConfiguredGtmId()).toBeUndefined();
  });

  it('renders nothing when GTM ID is absent or invalid', () => {
    delete process.env.NEXT_PUBLIC_GTM_ID;
    expect(renderToStaticMarkup(React.createElement(GoogleTagManager))).toBe('');
    expect(
      renderToStaticMarkup(React.createElement(GoogleTagManager, { gtmId: '' }))
    ).toBe('');
    expect(
      renderToStaticMarkup(
        React.createElement(GoogleTagManager, { gtmId: '<script>alert(1)</script>' })
      )
    ).toBe('');
  });

  it('renders single GTM initialization and gtm.js script with afterInteractive strategy when configured', () => {
    const html = renderToStaticMarkup(
      React.createElement(GoogleTagManager, { gtmId: 'GTM-PB95HD25' })
    );

    expect(html).toContain('id="google-tag-manager-init"');
    expect(html).toContain('id="google-tag-manager"');
    expect(html).toContain('data-strategy="afterInteractive"');
    expect(html).toContain('https://www.googletagmanager.com/gtm.js?id=GTM-PB95HD25');
    expect(html).toContain("event: 'gtm.js'");
    expect(html).not.toContain("gtag('js'");
  });

  it('mounts <GoogleTagManager /> strictly once across app/ and suppresses duplicate GA script', () => {
    const appFiles = collectAppTsxFiles(path.join(process.cwd(), 'app'));
    const gtmMounts = appFiles.filter((file) =>
      fs.readFileSync(file, 'utf8').includes('<GoogleTagManager')
    );

    expect(gtmMounts.map((f) => path.relative(process.cwd(), f).replace(/\\/g, '/'))).toEqual([
      'app/[locale]/layout.tsx',
    ]);

    const layoutSrc = fs.readFileSync(
      path.join(process.cwd(), 'app', '[locale]', 'layout.tsx'),
      'utf8'
    );
    expect(layoutSrc).toContain('const standaloneGaId = gtmId ? undefined');
  });

  it('pushes non-PII interaction events to dataLayer and blocks PII fields or formatted contact values', () => {
    const scrubbed = sanitizeAnalyticsParams({
      name: 'Nikhil Joshi',
      email: 'nikhil@example.com',
      phone: '+91 98220 11223',
      mobile: '9822011223',
      message: 'Confidential facts',
      case_details: 'Matter summary',
      consent_evidence: 'consent-uuid',
      unsafe_note: 'Reach me at visitor@example.org',
      unsafe_phone: '+91 98230 12345',
      locale: 'en',
      preferred_language: 'mr',
    });

    expect(scrubbed).toEqual({
      locale: 'en',
      preferred_language: 'mr',
    });

    const dataLayer: Array<Record<string, unknown>> = [];
    // @ts-expect-error minimal test window stub
    globalThis.window = {
      dataLayer,
      location: { pathname: '/practice/civil-law' } as Location,
    };
    // @ts-expect-error minimal test document stub
    globalThis.document = {
      documentElement: { lang: 'en-IN' } as HTMLElement,
    };

    trackContactInteraction('whatsapp_click');
    trackAnalyticsEvent('contact_form_submit', {
      locale: 'mr',
      email: 'leaked@example.com',
      message: 'should not be pushed',
    });

    expect(dataLayer).toEqual([
      {
        event: 'contact_interaction',
        interaction_type: 'whatsapp_click',
        page_path: '/practice/civil-law',
        language: 'en-IN',
      },
      {
        event: 'contact_form_submit',
        locale: 'mr',
      },
    ]);
  });

  it('allows GTM origins in CSP when configured without adding unsafe-eval in production', async () => {
    const headerRules = await nextConfig.headers?.();
    const globalRule = headerRules?.find((r) => r.source === '/(.*)');
    const csp = globalRule?.headers.find(
      (h) => h.key.toLowerCase() === 'content-security-policy'
    )?.value;

    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    if (process.env.NODE_ENV !== 'development') {
      expect(csp).not.toContain('unsafe-eval');
    }
    if (process.env.NEXT_PUBLIC_GTM_ID) {
      expect(csp).toContain('https://www.googletagmanager.com');
    }
  });
});
