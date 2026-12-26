// Builds AVIF, WebP and JPEG sizes for every photo into dist/assets/img and records them in content/images.json.
import { mkdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { PHOTOS } from '../src/photos.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = root + 'dist/assets/img/';
mkdirSync(out, { recursive: true });
const STD = [480, 800, 1200, 1800, 2400];
const force = process.argv.includes('--force');

async function one(p) {
  const file = root + 'source/' + p.src;
  const meta = await sharp(file).metadata();
  const turned = (meta.orientation || 1) >= 5;
  // crop is [left, top, width, height]; height defaults to width (a square).
  const [sw, full] = p.crop ? [p.crop[2], p.crop[3] ?? p.crop[2]] : turned ? [meta.height, meta.width] : [meta.width, meta.height];
  const sh = full - (p.trimBottom || 0);
  const cap = Math.min(p.max || 2400, sw);
  const widths = STD.filter((w) => w <= cap);
  if (cap > (widths.at(-1) || 0) * 1.08) widths.push(cap);
  if (!widths.length) widths.push(sw);

  const base = () => {
    let img = sharp(file).rotate();
    if (p.crop) img = img.extract({ left: p.crop[0], top: p.crop[1], width: p.crop[2], height: p.crop[3] ?? p.crop[2] });
    if (p.trimBottom) img = img.extract({ left: 0, top: 0, width: sw, height: sh });
    return img;
  };
  for (const w of widths) {
    for (const [ext, fn] of [
      ['avif', (i) => i.avif({ quality: 50, effort: 3 })],
      ['webp', (i) => i.webp({ quality: 74 })],
      ['jpg', (i) => i.jpeg({ quality: 76, mozjpeg: true })],
    ]) {
      const dest = `${out}${p.id}-${w}.${ext}`;
      if (!force && existsSync(dest) && statSync(dest).mtimeMs > statSync(file).mtimeMs) continue;
      await fn(base().resize({ width: w, withoutEnlargement: true })).toFile(dest);
    }
  }
  const { dominant } = await base().resize(64).stats();
  const color = '#' + [dominant.r, dominant.g, dominant.b].map((v) => v.toString(16).padStart(2, '0')).join('');
  return [p.id, { w: sw, h: sh, widths, alt: p.alt, color, cats: p.cats || null, post: p.post || null }];
}

const queue = [...PHOTOS];
const results = [];
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) results.push(await one(queue.shift())); }));
const order = new Map(PHOTOS.map((p, i) => [p.id, i]));
results.sort((a, b) => order.get(a[0]) - order.get(b[0]));
writeFileSync(root + 'content/images.json', JSON.stringify(Object.fromEntries(results), null, 1));
console.log('photos', results.length, 'files', results.reduce((n, [, v]) => n + v.widths.length * 3, 0));
