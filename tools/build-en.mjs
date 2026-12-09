/* Generates the English draft page (en/index.html) and the English profile source (tools/profile-en.html)
   from the Arabic originals + tools/en-dict.json. Run: node tools/build-en.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { translate, AR } from './segments.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dict = { ...JSON.parse(fs.readFileSync(path.join(root, 'tools/en-dict.json'), 'utf8')), ...JSON.parse(fs.readFileSync(path.join(root, 'tools/en-dict-extra.json'), 'utf8')) };
const SITE = 'https://seyofi.github.io/seyofi-masar-ebtecar/';
const CO = 'Masar Al Ebtecar Company for Engineering Consultancy and Safety Engineering';

function sub(h, from, to, n = 1) {
  const parts = h.split(from);
  if (parts.length - 1 !== n) throw new Error(`expected ${n} of: ${String(from).slice(0, 70)} (found ${parts.length - 1})`);
  return parts.join(to);
}

function page() {
  let h = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  h = h.replace(/<span class="fix" title="[^"]*">/g, '<span>').replace(/<!--[\s\S]*?-->/g, '');
  const missing = new Set();
  h = translate(h, dict, missing);
  if (missing.size) { console.error('UNTRANSLATED:', [...missing]); process.exit(1); }
  h = sub(h, '<html lang="ar" dir="rtl">', '<html lang="en" dir="ltr">');
  h = h.replace(/\b(href|src)="(img|css|js|fonts)\//g, '$1="../$2/');
  h = sub(h, 'href="files/masar-ebtecar-profile-ar.pdf"', 'href="../files/masar-ebtecar-profile-en.pdf"');
  h = sub(h, '<a class="lang" href="en/" hreflang="en" lang="en">English</a>', '<a class="lang" href="../" hreflang="ar" lang="ar">العربية</a>');
  h = sub(h, '../fonts/zain-700-arabic.woff2', '../fonts/zain-700-latin.woff2');
  h = sub(h, '../fonts/zain-400-arabic.woff2', '../fonts/zain-400-latin.woff2');
  h = sub(h, 'content="ar_SA"', 'content="en_US"');
  h = sub(h, '"name":"شركة مسار الابتكار للاستشارات الهندسية وهندسة السلامة"', `"name":"${CO}"`);
  h = sub(h, /"streetAddress":"[^"]*"/.exec(h)[0], '"streetAddress":"Prince Mutaib bin Abdulaziz Street, Al Rehab District, Al Aqsa Business Center, First Floor, Office 112, 113"');
  h = sub(h, '"addressLocality":"جدة"', '"addressLocality":"Jeddah"');
  h = h.replace(/<link rel="canonical"[^>]*>[\r\n]*/, '');
  h = sub(h, '<link rel="alternate" hreflang="ar"', `<link rel="canonical" href="${SITE}en/">\n<link rel="alternate" hreflang="ar"`);
  // anything Arabic that is left may only be inside the JSON-LD block or the language switch
  const rest = h.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '').replace('>العربية<', '><');
  const left = (rest.match(/[^<>]*[\u0600-\u06FF][^<>]*/g) || []).slice(0, 8);
  if (left.length) { console.error('ARABIC LEFT:', left); process.exit(1); }
  fs.mkdirSync(path.join(root, 'en'), { recursive: true });
  fs.writeFileSync(path.join(root, 'en/index.html'), h);
  console.log('en/index.html', h.length);
}

function profile() {
  let h = fs.readFileSync(path.join(root, 'tools/profile-ar.html'), 'utf8');
  const missing = new Set();
  h = translate(h, dict, missing);
  if (missing.size) { console.error('UNTRANSLATED (profile):', [...missing]); process.exit(1); }
  h = sub(h, '<html lang="ar" dir="rtl">', '<html lang="en" dir="ltr">');
  h = sub(h, 'text-align:right}', 'text-align:left}');
  h = sub(h, 'alt="شعار شركة مسار الابتكار"', 'alt="Masar Al Ebtecar logo"', h.includes('alt="شعار شركة مسار الابتكار"') ? 1 : 0);
  h = h.replace(/body\{margin:0;font:400 11\.5pt\/1\.95/, 'body{margin:0;font:400 11.5pt/1.7');
  h = sub(h, '</style>', '.list li{margin-top:1.5mm;font-size:10pt;line-height:1.6}.group{margin-top:5mm}.group h3{font-size:14pt}</style>');
  fs.writeFileSync(path.join(root, 'tools/profile-en.html'), h);
  console.log('tools/profile-en.html');
}
page(); profile();
