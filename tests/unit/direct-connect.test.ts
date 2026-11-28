import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import {
  getContactChannels,
  getDirectConnectConfig,
} from '@/lib/contact-directory';
import { DirectConnectMenu } from '@/components/contact/DirectConnectMenu';

describe('Direct Connect channel resolution and rendering safety', () => {
  it('disables WhatsApp and Email cleanly when environment particulars are unset', () => {
    const config = getDirectConnectConfig('en', {
      phone: null,
      email: null,
      whatsappNumber: null,
    });

    expect(config.whatsapp).toEqual({
      enabled: false,
      number: null,
      href: null,
    });
    expect(config.email).toEqual({
      enabled: false,
      address: null,
      href: null,
    });
  });

  it('never derives a WhatsApp number from a general office voice number', () => {
    const channels = getContactChannels('en', {
      phone: '+91 98230 12345',
      whatsappNumber: null,
      email: null,
    });

    expect(channels.hasVerifiedPhone).toBe(true);
    expect(channels.phoneHref).toBe('tel:+919823012345');
    expect(channels.whatsapp.enabled).toBe(false);
    expect(channels.whatsapp.number).toBeNull();
    expect(channels.whatsapp.href).toBeNull();
  });

  it('rejects placeholder values and formats verified WhatsApp and Email links accurately', () => {
    const rejected = getDirectConnectConfig('en', {
      whatsappNumber: '0000000000',
      email: 'pending@example.com',
    });
    expect(rejected.whatsapp.enabled).toBe(false);
    expect(rejected.whatsapp.href).toBeNull();
    expect(rejected.email.enabled).toBe(false);
    expect(rejected.email.href).toBeNull();

    const approved = getDirectConnectConfig('en', {
      whatsappNumber: '+91 98230 12345',
      email: 'office@shirsathadvocates.in',
    });
    expect(approved.whatsapp).toEqual({
      enabled: true,
      number: '919823012345',
      href: 'https://wa.me/919823012345',
    });
    expect(approved.email).toEqual({
      enabled: true,
      address: 'office@shirsathadvocates.in',
      href: 'mailto:office@shirsathadvocates.in',
    });
  });

  it('renders WhatsApp and Email menu actions strictly only when their respective verified channels exist', () => {
    const en = getContent('en');

    const unconfiguredHtml = renderToStaticMarkup(
      createElement(DirectConnectMenu, {
        locale: 'en',
        copy: en.directConnect,
        config: getDirectConnectConfig('en', { whatsappNumber: null, email: null }),
        onClose: () => {},
      })
    );
    expect(unconfiguredHtml).not.toContain('href=');
    expect(unconfiguredHtml).not.toContain('wa.me');
    expect(unconfiguredHtml).not.toContain('mailto:');
    expect(unconfiguredHtml).toContain(en.directConnect.channelsPendingNote);
    expect(unconfiguredHtml).toContain('advocate-client relationship');

    const whatsappOnlyHtml = renderToStaticMarkup(
      createElement(DirectConnectMenu, {
        locale: 'en',
        copy: en.directConnect,
        config: getDirectConnectConfig('en', { whatsappNumber: '+91 98230 12345', email: null }),
        onClose: () => {},
      })
    );
    expect(whatsappOnlyHtml).toContain('https://wa.me/919823012345');
    expect(whatsappOnlyHtml).toContain('WhatsApp');
    expect(whatsappOnlyHtml).not.toContain('mailto:');

    const emailOnlyHtml = renderToStaticMarkup(
      createElement(DirectConnectMenu, {
        locale: 'en',
        copy: en.directConnect,
        config: getDirectConnectConfig('en', {
          whatsappNumber: null,
          email: 'office@shirsathadvocates.in',
        }),
        onClose: () => {},
      })
    );
    expect(emailOnlyHtml).toContain('mailto:office@shirsathadvocates.in');
    expect(emailOnlyHtml).toContain('aria-label="Email Shirsath &amp; Associates"');
    expect(emailOnlyHtml).not.toContain('wa.me');

    const bothConfiguredHtml = renderToStaticMarkup(
      createElement(DirectConnectMenu, {
        locale: 'en',
        copy: en.directConnect,
        config: getDirectConnectConfig('en', {
          whatsappNumber: '+91 98230 12345',
          email: 'office@shirsathadvocates.in',
        }),
        onClose: () => {},
      })
    );
    expect(bothConfiguredHtml).toContain('https://wa.me/919823012345');
    expect(bothConfiguredHtml).toContain('mailto:office@shirsathadvocates.in');
    expect(bothConfiguredHtml).toContain('role="menu"');
    expect(bothConfiguredHtml).toContain('role="menuitem"');
    expect(bothConfiguredHtml).not.toContain(en.directConnect.channelsPendingNote);
  });
});
