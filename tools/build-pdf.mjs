/* Renders the two draft company profiles to PDF. Needs Playwright + Chrome:
   PLAYWRIGHT_PATH=<...>/node_modules/playwright node tools/build-pdf.mjs */
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');
fs.mkdirSync(path.join(root, 'files'), { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
for (const lang of ['ar', 'en']) {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(path.join(root, `tools/profile-${lang}.html`)).href, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const out = path.join(root, `files/masar-ebtecar-profile-${lang}.pdf`);
  await page.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true });
  console.log(out, fs.statSync(out).size);
  await page.screenshot({ path: process.env.SHOTS + `/pdf-${lang}.png`, fullPage: false });
}
await browser.close();
