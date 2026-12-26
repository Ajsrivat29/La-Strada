// Reads source/snapshot/*.html (the live site) and writes content/*.json with the listed corrections applied.
import { readFileSync, writeFileSync } from 'node:fs';
import { load } from 'cheerio';
import { applyCorrections, fixSpecial } from './corrections.mjs';

const root = new URL('../', import.meta.url);
const snap = (p) => load(readFileSync(new URL(`source/snapshot/${p}.html`, root), 'utf8'));
const save = (name, data) => writeFileSync(new URL(`content/${name}.json`, root), JSON.stringify(data, null, 2) + '\n');
const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const photoId = (src) => src ? src.split('/').pop().replace(/-\d+x\d+(?=\.\w+$)/, '').replace(/\.\w+$/, '') : null;

const item = ($, li) => {
  const e = $(li);
  const img = e.find('img');
  return {
    t: 'item',
    name: clean(e.find('.elementor-price-list-title').text()),
    price: clean(e.find('.elementor-price-list-price').text()),
    desc: clean(e.find('.elementor-price-list-description').text()),
    photo: photoId(img.attr('data-src') || img.attr('src')),
  };
};

// Each <p>, split on <br>, becomes one note line.
const noteLines = ($, el) => {
  const out = [];
  $(el).find('p').each((_, p) => {
    const html = $(p).html().replace(/<br\s*\/?>/gi, '\n');
    for (const line of load(`<div>${html}</div>`)('div').text().split('\n')) {
      if (clean(line)) out.push({ t: 'note', text: clean(line) });
    }
  });
  return out;
};

function menu(id, page) {
  const $ = snap(page);
  const main = $('[data-elementor-type="wp-page"]');
  const intro = clean(main.find('.elementor-widget-text-editor').filter((_, e) => !$(e).closest('.e-n-accordion').length).first().text()) || null;
  const pdf = main.find('a.elementor-button[href$=".pdf"]').attr('href');
  const sections = main.find('.e-n-accordion-item').map((_, d) => {
    const title = clean($(d).find('.e-n-accordion-item-title-text').text());
    const blocks = [];
    $(d).find('.elementor-widget').each((_, w) => {
      const type = $(w).attr('data-widget_type');
      if (type === 'price-list.default') $(w).find('.elementor-price-list > li').each((_, li) => { blocks.push(item($, li)); });
      else if (type === 'heading.default') blocks.push({ t: 'h', text: clean($(w).text()) });
      else if (type === 'text-editor.default') blocks.push(...noteLines($, w));
    });
    return { title, blocks };
  }).get();
  const data = { id, title: clean(main.find('h1.elementor-heading-title').first().text()), intro, pdf: pdf.split('/').pop(), sections };
  applyCorrections(id, data);
  for (const s of data.sections) s.id = slug(s.title);
  save(id, data);
  return data;
}

function specials() {
  const $ = snap('specials');
  const lists = $('[data-elementor-type="wp-page"] .elementor-widget-price-list');
  if (lists.length !== 2) throw new Error(`expected 2 specials lists, got ${lists.length}`);
  const titles = { dinner: 'Dinner specials', lunch: 'Lunch specials' };
  const sections = ['dinner', 'lunch'].map((id, i) => ({
    id, title: titles[id],
    items: $(lists[i]).find('.elementor-price-list > li').map((_, li) => fixSpecial(id, item($, li))).get(),
  }));
  const data = { title: 'Daily specials', sections };
  save('specials', data);
  return data;
}

function privacy() {
  const $ = snap('privacy-policy');
  const box = $('[data-elementor-type="wp-page"] .elementor-widget-text-editor').first();
  const blocks = [];
  box.find('p, h2, ul').each((_, el) => {
    const tag = el.tagName.toLowerCase();
    if (tag === 'ul') blocks.push({ t: 'ul', items: $(el).find('li').map((_, li) => clean($(li).text())).get() });
    else blocks.push({ t: tag, text: clean($(el).text()) });
  });
  save('privacy', { title: 'Privacy Policy', blocks });
}

const menus = [
  menu('lunch', 'lunch-menu'),
  menu('dinner', 'dinner-menu'),
  menu('gourmet', 'gourmet-pizza-menu'),
  menu('takeout', 'take-out-menu'),
  menu('catering', 'catering'),
];
const sp = specials();
privacy();
for (const m of menus) console.log(m.id.padEnd(9), m.sections.length, 'sections', m.sections.flatMap((s) => s.blocks).filter((b) => b.t === 'item').length, 'items');
console.log('specials ', sp.sections.map((s) => s.items.length).join(' + '), 'items');
