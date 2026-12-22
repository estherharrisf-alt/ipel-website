// The four visitor journeys, by touch and by keyboard.
import { expect, site, test, waText } from './helpers.ts';

test.describe('1. Find a course and ask on WhatsApp', () => {
  test('from Home to a named course message', async ({ page, isMobile }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /Fashion & Textiles/ }).click();
    await expect(page).toHaveURL(/\/programs#fashion-and-textiles$/);
    await page.getByRole('link', { name: 'Tie-Dye & Batik' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tie-Dye & Batik');

    const cta = page.getByRole('link', { name: /Ask About This Course/ });
    await expect(cta).toHaveAttribute('target', '_blank');
    await expect(cta).toHaveAttribute('rel', /noopener/);
    expect(waText(await cta.getAttribute('href'))).toBe(
      "Hello IPEL, I'm interested in Tie-Dye & Batik. When does the next class begin, where will it meet, and how can I register?",
    );
    if (isMobile) {
      // On a phone the enquiry panel comes straight after the title.
      const panelTop = (await page.locator('[data-enquiry]').boundingBox())!.y;
      const photoTop = (await page.locator('.course-photo').boundingBox())!.y;
      expect(panelTop).toBeLessThan(photoTop);
    }
  });

  test('by keyboard only', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard journey runs on desktop');
    await page.goto('/programs');
    const link = page.getByRole('link', { name: 'Foundations of Banking Operations' });
    for (let i = 0; i < 80 && !(await link.evaluate((el) => el === document.activeElement)); i++) {
      await page.keyboard.press('Tab');
    }
    await expect(link).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Foundations of Banking Operations');
  });
});

test.describe('2. Request a salon appointment', () => {
  test('choose a service and a date; the preview and link follow', async ({ page }) => {
    await page.goto('/beauty-salon');
    const bubble = page.locator('#request [data-bubble]');
    await expect(bubble).toHaveText(
      "Hello IPEL Salon, I'd like to request an appointment for makeup. What times are available?",
    );
    await page.getByRole('radio', { name: 'Braiding' }).check();
    const day = await page.evaluate(() => {
      const d = new Date();
      d.setDate(d.getDate() + 10);
      return d.toLocaleDateString('en-CA');
    });
    await page.getByLabel('Preferred date (optional)').fill(day);
    await expect(bubble).toContainText('appointment for braiding. My preferred date is ');
    const href = await page.getByRole('link', { name: /Request on WhatsApp/ }).getAttribute('href');
    expect(waText(href)).toBe((await bubble.textContent())?.trim());
    await expect(page.getByText('This is a request. The salon confirms your time in chat.')).toBeVisible();
  });

  test('works without a date and with "Something else"', async ({ page }) => {
    await page.goto('/beauty-salon');
    await page.getByRole('radio', { name: 'Something else' }).check();
    const href = await page.getByRole('link', { name: /Request on WhatsApp/ }).getAttribute('href');
    expect(waText(href)).toBe("Hello IPEL Salon, I'd like to request an appointment. What times are available?");
  });

  test('a past date is refused with a message', async ({ page }) => {
    await page.goto('/beauty-salon');
    const input = page.getByLabel('Preferred date (optional)');
    const today = await page.evaluate(() => new Date().toLocaleDateString('en-CA'));
    await expect(input).toHaveAttribute('min', today);
    await input.fill('2020-01-01');
    await expect(page.getByText('Choose today or a later date.')).toBeVisible();
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#request [data-bubble]')).not.toContainText('preferred date');
  });

  test('service choices work by keyboard', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard journey runs on desktop');
    await page.goto('/beauty-salon');
    await page.getByRole('radio', { name: 'Makeup' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('radio', { name: 'Hair styling & installation' })).toBeChecked();
    await expect(page.locator('#request [data-bubble]')).toContainText('for hair styling & installation.');
  });
});

test.describe('3. Ask about staff training', () => {
  test('topic, group size and venue appear in the message', async ({ page }) => {
    await page.goto('/programs#staff-training');
    await page.getByLabel('Topic').fill('  Customer   service ');
    await page.getByLabel('Number of staff').fill('12');
    await page.getByLabel('Preferred venue').fill('Our office in Sinkor');
    const expected =
      'Hello IPEL, our organization is interested in staff training. Topic: Customer service. Number of staff: 12. Preferred venue: Our office in Sinkor.';
    await expect(page.locator('#staff-training [data-bubble]')).toHaveText(expected);
    const href = await page.getByRole('link', { name: /Ask About Staff Training/ }).getAttribute('href');
    expect(waText(href)).toBe(expected);
  });

  test('clearing a field removes its whole phrase', async ({ page }) => {
    await page.goto('/programs');
    await page.getByLabel('Topic').fill('Fraud awareness');
    await page.getByLabel('Topic').fill('');
    await page.getByLabel('Number of staff').fill('abc');
    await expect(page.getByText('Use numbers only, for example 12.')).toBeVisible();
    await expect(page.locator('#staff-training [data-bubble]')).toHaveText(
      'Hello IPEL, our organization is interested in staff training.',
    );
  });
});

test.describe('4. Find the campus, or call', () => {
  test('landmarks and the phone number are readable without a map', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Get directions' }).click();
    await expect(page).toHaveURL(/\/about#finding-the-campus$/);
    for (const text of [
      '72nd SKD Boulevard Road',
      'Excel Christian Academy',
      'Roland Duo Estate',
      'Paynesville City',
    ]) {
      await expect(page.locator('.landmarks')).toContainText(text);
    }
    const talk = page.locator('.contact');
    for (const phone of [{ display: site.phoneDisplay, international: site.phoneInternational }, ...site.otherPhones]) {
      await expect(talk.getByRole('link', { name: `Call ${phone.display}` })).toHaveAttribute(
        'href',
        `tel:${phone.international}`,
      );
    }
    expect(waText(await page.getByRole('link', { name: /Message IPEL/ }).getAttribute('href'))).toBe(
      'Hello IPEL, I have a question about your institute.',
    );
  });
});
