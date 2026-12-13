/* Renders the two draft company profiles to PDF. Needs Playwright + Chrome:
   PLAYWRIGHT_PATH=<...>/node_modules/playwright node tools/build-pdf.mjs
   Fields filled in data/client.json are added to the contact page; empty ones are left out (nothing is invented).
   Optional: CLIENT_DATA=<json file>  PDF_OUT=<folder> (for tests). */
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');
const data = JSON.parse(fs.readFileSync(process.env.CLIENT_DATA || path.join(root, 'data/client.json'), 'utf8'));
const outDir = process.env.PDF_OUT || path.join(root, 'files');
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
for (const lang of ['ar', 'en']) {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(path.join(root, `tools/profile-${lang}.html`)).href, { waitUntil: 'networkidle' });
  await page.evaluate(([d, lg]) => {
    const pick = (v) => (v && typeof v === 'object' ? v[lg] : v);
    const clean = (v) => { v = pick(v); return typeof v === 'string' ? v.trim() : (typeof v === 'number' ? String(v) : ''); };
    const L = lg === 'en'
      ? { commercialRegistration: 'Commercial registration', licenseNumber: 'Licence number', taxNumber: 'Tax number', workingHours: 'Working hours', projects: 'Projects' }
      : { commercialRegistration: 'السجل التجاري', licenseNumber: 'رقم الترخيص', taxNumber: 'الرقم الضريبي', workingHours: 'ساعات العمل', projects: 'مشاريع' };
    const box = document.querySelector('.contact');
    const add = (k, v) => {
      if (!v) return;
      const r = document.createElement('div'); r.className = 'row';
      const a = document.createElement('span'); a.className = 'k'; a.textContent = k;
      const b = document.createElement('span'); b.textContent = v;
      r.appendChild(a); r.appendChild(b); box.appendChild(r);
    };
    ['commercialRegistration', 'licenseNumber', 'taxNumber', 'workingHours'].forEach((f) => add(L[f], clean((d.company || {})[f])));
    const names = (d.moreProjects || []).map((p) => clean(p && p.name)).filter(Boolean);
    add(L.projects, names.join(lg === 'en' ? ', ' : '، '));
  }, [data, lang]);
  await page.evaluate(() => document.fonts.ready);
  const out = path.join(outDir, `masar-ebtecar-profile-${lang}.pdf`);
  await page.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true });
  console.log(out, fs.statSync(out).size);
  await page.close();
}
await browser.close();
