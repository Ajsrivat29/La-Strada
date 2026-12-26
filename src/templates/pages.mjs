import { site, content, images, picture, trayPhoto, needsBetter, lightboxData, asset, url, esc, icon, MENUS } from './util.mjs';
import { DISH_PHOTOS } from '../photos.mjs';
import { polygon } from '../road.mjs';
import { rows, shotSizes } from '../js/rows.js';

const SITE = 'La Strada Nuova';
const PLACE = `${SITE}, ${site.city}, ${site.state}`;
const pdf = (base, name) => asset(base, `pdf/${name}`);
const tel = `tel:${site.tel}`;

// A row of photos that closes a page, each one opening large.
const strip = (base, label, ids) => `<section class="strip" aria-label="${label}">
  <ul>${ids.map((id) => `<li data-reveal><button type="button" class="cover" ${lightboxData(base, id, 'strip')} aria-label="See a larger photo: ${esc(images[id].alt)}">${picture(base, id, { sizes: ids.length === 3 ? '(min-width: 1024px) 33vw, 50vw' : '(min-width: 1024px) 25vw, 50vw', ratio: 1, alt: '' })}</button></li>`).join('')}</ul>
</section>`;

// ---------- menus ----------

// "Sizes: Personal / Medium / Large" in a section becomes labels on its prices.
function sizeLabels(section) {
  for (const b of section.blocks) {
    const m = b.t === 'note' && b.text.match(/^Sizes: (.+)$/);
    if (m) return m[1].split(' / ');
  }
  return null;
}

function price(value, labels) {
  const parts = value.split(' / ');
  if (parts.length === 1) return `<p class="dish__price">${esc(value)}</p>`;
  const labelled = labels && labels.length === parts.length && parts.every((p) => p.startsWith('$'));
  return `<p class="dish__price dish__price--many">${parts.map((p, i) => `<span>${labelled ? `<small>${esc(labels[i])}</small> ` : ''}${esc(p)}</span>`).join('<span class="vh">, </span>')}</p>`;
}

function dish(base, b, section, labels) {
  const id = b.photo && DISH_PHOTOS[b.photo];
  const thumb = id
    ? `<button type="button" class="dish__thumb" ${lightboxData(base, id, 'dishes', b.name)} aria-label="See a photo of ${esc(b.name)}"><span class="dish__round cover">${picture(base, id, { sizes: '96px', alt: '' })}</span><span class="dish__big cover" aria-hidden="true">${picture(base, id, { sizes: '96px', alt: '' })}</span></button>`
    : '';
  return `<li class="dish${id ? ' dish--photo' : ''}" data-find="${esc(`${b.name} ${b.desc || ''} ${section.title}`)}">
          ${thumb}<div class="dish__text"><h3>${esc(b.name)}</h3>${b.desc ? `<p>${esc(b.desc)}</p>` : ''}</div>
          ${price(b.price, labels)}
        </li>`;
}

function section(base, s, skipNotes = []) {
  const labels = sizeLabels(s);
  let html = '';
  let list = [];
  const flush = () => {
    if (list.length) html += `<ul class="dishes">${list.join('')}</ul>`;
    list = [];
  };
  for (const b of s.blocks) {
    if (b.t === 'item') list.push(dish(base, b, s, labels));
    else {
      flush();
      if (b.t === 'h') html += `<h3 class="menu-sec__sub">${esc(b.text)}</h3>`;
      else if (!skipNotes.includes(b.text)) html += `<p class="menu-note">${esc(b.text)}</p>`;
    }
  }
  flush();
  return `<section class="menu-sec" id="${s.id}" aria-labelledby="h-${s.id}">
      <h2 id="h-${s.id}" data-reveal>${esc(s.title)}</h2>
      <div class="menu-sec__body">${html}</div>
    </section>`;
}

const catbar = (sections) => `<div class="catbar on-dark">
  <nav class="catbar__nav" aria-label="Menu sections">
    <button type="button" class="catbar__step" data-catstep="-1" aria-label="Show earlier sections" hidden>${icon.left}</button>
    <ul class="catbar__links" data-catlinks data-lenis-prevent-horizontal>${sections.map((s) => `<li><a href="#${s.id}">${esc(s.title)}</a></li>`).join('')}</ul>
    <button type="button" class="catbar__step" data-catstep="1" aria-label="Show more sections" hidden>${icon.right}</button>
  </nav>
  <div class="search" role="search">${icon.search}<label class="vh" for="q">Search this menu</label><input id="q" type="search" placeholder="Search dishes" autocomplete="off" data-search></div>
</div>`;

const searchResult = `<p class="search-count" role="status" data-count></p>
  <div class="search-empty" data-empty hidden>
    <p data-empty-text></p>
    <p class="actions"><button type="button" class="btn btn--ink" data-clear>Clear search</button><a class="btn btn--white" href="${tel}">Call ${site.phone}</a></p>
  </div>`;

// One large photo, or a block of four when none of them is sharp enough to fill the space alone.
function headPhotos(base, photo) {
  if (!Array.isArray(photo)) return `<div class="menu-head__photo cover">${picture(base, photo, { sizes: '(min-width: 1024px) 42vw, 100vw', ratio: [0.98, 1.79], priority: true })}</div>`;
  return `<div class="menu-head__photo menu-head__photo--trays on-dark">${photo.map((id) => trayPhoto(base, id, { sizes: '(min-width: 1024px) 21vw, 46vw', lazy: false })).join('')}</div>`;
}

function menuHead(base, { title, intro, photo, actions, note, tabs }) {
  return `<section class="menu-head">
  <div class="menu-head__text">
    <h1>${title}</h1>
    ${intro ? `<p class="menu-head__intro">${esc(intro)}</p>` : ''}
    <p class="actions">${actions}</p>
    ${note ? `<p class="menu-head__note">${note}</p>` : ''}
    ${tabs}
  </div>
  ${headPhotos(base, photo)}
</section>`;
}

const tabs = (base, current) => `<nav class="menu-tabs" aria-label="Our menus"><ul>${MENUS.map((m) => `<li><a href="${url(base, m.slug)}"${m.slug === current ? ' aria-current="page"' : ''}>${m.short}</a></li>`).join('')}</ul></nav>`;

const STRIPS = {
  gourmet: ['white-pie', 'broadway', 'caribbean', 'ranch'],
  takeout: ['square-pie', 'knots', 'counter', 'heart-pie'],
};

function menuPage(base, menu) {
  const data = content[menu.key];
  return {
    page: menu.slug,
    title: `${menu.title} | ${SITE}, Millburn NJ`,
    description: `The ${menu.title.toLowerCase()} at ${SITE} in Millburn, NJ, with prices. ${data.sections.slice(0, 5).map((s) => s.title).join(', ')} and more. Call ${site.phone}.`,
    body: `${menuHead(base, {
      title: menu.title,
      intro: data.intro || PLACE,
      photo: menu.photo,
      actions: `<a class="btn btn--gold" href="${site.order}">Order online</a><a class="btn btn--white" href="${pdf(base, data.pdf)}">Printed menu (PDF)</a>`,
      note: 'The printed PDF may show older prices than this page.',
      tabs: tabs(base, menu.slug),
    })}
<div class="menu" data-menu>
${catbar(data.sections)}
<div class="menu-body">
  ${searchResult}
  ${data.sections.map((s) => section(base, s)).join('\n    ')}
</div>
</div>${STRIPS[menu.key] ? `\n${strip(base, 'Photos from our kitchen', STRIPS[menu.key])}` : ''}`,
  };
}

// ---------- catering ----------

function cateringPage(base) {
  const data = content.catering;
  const serving = data.sections[0].blocks.find((b) => b.t === 'note' && /Serves/.test(b.text)).text;
  const cell = (b) => {
    const [small, large] = b.price.split(' / ');
    const p = large
      ? `<p class="dish__price dish__price--many"><span class="size-s"><small>Small</small> ${esc(small)}</span><span class="vh">, </span><span class="size-l"><small>Large</small> ${esc(large)}</span></p>`
      : `<p class="dish__price">${esc(small)}</p>`;
    return `<li class="dish" data-find="${esc(`${b.name} ${b.desc || ''}`)}"><div class="dish__text"><h3>${esc(b.name)}</h3>${b.desc ? `<p>${esc(b.desc)}</p>` : ''}</div>${p}</li>`;
  };
  const sections = data.sections.map((s) => {
    let html = '';
    let list = [];
    const flush = () => {
      if (list.length) html += `<ul class="dishes">${list.join('')}</ul>`;
      list = [];
    };
    for (const b of s.blocks) {
      if (b.t === 'item') list.push(cell(b));
      else if (b.text !== serving) {
        flush();
        html += `<p class="menu-note">${esc(b.text)}</p>`;
      }
    }
    flush();
    return `<section class="menu-sec" id="${s.id}" aria-labelledby="h-${s.id}">
      <h2 id="h-${s.id}" data-reveal>${esc(s.title)}</h2>
      <div class="menu-sec__body">${html}</div>
    </section>`;
  });
  return {
    page: 'catering',
    title: `Catering | ${SITE}, Millburn NJ`,
    description: `Catering from ${SITE} in Millburn, NJ: chicken, veal, seafood, appetizers, salads, pasta and sandwiches in small and large trays. Call ${site.phone}.`,
    body: `${menuHead(base, {
      title: 'Catering',
      intro: `${site.partyText} ${site.partyLead}.`,
      photo: ['tray-mango', 'trays', 'tray-chicken', 'lunch-boxes'],
      actions: `<a class="btn btn--ink" href="${tel}">Call about catering</a><a class="btn btn--white" href="${pdf(base, data.pdf)}">Printed menu (PDF)</a>`,
      note: 'The printed PDF may show older prices than this page.',
      tabs: '',
    })}
<div class="menu" data-menu data-catering="both">
${catbar(data.sections)}
<div class="menu-body">
  <div class="tray-size">
    <p><strong>${esc(serving)}</strong></p>
    <div class="tray-size__pick" role="group" aria-label="Show prices for">
      <button type="button" data-tray="both" aria-pressed="true">Both sizes</button>
      <button type="button" data-tray="small" aria-pressed="false">Small, <span>8 – 10</span></button>
      <button type="button" data-tray="large" aria-pressed="false">Large, <span>15 – 18</span></button>
    </div>
  </div>
  ${searchResult}
  ${sections.join('\n    ')}
</div>
</div>
${strip(base, 'Our rooms for private parties', ['room-back', 'room-long', 'patio', 'room-windows'])}`,
  };
}

// ---------- specials ----------

function specialsPage(base) {
  const [dinner, lunch] = content.specials.sections;
  const field = (s, cls, photos) => `<section class="section specials ${cls}" id="${s.id}" aria-labelledby="h-${s.id}">
  <div class="grid">
    <div class="specials__list">
      <h2 id="h-${s.id}" data-reveal>${esc(s.title)}</h2>
      <ul class="dishes">${s.items.map((b) => `<li class="dish"><div class="dish__text"><h3>${esc(b.name)}</h3><p>${esc(b.desc)}</p></div><p class="dish__price">${esc(b.price)}</p></li>`).join('')}</ul>
    </div>
    <div class="specials__photos">${photos.map((id, i) => `<figure class="cover" data-reveal>${picture(base, id, i ? { sizes: '(min-width: 1024px) 15vw, 46vw', ratio: 1 } : { sizes: '(min-width: 1024px) 31vw, 92vw', ratio: 4 / 3 })}</figure>`).join('')}</div>
  </div>
</section>`;
  return {
    page: 'specials',
    title: `Daily specials | ${SITE}, Millburn NJ`,
    description: `Dinner and lunch specials at ${SITE} in Millburn, NJ, with prices. Call ${site.phone}.`,
    body: `${menuHead(base, {
      title: 'Daily specials',
      intro: `Dinner and lunch specials at ${PLACE}.`,
      photo: 'antipasti',
      actions: `<a class="btn btn--ink" href="#dinner">Dinner specials</a><a class="btn btn--white" href="#lunch">Lunch specials</a><a class="btn btn--gold" href="${site.order}">Order online</a>`,
      tabs: tabs(base),
    })}
${field(dinner, 'specials--dinner on-dark', ['risotto', 'mussels', 'entree'])}
${field(lunch, 'specials--lunch', ['salmon-salad', 'linguine-shrimp', 'tortellini'])}`,
  };
}

// ---------- gallery ----------

const CATS = [
  ['all', 'All'],
  ['food', 'Food'],
  ['pizza', 'Pizza'],
  ['rooms', 'Our rooms'],
  ['catering', 'Catering'],
];

function galleryPage(base) {
  // Mix the categories so the first screen shows the whole place.
  const queues = Object.fromEntries(CATS.slice(1).map(([c]) => [c, Object.keys(images).filter((id) => images[id].cats === c)]));
  const order = [];
  const turn = ['food', 'pizza', 'food', 'rooms', 'food', 'catering'];
  for (let i = 0; Object.values(queues).some((q) => q.length); i++) {
    const next = queues[turn[i % turn.length]].shift();
    if (next) order.push(next);
  }
  const hi = order.map((id) => images[id].w > 900);
  const { spans, tile } = rows(hi);
  const halves = spans.filter((s) => s !== 6).length;
  return {
    page: 'gallery',
    title: `Gallery | ${SITE}, Millburn NJ`,
    description: `Photos of the food, pizza, dining rooms and catering at ${SITE} in Millburn, NJ.`,
    body: `<section class="gallery on-dark">
  <div class="gallery__head">
    <div>
      <h1>Gallery</h1>
      <p>Our food, pizza and dining rooms in ${site.city}, ${site.state}.</p>
    </div>
    <div class="filters" role="group" aria-label="Filter photos">
      ${CATS.map(([c, label], i) => `<button type="button" data-filter="${c}" aria-pressed="${i === 0}">${label}</button>`).join('\n      ')}
    </div>
    <p class="vh" role="status" data-gallery-status></p>
  </div>
  <ul class="gallery__grid" data-gallery>
    ${order
      .map(
        (id, i) => `<li class="shot" data-reveal data-cat="${images[id].cats}" data-hi="${hi[i] ? 1 : 0}" data-span="${spans[i]}" style="--span:${spans[i]}"><button type="button" class="cover" ${lightboxData(base, id, 'gallery')} aria-label="Open photo: ${esc(images[id].alt)}${needsBetter(id) ? '. Better photo needed' : ''}">${picture(base, id, { sizes: shotSizes(spans[i], images[id].w / images[id].h), alt: '', lazy: i > 5 })}${needsBetter(id)}</button></li>`,
      )
      .join('\n    ')}
    <li class="shot shot--follow${halves % 2 ? ' is-half' : ''}" data-follow style="--span:${tile}"><a href="${site.instagram}">More on Instagram <span>@lastradamillburn</span></a></li>
  </ul>
</section>`,
  };
}

// ---------- contact ----------

function contactPage(base) {
  return {
    page: 'contact',
    title: `Contact us | ${SITE}, Millburn NJ`,
    description: `${SITE}, ${site.street}, ${site.city}, ${site.state} ${site.zip}. Phone ${site.phone}. Open every day, 10:00 am to 10:00 pm.`,
    body: `<section class="menu-head contact-head">
  <div class="menu-head__text">
    <h1>Contact us</h1>
    <p class="contact-tagline">${site.tagline}</p>
    <p><a class="contact-phone" href="${tel}">${site.phone}</a></p>
    <address class="contact-address">${site.street}<br>${site.city}, ${site.state} ${site.zip}</address>
    <p class="actions"><a class="btn btn--ink" href="${site.directions}">Get directions</a><a class="btn btn--gold" href="${site.order}">Order online</a><a class="btn btn--white" href="mailto:${site.email}">${site.email}</a></p>
  </div>
  <div class="menu-head__photo cover">${picture(base, 'room-windows', { sizes: '(min-width: 1280px) 42vw, (min-width: 1024px) 60vw, 100vw', priority: true })}</div>
</section>
<section class="section contact">
  <div class="grid">
    <div class="contact__form" data-reveal>
      <h2>Write to us</h2>
      <form class="form" data-mailto="contact" action="mailto:${site.email}" method="post" enctype="text/plain">
        <label for="c-name">Name</label><input id="c-name" name="name" autocomplete="name" required>
        <label for="c-email">Email</label><input id="c-email" name="email" type="email" autocomplete="email" required>
        <label for="c-comments">Comments</label><textarea id="c-comments" name="comments" rows="6" required></textarea>
        <button class="btn btn--ink" type="submit">Write us an email</button>
        <p class="form__note">This opens your email app with your message ready to send to ${site.email}.</p>
      </form>
    </div>
    <div class="contact__side" data-reveal>
      <h2 id="hours">Hours</h2>
      <p class="contact__hours">${site.hours}<br>${site.closed}</p>
      <p class="status" data-status hidden></p>
      <p class="actions"><button type="button" class="btn btn--ink" data-map="${site.mapEmbed}" aria-controls="contact-map">Show map</button></p>
      <div class="map" id="contact-map" data-map-slot hidden></div>
      <div class="contact__photo cover">${picture(base, 'storefront', { sizes: '(min-width: 1024px) 560px, 100vw' })}</div>
    </div>
  </div>
</section>
${strip(base, 'Our dining rooms and patio', ['room-long', 'patio', 'room-back'])}`,
  };
}

// ---------- privacy ----------

function privacyPage(base) {
  const data = content.privacy;
  const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const heads = data.blocks.filter((b) => b.t === 'h2');
  const body = data.blocks
    .map((b) => {
      if (b.t === 'h2') return `<h2 id="${slug(b.text)}" data-reveal>${esc(b.text)}</h2>`;
      if (b.t === 'ul') return `<ul>${b.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
      return `<p>${esc(b.text).replace(/(https?:\/\/[^\s]+?)(?=[.,]?(\s|$))/g, '<a href="$1">$1</a>')}</p>`;
    })
    .join('\n      ');
  return {
    page: 'privacy-policy',
    title: `Privacy policy | ${SITE}`,
    description: `The privacy policy of the ${SITE} website.`,
    body: `<section class="section legal">
  <div class="grid">
    <div class="legal__head">
      <h1>Privacy policy</h1>
      <p>${PLACE}</p>
      <nav aria-label="On this page"><ul>${heads.map((h) => `<li><a href="#${slug(h.text)}">${esc(h.text)}</a></li>`).join('')}</ul></nav>
    </div>
    <div class="legal__body">
      ${body}
    </div>
  </div>
</section>`,
  };
}

// ---------- 404 ----------

function notFoundPage(base) {
  return {
    page: '404',
    title: `Page not found | ${SITE}`,
    description: 'That page is not on this site.',
    body: `<section class="section lost">
  <div class="grid">
    <div class="lost__text">
      <h1>This road ends here</h1>
      <p>That page is not on this site. These will get you back.</p>
      <p class="actions"><a class="btn btn--ink" href="${url(base)}">Home</a><a class="btn btn--white" href="${url(base, 'dinner-menu')}">Dinner menu</a><a class="btn btn--gold" href="${site.order}">Order online</a><a class="btn btn--white" href="${tel}">Call ${site.phone}</a></p>
    </div>
    <div class="lost__photo cover" style="-webkit-clip-path:${polygon({ x: 0, y: 0, w: 1, h: 1 })};clip-path:${polygon({ x: 0, y: 0, w: 1, h: 1 })}">${picture(base, 'table', { sizes: '(min-width: 1024px) 55vw, 100vw', priority: true })}</div>
  </div>
  <ul class="lost__menus">${MENUS.map((m) => `<li><a href="${url(base, m.slug)}"><span class="cover">${picture(base, m.photo, { sizes: '(min-width: 1024px) 220px, 44vw', ratio: 1, alt: '' })}</span>${m.title}</a></li>`).join('')}</ul>
</section>`,
  };
}

export const pages = [
  ...MENUS.map((m) => ({ path: m.slug, base: '../', make: (base) => menuPage(base, m) })),
  { path: 'specials', base: '../', make: specialsPage },
  { path: 'catering', base: '../', make: cateringPage },
  { path: 'gallery', base: '../', make: galleryPage },
  { path: 'contact', base: '../', make: contactPage },
  { path: 'privacy-policy', base: '../', make: privacyPage },
  { path: '404', base: '/', file: '404.html', make: notFoundPage },
];
