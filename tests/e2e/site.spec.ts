// Filter and URL, all course links, phone menu, JS off, 404, narrow screens, axe.
import AxeBuilder from '@axe-core/playwright';
import { courses, expect, PAGES, test, waText } from './helpers.ts';

test.describe('program filter', () => {
  test('keeps the choice in the URL; Back and Forward work', async ({ page }) => {
    await page.goto('/programs');
    const vocational = page.locator('section[data-track="vocational"]');
    const professional = page.locator('section[data-track="professional"]');

    await page.getByRole('button', { name: /^Vocational/ }).click();
    await expect(page).toHaveURL(/\?track=vocational$/);
    await expect(professional).toBeHidden();
    await expect(page.getByRole('button', { name: /^Vocational/ })).toHaveAttribute('aria-pressed', 'true');

    await page.getByRole('button', { name: /^Professional/ }).click();
    await expect(page).toHaveURL(/\?track=professional$/);
    await expect(vocational).toBeHidden();

    await page.goBack();
    await expect(page).toHaveURL(/\?track=vocational$/);
    await expect(vocational).toBeVisible();
    await expect(professional).toBeHidden();

    await page.goForward();
    await expect(professional).toBeVisible();
    await expect(vocational).toBeHidden();
  });

  test('a shared filtered link opens filtered; unknown values show all', async ({ page }) => {
    await page.goto('/programs?track=professional');
    await expect(page.locator('section[data-track="vocational"]')).toBeHidden();
    await page.goto('/programs?track=banana');
    await expect(page.locator('section[data-track]')).toHaveCount(2);
    await expect(page.locator('section[data-track="vocational"]')).toBeVisible();
    await expect(page.locator('section[data-track="professional"]')).toBeVisible();
    await expect(page.getByRole('button', { name: /^All/ })).toHaveAttribute('aria-pressed', 'true');
  });
});

test('every published course is listed once and opens its own page', async ({ page }) => {
  test.slow();
  await page.goto('/programs');
  const hrefs = await page
    .locator('section[data-track] a[href^="/programs/"]')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')));
  expect(hrefs).toHaveLength(courses.length);
  expect(new Set(hrefs).size).toBe(courses.length);

  for (const course of courses) {
    const response = await page.goto(`/programs/${course.slug}`);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(course.title);
    await expect(page).toHaveTitle(`${course.title} | IPEL`);
    const href = await page.getByRole('link', { name: /Ask About This Course/ }).getAttribute('href');
    expect(waText(href)).toContain(`I'm interested in ${course.title}.`);
  }
});

test.describe('phone menu', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('opens, closes with Escape and returns focus to its button', async ({ page }) => {
    await page.goto('/');
    const button = page.getByRole('button', { name: 'Menu' });
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeHidden();
    await button.click();
    await expect(page.getByRole('button', { name: 'Close' })).toHaveAttribute('aria-expanded', 'true');
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link', { name: 'Beauty Salon', exact: true })).toBeVisible();
    await nav.getByRole('link', { name: 'Programs', exact: true }).focus();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Menu' })).toBeFocused();
    await expect(page.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeHidden();
  });
});

test.describe('with JavaScript off', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test('every course shows and the filter is hidden', async ({ page }) => {
    await page.goto('/programs?track=vocational');
    await expect(page.locator('[data-filter]')).toBeHidden();
    await expect(page.locator('section[data-track] a[href^="/programs/"]:visible')).toHaveCount(courses.length);
  });

  test('menu links stay reachable', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'About & Visit' }),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();
  });

  test('salon and staff buttons still open WhatsApp with the basic message', async ({ page }) => {
    await page.goto('/beauty-salon');
    await expect(page.getByRole('radio', { name: 'Makeup' })).toBeHidden();
    expect(waText(await page.getByRole('link', { name: /Request on WhatsApp/ }).getAttribute('href'))).toBe(
      "Hello IPEL Salon, I'd like to request an appointment. What times are available?",
    );
    await page.goto('/programs');
    await expect(page.getByLabel('Topic')).toBeHidden();
    expect(waText(await page.getByRole('link', { name: /Ask About Staff Training/ }).getAttribute('href'))).toBe(
      'Hello IPEL, our organization is interested in staff training.',
    );
  });
});

test('the not-found page returns a real 404', async ({ page }) => {
  const response = await page.goto('/programs/no-such-course');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText("We can't find that page");
});

test('preview mode: every page is noindex, with no preview strip', async ({ page }) => {
  for (const path of PAGES) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    await expect(page.getByText('Preview for IPEL to review')).toHaveCount(0);
  }
});

test.describe('narrow screens', () => {
  test.use({ viewport: { width: 320, height: 640 } });
  test('nothing scrolls sideways at 320 px, including the longest course title', async ({ page }) => {
    for (const path of [...PAGES, ...courses.map((c) => `/programs/${c.slug}`)]) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });
});

test.describe('accessibility', () => {
  for (const path of PAGES) {
    test(`axe finds no violations on ${path}`, async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({
        page: page as unknown as ConstructorParameters<typeof AxeBuilder>[0]['page'],
      })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
    });
  }

  test('touch targets are at least 44 px high', async ({ page }) => {
    for (const path of ['/', '/programs', '/beauty-salon', '/about', '/programs/makeup']) {
      await page.goto(path);
      const small = await page.evaluate(() =>
        [
          ...document.querySelectorAll<HTMLElement>(
            'main a, main button, main input, header a, header button, footer a',
          ),
        ]
          .filter((el) => el.offsetParent !== null && !el.classList.contains('skip-link'))
          .map((el) => ({
            el: el.textContent?.trim() || el.getAttribute('name'),
            h: el.getBoundingClientRect().height,
          }))
          .filter((t) => t.h < 44),
      );
      expect(small, path).toEqual([]);
    }
  });
});
