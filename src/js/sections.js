// Page-specific interactions: home widgets, menus, catering sizes and the gallery.
import { rows, shotSizes } from './rows.js';
import { scroll } from './scroll.js';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const still = () => document.documentElement.classList.contains('reduce-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;

function pickMenu() {
  const list = $('[data-pick]');
  if (!list) return;
  const items = $$(':scope > li', list);
  const choose = (li) => items.forEach((i) => i.classList.toggle('is-active', i === li));
  list.classList.add('is-live');
  choose(items[0]);
  const ready = () => matchMedia('(min-width: 1024px)').matches && $$('img', list).forEach((img) => (img.loading = 'eager'));
  if (document.readyState === 'complete') ready();
  else addEventListener('load', ready, { once: true });
  for (const li of items) {
    li.addEventListener('pointerenter', () => choose(li));
    li.addEventListener('focusin', () => choose(li));
  }
}

function pizzaFinder() {
  const root = $('[data-finder]');
  if (!root) return;
  const name = $('[data-pz-name]', root);
  const desc = $('[data-pz-desc]', root);
  const price = $('[data-pz-price]', root);
  const live = $('[data-pz-live]', root);
  const pie = $('[data-pie]', root);
  const scale = [0.72, 0.86, 1];
  const update = (announce = true) => {
    const pizza = $('input[name="pizza"]:checked', root);
    const size = $('input[name="size"]:checked', root);
    const i = Number(size.value);
    const value = pizza.dataset.price.split(' / ')[i];
    name.textContent = pizza.dataset.name;
    desc.textContent = pizza.dataset.desc;
    price.textContent = value;
    pie.style.setProperty('--scale', scale[i]);
    pie.style.setProperty('--turn', `${((Number(pizza.value) * 47) % 90) - 45 + i * 8}deg`);
    if (announce) live.textContent = `${pizza.dataset.name}, ${size.nextElementSibling.textContent}, ${value}`;
  };
  root.addEventListener('change', () => update());
  update(false);
}

function quotes() {
  const box = $('[data-quotes]');
  if (!box) return;
  const all = $$('blockquote', box);
  let at = 0;
  const show = (i) => {
    at = (i + all.length) % all.length;
    all.forEach((q, n) => q.classList.toggle('is-on', n === at));
  };
  box.classList.add('is-live');
  show(0);
  box.setAttribute('aria-live', 'polite');
  $('[data-quote-prev]').addEventListener('click', () => show(at - 1));
  $('[data-quote-next]').addEventListener('click', () => show(at + 1));
}

// Accent-insensitive, so "jalapeno" finds "jalapeño".
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function menuSearch() {
  const menu = $('[data-menu]');
  if (!menu) return;
  const input = $('[data-search]', menu);
  const count = $('[data-count]', menu);
  const empty = $('[data-empty]', menu);
  const sections = $$('.menu-sec', menu);
  const dishes = $$('.dish', menu).map((el) => ({ el, text: plain(el.dataset.find) }));
  const links = new Map($$('[data-catlinks] a', menu).map((a) => [a.getAttribute('href').slice(1), a]));

  const run = () => {
    const query = input.value.trim();
    const words = plain(query).split(/\s+/).filter(Boolean);
    let found = 0;
    for (const d of dishes) {
      const hit = words.every((w) => d.text.includes(w));
      d.el.hidden = !hit;
      if (hit) found++;
    }
    for (const s of sections) {
      const hit = !words.length || $$('.dish', s).some((d) => !d.hidden);
      s.hidden = !hit;
      $$('.menu-note, .menu-sec__sub', s).forEach((n) => (n.hidden = words.length > 0));
      links.get(s.id).parentElement.hidden = !hit;
    }
    count.textContent = words.length ? `${found} ${found === 1 ? 'dish matches' : 'dishes match'}` : '';
    empty.hidden = !(words.length && !found);
    if (!empty.hidden) $('[data-empty-text]', empty).textContent = `No dishes match “${query}”. Try another word, or call us and ask.`;
    scroll.refresh();
    // Keep the results in view when searching from far down the list.
    const body = $('.menu-body', menu);
    if (body.getBoundingClientRect().top < 0) menu.scrollIntoView({ behavior: 'instant', block: 'start' });
  };
  input.addEventListener('input', run);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && input.value) {
      input.value = '';
      run();
    }
    if (e.key === 'Enter') input.blur();
  });
  $('[data-clear]', menu)?.addEventListener('click', () => {
    input.value = '';
    run();
    input.focus();
  });
}

// Marks the section being read in the sticky bar.
function sectionBar() {
  const list = $('[data-catlinks]');
  if (!list) return;
  const bar = list.closest('.catbar');
  const pairs = $$('a', list).map((a) => [a, document.getElementById(a.getAttribute('href').slice(1))]);
  let current = null;
  let waiting = false;
  const update = () => {
    waiting = false;
    const line = bar.getBoundingClientRect().bottom + 48;
    let next = null;
    for (const [a, section] of pairs) if (!section.hidden && section.getBoundingClientRect().top <= line) next = a;
    if (next === current) return;
    current?.removeAttribute('aria-current');
    current = next;
    if (!next) return;
    next.setAttribute('aria-current', 'true');
    list.scrollTo({ left: next.parentElement.offsetLeft - 16, behavior: still() ? 'instant' : 'smooth' });
  };
  addEventListener('scroll', () => {
    if (!waiting) requestAnimationFrame(update);
    waiting = true;
  }, { passive: true });
  update();
  steps(list);
}

// Arrows for a mouse, shown only when the row has more sections than fit. Fingers just swipe it.
function steps(list) {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const buttons = $$('[data-catstep]', list.parentElement);
  const show = () => {
    const room = list.scrollWidth - list.clientWidth;
    buttons[0].hidden = list.scrollLeft < 4;
    buttons[1].hidden = list.scrollLeft > room - 4;
    // A focused arrow that has just run out of road hands focus to the other one.
    const gone = buttons.find((b) => b.hidden && b === document.activeElement);
    if (gone) buttons.find((b) => !b.hidden)?.focus();
  };
  for (const b of buttons) {
    b.addEventListener('click', () => list.scrollBy({ left: Number(b.dataset.catstep) * list.clientWidth * 0.7, behavior: still() ? 'instant' : 'smooth' }));
  }
  list.addEventListener('scroll', show, { passive: true });
  new ResizeObserver(show).observe(list);
  show();
}

function cateringSizes() {
  const menu = $('[data-catering]');
  if (!menu) return;
  const buttons = $$('[data-tray]', menu);
  for (const b of buttons) {
    b.addEventListener('click', () => {
      menu.dataset.catering = b.dataset.tray;
      buttons.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    });
  }
}

function gallery() {
  const grid = $('[data-gallery]');
  if (!grid) return;
  const shots = $$('.shot:not([data-follow])', grid);
  const follow = $('[data-follow]', grid);
  const buttons = $$('[data-filter]');
  const status = $('[data-gallery-status]');
  for (const b of buttons) {
    b.addEventListener('click', () => {
      const cat = b.dataset.filter;
      buttons.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      for (const s of shots) s.hidden = cat !== 'all' && s.dataset.cat !== cat;
      const shown = shots.filter((s) => !s.hidden);
      const { spans, tile } = rows(shown.map((s) => s.dataset.hi === '1'));
      shown.forEach((s, i) => {
        s.dataset.span = spans[i];
        s.style.setProperty('--span', spans[i]);
        const img = s.querySelector('img');
        const sizes = shotSizes(spans[i], img.getAttribute('width') / img.getAttribute('height'));
        for (const el of s.querySelectorAll('source, img')) el.sizes = sizes;
      });
      follow.style.setProperty('--span', tile);
      follow.classList.toggle('is-half', spans.filter((s) => s !== 6).length % 2 === 1);
      if (!still()) shown.slice(0, 12).forEach((s, i) => s.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 350, delay: i * 30, easing: 'ease-out', fill: 'backwards' }));
      status.textContent = `${shown.length} photos`;
      scroll.refresh();
    });
  }
}

export function startSections() {
  pickMenu();
  pizzaFinder();
  quotes();
  menuSearch();
  sectionBar();
  cateringSizes();
  gallery();
}
