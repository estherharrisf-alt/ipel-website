// Full-page screenshots at phone, tablet and desktop size, at 2x.
// Usage: node scripts/screenshots.mjs <folder> [base-url] [name=path ...]
// Pages taller than 8,000 px (at 2x) are saved in parts.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const [folder = 'phase-0', base = 'http://localhost:4321', ...pairs] = process.argv.slice(2);

const defaults = {
  '01-home': '/',
  '02-programs': '/programs',
  '03-course-with-photo': '/programs/tailoring-and-fashion-design',
  '04-course-text-only': '/programs/foundations-of-banking-operations',
  '05-beauty-salon': '/beauty-salon',
  '06-about': '/about',
  '07-not-found': '/this-page-does-not-exist',
};
const pages = pairs.length ? Object.fromEntries(pairs.map((p) => p.split('='))) : defaults;

const sizes = {
  phone: { width: 390, height: 844 },
  tablet: { width: 834, height: 1112 },
  desktop: { width: 1440, height: 900 },
};
const MAX = 3900; // CSS px per part: 7,800 px at 2x

const browser = await chromium.launch();
for (const [device, viewport] of Object.entries(sizes)) {
  const dir = `screenshots/${folder}/${device}`;
  mkdirSync(dir, { recursive: true });
  const context = await browser.newContext({ viewport, deviceScaleFactor: 2 });
  // Keep the WhatsApp prompt out of full-page shots (state-screenshots.mjs shows it).
  await context.addInitScript(() => sessionStorage.setItem('ipel-nudge-done', '1'));
  const page = await context.newPage();
  for (const [name, path] of Object.entries(pages)) {
    await page.goto(base + path, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      // Scroll through the page so lazy images load, then return to the top.
      const step = window.innerHeight / 2;
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
      // Hidden images (display: none) never load, so wait at most 3 seconds.
      const loaded = Promise.all(
        [...document.images].map((i) => (i.complete ? null : new Promise((r) => (i.onload = i.onerror = r)))),
      );
      await Promise.race([loaded, new Promise((r) => setTimeout(r, 3000))]);
      await document.fonts.ready;
    });
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    if (height <= MAX) {
      await page.screenshot({ path: `${dir}/${name}.jpg`, fullPage: true, quality: 82 });
    } else {
      for (let i = 0, y = 0; y < height; i++, y += MAX) {
        await page.screenshot({
          path: `${dir}/${name}-part${i + 1}.jpg`,
          fullPage: true,
          quality: 82,
          clip: { x: 0, y, width: viewport.width, height: Math.min(MAX, height - y) },
        });
      }
    }
    console.log(`${device} ${name} (${height}px)`);
  }
  await context.close();
}
await browser.close();
