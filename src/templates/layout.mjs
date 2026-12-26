import { site, MENUS, url, asset, esc, icon } from './util.mjs';
import { ROAD_PATH, CENTRE_PATH } from '../road.mjs';

const PAGES = [
  ['specials', 'Specials'],
  ['catering', 'Catering'],
  ['gallery', 'Gallery'],
  ['contact', 'Contact'],
];
const current = (page, slug) => (page === slug ? ' aria-current="page"' : '');
const tel = `tel:${site.tel}`;

// Shows the hours until the script replaces them with "Open now" and so on.
const statusLine = () => `<span class="status" data-status>${esc(site.hours)}</span>`;

function header(base, page) {
  const onMenu = MENUS.some((m) => m.slug === page);
  return `<header class="site-header">
  <a class="brand" href="${url(base)}"><img src="${asset(base, 'logo.svg')}" width="216" height="235" alt="La Strada Nuova, home"></a>
  <nav class="nav" aria-label="Main">
    <div class="drop" data-drop>
      <button type="button" class="nav__link${onMenu ? ' is-current' : ''}" aria-expanded="false" aria-controls="menu-drop">Menus ${icon.down}</button>
      <ul class="drop__panel" id="menu-drop">${MENUS.map((m) => `<li><a href="${url(base, m.slug)}"${current(page, m.slug)}>${m.title}</a></li>`).join('')}</ul>
    </div>
    ${PAGES.map(([slug, label]) => `<a class="nav__link" href="${url(base, slug)}"${current(page, slug)}>${label}</a>`).join('\n    ')}
  </nav>
  <a class="header-status" href="${url(base, 'contact')}#hours">${statusLine()}</a>
  <a class="header-phone" href="${tel}">${icon.phone}<span>${site.phone}</span></a>
  <a class="btn btn--gold header-order" href="${site.order}">Order online</a>
  <a class="header-burger" href="#footer-nav" data-open="nav-dialog" aria-label="Open the menu">${icon.menu}</a>
</header>`;
}

// The offers list lives in Mailchimp: a plain form post, so it needs no server or script,
// and Mailchimp shows the confirmation. Paste the form's address into site.json "signupAction".
export function signupForm(action) {
  let open = '';
  let trap = '';
  if (action) {
    const to = new URL(action);
    if (!to.hostname.endsWith('.list-manage.com') || !to.searchParams.get('u') || !to.searchParams.get('id')) throw new Error(`signupAction is not a Mailchimp form address: ${action}`);
    open = ` action="${action.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}" method="post" target="_blank" rel="noopener"`;
    // Mailchimp's hidden field for catching bots.
    trap = `\n        <input class="vh" type="text" name="b_${to.searchParams.get('u')}_${to.searchParams.get('id')}" tabindex="-1" autocomplete="off" aria-hidden="true">`;
  }
  const off = action ? '' : ' disabled';
  return `<form class="signup"${open}>
        <label for="signup-email">Sign up for special offers</label>
        <input id="signup-email" name="EMAIL" type="email" autocomplete="email" required placeholder="Your email"${off}>${trap}
        <button class="btn btn--white" type="submit"${off}>Sign up</button>
        <p class="signup__note">${action ? 'Your sign-up is confirmed by Mailchimp in a new tab.' : 'Online sign-up is not switched on yet.'}</p>
      </form>`;
}

function footer(base, page) {
  return `<footer class="site-footer on-dark">
  <svg class="footer__route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M44 0 H62 C62 46 30 52 22 100 H4 C10 46 44 46 44 0 Z"/></svg>
  <div class="footer__grid">
    <div class="footer__find">
      <h2 class="footer__h">Find us</h2>
      <address><a href="${site.directions}">${site.street}<br>${site.city}, ${site.state} ${site.zip}</a></address>
      <p><a class="footer__phone" href="${tel}">${site.phone}</a></p>
      <p><a href="mailto:${site.email}">${site.email}</a></p>
    </div>
    <div class="footer__hours">
      <h2 class="footer__h">Hours</h2>
      <p>${site.hours}</p>
      <p>${site.closed}</p>
      <p class="status" data-status hidden></p>
    </div>
    <nav class="footer__nav" id="footer-nav" aria-label="Footer">
      <h2 class="footer__h">Explore</h2>
      <ul>${[...MENUS.map((m) => [m.slug, m.title]), ['specials', 'Daily specials'], ['catering', 'Catering'], ['gallery', 'Gallery'], ['contact', 'Contact us']].map(([slug, label]) => `<li><a href="${url(base, slug)}"${current(page, slug)}>${label}</a></li>`).join('')}</ul>
    </nav>
    <div class="footer__offers">
      <h2 class="footer__h">Stay connected</h2>
      ${signupForm(process.env.SIGNUP_ACTION ?? site.signupAction)}
      <p class="footer__social"><a href="${site.instagram}">Instagram</a> <a href="${site.facebook}">Facebook</a></p>
    </div>
  </div>
  <svg class="footer__name" viewBox="0 0 1000 132" role="img" aria-label="La Strada Nuova"><text x="0" y="108" textLength="1000" lengthAdjust="spacingAndGlyphs">La Strada Nuova</text></svg>
  <div class="footer__base">
    <p>© La Strada Nuova</p>
    <a href="${url(base, 'privacy-policy')}"${current(page, 'privacy-policy')}>Privacy policy</a>
    <button type="button" class="motion-switch" data-motion aria-pressed="false">Reduce motion</button>
  </div>
</footer>`;
}

function mobileBar(base) {
  return `<nav class="bar" aria-label="Quick actions">
  <a class="bar__order" href="${site.order}">${icon.bag}<span>Order</span></a>
  <a href="${url(base)}#menus" data-open="menus-sheet">${icon.book}<span>Menus</span></a>
  <a href="${tel}">${icon.phone}<span>Call</span></a>
  <a href="${site.directions}">${icon.pin}<span>Directions</span></a>
</nav>`;
}

function dialogs(base, page) {
  const close = `<button type="button" class="icon-btn" data-close aria-label="Close">${icon.close}</button>`;
  return `<dialog class="nav-dialog on-dark" id="nav-dialog" aria-label="Menu" data-lenis-prevent>
  <div class="nav-dialog__top"><a href="${url(base)}"><img src="${asset(base, 'logo.svg')}" width="216" height="235" alt="La Strada Nuova, home"></a>${close}</div>
  <ul>${[...MENUS.map((m) => [m.slug, m.title]), ['specials', 'Daily specials'], ['catering', 'Catering'], ['gallery', 'Gallery'], ['contact', 'Contact us']].map(([slug, label]) => `<li><a href="${url(base, slug)}"${current(page, slug)}>${label}</a></li>`).join('')}</ul>
  <p>${statusLine()}</p>
  <p><a href="${site.directions}">${site.street}, ${site.city}, ${site.state} ${site.zip}</a></p>
  <p class="actions"><a class="btn btn--gold" href="${site.order}">Order online</a><a class="btn btn--white" href="${tel}">Call ${site.phone}</a></p>
</dialog>
<dialog class="menus-sheet" id="menus-sheet" aria-labelledby="menus-sheet-title" data-lenis-prevent>
  <div class="menus-sheet__top"><h2 id="menus-sheet-title">Menus</h2>${close}</div>
  <ul>${[...MENUS.map((m) => [m.slug, m.title]), ['specials', 'Daily specials'], ['catering', 'Catering menu']].map(([slug, label]) => `<li><a href="${url(base, slug)}"${current(page, slug)}>${label}${icon.right}</a></li>`).join('')}</ul>
</dialog>
<dialog class="lightbox on-dark" id="lightbox" aria-label="Photo viewer" data-lenis-prevent>
  <figure><img alt="" draggable="false"><figcaption></figcaption></figure>
  <button type="button" class="icon-btn lightbox__prev" data-prev aria-label="Previous photo">${icon.left}</button>
  <button type="button" class="icon-btn lightbox__next" data-next aria-label="Next photo">${icon.right}</button>
  <button type="button" class="icon-btn lightbox__close" data-close aria-label="Close">${icon.close}</button>
</dialog>`;
}

// Runs before first paint: fonts, motion preference, one-time intro, and no page transition when motion is off.
// Browsers block font files on file://, so a double-clicked page gets an inlined copy instead of the preloads.
const headScript = (base) => `(function(){var d=document.documentElement;d.classList.add('js');var f=location.protocol==='file:';if(f)d.classList.add('is-file');document.write(f?'<link rel="stylesheet" href="${asset(base, 'fonts-local.css')}">':'${['federo', 'hanken'].map((n) => `<link rel="preload" href="${asset(base, `fonts/${n}.woff2`)}" as="font" type="font/woff2" crossorigin>`).join('')}');var off=false;try{off=localStorage.getItem('lsn-motion')==='reduce';if(off)d.classList.add('reduce-motion');var rm=off||matchMedia('(prefers-reduced-motion: reduce)').matches;if(!rm&&!sessionStorage.getItem('lsn-intro')&&d.dataset.page==='home'){d.classList.add('show-intro');sessionStorage.setItem('lsn-intro','1')}}catch(e){}function skip(e){if(off&&e.viewTransition)e.viewTransition.skipTransition()}addEventListener('pagereveal',skip);addEventListener('pageswap',skip)})()`;

const jsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Restaurant',
  name: site.fullName,
  telephone: site.tel,
  email: site.email,
  servesCuisine: 'Italian',
  address: { '@type': 'PostalAddress', streetAddress: site.street, addressLocality: site.city, addressRegion: site.state, postalCode: site.zip, addressCountry: 'US' },
  openingHours: 'Mo-Su 10:00-22:00',
  sameAs: [site.instagram, site.facebook],
});

export function layout({ base, page, title, description, body, preload = '' }) {
  const intro = page === 'home'
    ? `<div class="intro" aria-hidden="true"><svg viewBox="30 84 160 116"><path class="intro__shape" d="${ROAD_PATH}"/><path class="intro__line" d="${CENTRE_PATH}" pathLength="1"/></svg></div>`
    : '';
  return `<!doctype html>
<html lang="en" data-page="${page}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#4DADE8">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<link rel="icon" href="${asset(base, 'logo.svg')}" type="image/svg+xml">
<style>@view-transition{navigation:auto}@media (prefers-reduced-motion:reduce){@view-transition{navigation:none}}</style>
<script>${headScript(base)}</script>
${preload}
<link rel="stylesheet" href="${asset(base, 'site.css')}">
<script type="application/ld+json">${jsonLd}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${intro}
${header(base, page)}
<main id="main">
${body}
</main>
${footer(base, page)}
${mobileBar(base)}
${dialogs(base, page)}
<script src="${asset(base, 'site.js')}" defer></script>
</body>
</html>
`;
}
