// Header dropdown, dialogs, photo viewer, forms, map and the motion switch.
import { scroll } from './scroll.js';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

function dropdown() {
  const drop = $('[data-drop]');
  if (!drop) return;
  const button = $('button', drop);
  const set = (open) => {
    drop.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
  };
  button.addEventListener('click', () => set(!drop.classList.contains('is-open')));
  document.addEventListener('pointerdown', (e) => drop.contains(e.target) || set(false));
  drop.addEventListener('focusout', (e) => e.relatedTarget && !drop.contains(e.relatedTarget) && set(false));
  drop.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !drop.classList.contains('is-open')) return;
    set(false);
    button.focus();
  });
}

function dialogs() {
  for (const d of $$('dialog')) d.addEventListener('close', () => scroll.start());
  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-open]');
    if (opener) {
      const d = document.getElementById(opener.dataset.open);
      if (!d?.showModal) return;
      e.preventDefault();
      scroll.stop();
      d.showModal();
      return;
    }
    const d = e.target.closest('dialog');
    if (!d || d.id === 'lightbox') {
      if (e.target.closest('dialog [data-close]')) d.close();
      return;
    }
    // Close button, a link inside, or a click on the dimmed page around the sheet.
    if (e.target.closest('[data-close], a') || (e.target === d && e.clientY < d.getBoundingClientRect().top)) d.close();
  });
  addEventListener('pagehide', () => $$('dialog[open]').forEach((d) => d.close()));
}

function lightbox() {
  const box = $('#lightbox');
  if (!box?.showModal) return;
  const img = $('img', box);
  const caption = $('figcaption', box);
  const arrows = $$('[data-prev], [data-next]', box);
  let shots = [];
  let at = 0;
  let opener = null;

  const show = (i) => {
    at = (i + shots.length) % shots.length;
    const d = shots[at].dataset;
    img.removeAttribute('src');
    img.sizes = '100vw';
    img.width = Number(d.w);
    img.height = Number(d.h);
    img.srcset = d.srcset;
    img.src = d.src;
    img.alt = d.caption;
    caption.textContent = d.caption;
  };

  document.addEventListener('click', (e) => {
    const shot = e.target.closest('[data-lb]');
    if (!shot) return;
    opener = shot;
    shots = $$(`[data-lb="${shot.dataset.lb}"]`).filter((el) => !el.closest('[hidden]'));
    arrows.forEach((a) => (a.hidden = shots.length < 2));
    show(shots.indexOf(shot));
    scroll.stop();
    box.showModal();
  });
  $('[data-prev]', box).addEventListener('click', () => show(at - 1));
  $('[data-next]', box).addEventListener('click', () => show(at + 1));
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });
  let startX = null;
  box.addEventListener('pointerdown', (e) => (startX = e.target.closest('button') ? null : e.clientX));
  box.addEventListener('pointercancel', () => (startX = null));
  box.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50 && shots.length > 1) show(at + (dx < 0 ? 1 : -1));
    // a plain click on the dark surround closes
    else if (Math.abs(dx) < 6 && !e.target.closest('img, figcaption')) box.close();
  });
  box.addEventListener('close', () => opener?.focus({ preventScroll: true }));
}

function mailForms() {
  for (const form of $$('[data-mailto]')) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const subject = `Message from ${data.get('name')}`;
      const body = `${data.get('comments')}\n\nName: ${data.get('name')}\nEmail: ${data.get('email')}`;
      const link = document.createElement('a');
      link.href = `${form.getAttribute('action')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      document.body.append(link);
      link.click();
      link.remove();
    });
  }
}

function maps() {
  for (const button of $$('[data-map]')) {
    const slot = document.getElementById(button.getAttribute('aria-controls'));
    const label = button.textContent;
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('click', () => {
      if (!slot.firstElementChild) {
        const frame = document.createElement('iframe');
        frame.src = button.dataset.map;
        frame.title = 'Map showing La Strada at 355 Millburn Avenue, Millburn';
        frame.referrerPolicy = 'no-referrer-when-downgrade';
        slot.append(frame);
      }
      slot.hidden = !slot.hidden;
      button.textContent = slot.hidden ? label : 'Hide map';
      button.setAttribute('aria-expanded', String(!slot.hidden));
      scroll.refresh();
    });
  }
}

function motionSwitch() {
  const button = $('[data-motion]');
  if (!button) return;
  const off = document.documentElement.classList.contains('reduce-motion');
  button.setAttribute('aria-pressed', String(off));
  button.addEventListener('click', () => {
    try {
      localStorage.setItem('lsn-motion', off ? 'full' : 'reduce');
    } catch {
      return;
    }
    location.reload();
  });
}

export function startUi() {
  dropdown();
  dialogs();
  lightbox();
  mailForms();
  maps();
  motionSwitch();
}
