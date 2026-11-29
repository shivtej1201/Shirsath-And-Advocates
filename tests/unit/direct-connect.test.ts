import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { getContactChannels } from '@/lib/contact-directory';
import { HeaderContactControls } from '@/components/layout/HeaderContactControls';
import { buildContextualWhatsAppHref } from '@/lib/whatsapp';

describe('Header Phone & WhatsApp channel resolution and rendering safety', () => {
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

  it('renders HeaderContactControls with accessible labels and contextual WhatsApp hrefs', () => {
    const en = getContent('en');
    const mr = getContent('mr');

    const enHtml = renderToStaticMarkup(
      createElement(HeaderContactControls, {
        locale: 'en',
        phoneHref: 'tel:+917887512383',
        whatsappBaseHref: 'https://wa.me/917887512383',
        callAriaLabel: en.brand.callAriaLabel,
        whatsappAriaLabel: en.brand.whatsappAriaLabel,
      })
    );
    expect(enHtml).toContain('href="tel:+917887512383"');
    expect(enHtml).toContain('aria-label="Call Shirsath &amp; Associates"');
    expect(enHtml).toContain('https://wa.me/917887512383?text=');
    expect(enHtml).toContain('aria-label="WhatsApp Shirsath &amp; Associates"');
    expect(enHtml).not.toContain('Direct Connect');
    expect(enHtml).not.toContain('mailto:');

    const mrHtml = renderToStaticMarkup(
      createElement(HeaderContactControls, {
        locale: 'mr',
        phoneHref: 'tel:+917887512383',
        whatsappBaseHref: 'https://wa.me/917887512383',
        callAriaLabel: mr.brand.callAriaLabel,
        whatsappAriaLabel: mr.brand.whatsappAriaLabel,
      })
    );
    expect(mrHtml).toContain('href="tel:+917887512383"');
    expect(mrHtml).toContain('https://wa.me/917887512383?text=');

    const areasWaHref = buildContextualWhatsAppHref({
      baseHref: 'https://wa.me/917887512383',
      locale: 'en',
      pathname: '/areas-served/pune/pune/',
    });
    expect(decodeURIComponent(areasWaHref)).toContain('Pune');
  });
});
