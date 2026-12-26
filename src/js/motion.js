// Scrolling movement. Nothing here is needed to read or use the page.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import Lenis from 'lenis';
import { ROAD_POINTS, RECT_POINTS, HERO_WINDOW } from '../road.mjs';
import { scroll } from './scroll.js';

const headerHeight = () => {
  const header = document.querySelector('.site-header');
  return getComputedStyle(header).position === 'sticky' ? header.offsetHeight : 0;
};

function smoothScroll() {
  if (!matchMedia('(pointer: fine)').matches) return;
  const lenis = new Lenis({ anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  scroll.stop = () => lenis.stop();
  scroll.start = () => lenis.start();
}

// Entrances for whatever starts below the screen: a short rise, one after another.
// An element is hidden only once it is just below the screen, so everything further down stays
// readable to printing and page captures. ScrollTrigger also reports what was jumped straight past.
function reveals() {
  const below = [...document.querySelectorAll('[data-reveal]')].filter((el) => el.getBoundingClientRect().top > innerHeight * 0.9);
  if (!below.length) return;
  const shown = new WeakSet();
  // Hiding happens at once (no batching delay), and never to anything already on screen.
  for (const el of below) {
    ScrollTrigger.create({
      trigger: el,
      start: 'top 115%',
      once: true,
      onEnter: () => shown.has(el) || el.getBoundingClientRect().top < innerHeight || el.classList.add('pre-reveal'),
    });
  }
  ScrollTrigger.batch(below, {
    start: 'top 92%',
    once: true,
    onEnter: (batch) =>
      batch.forEach((el, i) => {
        shown.add(el);
        if (!el.classList.contains('pre-reveal')) return;
        const delay = Math.min(i, 4) * 70;
        el.style.transitionDelay = `${delay}ms`;
        el.classList.add('reveal-in');
        el.classList.remove('pre-reveal');
        setTimeout(() => {
          el.classList.remove('reveal-in');
          el.style.transitionDelay = '';
        }, 900 + delay);
      }),
  });
}

// The road-shaped window opens until the table fills it.
const windowShape = (box, p) =>
  `polygon(${ROAD_POINTS.map(([x, y], i) => {
    const fromX = box.x + x * box.w;
    const fromY = box.y + y * box.h;
    const [toX, toY] = RECT_POINTS[i];
    return `${((fromX + (toX - fromX) * p) * 100).toFixed(2)}% ${((fromY + (toY - fromY) * p) * 100).toFixed(2)}%`;
  }).join(',')})`;

function setClip(el, value) {
  el.style.clipPath = value;
  el.style.webkitClipPath = value;
}

function hero(mm) {
  const root = document.querySelector('[data-hero]');
  if (!root) return;
  const photo = root.querySelector('[data-hero-photo]');
  const img = photo.querySelector('img');
  const text = root.querySelector('[data-hero-text]');

  mm.add('(min-width: 1024px)', () => {
    root.classList.add('is-scrolly');
    const state = { p: 0 };
    gsap.set(img, { x: 0, xPercent: 22 });
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: root, start: () => `top ${headerHeight()}px`, end: 'bottom bottom', scrub: 0.4, invalidateOnRefresh: true },
    });
    tl.to(text, { autoAlpha: 0, x: -60, duration: 0.3 }, 0)
      .to(img, { xPercent: 0, duration: 0.75 }, 0.12)
      .to(state, { p: 1, duration: 0.75, onUpdate: () => setClip(photo, windowShape(HERO_WINDOW.wide, state.p)) }, 0.12)
      .to(img, { scale: 1.06, duration: 0.13 }, 0.87);
    return () => {
      root.classList.remove('is-scrolly');
      setClip(photo, '');
    };
  });

  mm.add('(max-width: 1023.98px)', () => {
    const state = { p: 0 };
    gsap.to(state, {
      p: 1,
      ease: 'none',
      onUpdate: () => setClip(photo, windowShape(HERO_WINDOW.narrow, state.p)),
      scrollTrigger: { trigger: photo, start: 'top 30%', end: '+=340', scrub: 0.3 },
    });
    return () => setClip(photo, '');
  });
}

// Desktop: the plates sit along a road that draws itself as the page moves sideways.
function alongTheRoad(mm) {
  const root = document.querySelector('[data-road]');
  if (!root) return;
  const view = root.querySelector('[data-road-view]');
  const track = root.querySelector('[data-road-track]');
  const svg = root.querySelector('[data-road-line]');
  const path = svg.querySelector('path');
  const stops = [...root.querySelectorAll('.stop')];
  const captions = stops.map((s) => s.querySelector('.stop__text'));

  mm.add('(min-width: 1024px) and (min-height: 640px)', () => {
    root.classList.add('is-pinned');
    const distance = () => Math.max(0, track.scrollWidth - view.clientWidth);
    let progress = 0;

    const draw = () => {
      const lead = (progress * distance() + view.clientWidth * 0.95) / track.scrollWidth;
      gsap.set(path, { drawSVG: `0% ${Math.min(100, lead * 100)}%` });
      // A caption shows once it is wholly on screen, so no sentence is ever cut in half at the edge.
      const width = view.clientWidth;
      for (const caption of captions) {
        const r = caption.getBoundingClientRect();
        caption.style.opacity = Math.max(0, Math.min(1, (Math.min(r.left, width - r.right) - 16) / 24));
      }
    };
    // A smooth line through the middle of every plate.
    const build = () => {
      const box = track.getBoundingClientRect();
      const centres = stops.map((s) => {
        const r = s.querySelector('[data-plate]').getBoundingClientRect();
        return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2];
      });
      const points = [[-60, box.height * 0.62], ...centres, [box.width + 60, box.height * 0.4]];
      let d = `M${points[0]}`;
      for (let i = 1; i < points.length; i++) {
        const [a, b] = [points[i - 1], points[i]];
        const mid = (a[0] + b[0]) / 2;
        d += ` C${mid},${a[1]} ${mid},${b[1]} ${b}`;
      }
      svg.setAttribute('width', box.width);
      svg.setAttribute('height', box.height);
      path.setAttribute('d', d);
      draw();
    };

    const move = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: { trigger: view, start: () => `top ${headerHeight()}px`, end: () => `+=${distance()}`, pin: true, scrub: 0.5, anticipatePin: 1, invalidateOnRefresh: true },
      onUpdate() {
        progress = this.progress();
        draw();
      },
    });
    for (const stop of stops) {
      gsap.fromTo(stop.querySelector('[data-plate] picture'), { rotation: -70, scale: 1.18 }, { rotation: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: stop, containerAnimation: move, start: 'left 100%', end: 'left 55%', scrub: true } });
    }
    build();
    ScrollTrigger.addEventListener('refresh', build);

    // Tabbing to a plate off to the side scrolls the road to it.
    const follow = (e) => {
      const item = e.target.closest('.stop');
      if (!item || !e.target.matches(':focus-visible')) return;
      view.scrollLeft = 0;
      const x = item.getBoundingClientRect().left - track.getBoundingClientRect().left - (view.clientWidth - item.offsetWidth) / 2;
      const st = move.scrollTrigger;
      window.scrollTo({ top: st.start + Math.min(distance(), Math.max(0, x)), behavior: 'instant' });
    };
    track.addEventListener('focusin', follow);

    return () => {
      ScrollTrigger.removeEventListener('refresh', build);
      track.removeEventListener('focusin', follow);
      root.classList.remove('is-pinned');
      path.removeAttribute('d');
      captions.forEach((c) => (c.style.opacity = ''));
    };
  });
}

export function startMotion() {
  const off = document.documentElement.classList.contains('reduce-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (off) return;
  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
  ScrollTrigger.config({ ignoreMobileResize: true });
  smoothScroll();
  // Searching and filtering move things about: whatever was waiting to rise is shown at once.
  scroll.refresh = () => {
    document.querySelectorAll('.pre-reveal').forEach((el) => el.classList.remove('pre-reveal'));
    ScrollTrigger.refresh();
  };
  const mm = gsap.matchMedia();
  hero(mm);
  alongTheRoad(mm);
  reveals();
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
}
