/* Resizes the client's original images (photos-in/, not committed) into img/. Needs `sharp`. Run: node tools/build-images.cjs */
const path = require('path'), fs = require('fs');
let sharp; try { sharp = require('sharp'); } catch (e) { sharp = require(process.env.SHARP_PATH || 'sharp'); }
const IN = path.join(__dirname, '..', 'photos-in'), OUT = path.join(__dirname, '..', 'img');
const jobs = [
  ['c01698.png', 'hero-banner.webp', 1600, 78],
  ['c3ab21.png', 'logo-full.webp', 640, 90],
  ['518cc0.png', 'mark-color.webp', 320, 90],
  ['a7b802.png', 'mark-white.webp', 360, 90],
  ['7be01a.png', 'qr.webp', 512, 92],
  ['ddf65c.jpg', 'building.webp', 960, 78],
  ['20cf87.jpg', 'vision.webp', 900, 76],
  ['7a7d20.png', 'mission.webp', 900, 76],
  ['7305b6.jpg', 'svc-eng.webp', 900, 76],
  ['be2471.jpg', 'svc-sup.webp', 900, 76],
  ['11a7d6.jpg', 'svc-lic.webp', 900, 76],
  ['c9f297.png', 'proj-1.webp', 1400, 78],
  ['6f7159.png', 'proj-2.webp', 1400, 78],
  ['002e38.png', 'proj-3.webp', 1400, 78],
  ['8519ea.png', 'works-logos.webp', 1080, 92],
  ['471bfc.png', 'qualified-logos.webp', 1080, 92],
  ['2f10da.jpg', 'sea.webp', 1600, 66],
  ['dc5830.jpg', 'space.webp', 1600, 62],
  ['393a97.jpg', 'lines.webp', 1600, 62],
  ['4863c6.png', 'ico-x.webp', 96, 92],
  ['f4b735.png', 'ico-instagram.webp', 96, 92],
  ['4f53f5.png', 'ico-tiktok.webp', 96, 92],
  ['0fa07c.png', 'ico-mail.webp', 96, 92],
  ['492156.png', 'ico-whatsapp.webp', 96, 92],
];
(async () => {
  for (const [src, dst, w, q] of jobs) {
    const info = await sharp(path.join(IN, src)).resize({ width: w, withoutEnlargement: true }).webp({ quality: q, alphaQuality: 95 }).toFile(path.join(OUT, dst));
    console.log(dst.padEnd(24), info.width + 'x' + info.height, Math.round(info.size / 1024) + ' KB');
  }
})();
