// Browser checks on the built site. `npm run check` runs the parts side by side.
//   node scripts/check-site.mjs layout chromium|webkit | interact | status | fallback | a11y
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, webkit } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { serve } from './serve.mjs';
import { statusAt } from '../src/js/status.js';
import { signupForm } from '../src/templates/layout.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const json = (n) => JSON.parse(readFileSync(`${root}content/${n}.json`, 'utf8'));
const site = json('site');
const PAGES = ['', 'lunch-menu/', 'dinner-menu/', 'gourmet-pizza-menu/', 'take-out-menu/', 'specials/', 'catering/', 'gallery/', 'contact/', 'privacy-policy/', '404.html'];
const ORDER = 'https://lastrada.onlineordersnow.com/';
const DIRECTIONS = 'https://maps.app.goo.gl/hc9R6yXabiE9oK5F8';

const [part = 'layout', engine = 'chromium'] = process.argv.slice(2);
const failures = [];
let passes = 0;
const ok = (condition, message) => {
  if (condition) passes++;
  else failures.push(message);
};

const server = await serve();
const browser = await (engine === 'webkit' ? webkit : chromium).launch();

async function open(path, options = {}) {
  const { viewport = { width: 1440, height: 900 }, reducedMotion = 'reduce', ...rest } = options;
  const context = await browser.newContext({ viewport, reducedMotion, ...rest });
  // The map is a third party; the checks do not need it from the network.
  await context.route('https://maps.google.com/**', (r) => r.fulfill({ contentType: 'text/html', body: 'map' }));
  const page = await context.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => r.status() >= 400 && !(path === '404.html' && r.url().endsWith('404.html')) && errors.push(`${r.status()} ${r.url()}`));
  await page.goto(server.url + path, { waitUntil: 'load' });
  return { page, context, errors };
}

const walk = async (page) => {
  const { height, step } = await page.evaluate(() => ({ height: document.documentElement.scrollHeight, step: innerHeight * 0.8 }));
  for (let y = 0; y <= height; y += step) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y);
    await page.waitForTimeout(15);
  }
  await page.waitForLoadState('networkidle');
};

async function layout() {
  const links = new Set();
  const widths = [[1440, 900], [1024, 768], [768, 1024], [390, 844], [320, 640], [844, 390]];
  const native = Object.fromEntries(Object.entries(json('images')).map(([id, im]) => [id, im.w]));
  // One context per width; pages within it run one after another.
  await Promise.all(
    widths.map(async ([width, height]) => {
      for (const path of PAGES) {
        const phone = width < 700;
        const { page, context, errors } = await open(path, { viewport: { width, height }, hasTouch: phone, reducedMotion: width % 2 ? 'reduce' : 'no-preference' });
        const at = `${path || 'home'} @${width}`;
        // The first screen shows the whole title, clear of the bottom bar.
        const title = await page.evaluate(() => {
          const bar = document.querySelector('.bar');
          const floor = bar && getComputedStyle(bar).display !== 'none' ? bar.getBoundingClientRect().top : innerHeight;
          return Math.round(document.querySelector('h1').getBoundingClientRect().bottom - floor);
        });
        ok(title <= 0, `${at}: the title is ${title}px below the first screen`);
        await walk(page);
        const result = await page.evaluate((native) => {
          const vw = document.documentElement.clientWidth;
          const out = { sideways: document.documentElement.scrollWidth - vw, broken: [], outside: [], cramped: [], ids: [], urls: [], soft: [] };
          // A photo drawn much larger than the file the browser picked looks blurred (unless that file is the original).
          for (const img of document.querySelectorAll('picture img')) {
            const m = img.currentSrc.match(/img\/(.+)-(\d+)\.(?:avif|webp|jpg)$/);
            if (!m || !native[m[1]] || !img.offsetWidth || !img.naturalWidth) continue;
            const [file, drawn] = [Number(m[2]), Math.max(img.offsetWidth, (img.offsetHeight * img.width) / img.height, (img.offsetHeight * img.naturalWidth) / img.naturalHeight)];
            if (file < native[m[1]] && drawn > file * 1.25) out.soft.push(`${m[1]} ${Math.round(drawn)}px from ${file}px`);
          }
          for (const img of document.images) if (img.complete && img.currentSrc && !img.naturalWidth) out.broken.push(img.currentSrc);
          // Text that sticks out of the screen (ignoring rows that are meant to scroll sideways).
          const scrollers = '.road__view, .catbar__links, dialog, .vh, .skip';
          for (const el of document.querySelectorAll('body *')) {
            if (el.closest(scrollers) || !el.getClientRects().length) continue;
            if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
            const r = el.getBoundingClientRect();
            if (getComputedStyle(el).visibility === 'hidden') continue;
            if (r.right > vw + 1 || r.left < -1) out.outside.push(`${el.tagName} "${el.textContent.trim().slice(0, 40)}" ${Math.round(r.left)}..${Math.round(r.right)}`);
          }
          // Words wider than their box.
          for (const el of document.querySelectorAll('h1, h2, h3, .btn, .nav__link, .bar a, .pick__name, .contact-phone, .visit__phone')) {
            if (el.getClientRects().length && getComputedStyle(el).display !== 'inline' && el.scrollWidth > el.clientWidth + 2) out.cramped.push(`${el.tagName} "${el.textContent.trim().slice(0, 40)}" ${el.scrollWidth}>${el.clientWidth}`);
          }
          for (const a of document.querySelectorAll('a[href*="#"]')) {
            const u = new URL(a.href);
            if (u.pathname === location.pathname && u.hash && !document.getElementById(u.hash.slice(1))) out.ids.push(u.hash);
          }
          for (const a of document.querySelectorAll('a[href]')) if (a.href.startsWith(location.origin)) out.urls.push(a.href);
          for (const s of document.querySelectorAll('[srcset]')) for (const c of s.getAttribute('srcset').split(',')) out.urls.push(new URL(c.trim().split(' ')[0], location.href).href);
          for (const s of document.querySelectorAll('img[src], link[href], script[src], [data-src]')) out.urls.push(new URL(s.getAttribute('src') || s.getAttribute('href') || s.dataset.src, location.href).href);
          return out;
        }, native);
        ok(!result.soft.length, `${at}: blurred photos: ${result.soft.slice(0, 4).join(' | ')}`);
        ok(result.sideways <= 0, `${at}: scrolls sideways by ${result.sideways}px`);
        ok(!result.broken.length, `${at}: broken images ${result.broken.join(' ')}`);
        ok(!result.outside.length, `${at}: text off screen: ${result.outside.slice(0, 4).join(' | ')}`);
        ok(!result.cramped.length, `${at}: text wider than its box: ${result.cramped.slice(0, 4).join(' | ')}`);
        ok(!result.ids.length, `${at}: anchors with no target ${result.ids.join(' ')}`);
        result.urls.forEach((u) => u.startsWith(server.url) && links.add(u.split('#')[0]));
        // The fixed bar must not sit on top of the last line of the page.
        if (width < 1024) {
          await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
          await page.waitForTimeout(150);
          const gap = await page.evaluate(() => document.querySelector('.bar').getBoundingClientRect().top - Math.max(...[...document.querySelectorAll('.footer__base > *')].map((e) => e.getBoundingClientRect().bottom)));
          ok(gap >= 0, `${at}: bottom bar covers the footer by ${Math.round(-gap)}px`);
        }
        ok(!errors.length, `${at}: ${[...new Set(errors)].join(' | ')}`);
        await context.close();
      }
    }),
  );
  if (engine === 'chromium') {
    const list = [...links];
    for (let i = 0; i < list.length; i += 40) {
      await Promise.all(
        list.slice(i, i + 40).map(async (u) => {
          const res = await fetch(u, { method: 'HEAD' });
          ok(res.status === 200, `broken link ${res.status} ${u}`);
        }),
      );
    }
    console.log(`${list.length} local links and files requested`);
  }
}

async function interact() {
  // ---- desktop, mouse and keyboard ----
  {
    const { page, context, errors } = await open('', { reducedMotion: 'no-preference' });
    const menus = page.locator('[data-drop] button');
    await menus.click();
    ok(await page.locator('#menu-drop').isVisible(), 'dropdown does not open on click');
    await page.keyboard.press('Escape');
    ok((await menus.getAttribute('aria-expanded')) === 'false', 'Escape does not close the dropdown');
    await menus.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(250);
    await page.keyboard.press('Tab');
    ok(await page.evaluate(() => document.activeElement.textContent.includes('Lunch menu')), 'keyboard cannot reach the first menu link');
    await page.keyboard.press('Escape');

    // Every pizza at every size, against the menu data rather than the page.
    const pies = json('gourmet').sections.find((s) => s.id === 'gourmet-pizza').blocks.filter((b) => b.t === 'item');
    await page.locator('[data-finder]').scrollIntoViewIfNeeded();
    let wrong = 0;
    for (const pie of pies) {
      await page.locator('.pz span', { hasText: new RegExp(`^${pie.name}$`) }).click();
      for (const [i, size] of ['Personal', 'Medium', 'Large'].entries()) {
        await page.locator('.sizes span', { hasText: size }).click();
        const shown = await page.evaluate(() => [document.querySelector('[data-pz-name]').textContent, document.querySelector('[data-pz-price]').textContent, document.querySelector('[data-pz-desc]').textContent]);
        const desc = pie.desc ? shown[2].replace(/\.$/, '') === pie.desc.replace(/\.$/, '') : shown[2].startsWith('Call ');
        if (shown[0] !== pie.name || shown[1] !== pie.price.split(' / ')[i] || !desc) wrong++;
      }
    }
    ok(pies.length === 22 && !wrong, `pizza finder: ${wrong} wrong of ${pies.length * 3}`);
    await page.locator('input[name="pizza"]').first().focus();
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowDown');
    ok((await page.locator('[data-pz-name]').textContent()) === pies[1].name, 'arrow keys do not move through the pizzas');

    await page.locator('[data-quotes]').scrollIntoViewIfNeeded();
    const quote = () => page.evaluate(() => document.querySelector('.guests blockquote.is-on').textContent.trim());
    const first = await quote();
    await page.getByRole('button', { name: 'Next quote' }).click();
    ok((await quote()) !== first, 'next quote does nothing');
    await page.getByRole('button', { name: 'Previous quote' }).click();
    ok((await quote()) === first, 'previous quote does not go back');

    // Plates: viewer, arrows, Escape, focus returns.
    await page.evaluate(() => {
      const road = document.querySelector('[data-road]');
      window.scrollTo({ top: road.getBoundingClientRect().top + scrollY - 100 + 2, behavior: 'instant' });
    });
    await page.waitForTimeout(900);
    ok(await page.locator('.road.is-pinned').count(), 'road section is not pinned on desktop');
    // The heading stays on screen while the road moves under it.
    const before = await page.evaluate(() => scrollY);
    await page.evaluate(() => window.scrollBy({ top: 700, behavior: 'instant' }));
    await page.waitForTimeout(900);
    ok(
      await page.evaluate(() => {
        const h = document.querySelector('.road__head h2');
        const r = h.getBoundingClientRect();
        return r.left >= 0 && r.right <= innerWidth && r.top >= 90 && r.bottom <= innerHeight && getComputedStyle(h.parentElement).opacity === '1';
      }),
      'the road heading leaves the screen while the road moves',
    );
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), before);
    await page.waitForTimeout(900);
    const plate = page.locator('[data-plate]').first();
    await plate.focus();
    await page.waitForTimeout(400);
    await page.keyboard.press('Enter');
    ok(await page.locator('#lightbox[open]').count(), 'plate does not open the viewer');
    const caption = await page.locator('#lightbox figcaption').textContent();
    await page.keyboard.press('ArrowRight');
    ok((await page.locator('#lightbox figcaption').textContent()) !== caption, 'right arrow does not change photo');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);
    ok(!(await page.locator('#lightbox[open]').count()), 'Escape does not close the viewer');
    ok(await page.evaluate(() => document.activeElement.hasAttribute('data-plate')), 'focus does not return to the plate');
    // Tab reaches the last plate and it comes into view.
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Tab');
      await page.waitForTimeout(500);
    }
    const last = await page.evaluate(() => {
      // The plate is a circle, rotated on focus: measure the circle, not the box around the rotated square.
      const el = document.activeElement;
      const r = el.getBoundingClientRect();
      const [x, y, radius] = [r.left + r.width / 2, r.top + r.height / 2, el.offsetWidth / 2];
      return { label: el.getAttribute('aria-label'), visible: x - radius >= 0 && x + radius <= innerWidth && y - radius >= 0 && y + radius <= innerHeight };
    });
    ok(last.label?.includes('Veal') && last.visible, `tabbing to the last plate: ${JSON.stringify(last)}`);

    await page.locator('[data-map]').click();
    ok((await page.locator('.map iframe').count()) === 1 && (await page.locator('.map').isVisible()), 'map does not open');
    ok(!errors.length, `home interactions: ${errors.join(' | ')}`);
    await context.close();
  }

  // ---- menu search, section links, catering sizes ----
  {
    const { page, context, errors } = await open('dinner-menu/');
    const dishes = json('dinner').sections.flatMap((s) => s.blocks.filter((b) => b.t === 'item').map((b) => `${b.name} ${b.desc} ${s.title}`.toLowerCase()));
    const visible = () => page.evaluate(() => [...document.querySelectorAll('.menu .dish')].filter((d) => d.offsetParent).length);
    const search = page.getByPlaceholder('Search dishes');
    await search.fill('shrimp');
    ok((await visible()) === dishes.filter((d) => d.includes('shrimp')).length, `search "shrimp" shows ${await visible()}`);
    ok((await page.locator('[data-count]').textContent()).includes('match'), 'search gives no count');
    await search.fill('sauteed');
    ok((await visible()) > 5, 'search without accents misses "sautéed"');
    await search.fill('zzzz');
    ok((await visible()) === 0 && (await page.locator('[data-empty]').isVisible()), 'no empty state');
    await page.getByRole('button', { name: 'Clear search' }).click();
    ok((await visible()) === dishes.length, 'clearing the search does not bring everything back');
    await page.locator('[data-catlinks] a', { hasText: 'Pesce' }).click();
    await page.waitForTimeout(500);
    const where = await page.evaluate(() => ({ head: document.querySelector('#pesce h2').getBoundingClientRect().top, bar: document.querySelector('.catbar').getBoundingClientRect().bottom, current: document.querySelector('[data-catlinks] [aria-current]')?.textContent }));
    ok(where.head >= where.bar - 2 && where.head < where.bar + 140 && where.current === 'Pesce', `section link lands badly: ${JSON.stringify(where)}`);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('.dish__thumb').first().click();
    ok(await page.locator('#lightbox[open]').count(), 'dish photo does not open');
    await page.getByRole('button', { name: 'Close' }).and(page.locator('.lightbox__close')).click();
    ok(!errors.length, `menu interactions: ${errors.join(' | ')}`);
    await context.close();
  }
  {
    const { page, context } = await open('catering/');
    const shown = (cls) => page.evaluate((c) => [...document.querySelectorAll(c)].filter((e) => e.offsetParent).length, cls);
    await page.getByRole('button', { name: 'Small, 8 – 10' }).click();
    ok((await shown('.size-l')) === 0 && (await shown('.size-s')) === 46, 'Small does not hide the large prices');
    await page.getByRole('button', { name: 'Large, 15 – 18' }).click();
    ok((await shown('.size-s')) === 0 && (await shown('.size-l')) === 46, 'Large does not hide the small prices');
    await page.getByRole('button', { name: 'Both sizes' }).click();
    ok((await shown('.size-s')) === 46 && (await shown('.size-l')) === 46, 'Both does not restore');
    await context.close();
  }

  // ---- gallery filters and viewer ----
  {
    const { page, context, errors } = await open('gallery/');
    const cats = Object.values(json('images')).map((i) => i.cats).filter(Boolean);
    for (const [label, cat] of [['Food', 'food'], ['Pizza', 'pizza'], ['Our rooms', 'rooms'], ['Catering', 'catering'], ['All', null]]) {
      await page.getByRole('button', { name: label, exact: true }).click();
      await page.waitForTimeout(200);
      const state = await page.evaluate(() => {
        const items = [...document.querySelectorAll('.gallery__grid > li')].filter((l) => !l.hidden);
        const rows = new Map();
        for (const li of items) {
          const r = li.getBoundingClientRect();
          const key = Math.round(r.top);
          rows.set(key, (rows.get(key) || 0) + r.width);
        }
        const grid = document.querySelector('.gallery__grid').clientWidth;
        return { photos: items.length - 1, holes: [...rows.values()].filter((w) => w < grid - 130).length };
      });
      const expected = cat ? cats.filter((c) => c === cat).length : cats.length;
      ok(state.photos === expected, `filter ${label}: ${state.photos} photos, expected ${expected}`);
      ok(!state.holes, `filter ${label}: ${state.holes} row(s) with a hole`);
    }
    await page.locator('.shot button').first().click();
    const src = () => page.locator('#lightbox img').getAttribute('src');
    // Wait for the photo, so the drag starts on a real image as it would for a visitor.
    await page.waitForFunction(() => document.querySelector('#lightbox img').naturalWidth > 0);
    const a = await src();
    await page.mouse.move(900, 450);
    await page.mouse.down();
    await page.mouse.move(600, 450, { steps: 4 });
    await page.mouse.up();
    ok((await src()) !== a, 'swipe does not change photo');
    for (let i = 0; i < 8; i++) await page.keyboard.press('Tab');
    ok(await page.evaluate(() => document.activeElement.closest('#lightbox') !== null || document.activeElement === document.body), 'focus escapes the photo viewer');
    await page.keyboard.press('Escape');
    ok(!errors.length, `gallery: ${errors.join(' | ')}`);
    await context.close();
  }

  // ---- a mouse can reach every section of the longest menu ----
  {
    const { page, context } = await open('take-out-menu/');
    const next = page.getByRole('button', { name: 'Show more sections' });
    ok(await next.isVisible(), 'no arrow for the sections that do not fit');
    for (let i = 0; i < 6 && (await next.isVisible()); i++) {
      await next.click();
      await page.waitForTimeout(150);
    }
    const last = page.locator('.catbar__links a').last();
    ok(await last.evaluate((a) => a.getBoundingClientRect().right <= a.closest('ul').getBoundingClientRect().right + 1), 'the arrows do not reach the last section');
    ok(await page.getByRole('button', { name: 'Show earlier sections' }).isVisible(), 'no way back to the first sections');
    await context.close();
  }

  // ---- photo rows and the lost page ----
  for (const path of ['catering/', 'contact/', 'gourmet-pizza-menu/', 'take-out-menu/']) {
    const { page, context } = await open(path);
    await page.locator('.strip button').first().click();
    ok(await page.locator('#lightbox[open]').count(), `${path}: a photo in the row does not open`);
    await context.close();
  }
  {
    const { page, context } = await open('no-such-page');
    await page.locator('.lost__menus a', { hasText: 'Dinner menu' }).click();
    await page.waitForURL(/dinner-menu/);
    ok((await page.locator('.dish').count()) > 50, 'the lost page does not lead to the menu');
    await context.close();
  }

  // ---- a real touch swipe on a phone ----
  if (engine === 'chromium') {
    const { page, context } = await open('gallery/', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await page.locator('.shot button').first().tap();
    await page.waitForFunction(() => document.querySelector('#lightbox img').naturalWidth > 0);
    const src = () => page.locator('#lightbox img').getAttribute('src');
    const before = await src();
    const touch = await context.newCDPSession(page);
    const at = (type, x) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: 420 }] });
    await at('touchStart', 300);
    for (let x = 270; x >= 90; x -= 30) await at('touchMove', x);
    await at('touchEnd');
    await page.waitForTimeout(200);
    ok((await page.locator('#lightbox[open]').count()) === 1 && (await src()) !== before, 'touch swipe does not change photo');
    await context.close();
  }

  // ---- forms: never pretend to send, always open a prepared email ----
  {
    const { page, context } = await open('contact/');
    await page.evaluate(() => document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="mailto:"]');
      if (a) {
        e.preventDefault();
        (window.__mail ||= []).push(a.href);
      }
    }, true));
    await page.getByLabel('Name').fill('Test Person');
    await page.locator('#c-email').fill('test@example.com');
    await page.getByLabel('Comments').fill('A table for four & a question?');
    await page.getByRole('button', { name: 'Write us an email' }).click();
    const mail = await page.evaluate(() => (window.__mail || []).map(decodeURIComponent));
    ok(mail[0]?.startsWith('mailto:lastrada391@yahoo.com?subject=Message from Test Person') && mail[0].includes('A table for four & a question?'), `contact email: ${mail[0]}`);
    await context.close();
  }
  {
    // Not connected: the form must be visibly off. Connected: it must post the address to Mailchimp.
    const { page, context } = await open('contact/');
    if (!site.signupAction) {
      ok((await page.locator('#signup-email').isDisabled()) && (await page.getByRole('button', { name: 'Sign up' }).isDisabled()), 'sign-up: unconnected form is not disabled');
      ok((await page.locator('.signup__note').textContent()).includes('not switched on'), 'sign-up: unconnected form does not say so');
    }
    const action = 'https://example.us1.list-manage.com/subscribe/post?u=testu&id=testid';
    let sent = null;
    await context.route('https://example.us1.list-manage.com/**', (route) => {
      sent = { method: route.request().method(), url: route.request().url(), body: route.request().postData() };
      return route.fulfill({ contentType: 'text/html', body: 'ok' });
    });
    await page.evaluate((html) => (document.querySelector('.signup').outerHTML = html), signupForm(action));
    await page.locator('#signup-email').fill('test@example.com');
    const [tab] = await Promise.all([context.waitForEvent('page'), page.getByRole('button', { name: 'Sign up' }).click()]);
    await tab.waitForLoadState();
    ok(sent?.method === 'POST' && sent.url === action && sent.body === 'EMAIL=test%40example.com&b_testu_testid=', `sign-up post: ${JSON.stringify(sent)}`);
    await context.close();
  }

  // ---- phone, by touch ----
  for (const path of PAGES) {
    const { page, context, errors } = await open(path, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const bar = await page.evaluate(() => [...document.querySelectorAll('.bar a')].map((a) => ({ href: a.getAttribute('href'), h: a.getBoundingClientRect().height, w: a.getBoundingClientRect().width, seen: a.getBoundingClientRect().bottom <= innerHeight })));
    ok(bar.length === 4 && bar.every((b) => b.h >= 48 && b.w >= 48 && b.seen), `${path}: bottom bar targets ${JSON.stringify(bar)}`);
    ok(bar[0]?.href === ORDER && bar[2]?.href === 'tel:+19734673420' && bar[3]?.href === DIRECTIONS, `${path}: bottom bar links wrong`);
    ok(await page.locator('.header-status').isVisible(), `${path}: hours not reachable from the top of the page`);
    await page.locator('.bar a[data-open]').tap();
    ok((await page.locator('#menus-sheet[open] li a').count()) === 6 && (await page.locator('#menus-sheet li a').first().isVisible()), `${path}: Menus does not open the list`);
    await page.locator('#menus-sheet [data-close]').tap();
    ok(!(await page.locator('#menus-sheet[open]').count()), `${path}: menu list does not close`);
    await page.locator('.header-burger').tap();
    ok(await page.locator('#nav-dialog[open]').count(), `${path}: menu button does nothing`);
    await page.locator('#nav-dialog [data-close]').tap();
    ok(!errors.length, `${path} phone: ${errors.join(' | ')}`);
    await context.close();
  }
  {
    const { page, context } = await open('', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await page.locator('.header-burger').tap();
    await page.locator('#nav-dialog a', { hasText: 'Dinner menu' }).tap();
    await page.waitForURL(/dinner-menu/);
    ok(true, 'navigation from the phone menu');
    await page.goto(server.url);
    await page.locator('.pz span', { hasText: 'Pizza Romano' }).tap();
    ok((await page.locator('[data-pz-name]').textContent()) === 'Pizza Romano', 'finder does not respond to touch');
    const stage = await page.evaluate(() => {
      const r = document.querySelector('.finder__stage').getBoundingClientRect();
      return r.top >= -1 && r.bottom <= innerHeight - 64;
    });
    ok(stage, 'on a phone the chosen pizza is not on screen after tapping a name');
    await context.close();
  }
}

async function status() {
  // Unit cases across years, then the page itself with a visitor far from New Jersey.
  const cases = [
    ['2026-12-25T12:00:00-05:00', 'Closed today for Christmas'],
    ['2026-12-24T09:59:00-05:00', 'Opens at 10:00 am'],
    ['2026-12-24T10:00:00-05:00', 'Open now, until 10:00 pm'],
    ['2026-12-24T21:59:00-05:00', 'Open now, until 10:00 pm'],
    ['2026-12-24T22:00:00-05:00', 'Closed now, and tomorrow for Christmas'],
    ['2026-12-26T22:00:00-05:00', 'Closed now. Opens at 10:00 am tomorrow'],
    ['2026-11-26T12:00:00-05:00', 'Closed today for Thanksgiving'],
    ['2027-11-25T12:00:00-05:00', 'Closed today for Thanksgiving'],
    ['2027-03-28T12:00:00-04:00', 'Closed today for Easter'],
    ['2026-04-05T12:00:00-04:00', 'Closed today for Easter'],
    ['2028-04-16T12:00:00-04:00', 'Closed today for Easter'],
    ['2027-03-27T22:30:00-04:00', 'Closed now, and tomorrow for Easter'],
    ['2027-07-14T09:59:00-04:00', 'Opens at 10:00 am'],
    ['2027-07-14T10:00:00-04:00', 'Open now, until 10:00 pm'],
    ['2027-07-14T00:00:00-04:00', 'Opens at 10:00 am'],
  ];
  for (const [when, expected] of cases) ok(statusAt(new Date(when)) === expected, `status at ${when}: ${statusAt(new Date(when))}`);
  for (const timezoneId of ['Asia/Kolkata', 'America/Los_Angeles']) {
    for (const [when, expected] of cases.slice(0, 9)) {
      const context = await browser.newContext({ timezoneId, viewport: { width: 390, height: 844 } });
      const page = await context.newPage();
      await page.clock.setFixedTime(new Date(when));
      await page.goto(server.url + 'contact/');
      const shown = await page.locator('[data-status]').allTextContents();
      ok(shown.length >= 3 && shown.every((t) => t === expected), `${timezoneId} ${when}: ${JSON.stringify(shown)}`);
      await context.close();
    }
  }
}

async function fallback() {
  // ---- without JavaScript ----
  for (const path of PAGES) {
    for (const width of [1440, 390]) {
      const { page, context, errors } = await open(path, { viewport: { width, height: 844 }, javaScriptEnabled: false });
      const state = await page.evaluate(() => ({
        sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        hidden: [...document.querySelectorAll('main .dish, main blockquote, main .stop, main .shot, main h1, main h2, .pz__info')].filter((e) => !e.getClientRects().length || getComputedStyle(e).visibility === 'hidden' || getComputedStyle(e).opacity === '0').map((e) => e.textContent.trim().slice(0, 30)),
        hours: document.body.innerText.includes('10:00 am to 10:00 pm'),
        dead: [...document.querySelectorAll('[data-map], .filters, .search, .motion-switch, .tray-size__pick')].filter((e) => e.getClientRects().length).map((e) => e.className || e.tagName),
      }));
      const at = `no JavaScript, ${path || 'home'} @${width}`;
      ok(state.sideways <= 0, `${at}: sideways ${state.sideways}px`);
      ok(!state.hidden.length, `${at}: hidden content ${state.hidden.slice(0, 4).join(' | ')}`);
      ok(state.hours, `${at}: hours not shown`);
      ok(!state.dead.length, `${at}: controls that cannot work are shown: ${state.dead.join(', ')}`);
      ok(!errors.length, `${at}: ${errors.join(' | ')}`);
      if (path === '' && width === 1440) {
        await page.locator('[data-drop] button').hover();
        ok(await page.locator('#menu-drop').isVisible(), `${at}: menus dropdown does not open on hover`);
      }
      await context.close();
    }
  }
  // ---- reduced motion, both from the device and from the footer switch ----
  {
    const { page, context } = await open('', { reducedMotion: 'reduce' });
    ok(!(await page.locator('.is-scrolly, .is-pinned, html.lenis, html.show-intro').count()), 'reduced motion still moves the page');
    await walk(page);
    ok(!(await page.locator('.pre-reveal').count()), 'reduced motion leaves content waiting to appear');
    await context.close();
  }
  {
    const { page, context } = await open('', { reducedMotion: 'no-preference' });
    await page.waitForTimeout(300);
    ok(await page.locator('.hero.is-scrolly').count(), 'motion is not running by default');
    await page.locator('[data-motion]').scrollIntoViewIfNeeded();
    await Promise.all([page.waitForEvent('load'), page.locator('[data-motion]').click()]);
    await page.waitForTimeout(300);
    ok((await page.locator('html.reduce-motion').count()) === 1 && !(await page.locator('.is-scrolly, .is-pinned').count()), 'Reduce motion switch does not stop movement');
    await context.close();
  }
  // ---- entrances never leave anything hidden, however the visitor moves ----
  for (const [path, width] of [['', 1440], ['', 390], ['lunch-menu/', 390], ['gallery/', 1440]]) {
    const { page, context } = await open(path, { viewport: { width, height: 844 }, reducedMotion: 'no-preference' });
    await page.waitForTimeout(1000);
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await page.waitForTimeout(700);
    ok((await page.locator('.pre-reveal').count()) === 0, `${path || 'home'} @${width}: jumping to the end leaves content hidden`);
    await context.close();
  }
  {
    const { page, context } = await open('gallery/', { reducedMotion: 'no-preference' });
    await page.waitForTimeout(800);
    for (const name of ['Pizza', 'Our rooms', 'All']) {
      await page.getByRole('button', { name, exact: true }).click();
      await page.waitForTimeout(800);
      const unseen = await page.evaluate(() => [...document.querySelectorAll('.shot')].filter((s) => !s.hidden && s.getBoundingClientRect().top < innerHeight * 0.85 && getComputedStyle(s).opacity !== '1').length);
      ok(!unseen, `gallery filter ${name}: ${unseen} photo(s) on screen are invisible`);
    }
    await context.close();
  }
  // ---- the intro is short and never blocks a click ----
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
    const page = await context.newPage();
    await page.goto(server.url, { waitUntil: 'commit' });
    await page.waitForSelector('.header-order');
    ok(await page.evaluate(() => document.elementFromPoint(...(() => { const r = document.querySelector('.header-order').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()).closest('.header-order') !== null), 'intro blocks the Order button');
    await page.waitForTimeout(1200);
    ok(await page.evaluate(() => getComputedStyle(document.querySelector('.intro')).visibility === 'hidden'), 'intro still showing after 1.2s');
    await page.reload();
    ok(!(await page.locator('html.show-intro').count()), 'intro plays again in the same visit');
    await context.close();
  }
  // ---- opened by double-click ----
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(pathToFileURL(`${root}dist/index.html`).href);
    await page.waitForTimeout(500);
    const fonts = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, ''));
    });
    ok(fonts.includes('Federo Local') && fonts.includes('Hanken Local'), `file://: fonts loaded ${fonts}`);
    ok(await page.evaluate(() => [...document.images].some((i) => i.naturalWidth > 0)), 'file://: images do not load');
    ok((await page.locator('[data-status]').first().textContent()) !== '', 'file://: scripts did not run');
    await page.locator('.nav__link', { hasText: 'Gallery' }).click();
    await page.waitForURL(/gallery\/index\.html/);
    ok((await page.locator('.shot').count()) > 40, 'file://: cannot move between pages');
    ok(!errors.length, `file://: ${errors.join(' | ')}`);
    await context.close();
  }
}

async function a11y() {
  for (const path of PAGES) {
    for (const width of [1440, 390]) {
      const { page, context } = await open(path, { viewport: { width, height: 844 } });
      const { violations } = await new AxeBuilder({ page }).analyze();
      const serious = violations.filter((v) => ['serious', 'critical'].includes(v.impact));
      ok(!serious.length, `axe ${path || 'home'} @${width}: ${serious.map((v) => `${v.id} (${v.nodes.length}) ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(', ')}`).join('; ')}`);
      for (const v of violations) if (!['serious', 'critical'].includes(v.impact)) console.log(`note ${path || 'home'} @${width}: ${v.impact} ${v.id} (${v.nodes.length})`);
      await context.close();
    }
  }
  // Keyboard focus is visible on the first controls of the home page.
  const { page, context } = await open('');
  let invisible = 0;
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press('Tab');
    const shown = await page.evaluate(() => {
      const el = document.activeElement;
      const target = el.matches('input.vh') ? el.nextElementSibling : el;
      const s = getComputedStyle(target);
      return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2;
    });
    if (!shown) invisible++;
  }
  ok(!invisible, `${invisible} of 25 focused controls show no focus ring`);
  await context.close();
}

try {
  await { layout, interact, status, fallback, a11y }[part]();
} catch (error) {
  failures.push(`check crashed: ${error.message.split('\n').slice(0, 6).join(' ')}`);
}
await browser.close();
server.close();
console.log(`${part} ${engine}: ${passes} passed, ${failures.length} failed`);
if (failures.length) {
  console.log(failures.map((f) => `  FAIL ${f}`).join('\n'));
  process.exit(1);
}
