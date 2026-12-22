// Phone screenshots of interactive states, matching mockups/screenshots/states/.
// Usage: node scripts/state-screenshots.mjs <folder> [base-url]
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const [folder = 'phase-2', base = 'http://localhost:4321'] = process.argv.slice(2);
const dir = `screenshots/${folder}/states`;
mkdirSync(dir, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const page = await context.newPage();
const shot = async (name) => {
  await page.waitForTimeout(400); // let colour transitions finish
  await page.screenshot({ path: `${dir}/${name}.jpg`, quality: 85 });
};

await page.clock.install();
await page.goto(`${base}/programs/tie-dye-and-batik`);
await page.clock.runFor(8000);
await shot('whatsapp-prompt-phone');

await context.addInitScript(() => sessionStorage.setItem('ipel-nudge-done', '1'));
await page.goto(`${base}/`);
await page.getByRole('button', { name: 'Menu' }).click();
await shot('menu-open-phone');

await page.goto(`${base}/programs`);
await page.getByRole('button', { name: /^Professional/ }).click();
await shot('programs-filtered-phone');

await page.goto(`${base}/beauty-salon`);
await page.getByRole('radio', { name: 'Braiding' }).check();
const day = await page.evaluate(() => {
  const d = new Date();
  d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7)); // next Saturday
  return d.toLocaleDateString('en-CA');
});
await page.getByLabel('Preferred date (optional)').fill(day);
await page.locator('#request h2').scrollIntoViewIfNeeded();
await page.evaluate(() => window.scrollBy(0, -16));
await shot('salon-request-filled-phone');

await page.goto(`${base}/programs#staff-training`);
await page.getByLabel('Topic').fill('Customer service');
await page.getByLabel('Number of staff').fill('12');
await page.getByLabel('Preferred venue').fill('Our office in Sinkor');
await page.locator('#staff-title').evaluate((el) => el.scrollIntoView({ block: 'start' }));
await shot('staff-training-filled-phone');

await page.goto(`${base}/about#finding-the-campus`);
await page.getByRole('button', { name: 'Show map' }).click();
await page.waitForTimeout(4000);
await page.locator('#finding-title').evaluate((el) => el.scrollIntoView({ block: 'start' }));
await shot('map-loaded-phone');

const desk = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const dpage = await desk.newPage();
await dpage.clock.install();
await dpage.goto(`${base}/programs`);
await dpage.clock.runFor(8000);
await dpage.waitForTimeout(400);
await dpage.screenshot({ path: `${dir}/whatsapp-prompt-desktop.jpg`, quality: 85 });

await browser.close();
console.log(`saved to ${dir}`);
