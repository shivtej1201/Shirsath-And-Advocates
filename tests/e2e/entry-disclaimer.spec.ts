import { expect, test } from '@playwright/test';

test.describe('Entry Disclaimer Modal Compliance & Accessibility', () => {
  test('First visit displays accessible notice in EN, validates checkbox, persists on reload, and unlocks site', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop full EN acceptance lifecycle tested in desktop project');

    await page.goto('/en/');

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await expect(dialog).toHaveAttribute('aria-labelledby', 'entry-disclaimer-title');
    await expect(dialog).toHaveAttribute('aria-describedby', 'entry-disclaimer-desc');
    await expect(page.locator('#site-shell')).toHaveAttribute('inert', '');

    const checkbox = page.getByLabel(/I have read and understood this notice/);
    await expect(checkbox).toBeFocused();

    const proceedButton = page.getByRole('button', { name: 'I Understand & Proceed' });
    await proceedButton.click();
    await expect(dialog.getByRole('alert')).toBeVisible();
    await expect(dialog).toBeVisible();

    await checkbox.check();
    await proceedButton.click();

    await expect(dialog).toBeHidden();
    await expect(page.locator('#site-shell')).not.toHaveAttribute('inert', '');

    const storedValue = await page.evaluate(() =>
      window.localStorage.getItem('shirsath_disclaimer_ack_v1')
    );
    expect(storedValue).toBe('accepted');

    await page.reload();
    await expect(page.getByRole('dialog')).toBeHidden();
  });

  test('Outdated version token does not suppress current disclaimer version', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Versioning check runs once on desktop project');

    await page.addInitScript(() => {
      window.localStorage.clear();
      window.localStorage.setItem('shirsath_disclaimer_ack_v0', 'accepted');
    });

    await page.goto('/en/');
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('Keyboard focus remains trapped inside modal, Escape triggers decline view, and Reopen restores focus', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Keyboard trap and Escape flow tested on desktop project');

    await page.goto('/en/');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    for (let i = 0; i < 6; i += 1) {
      await page.keyboard.press('Tab');
      const focusInside = await dialog.evaluate((node) => node.contains(document.activeElement));
      expect(focusInside, `Tab stop ${i + 1} remains inside dialog`).toBe(true);
    }

    await page.keyboard.press('Shift+Tab');
    const shiftTabInside = await dialog.evaluate((node) => node.contains(document.activeElement));
    expect(shiftTabInside).toBe(true);

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    const declinedHeading = page.getByRole('heading', { name: 'Access Declined' });
    await expect(declinedHeading).toBeVisible();
    await expect(page.locator('#site-shell')).toHaveAttribute('inert', '');

    const reopenButton = page.getByRole('button', { name: 'Review Professional Notice' });
    await expect(reopenButton).toBeFocused();
    await reopenButton.click();

    await expect(dialog).toBeVisible();
    await expect(page.getByLabel(/I have read and understood this notice/)).toBeFocused();
  });

  test('Full Declaration link is readable prior to acknowledgement without bypassing gate on home return', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Declaration modal bypass check runs once on desktop');

    await page.goto('/en/');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    await dialog.getByRole('link', { name: 'Read full declaration' }).click();
    await expect(page).toHaveURL(/\/en\/declaration\/$/);
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page.locator('h1')).toContainText('Professional Declaration');

    await page.getByRole('link', { name: 'Return to Home' }).click();
    await expect(page).toHaveURL(/\/en\/$/);
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('Marathi popup and mobile 320px/390px viewports render cleanly with >=44px controls and zero overflow', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'Mobile disclaimer viewport tests run in mobile project');

    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 740 });
      for (const path of ['/en/', '/mr/']) {
        await page.goto(path);
        const dialog = page.getByRole('dialog');
        await expect(dialog).toBeVisible();

        const hasOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(hasOverflow, `No horizontal overflow at ${width}px on ${path}`).toBe(false);

        const metrics = await dialog.evaluate((node) => {
          const rect = node.getBoundingClientRect();
          const controls = Array.from(
            node.querySelectorAll<HTMLElement>('a[href], button, label[for]')
          ).map((el) => {
            const c = el.getBoundingClientRect();
            return {
              text: (el.textContent || '').trim().slice(0, 28),
              width: Math.round(c.width),
              height: Math.round(c.height),
            };
          });
          return {
            dialogWidth: rect.width,
            viewportWidth: window.innerWidth,
            controls,
          };
        });

        expect(metrics.dialogWidth).toBeLessThanOrEqual(metrics.viewportWidth);
        for (const control of metrics.controls) {
          expect(
            Math.min(control.width, control.height),
            `Touch target "${control.text}" >=44px at ${width}px (${path})`
          ).toBeGreaterThanOrEqual(43.5);
        }
      }
    }
  });

  test('Decline & Exit button displays neutral exit view in Marathi and respects reduced motion', async ({
    browser,
    isMobile,
  }) => {
    test.skip(isMobile, 'Run reduced-motion and Marathi decline test on desktop');

    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();

    await page.goto('/mr/');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('माहितीपर सूचना आणि व्यावसायिक घोषणा');

    const animDuration = await dialog.evaluate((node) => getComputedStyle(node).animationDuration);
    expect(['0s', '0.01ms', '1e-05s'].includes(animDuration)).toBe(true);

    await dialog.getByRole('button', { name: 'नाकारून बाहेर पडा' }).click();
    await expect(page.getByRole('heading', { name: 'प्रवेश नाकारला आहे' })).toBeVisible();

    await context.close();
  });
});
