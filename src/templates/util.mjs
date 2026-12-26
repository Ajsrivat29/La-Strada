import { readFileSync } from 'node:fs';

const json = (name) => JSON.parse(readFileSync(new URL(`../../content/${name}.json`, import.meta.url), 'utf8'));
export const site = json('site');
export const images = json('images');
export const content = Object.fromEntries(['lunch', 'dinner', 'gourmet', 'takeout', 'catering', 'specials', 'privacy'].map((n) => [n, json(n)]));

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const MENUS = [
  { key: 'lunch', slug: 'lunch-menu', title: 'Lunch menu', short: 'Lunch', photo: 'bruschetta' },
  { key: 'dinner', slug: 'dinner-menu', title: 'Dinner menu', short: 'Dinner', photo: 'salmon' },
  { key: 'gourmet', slug: 'gourmet-pizza-menu', title: 'Gourmet pizza menu', short: 'Gourmet pizza', photo: 'pie' },
  { key: 'takeout', slug: 'take-out-menu', title: 'Take out menu', short: 'Take out', photo: 'sticks' },
];

// Every page is one folder deep at most. base is '' (home), '../' (inner pages) or '/' (404).
export const url = (base, path = '') => base + (path ? `${path}/index.html` : 'index.html');
export const asset = (base, path) => `${base}assets/${path}`;

// A photo cropped to fill a narrower box is drawn wider than the box, so the browser is told the drawn
// width, not the box width. ratio is the box's width / height, one per entry in sizes (or one for all).
export function cropSizes(sizes, id, ratio) {
  if (!ratio) return sizes;
  const { w, h } = images[id];
  return sizes
    .split(',')
    .map((part, i) => {
      const box = Array.isArray(ratio) ? ratio[Math.min(i, ratio.length - 1)] : ratio;
      const factor = w / h / box;
      return factor > 1.05 ? part.trim().replace(/(\S+)$/, (len) => `calc(${len} * ${factor.toFixed(2)})`) : part.trim();
    })
    .join(', ');
}

// narrow: the id of a differently cropped version of the photo to use below 640px.
export const NARROW = '(max-width: 639px)';

export function picture(base, id, { sizes: box = '100vw', ratio, narrow, cls = '', alt, priority = false, lazy = true, imgAttrs = '' } = {}) {
  const im = images[id];
  if (!im) throw new Error(`unknown photo "${id}"`);
  const sizes = cropSizes(box, id, ratio);
  const setOf = (photo, ext) => images[photo].widths.map((w) => `${asset(base, `img/${photo}-${w}.${ext}`)} ${w}w`).join(', ');
  const set = (ext) => setOf(id, ext);
  const art = narrow
    ? ['avif', 'webp', 'jpg'].map((ext) => `<source media="${NARROW}" type="image/${ext === 'jpg' ? 'jpeg' : ext}" srcset="${setOf(narrow, ext)}" sizes="100vw" width="${images[narrow].w}" height="${images[narrow].h}">`).join('')
    : '';
  const max = im.widths.at(-1);
  const load = priority ? 'fetchpriority="high" decoding="async"' : lazy ? 'loading="lazy" decoding="async"' : 'decoding="async"';
  return `<picture${cls ? ` class="${cls}"` : ''}>${art}<source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><source type="image/webp" srcset="${set('webp')}" sizes="${sizes}"><img src="${asset(base, `img/${id}-${im.widths.find((w) => w >= 800) || max}.jpg`)}" srcset="${set('jpg')}" sizes="${sizes}" width="${im.w}" height="${im.h}" alt="${esc(alt ?? im.alt)}" style="background-color:${im.color}" ${load} ${imgAttrs}></picture>`;
}

// Catering photos are the restaurant's own phone snapshots. They are shown as captioned
// prints, and marked until better ones arrive (site.json "photoNotes": false hides the marks).
export const TRAYS = {
  'tray-mango': { caption: 'Blackened chicken with mango salsa', need: 'a larger, sharper shot' },
  trays: { caption: 'Three trays, garnished and ready', need: 'daylight, on a laid table' },
  'tray-chicken': { caption: 'Grilled, with mango salsa and avocado', need: 'softer light, cleared table' },
  'lunch-boxes': { caption: 'Boxed lunches', need: 'one open box, styled' },
};
export const needsBetter = (id) => (site.photoNotes && TRAYS[id] ? '<span class="needs">Better photo needed</span>' : '');
export function trayPhoto(base, id, opts) {
  const { caption, need } = TRAYS[id];
  return `<figure class="tray"><div class="tray__frame cover">${picture(base, id, { ...opts, ratio: 4 / 3 })}${needsBetter(id)}</div><figcaption>${caption}${site.photoNotes ? `<span>To shoot: ${need}</span>` : ''}</figcaption></figure>`;
}

// Attributes that let a button open a photo in the lightbox.
export function lightboxData(base, id, group, caption) {
  const im = images[id];
  const src = im.widths.map((w) => `${asset(base, `img/${id}-${w}.webp`)} ${w}w`).join(', ');
  return `data-lb="${group}" data-srcset="${src}" data-src="${asset(base, `img/${id}-${im.widths.at(-1)}.jpg`)}" data-w="${im.w}" data-h="${im.h}" data-caption="${esc(caption ?? im.alt)}"`;
}

const svg = (body, extra = '') => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" ${extra}>${body}</svg>`;
const stroke = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
export const icon = {
  bag: svg(`<path ${stroke} d="M5 8h14l-1 12H6L5 8Zm4 0a3 3 0 0 1 6 0"/>`),
  menu: svg(`<path ${stroke} d="M4 7h16M4 12h16M4 17h16"/>`),
  book: svg(`<path ${stroke} d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5m0-13c2-1.5 5-2 8-1.5v13c-3-.5-6 0-8 1.5m0-13v13"/>`),
  phone: svg(`<path ${stroke} d="M6 4h3l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v3a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2Z"/>`),
  pin: svg(`<path ${stroke} d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11Z"/><circle ${stroke} cx="12" cy="10" r="2.5"/>`),
  left: svg(`<path ${stroke} d="M19 12H5m6-6-6 6 6 6"/>`),
  right: svg(`<path ${stroke} d="M5 12h14m-6-6 6 6-6 6"/>`),
  close: svg(`<path ${stroke} d="M6 6l12 12M18 6 6 18"/>`),
  down: svg(`<path ${stroke} d="m6 9 6 6 6-6"/>`, 'class="caret"'),
  search: svg(`<circle ${stroke} cx="11" cy="11" r="6"/><path ${stroke} d="m16 16 4 4"/>`),
};
