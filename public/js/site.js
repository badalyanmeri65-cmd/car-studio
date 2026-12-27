// Runs on every page: language, menu, car pictures, gallery and the request form.
import { setupLanguage, t } from './i18n.js';
import { bindForm } from './form.js';

const $ = (id) => document.getElementById(id);
setupLanguage($('langs'), () => document.dispatchEvent(new Event('lang')));

/* Menu on small screens */
const burger = $('burger'), nav = $('nav');
const openMenu = (open) => { nav.classList.toggle('open', open); burger.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
burger.addEventListener('click', () => openMenu(!nav.classList.contains('open')));
document.addEventListener('click', (e) => { if (!nav.contains(e.target) && !burger.contains(e.target)) openMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { openMenu(false); burger.focus(); }
});

/* Contacts that are not filled in yet, and windows */
let toastTimer;
document.addEventListener('click', (e) => {
  const missing = e.target.closest('[data-missing]')?.dataset.missing;
  if (missing) {
    $('toast').textContent = `${missing} ${t('missing')}`;
    $('toast').hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $('toast').hidden = true; }, 5000);
  }
  const dialog = e.target.closest('dialog');
  if (dialog && (e.target === dialog || e.target.closest('[data-close]'))) dialog.close();
});

/* Gallery */
const filters = $('filters');
filters?.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  for (const x of filters.children) x.setAttribute('aria-pressed', x === b);
  for (const w of document.querySelectorAll('.work')) w.hidden = Boolean(b.dataset.filter) && w.dataset.service !== b.dataset.filter;
});
for (const work of document.querySelectorAll('.work')) work.addEventListener('click', () => {
  const picture = work.querySelector('.shot').cloneNode(true);
  const text = document.createElement('p');
  text.textContent = [...work.querySelectorAll('.badge, .work-text > *')].map((x) => x.textContent).join(' · ');
  const img = picture.querySelector('img');
  if (img) img.alt = text.textContent;
  $('lightbox-body').replaceChildren(picture, text);
  $('lightbox').showModal();
});

/* Request form */
const form = $('book-form');
if (form) {
  bindForm(form);
  const wanted = new URLSearchParams(location.search).get('service');
  if ([...form.elements.serviceId.options].some((o) => o.value === wanted)) form.elements.serviceId.value = wanted;
}

/* Car pictures: drawn once, then kept until the tab closes, so the next pages open quickly */
const CACHE = 'car-2:';
const waiting = [];
for (const el of document.querySelectorAll('[data-car]')) {
  const saved = sessionStorage.getItem(CACHE + el.dataset.car);
  if (saved) el.innerHTML = saved; else waiting.push(el);
}
const hero = $('hero-canvas');
if (hero || waiting.length) {
  const { carPicture, carViewer, has3d } = await import('./car3d.js');
  if (hero && has3d()) {
    const viewer = carViewer(hero);
    const show = (chip) => {
      const film = JSON.parse(chip.dataset.film);
      for (const c of document.querySelectorAll('[data-film]')) c.setAttribute('aria-pressed', c === chip);
      $('hero-film').textContent = film.name;
      viewer.show({ model: 'coupe', color: film.color, finish: film.finish, tint: true });
    };
    document.querySelectorAll('[data-film]').forEach((c) => c.addEventListener('click', () => show(c)));
    show(document.querySelector('[data-film]'));
  } else if (hero) {
    hero.parentElement.innerHTML = carPicture({ model: 'coupe', color: '#00a99d', finish: 'gloss', tint: true });
  }
  for (const el of waiting) {
    await new Promise((r) => setTimeout(r)); // lets the page react between two pictures
    el.innerHTML = carPicture(JSON.parse(el.dataset.car));
    try { sessionStorage.setItem(CACHE + el.dataset.car, el.innerHTML); } catch { /* storage is full: draw again next time */ }
  }
}
