import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { getContactChannels } from '@/lib/contact-directory';
import { FloatingContact } from '@/components/contact/FloatingContact';
import { Header } from '@/components/layout/Header';
import { buildContextualWhatsAppHref } from '@/lib/whatsapp';

describe('Floating WhatsApp Control, Header Cleanup & Channel Resolution Safety', () => {
  it('resolves tel:+917887512383 and wa.me/917887512383 cleanly while supporting overrides', () => {
    const channels = getContactChannels('en');
    expect(channels.hasVerifiedPhone).toBe(true);
    expect(channels.phoneHref).toBe('tel:+917887512383');
    expect(channels.whatsapp.enabled).toBe(true);
    expect(channels.whatsapp.href).toBe('https://wa.me/917887512383');

    const emptyChannels = getContactChannels('en', {
      phone: null,
      email: null,
      whatsappNumber: null,
    });
    expect(emptyChannels.phoneHref).toBeNull();
    expect(emptyChannels.whatsapp.enabled).toBe(false);
    expect(emptyChannels.whatsapp.href).toBeNull();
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

  it('renders Header without phone or WhatsApp controls and renders FloatingContact with contextual WhatsApp hrefs', () => {
    const en = getContent('en');
    const mr = getContent('mr');

    const headerHtml = renderToStaticMarkup(createElement(Header, { content: en }));
    expect(headerHtml).not.toContain('tel:+917887512383');
    expect(headerHtml).not.toContain('wa.me');
    expect(headerHtml).not.toContain('data-header-contact');
    expect(headerHtml).not.toContain('Direct Connect');
    expect(headerHtml).toContain('aria-label="Shirsath &amp; Associates"');
    expect(headerHtml).toContain('shirsath-associates-logo');
    expect(headerHtml.match(/data-language-switcher=/g)).toHaveLength(1);

    const enFloating = renderToStaticMarkup(
      createElement(FloatingContact, {
        locale: 'en',
        whatsappBaseHref: 'https://wa.me/917887512383',
        whatsappAriaLabel: en.brand.whatsappAriaLabel,
      })
    );
    expect(enFloating).toContain('data-floating-whatsapp="true"');
    expect(enFloating).toContain('https://wa.me/917887512383?text=');
    expect(enFloating).toContain('aria-label="WhatsApp Shirsath &amp; Associates"');
    expect(enFloating).not.toContain('Direct Connect');
    expect(enFloating).not.toContain('tel:');
    expect(enFloating).not.toContain('mailto:');

    const mrFloating = renderToStaticMarkup(
      createElement(FloatingContact, {
        locale: 'mr',
        whatsappBaseHref: 'https://wa.me/917887512383',
        whatsappAriaLabel: mr.brand.whatsappAriaLabel,
      })
    );
    expect(mrFloating).toContain('data-floating-whatsapp="true"');
    expect(mrFloating).toContain('https://wa.me/917887512383?text=');

    const areasWaHref = buildContextualWhatsAppHref({
      baseHref: 'https://wa.me/917887512383',
      locale: 'en',
      pathname: '/areas-served/pune/pune/',
    });
    expect(decodeURIComponent(areasWaHref)).toContain('Pune');
  });
});
