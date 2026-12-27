// Virtual Car Wrap Studio: a ready-made 3D car or the Customer's own photo in any film.
import { api, colorName, esc, lookText, t } from './i18n.js';
import { CAR_CATALOG, FILMS } from './films.js';
import { carShot, carViewer, has3d } from './car3d.js';
import { carSvg } from './cars.js';
import { checkFile, photoPainter } from './photo.js';
import { bindForm } from './form.js';

const $ = (id) => document.getElementById(id);
const BASES = ['#c9cdd0', '#e9e9e7', '#17181a', '#5a6066', '#1f4e9c', '#a3161f'];
const [firstName, firstColor] = FILMS.gloss[6];
const state = {
  mode: 'model', body: 'coupe', base: BASES[0], tint: false, tool: 'brush', split: 0.4,
  film: { name: firstName, color: firstColor, finish: 'gloss' }, tab: 'gloss', tried: [], photoReady: false, error: null,
  finding: null, note: null, // progress of the body detection and what it said at the end
};
const viewer = has3d() ? carViewer($('car-canvas')) : null;
const painter = photoPainter($('photo-canvas'), () => draw());
const onPhoto = () => state.mode === 'photo';
const look = () => ({ model: onPhoto() ? 'photo' : state.body, color: state.film.color, finish: state.film.finish, tint: !onPhoto() && state.tint, film: state.film.name });
const press = (box, key, value) => box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset[key] === value));
const swatch = (f, attrs = '') => `<button type="button" class="film film-${f.finish}" style="--c:${f.color}" data-film="${esc(JSON.stringify(f))}" aria-pressed="${f.color === state.film.color && f.finish === state.film.finish}" ${attrs}></button>`;

// Unknown for a photo and for "Other car": the Customer writes it in the form.
function carName() {
  const brand = $('brand').value;
  if (onPhoto() || brand === 'other') return '';
  return `${brand} ${$('model').selectedOptions[0]?.textContent ?? ''}`;
}

function drawPalette() {
  $('palette').innerHTML = FILMS[state.tab].map(([name, color]) => {
    const f = { name, color, finish: state.tab };
    return `<div class="sample">${swatch(f, `aria-label="${esc(name)}"`)}<span>${esc(name)}</span></div>`;
  }).join('') + `<div class="sample"><label class="film custom"><input type="color" id="custom" value="${state.film.color}" aria-label="${esc(t('customColor'))}"></label><span>${esc(t('customColor'))}</span></div>`;
  $('tried').hidden = state.tried.length < 2;
  $('tried-list').innerHTML = state.tried.map((f) => swatch(f, `aria-label="${esc(f.name)}" title="${esc(f.name)}"`)).join('');
  $('bases').innerHTML = BASES.map((c) => `<button type="button" class="chip" style="--c:${c}" data-base="${c}" aria-pressed="${c === state.base}" aria-label="${esc(c)}"></button>`).join('');
}

function draw() {
  const photo = onPhoto(), ready = !photo || state.photoReady, marked = !photo || painter.marked();
  press($('modes'), 'mode', state.mode); press($('finishes'), 'finish', state.tab); press($('tools'), 'tool', state.tool);
  $('photo-empty').hidden = ready;
  $('frame').hidden = $('compare').hidden = !ready;
  $('frame').classList.toggle('photo', photo);
  $('car-canvas').hidden = photo; $('photo-canvas').hidden = !photo;
  $('model-tools').hidden = $('tint-field').hidden = $('model-note').hidden = photo;
  $('correct').hidden = $('other-photo').hidden = !photo || !state.photoReady;
  const status = !photo || !state.photoReady ? '' : state.finding ? `${t(state.finding.stage === 'load' ? 'bodyLoading' : 'bodyFinding')} ${Math.round(state.finding.done * 100)}%` : state.note ? t(state.note) : '';
  if ($('body-status').textContent !== status) $('body-status').textContent = status;
  $('body-status').classList.toggle('busy', Boolean(state.finding));
  $('tolerance-field').hidden = state.tool !== 'area';
  $('brush-field').hidden = state.tool === 'area';
  $('photo-error').hidden = !state.error;
  $('photo-error').textContent = state.error ? t(state.error) : '';
  $('want').disabled = $('download').disabled = !ready || !marked;
  $('need-mask').hidden = !(photo && ready && !marked && !state.finding);
  $('divider').style.left = $('split').value + '%';
  $('mark-before').hidden = state.split < 0.12; $('mark-after').hidden = state.split > 0.88;
  $('choice').textContent = [carName(), lookText(look())].filter(Boolean).join(' · ');
  $('car-canvas').setAttribute('aria-label', $('choice').textContent);

  if (photo) { painter.setLook({ color: state.film.color, finish: state.film.finish }); painter.setSplit(state.split); }
  else if (viewer) viewer.show(look(), { base: { color: state.base, finish: 'gloss', tint: false }, split: state.split });
  else drawFlat();
}
// Without 3D support the drawn side view is used and there is nothing to compare.
function drawFlat() {
  let flat = $('flat');
  if (!flat) { flat = document.createElement('div'); flat.id = 'flat'; $('car-canvas').replaceWith(Object.assign(document.createElement('canvas'), { id: 'car-canvas', hidden: true })); $('frame').prepend(flat); }
  flat.innerHTML = carSvg({ ...look(), label: esc(carName()) });
  $('compare').hidden = true; $('divider').hidden = true; $('mark-before').hidden = $('mark-after').hidden = true;
}

function chooseFilm(film) {
  state.film = film;
  const same = (f) => f.color === film.color && f.finish === film.finish;
  if (!state.tried.some(same)) state.tried = [film, ...state.tried].slice(0, 8);
  drawPalette(); draw();
}
const setSplit = (n) => { state.split = Math.min(1, Math.max(0, n)); $('split').value = Math.round(state.split * 100); draw(); };

/* Choosing the car */
function fillModels() {
  const list = CAR_CATALOG[$('brand').value];
  if (list) $('model').innerHTML = list.map(([name, body]) => `<option value="${body}">${esc(name)}</option>`).join('');
  else $('model').replaceChildren($('bodies').content.cloneNode(true));
  if (!list) for (const o of $('model').options) o.textContent = t(o.value);
  state.body = $('model').value;
}
$('brand').addEventListener('change', () => { fillModels(); draw(); });
$('model').addEventListener('change', () => { state.body = $('model').value; draw(); });
$('bases').addEventListener('click', (e) => { const c = e.target.closest('button')?.dataset.base; if (c) { state.base = c; drawPalette(); draw(); } });
$('modes').addEventListener('click', (e) => {
  const mode = e.target.closest('button')?.dataset.mode;
  if (!mode) return;
  state.mode = mode; state.error = null;
  draw();
  if (mode === 'photo') {
    import('./body.js').then((m) => m.warmUp()).catch(() => {}); // starts the download before the photo is chosen
    if (!state.photoReady) $('photo-file').click();
  }
});

/* Films */
$('finishes').addEventListener('click', (e) => { const f = e.target.closest('button')?.dataset.finish; if (f) { state.tab = f; drawPalette(); draw(); } });
for (const id of ['palette', 'tried-list']) $(id).addEventListener('click', (e) => {
  const b = e.target.closest('[data-film]');
  if (!b) return;
  chooseFilm(JSON.parse(b.dataset.film));
  $(id).querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
});
$('palette').addEventListener('input', (e) => { // while the color window is open
  state.film = { name: '', color: e.target.value, finish: state.tab };
  draw();
});
$('palette').addEventListener('change', (e) => chooseFilm({ name: colorName(e.target.value, state.tab), color: e.target.value, finish: state.tab }));
$('tint').addEventListener('change', (e) => { state.tint = e.target.checked; draw(); });

/* Before and after */
$('split').addEventListener('input', (e) => setSplit(+e.target.value / 100));
const divider = $('divider');
divider.addEventListener('pointerdown', (e) => { divider.setPointerCapture(e.pointerId); e.preventDefault(); });
divider.addEventListener('pointermove', (e) => {
  if (!divider.hasPointerCapture(e.pointerId)) return;
  const box = $('frame').getBoundingClientRect();
  setSplit((e.clientX - box.left) / box.width);
});

/* The Customer's own photo */
let opened = 0; // an answer for an earlier photo is dropped
async function findBody() {
  const mine = ++opened;
  state.finding = { stage: 'find', done: 0 }; state.note = null;
  draw();
  let alpha;
  try {
    const body = await import('./body.js');
    alpha = await body.findBody(painter.photo(), (stage, done) => {
      if (mine !== opened) return;
      state.finding = { stage, done };
      draw();
    });
  } catch (err) { console.warn(err); }
  if (mine !== opened) return;
  state.finding = null;
  state.note = alpha ? 'bodyDone' : alpha === null ? 'bodyNone' : 'bodyFailed';
  if (alpha) painter.setAlpha(alpha);
  else $('correct').open = true;
  draw();
}
async function openPhoto(file) {
  state.error = checkFile(file);
  state.note = null; // it was about the earlier photo
  if (!state.error) {
    try {
      await painter.open(file);
      state.photoReady = true;
      state.mode = 'photo';
      $('correct').open = false;
      setSplit(0);
      findBody();
    } catch { state.error = 'photoError'; }
  }
  draw();
}
$('photo-file').addEventListener('change', (e) => { const [file] = e.target.files; e.target.value = ''; if (file) openPhoto(file); });
$('stage').addEventListener('dragover', (e) => e.preventDefault());
$('stage').addEventListener('drop', (e) => { e.preventDefault(); const [file] = e.dataTransfer.files; if (file) openPhoto(file); });
$('other-photo').addEventListener('click', () => $('photo-file').click());
$('tools').addEventListener('click', (e) => { const tool = e.target.closest('button')?.dataset.tool; if (tool) { state.tool = tool; painter.setTool(tool); draw(); } });
$('tolerance').addEventListener('input', (e) => painter.setTolerance(+e.target.value));
$('brush').addEventListener('input', (e) => painter.setBrush(+e.target.value));
$('correct').addEventListener('toggle', () => painter.setEditing($('correct').open));
$('undo').addEventListener('click', () => painter.undo());
$('clear').addEventListener('click', () => painter.clear());
$('ai').addEventListener('click', async () => {
  const b = $('ai'), label = b.textContent;
  b.disabled = true; b.textContent = t('aiWorking'); state.error = null;
  try { await painter.setMask((await api('POST', '/segment', { photo: painter.original() })).mask); }
  catch { state.error = 'aiFailed'; }
  b.disabled = false; b.textContent = label;
  draw();
});

/* Result */
const resultPicture = () => (onPhoto() ? painter.result() : has3d() ? carShot(look()) : null);
$('download').addEventListener('click', () => {
  const url = resultPicture();
  if (url) Object.assign(document.createElement('a'), { href: url, download: 'car-studio.jpg' }).click();
});
const form = $('want-form');
const request = bindForm(form, () => ({ look: look(), result: resultPicture(), photos: onPhoto() ? [painter.original()] : [] }));
$('want').addEventListener('click', () => {
  request.reset();
  form.elements.car.value = carName();
  const url = resultPicture();
  $('want-picture').hidden = !url;
  if (url) $('want-picture').src = url;
  $('want-text').textContent = $('choice').textContent;
  $('want-dialog').showModal();
});

document.addEventListener('lang', () => { if ($('brand').value === 'other') for (const o of $('model').options) o.textContent = t(o.value); drawPalette(); draw(); });
fillModels();
chooseFilm(state.film);
api('GET', '/config').then(({ ai }) => { $('ai').hidden = $('ai-note').hidden = !ai; }).catch(() => {});
