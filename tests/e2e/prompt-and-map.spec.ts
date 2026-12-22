// The delayed WhatsApp prompt and the click-to-load campus map.
import { expect, test as base } from '@playwright/test';
import { site, test, waText } from './helpers.ts';

base.describe('WhatsApp prompt', () => {
  base('slides up after a few seconds without taking focus, and closes with Escape', async ({ page }) => {
    await page.clock.install();
    await page.goto('/programs');
    const prompt = page.getByRole('dialog', { name: 'Questions? Chat with us on WhatsApp' });
    await expect(prompt).toBeHidden();
    await page.clock.runFor(4000);
    await expect(prompt).toBeHidden();
    await page.clock.runFor(4000);
    await expect(prompt).toBeVisible();
    await expect(prompt).not.toContainText('undefined');
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
    expect(waText(await prompt.getByRole('link', { name: /Chat on WhatsApp/ }).getAttribute('href'))).toBe(
      'Hello IPEL, I have a question about your institute.',
    );
    await page.keyboard.press('Escape');
    await expect(prompt).toBeHidden();
  });

  base('shows once per visit', async ({ page }) => {
    await page.clock.install();
    await page.goto('/');
    await page.clock.runFor(8000);
    const prompt = page.getByRole('dialog');
    await expect(prompt).toBeVisible();
    await prompt.getByRole('button', { name: 'Not now' }).click();
    await expect(prompt).toBeHidden();
    await page.goto('/about');
    await page.clock.runFor(10000);
    await expect(page.getByRole('dialog')).toBeHidden();
  });

  base('names the course on a course page', async ({ page }) => {
    await page.clock.install();
    await page.goto('/programs/tie-dye-and-batik');
    await page.clock.runFor(8000);
    const prompt = page.getByRole('dialog', { name: 'Ready to ask about this course?' });
    await expect(prompt).toBeVisible();
    expect(waText(await prompt.getByRole('link', { name: /Chat on WhatsApp/ }).getAttribute('href'))).toContain(
      "I'm interested in Tie-Dye & Batik.",
    );
  });

  base('stays away once the visitor has opened WhatsApp, and on the salon page', async ({ page, context }) => {
    await page.clock.install();
    await page.goto('/programs/makeup');
    const popup = context.waitForEvent('page');
    await page.getByRole('link', { name: /Ask About This Course/ }).click();
    await (await popup).close().catch(() => {});
    await page.clock.runFor(10000);
    await expect(page.getByRole('dialog')).toBeHidden();

    const fresh = await context.newPage();
    await fresh.clock.install();
    await fresh.goto('/beauty-salon');
    await fresh.clock.runFor(10000);
    await expect(fresh.locator('[data-nudge]')).toHaveCount(0);
  });
});

test.describe('campus map', () => {
  test('loads Google Maps only when asked', async ({ page }) => {
    await page.goto('/about');
    await expect(page.locator('iframe')).toHaveCount(0);
    await page.getByRole('button', { name: 'Show map' }).click();
    const frame = page.locator('[data-map] iframe');
    await expect(frame).toHaveAttribute('src', /^https:\/\/maps\.google\.com\/maps\?q=72nd%20Boulevard/);
    await expect(frame).toHaveAttribute('title', /^Map of /);
    await expect(page.getByRole('link', { name: 'Open in Google Maps' })).toHaveAttribute(
      'href',
      /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=/,
    );
  });

  test('every enquiry number is a tap-to-call link in the footer', async ({ page }) => {
    await page.goto('/');
    const footer = page.locator('footer');
    for (const phone of [{ display: site.phoneDisplay, international: site.phoneInternational }, ...site.otherPhones]) {
      await expect(footer.getByRole('link', { name: `Call ${phone.display}` })).toHaveAttribute(
        'href',
        `tel:${phone.international}`,
      );
    }
  });
});

test.describe('with JavaScript off', () => {
  test.use({ javaScriptEnabled: false });
  test('no prompt, and the map link still works', async ({ page }) => {
    await page.goto('/about');
    await expect(page.locator('[data-nudge]')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Show map' })).toBeHidden();
    await expect(page.getByRole('link', { name: 'Open in Google Maps' })).toBeVisible();
  });
});
