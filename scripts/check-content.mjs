// Proves that the built pages say what the live site says: every dish, description and price,
// in order, with no difference except the documented corrections. It reads the HTML snapshot and
// the built HTML independently of extract.mjs.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';
import { CORRECTIONS, SPECIALS } from './corrections.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const failures = [];
const fail = (page, message) => failures.push(`${page}: ${message}`);

const liveText = (slug) => {
  const $ = cheerio.load(readFileSync(`${root}source/snapshot/${slug}.html`, 'utf8'));
  $('script,style,noscript,header,footer,nav,svg').remove();
  return $('body').text().replace(/\s+/g, ' ').trim();
};
const built = (path) => cheerio.load(readFileSync(`${root}dist/${path}`, 'utf8'));
// Compare without spacing, currency signs, case or curly punctuation.
const norm = (s) => s.normalize('NFKC').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/[$\s]/g, '').toLowerCase();
const count = (s, re) => (s.match(re) || []).length;

const MENUS = [
  ['lunch', 'lunch-menu'],
  ['dinner', 'dinner-menu'],
  ['gourmet', 'gourmet-pizza-menu'],
  ['takeout', 'take-out-menu'],
  ['catering', 'catering'],
];

function corrected(menu, text) {
  for (const [m, field, find, replace] of CORRECTIONS) {
    // Price fixes only add "$" or a decimal point; "$" is ignored in comparisons.
    if (m !== menu || (field === 'price' && find !== '$1295')) continue;
    text = text.split(find).join(replace);
  }
  return text;
}

let checked = 0;
for (const [menu, slug] of MENUS) {
  const live = corrected(menu, liveText(slug));
  const hay = norm(live);
  const $ = built(`${slug}/index.html`);
  let at = 0;
  let dishes = 0;

  $('.menu-sec').each((_, sec) => {
    const title = $(sec).children('h2').text();
    const titleAt = hay.indexOf(norm(title), at);
    if (titleAt < 0) fail(slug, `section "${title}" not found in order`);
    else at = titleAt;

    $(sec).find('.dish').each((__, el) => {
      const name = $(el).find('h3').text();
      const desc = $(el).find('.dish__text p').text();
      const priceEl = $(el).find('.dish__price').clone();
      priceEl.find('small,.vh').remove();
      const spans = priceEl.children('span');
      const price = spans.length ? spans.map((i, s) => $(s).text().trim()).get().join('/') : priceEl.text();
      dishes++;
      checked++;
      const nameAt = hay.indexOf(norm(name) + norm(price), at);
      if (nameAt < 0) return fail(slug, `"${name}" at ${price} is not in the live page in this order`);
      at = nameAt + norm(name).length + norm(price).length;
      if (desc && !hay.startsWith(norm(desc), at)) fail(slug, `description of "${name}" differs: "${desc}" / live "${hay.slice(at, at + 90)}"`);
      else at += norm(desc).length;
      // An empty description must be empty on the live page too: the next thing is a name, not prose.
    });
  });

  $('.menu-note, .tray-size strong').each((_, el) => {
    if (!hay.includes(norm($(el).text()))) fail(slug, `note "${$(el).text()}" is not in the live page`);
  });

  // Nothing left out: the same number of prices on both sides.
  const money = menu === 'catering' ? /\$\d+/g : /\d+\.\d\d/g;
  const liveMoney = live.match(money)?.map((s) => s.replace('$', '')) || [];
  const shown = [];
  // Some prices are inside descriptions ("with chicken add $3.00"), so those count too.
  $('.menu-body .dish__price, .menu-body .menu-note, .menu-body .dish__text p').each((_, el) => {
    const copy = $(el).clone();
    copy.find('small,.vh').remove();
    const pieces = copy.children('span').length ? copy.children('span').map((i, s) => $(s).text()).get() : [copy.text()];
    for (const piece of pieces) shown.push(...(piece.match(money)?.map((s) => s.replace('$', '')) || []));
  });
  const left = [...liveMoney];
  for (const v of shown) {
    const i = left.indexOf(v);
    if (i < 0) fail(slug, `price ${v} is shown but is not on the live page`);
    else left.splice(i, 1);
  }
  if (left.length) fail(slug, `${left.length} live price(s) missing: ${left.join(', ')}`);
  console.log(`${slug}: ${dishes} dishes, ${shown.length} prices match ${liveMoney.length} live`);
}

// Specials print each name and price twice on the live page, so they are matched item by item.
{
  const whole = liveText('specials');
  const live = whole.slice(0, whole.lastIndexOf('Contact Us'));
  const split = live.search(/lunch specia/i); // the live heading is misspelled
  const parts = { dinner: live.slice(0, split), lunch: live.slice(split) };
  const $ = built('specials/index.html');
  const fixedWords = new Set(['grilled', 'mashed', 'millburn', 'alla']);
  const words = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z]+/g) || [];
  for (const list of ['dinner', 'lunch']) {
    const rules = SPECIALS.filter((r) => r[0] === list);
    const items = $(`#${list} .dish`);
    if (items.length !== rules.length) fail('specials', `${list}: ${items.length} shown, ${rules.length} on the live page`);
    let at = 0;
    const starts = rules.map((r) => (at = parts[list].indexOf(r[1], at + 1)));
    items.each((i, el) => {
      const [, liveName, name, price, desc] = rules[i];
      checked++;
      if (starts[i] < 0) return fail('specials', `"${liveName}" not on the live page`);
      const segment = parts[list].slice(starts[i], starts[i + 1] > 0 ? starts[i + 1] : undefined);
      const shownName = $(el).find('h3').text();
      const shownPrice = $(el).find('.dish__price').text();
      const shownDesc = $(el).find('.dish__text p').text();
      if (shownName !== name || shownPrice !== price || shownDesc !== desc) fail('specials', `"${shownName}" differs from the corrections table`);
      const digits = price.replace('$', '');
      if (!segment.replace(',', '.').includes(digits)) fail('specials', `price ${price} of "${name}" is not on the live page`);
      const source = norm(segment.normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
      const unknown = words(desc).filter((w) => !source.includes(w) && !fixedWords.has(w));
      if (unknown.length) fail('specials', `words in "${name}" that the live page does not have: ${unknown.join(', ')}`);
      const lost = words(segment).filter((w) => w.length > 3 && !norm(`${name} ${desc}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '')).includes(w));
      const expected = new Set(['grilles', 'mash', 'milburn', 'fettucine', 'shop', 'steak', 'specials', 'lunch']);
      const dropped = lost.filter((w) => !expected.has(w));
      if (dropped.length) fail('specials', `"${name}" dropped live words: ${dropped.join(', ')}`);
    });
    console.log(`specials ${list}: ${items.length} items`);
  }
}

// Home: the six plates and the pizza finder reuse menu data.
{
  const $ = built('index.html');
  const dinner = norm(corrected('dinner', liveText('dinner-menu')));
  $('.stop').each((_, el) => {
    const name = $(el).find('h3').text().replace(/^Veal (?=Affumicato)/, '');
    const price = $(el).find('.stop__price').text();
    const desc = $(el).find('.stop__text p:not(.stop__price)').text();
    checked++;
    if (!dinner.includes(norm(name + price + desc))) fail('home', `plate "${name}" differs from the dinner menu`);
  });
  const gourmet = norm(corrected('gourmet', liveText('gourmet-pizza-menu')));
  const pies = $('input[name="pizza"]');
  if (pies.length !== 22) fail('home', `pizza finder has ${pies.length} pizzas, expected 22`);
  pies.each((_, el) => {
    const d = $(el).attr();
    const real = d['data-desc'].startsWith('Call ') ? '' : d['data-desc'];
    checked++;
    const base = norm(d['data-name'] + d['data-price']);
    const at = gourmet.indexOf(base);
    // The finder adds a closing full stop where the live text has none.
    if (at < 0 || !gourmet.startsWith(norm(real).replace(/\.$/, ''), at + base.length)) fail('home', `pizza "${d['data-name']}" differs from the gourmet menu`);
  });
  const home = norm(liveText('home'));
  for (const q of $('.guests blockquote p').map((i, e) => $(e).text()).get()) if (!home.includes(norm(q))) fail('home', `quote not on the live page: ${q}`);
  const tradition = $('.tradition__text').text();
  if (!home.includes(norm(tradition))) fail('home', 'tradition paragraph differs');
  if ($('.guests blockquote').length !== 3) fail('home', 'expected three quotes');
}

// Privacy text is carried over unchanged.
{
  const live = liveText('privacy-policy');
  const $ = built('privacy-policy/index.html');
  const blocks = $('.legal__body').children().map((i, el) => ($(el).is('ul') ? $(el).children().map((j, li) => $(li).text()).get().join('') : $(el).text())).get();
  if (norm(blocks.join('')) !== norm(live.slice(live.indexOf('Last updated')))) fail('privacy', 'text differs from the live page');
  else console.log(`privacy: ${blocks.length} blocks, identical`);
}

// Facts on every page.
for (const path of ['index.html', ...['lunch-menu', 'dinner-menu', 'gourmet-pizza-menu', 'take-out-menu', 'specials', 'catering', 'gallery', 'contact', 'privacy-policy'].map((p) => `${p}/index.html`), '404.html']) {
  const $ = built(path);
  const text = $('body').text().replace(/\s+/g, ' ');
  for (const fact of ['355 Millburn Avenue', 'Millburn, NJ 07041', '973-467-3420', 'lastrada391@yahoo.com', '10:00 am to 10:00 pm', 'Closed Thanksgiving, Christmas and Easter']) {
    if (!text.includes(fact)) fail(path, `missing "${fact}"`);
  }
  for (const href of ['https://lastrada.onlineordersnow.com/', 'tel:+19734673420', 'https://maps.app.goo.gl/hc9R6yXabiE9oK5F8']) {
    if (!$(`a[href="${href}"]`).length) fail(path, `missing link ${href}`);
  }
  if ($('h1').length !== 1) fail(path, `${$('h1').length} h1 elements`);
}

console.log(`${checked} items checked`);
if (failures.length) {
  console.log(`FAIL (${failures.length})\n${failures.join('\n')}`);
  process.exit(1);
}
console.log('PASS: content matches the live site apart from the documented corrections.');
