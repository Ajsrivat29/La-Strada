import { site, content, images, picture, trayPhoto, lightboxData, asset, url, esc, icon, MENUS, NARROW } from './util.mjs';
import { polygon, HERO_WINDOW } from '../road.mjs';

const item = (menu, name) => {
  for (const s of content[menu].sections) for (const b of s.blocks) if (b.t === 'item' && b.name === name) return b;
  throw new Error(`"${name}" is not on the ${menu} menu`);
};

// The hero slot is taller than it is wide on a phone, so phones get an upright crop of the table
// and no downloaded pixel is thrown away.
const HERO = { sizes: '100vw', narrow: 'table-tall' };

function hero(base) {
  return `<section class="hero" data-hero>
  <div class="hero__stage">
    <div class="hero__photo cover" data-hero-photo style="--clip-wide:${polygon(HERO_WINDOW.wide)};--clip-narrow:${polygon(HERO_WINDOW.narrow)}">
      ${picture(base, 'table', { ...HERO, priority: true })}
    </div>
    <div class="hero__text" data-hero-text>
      <h1>La <br>Strada</h1>
      <p class="hero__tagline">${site.tagline}</p>
      <div class="hero__more">
        <p>${site.dietary}</p>
        <p class="actions"><a class="btn btn--gold" href="${site.order}">Order online</a><a class="btn btn--ink" href="${url(base, 'specials')}">See our specials</a></p>
        <p><span class="status" data-status>${site.hours}</span></p>
      </div>
    </div>
  </div>
</section>`;
}

function tradition(base) {
  return `<section class="section tradition">
  <h2 data-reveal>${site.traditionTitle}</h2>
  <div class="tradition__wide cover" data-reveal>${picture(base, 'room-long', { sizes: '(min-width: 640px) 100vw, 100vw', ratio: [2.08, 1.5] })}</div>
  <div class="grid tradition__row">
    <div class="tradition__small cover" data-reveal>${picture(base, 'room-windows', { sizes: '(min-width: 1024px) 38vw, 78vw' })}</div>
    <p class="tradition__text" data-reveal>${esc(site.traditionText)}</p>
  </div>
</section>`;
}

function road(base) {
  const stops = [
    ['Calamari Fritti', 'r-calamari'],
    ['Rice Balls', 'r-rice-balls'],
    ['Lexy Salad', 'r-lexy'],
    ['Zuppa di Vongole', 'r-vongole'],
    ['Salmon Fiorenza', 'r-salmon'],
    ['Affumicato Madeira', 'r-veal', 'Veal Affumicato Madeira'],
  ];
  return `<section class="road on-dark" data-road>
  <div class="road__view" data-road-view>
    <div class="road__head" data-reveal>
      <h2>Along the road</h2>
      <p>A few plates from the dinner menu.</p>
      <a class="btn btn--white" href="${url(base, 'dinner-menu')}">See the dinner menu</a>
    </div>
    <div class="road__track" data-road-track>
      <svg class="road__line" data-road-line aria-hidden="true" focusable="false"><path/></svg>
      <ul class="road__stops">
        ${stops
          .map(([name, photo, label]) => {
            const d = item('dinner', name);
            return `<li class="stop">
          <button type="button" class="stop__plate cover" data-plate ${lightboxData(base, photo, 'plates', label || name)} aria-label="See a larger photo of ${esc(label || name)}">${picture(base, photo, { sizes: '(min-width: 1024px) 360px, 72vw', alt: '' })}</button>
          <div class="stop__text">
            <h3>${esc(label || name)}</h3>
            ${d.desc ? `<p>${esc(d.desc)}</p>` : ''}
            <p class="stop__price">${esc(d.price)}</p>
          </div>
        </li>`;
          })
          .join('\n        ')}
      </ul>
    </div>
  </div>
</section>`;
}

function pick(base) {
  return `<section class="section pick" id="menus">
  <div class="section-head" data-reveal><h2>Pick a menu</h2></div>
  <ul class="pick__list" data-pick>
    ${MENUS.map(
      (m) => `<li><a class="pick__row" href="${url(base, m.slug)}">
      <span class="pick__name" data-reveal>${m.short}</span>
      <span class="pick__cats" data-reveal>${content[m.key].sections.map((s) => esc(s.title)).join(', ')}</span>
      <span class="pick__photo cover">${picture(base, m.photo, { sizes: '(min-width: 1640px) 48vw, (min-width: 1280px) 48vw, (min-width: 1024px) 48vw, 100vw', ratio: [0.78, 0.58, 0.44, 1.33], alt: '' })}</span>
    </a></li>`,
    ).join('\n    ')}
  </ul>
</section>`;
}

function finder(base) {
  const g = content.gourmet.sections;
  const pies = g.find((s) => s.id === 'gourmet-pizza').blocks.filter((b) => b.t === 'item');
  const plain = g.find((s) => s.id === 'pizza').blocks;
  const plainFrom = plain.find((b) => b.t === 'item').price.split(' / ')[0];
  const toppings = plain.find((b) => b.t === 'note' && /Toppings/.test(b.text)).text.replace(/^Toppings – /, '');
  const noDesc = `Call ${site.phone} to ask what is on it.`;
  const desc = (p) => (p.desc ? (/[.!?]$/.test(p.desc) ? p.desc : `${p.desc}.`) : noDesc);
  const sizes = ['Personal', 'Medium', 'Large'];
  const first = pies[0];
  return `<section class="section finder" id="find-your-pizza">
  <div class="section-head" data-reveal>
    <h2>Find your pizza</h2>
    <p>Choose one of ${pies.length} gourmet pizzas, then a size.</p>
  </div>
  <div class="finder__layout" data-finder>
    <fieldset class="finder__pick">
      <legend class="vh">Choose a gourmet pizza</legend>
      <ul class="finder__list">
        ${pies
          .map(
            (p, i) => `<li><label class="pz"><input class="vh" type="radio" name="pizza" value="${i}"${i ? '' : ' checked'} data-name="${esc(p.name)}" data-desc="${esc(desc(p))}" data-price="${esc(p.price)}"><span>${esc(p.name)}</span></label><p class="pz__info">${p.desc ? `${esc(desc(p))} ` : ''}${esc(p.price)}</p></li>`,
          )
          .join('\n        ')}
      </ul>
    </fieldset>
    <div class="finder__stage">
      <div class="finder__pie cover" data-pie>${picture(base, 'r-pie', { sizes: '(min-width: 1024px) 420px, 128px' })}</div>
      <div class="finder__info">
        <h3 data-pz-name>${esc(first.name)}</h3>
        <p data-pz-desc>${esc(desc(first))}</p>
        <p class="finder__price" data-pz-price>${esc(first.price.split(' / ')[1])}</p>
      </div>
      <fieldset class="sizes">
        <legend class="vh">Size</legend>
        ${sizes.map((s, i) => `<label><input class="vh" type="radio" name="size" value="${i}"${i === 1 ? ' checked' : ''}><span>${s}</span></label>`).join('')}
      </fieldset>
      <a class="btn btn--gold finder__order" href="${site.order}">Order online</a>
      <p class="finder__note">Shown: a La Strada pie. Plain pies from ${plainFrom}. Toppings ${toppings}.</p>
      <p class="vh" aria-live="polite" data-pz-live></p>
    </div>
  </div>
  <p class="finder__full"><a class="more" href="${url(base, 'gourmet-pizza-menu')}">See the full gourmet pizza menu</a></p>
</section>`;
}

function party(base) {
  return `<section class="section party on-dark">
  <div class="grid">
    <div class="party__text" data-reveal>
      <h2>${site.partyTitle}</h2>
      <p class="party__lead">${site.partyLead}</p>
      <p>${site.partyText}</p>
      <p class="actions"><a class="btn btn--white" href="${url(base, 'catering')}">See catering</a><a class="btn btn--ink" href="tel:${site.tel}">Call ${site.phone}</a></p>
    </div>
    <ul class="party__photos">
      ${['trays', 'tray-chicken', 'lunch-boxes', 'tray-mango']
        .map((id) => `<li data-reveal>${trayPhoto(base, id, { sizes: '(min-width: 1024px) 27vw, 46vw' })}</li>`)
        .join('\n      ')}
    </ul>
  </div>
</section>`;
}

function guests(base) {
  return `<section class="section guests">
  <div class="grid">
    <div class="guests__photo cover" data-reveal>${picture(base, 'patio', { sizes: '(min-width: 1640px) 640px, (min-width: 1024px) 39vw, 100vw' })}</div>
    <div class="guests__body" data-reveal>
      <h2>What guests say</h2>
      <div class="guests__quotes" data-quotes>
        ${site.quotes.map((q) => `<blockquote cite="https://lastradanuova.com/"><p>${esc(q)}</p><cite class="guests__by">Guest review, as shown on lastradanuova.com</cite></blockquote>`).join('\n        ')}
      </div>
      <div class="actions guests__nav">
        <button type="button" class="icon-btn" data-quote-prev aria-label="Previous quote">${icon.left}</button>
        <button type="button" class="icon-btn" data-quote-next aria-label="Next quote">${icon.right}</button>
      </div>
    </div>
  </div>
</section>`;
}

function instagram(base) {
  const posts = ['ig-table', 'ig-pesce', 'ig-square', 'ig-fettuccine', 'ig-fish', 'ig-team', 'ig-halloween'];
  return `<section class="section insta">
  <div class="section-head" data-reveal>
    <h2 class="insta__title">@lastradamillburn</h2>
    <a class="btn btn--ink" href="${site.instagram}">Follow on Instagram</a>
  </div>
  <ul class="mosaic">
    ${posts
      .map(
        (id, i) => `<li style="--area:${'abcdefg'[i]}" data-reveal><a class="cover" href="https://www.instagram.com/p/${images[id].post}/" aria-label="${esc(images[id].alt)}, on Instagram">${picture(base, id, { sizes: '(min-width: 1024px) 31vw, 61vw', ratio: i ? undefined : 1, alt: '' })}</a></li>`,
      )
      .join('\n    ')}
  </ul>
</section>`;
}

function visit(base) {
  return `<section class="section visit" id="visit">
  <div class="grid">
    <div class="visit__text" data-reveal>
      <h2>Come by</h2>
      <address class="visit__address">${site.street}<br>${site.city}, ${site.state} ${site.zip}</address>
      <p><a class="visit__phone" href="tel:${site.tel}">${site.phone}</a></p>
      <p>${site.hours}<br>${site.closed}</p>
      <p class="status" data-status hidden></p>
      <p class="actions">
        <a class="btn btn--ink" href="${site.directions}">Get directions</a>
        <button type="button" class="btn btn--white" data-map="${site.mapEmbed}" aria-controls="home-map">Show map</button>
      </p>
    </div>
    <div class="visit__photo cover" data-reveal>${picture(base, 'storefront', { sizes: '(min-width: 1024px) 36vw, 100vw' })}</div>
  </div>
  <div class="map" id="home-map" data-map-slot hidden></div>
</section>`;
}

export function homePage(base) {
  const preload = [
    ['table-tall', NARROW],
    ['table', '(min-width: 640px)'],
  ]
    .map(([id, media]) => `<link rel="preload" as="image" type="image/avif" media="${media}" imagesrcset="${images[id].widths.map((w) => `${asset(base, `img/${id}-${w}.avif`)} ${w}w`).join(', ')}" imagesizes="100vw" fetchpriority="high">`)
    .join('\n');
  return {
    page: 'home',
    title: 'La Strada Nuova | Ristorante, gourmet pizza and café in Millburn, NJ',
    description: `La Strada Nuova: ristorante, gourmet pizza and café at ${site.street}, ${site.city}, ${site.state}. Open every day, 10:00 am to 10:00 pm. Call ${site.phone}.`,
    preload,
    body: [hero, tradition, road, pick, finder, party, guests, instagram, visit].map((f) => f(base)).join('\n'),
  };
}
