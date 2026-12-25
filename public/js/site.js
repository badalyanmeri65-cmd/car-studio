import { api, COLORS, colorName, esc, lookText, pick, setupLanguage, t } from './i18n.js';
import { carSvg, MODELS } from './cars.js';
import { carPicture, carViewer, has3d } from './car3d.js';
import { photoPainter } from './photo.js';

const $ = (id) => document.getElementById(id);
const state = {
  mode: 'model', model: 'coupe', color: '#a3161f', finish: 'gloss', tint: false, tool: 'area',
  photoReady: false, look: null, filter: 'all', services: [], gallery: [],
};
const painter = photoPainter($('photo-canvas'));
const viewer = has3d() ? carViewer($('car-canvas')) : null;
$('car-canvas').hidden = $('turn-hint').hidden = !viewer;

const press = (box, value) => box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.value === value));
const choices = (box, values) => {
  box.innerHTML = values.map(([v, label]) => `<button type="button" data-value="${esc(v)}">${esc(label)}</button>`).join('');
};
const onChoice = (box, fn) => box.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) fn(b.dataset.value);
});

/* Trying colors */
function buildStudio() {
  choices($('models'), MODELS.map((m) => [m, t(m)]));
  choices($('finish'), ['gloss', 'satin', 'matte'].map((f) => [f, t(f)]));
  $('swatches').innerHTML = COLORS.map(([, hex]) =>
    `<button type="button" class="swatch" style="--c:${hex}" data-value="${hex}" aria-label="${esc(colorName(hex))}" title="${esc(colorName(hex))}"></button>`).join('')
    + `<label class="swatch custom" title="${esc(t('customColor'))}"><input type="color" id="custom" value="${state.color}" aria-label="${esc(t('customColor'))}"></label>`;
}

function drawStudio() {
  const photo = state.mode === 'photo';
  press($('mode'), state.mode); press($('models'), state.model); press($('finish'), state.finish);
  press($('swatches'), state.color); press($('tool'), state.tool);
  $('swatches').querySelector('.custom').classList.toggle('on', !COLORS.some(([, h]) => h === state.color));
  $('color-name').textContent = colorName(state.color);
  $('car-view').hidden = photo;
  $('photo-view').hidden = !photo;
  $('models').hidden = photo;
  $('tint-field').hidden = photo;
  $('photo-tools').hidden = !photo || !state.photoReady;
  $('photo-empty').hidden = state.photoReady;
  $('photo-canvas').hidden = !state.photoReady;
  $('tolerance-field').hidden = state.tool !== 'area';
  $('brush-field').hidden = state.tool === 'area';
  $('use-look').disabled = photo && !state.photoReady;
  $('tint').checked = state.tint;
  if (photo) painter.setLook({ color: state.color, finish: state.finish });
  else {
    const label = lookText(state);
    if (viewer) {
      $('car-canvas').setAttribute('aria-label', label);
      viewer.show({ model: state.model, color: state.color, finish: state.finish, tint: state.tint });
    } else $('car-drawing').innerHTML = carSvg({ ...state, label: esc(label) });
  }
}
const set = (patch) => { Object.assign(state, patch); drawStudio(); };

onChoice($('mode'), (mode) => set({ mode }));
onChoice($('models'), (model) => set({ model }));
onChoice($('finish'), (finish) => set({ finish }));
onChoice($('swatches'), (color) => set({ color }));
onChoice($('tool'), (tool) => { painter.setTool(tool); set({ tool }); });
$('swatches').addEventListener('input', (e) => set({ color: e.target.value }));
$('tint').addEventListener('change', (e) => set({ tint: e.target.checked }));
$('tolerance').addEventListener('input', (e) => painter.setTolerance(+e.target.value));
$('brush').addEventListener('input', (e) => painter.setBrush(+e.target.value));
$('undo').addEventListener('click', () => painter.undo());
$('clear').addEventListener('click', () => painter.clear());
$('other-photo').addEventListener('click', () => $('photo-file').click());
$('photo-file').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    await painter.open(file);
    $('photo-error').hidden = true;
    set({ photoReady: true });
  } catch { $('photo-error').hidden = false; }
});
$('use-look').addEventListener('click', () => {
  const photo = state.mode === 'photo';
  state.look = { model: photo ? 'photo' : state.model, color: state.color, finish: state.finish, tint: !photo && state.tint };
  drawLook();
  goToForm(state.services.some((s) => s.id === 'color-wrap') ? 'color-wrap' : '');
});

/* Services and gallery */
function drawServices() {
  $('service-list').innerHTML = state.services.map((s) => `<article class="service"><h3>${esc(pick(s.name))}</h3><p>${esc(pick(s.description))}</p>
    <button type="button" class="button quiet" data-service="${esc(s.id)}">${esc(t('askService'))}</button></article>`).join('');
  const current = $('f-serviceId').value;
  $('f-serviceId').innerHTML = `<option value="">${esc(t('chooseService'))}</option>`
    + state.services.map((s) => `<option value="${esc(s.id)}">${esc(pick(s.name))}</option>`).join('');
  $('f-serviceId').value = current;
}
function drawGallery() {
  const used = state.services.filter((s) => state.gallery.some((p) => p.serviceId === s.id));
  $('filter').hidden = used.length < 2;
  choices($('filter'), [['all', t('all')], ...used.map((s) => [s.id, pick(s.name)])]);
  press($('filter'), state.filter);
  const list = state.gallery.filter((p) => state.filter === 'all' || p.serviceId === state.filter);
  $('gallery-list').innerHTML = list.map((p) => {
    const title = esc(pick(p.title));
    return `<article class="project"><div class="picture">${p.photo ? `<img src="${esc(p.photo)}" alt="${title}" loading="lazy">` : carPicture({ ...p, label: title })}
      ${p.example ? `<span class="badge">${esc(t('example'))}</span>` : ''}</div>
      <h3>${title}</h3><p>${esc(pick(state.services.find((s) => s.id === p.serviceId)?.name))}</p>
      ${p.photo ? '' : `<button type="button" class="text" data-try="${esc(p.id)}">${esc(t('tryLook'))}</button>`}</article>`;
  }).join('') || `<p class="lead">${esc(t('galleryEmpty'))}</p>`;
}
onChoice($('filter'), (filter) => { state.filter = filter; drawGallery(); });
$('service-list').addEventListener('click', (e) => {
  const id = e.target.closest('[data-service]')?.dataset.service;
  if (id) goToForm(id);
});
$('gallery-list').addEventListener('click', (e) => {
  const p = state.gallery.find((x) => x.id === e.target.closest('[data-try]')?.dataset.try);
  if (!p) return;
  set({ mode: 'model', model: p.model, color: p.color, finish: p.finish, tint: p.tint });
  $('colors').scrollIntoView();
});

/* Appointment Request */
const form = $('request-form');
const FIELDS = ['name', 'phone', 'serviceId', 'date', 'message'];
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
let failed = [];

function goToForm(serviceId) {
  if (!$('sent').hidden) resetForm();
  if (serviceId) $('f-serviceId').value = serviceId;
  $('request').scrollIntoView();
  $('f-name').focus({ preventScroll: true });
}
function drawLook() {
  $('look').hidden = !state.look;
  if (state.look) $('look').innerHTML = `<span class="dot" style="--c:${state.look.color}"></span><span>${esc(t('chosenLook'))}: ${esc(lookText(state.look))}</span><button type="button" class="text">${esc(t('removeLook'))}</button>`;
}
$('look').addEventListener('click', (e) => { if (e.target.closest('button')) { state.look = null; drawLook(); } });

function drawErrors() {
  for (const f of FIELDS) {
    const bad = failed.includes(f);
    $('e-' + f).hidden = !bad;
    $('e-' + f).textContent = bad ? t('e_' + f) : '';
    $('f-' + f).setAttribute('aria-invalid', bad);
    $('f-' + f).setAttribute('aria-describedby', 'e-' + f);
  }
}
form.addEventListener('input', (e) => { failed = failed.filter((f) => f !== e.target.name); drawErrors(); });
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const send = $('send');
  if (send.disabled) return;
  send.disabled = true;
  send.textContent = t('sending');
  $('form-error').hidden = true;
  failed = [];
  try {
    await api('POST', '/requests', { ...Object.fromEntries(new FormData(form)), look: state.look });
    form.hidden = true;
    $('sent').hidden = false;
    $('sent').focus();
  } catch (err) {
    failed = (err.fields ?? []).filter((f) => FIELDS.includes(f));
    if (!failed.length) { $('form-error').textContent = t('offline'); $('form-error').hidden = false; }
  }
  drawErrors();
  if (failed.length) $('f-' + failed[0]).focus();
  send.disabled = false;
  send.textContent = t('send');
});
function resetForm() {
  form.reset();
  state.look = null; failed = [];
  drawLook(); drawErrors();
  form.hidden = false;
  $('sent').hidden = true;
}
$('again').addEventListener('click', () => { resetForm(); $('f-name').focus(); });

function drawAll() { buildStudio(); drawStudio(); drawServices(); drawGallery(); drawLook(); drawErrors(); }
setupLanguage($('langs'), drawAll);
$('f-date').min = today();
drawAll();
try {
  [state.services, state.gallery] = await Promise.all([api('GET', '/services'), api('GET', '/gallery')]);
  drawServices(); drawGallery();
} catch { $('service-list').innerHTML = `<p class="error">${esc(t('offline'))}</p>`; }
