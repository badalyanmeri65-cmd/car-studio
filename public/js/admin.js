import { api, esc, formatDate, LANGS, lookText, pick, setupLanguage, t } from './i18n.js';
import { MODELS } from './cars.js';
import { carPicture } from './car3d.js';
import { loadScaled } from './photo.js';

const $ = (id) => document.getElementById(id);
const data = { requests: [], services: [], gallery: [] };
let tab = 'requests';
let editing = null; // { kind, item, removePhoto }

const LABEL = { requests: 'requests', services: 'navServices', gallery: 'navGallery' };
const serviceName = (id) => pick(data.services.find((s) => s.id === id)?.name);
const button = (action, id, label, quiet = true) =>
  `<button type="button" class="button ${quiet ? 'quiet' : ''}" data-action="${action}" data-id="${esc(id)}">${esc(t(label))}</button>`;

const views = {
  requests: (r) => `<article class="item"><div>
      <h3>${esc(r.name)}<span class="state ${r.status}">${esc(t('s_' + r.status))}</span></h3>
      <p>${esc(r.phone)}</p>
      ${r.car ? `<p>${esc(r.car)}</p>` : ''}
      <p>${esc(serviceName(r.serviceId))}${r.date ? `, ${esc(formatDate(r.date))}` : ''}</p>
      ${r.look ? `<p class="with-dot"><span class="dot" style="--c:${esc(r.look.color)}"></span>${esc(lookText(r.look))}</p>` : ''}
      ${r.message ? `<p>${esc(r.message)}</p>` : ''}
      ${r.photos?.length || r.result ? `<div class="thumbs">${[...(r.result ? [[r.result, 'result']] : []), ...(r.photos ?? []).map((p) => [p, 'carPhoto'])]
    .map(([p, name]) => `<a href="${esc(p)}" target="_blank" rel="noopener"><img src="${esc(p)}" alt="" loading="lazy"><small>${esc(t(name))}</small></a>`).join('')}</div>` : ''}
      <p><small>${esc(t('received'))}: ${esc(formatDate(r.createdAt, true))}</small></p>
    </div><div class="actions">
      ${r.status !== 'confirmed' ? button('confirmed', r.id, 'confirm', false) : ''}
      ${r.status !== 'declined' ? button('declined', r.id, 'decline') : ''}
      ${button('remove', r.id, 'remove')}</div></article>`,
  services: (s) => `<article class="item"><div><h3>${esc(pick(s.name))}${s.visible ? '' : `<span class="state">${esc(t('hidden'))}</span>`}</h3><p>${esc(pick(s.description))}</p></div>
    <div class="actions">${button('edit', s.id, 'edit')}${button('remove', s.id, 'remove')}</div></article>`,
  gallery: (p) => `<article class="item with-picture"><div class="thumb">${p.photo ? `<img src="${esc(p.photo)}" alt="">` : carPicture(p)}</div>
    <div><h3>${esc(pick(p.title))}${p.example ? `<span class="state">${esc(t('example'))}</span>` : ''}</h3><p>${esc(serviceName(p.serviceId))}</p></div>
    <div class="actions">${button('edit', p.id, 'edit')}${button('remove', p.id, 'remove')}</div></article>`,
};

function draw() {
  $('tabs').innerHTML = Object.keys(LABEL).map((k) => {
    const fresh = k === 'requests' ? data.requests.filter((r) => r.status === 'new').length : 0;
    return `<button type="button" data-tab="${k}" aria-pressed="${k === tab}">${esc(t(LABEL[k]))}${fresh ? ` (${fresh})` : ''}</button>`;
  }).join('');
  $('add').hidden = tab === 'requests';
  $('add').textContent = t(tab === 'services' ? 'addService' : 'addProject');
  $('list').innerHTML = data[tab].map(views[tab]).join('')
    || `<p class="empty">${esc(t(tab === 'requests' ? 'noRequests' : 'galleryEmpty'))}</p>`;
}
const showError = (key) => { $('error').hidden = !key; $('error').textContent = key ? t(key) : ''; };

async function load() {
  await Promise.all(Object.keys(data).map(async (k) => { data[k] = await api('GET', '/admin/' + k); }));
  draw();
}
async function attempt(fn) {
  showError(null);
  try { await fn(); await load(); }
  catch (err) { showError(err.status === 409 ? 'inUse' : 'offline'); }
}

$('tabs').addEventListener('click', (e) => {
  const next = e.target.closest('button')?.dataset.tab;
  if (next) { tab = next; attempt(async () => {}); }
});
$('add').addEventListener('click', () => openEditor(tab, null));
$('list').addEventListener('click', (e) => {
  const b = e.target.closest('[data-action]');
  if (!b) return;
  const { action, id } = b.dataset;
  if (action === 'edit') openEditor(tab, data[tab].find((x) => x.id === id));
  else if (action === 'remove') { if (confirm(t('sureDelete'))) attempt(() => api('DELETE', `/admin/${tab}/${id}`)); }
  else attempt(() => api('PATCH', `/admin/requests/${id}`, { status: action }));
});

/* Editing window */
const LANG_NAMES = { hy: 'հայերեն', ru: 'русский', en: 'English' };
const texts = (key, label, value, long) => LANGS.map((l) => {
  const attrs = `id="x-${key}-${l}" name="${key}.${l}" lang="${l}" maxlength="${long ? 600 : 80}"`;
  return `<div class="field full"><label for="x-${key}-${l}">${esc(t(label))}, ${LANG_NAMES[l]}</label>${long
    ? `<textarea ${attrs} rows="2">${esc(value?.[l] ?? '')}</textarea>` : `<input ${attrs} value="${esc(value?.[l] ?? '')}">`}</div>`;
}).join('');
const select = (key, label, options, value) => `<div class="field"><label for="x-${key}">${esc(t(label))}</label><select id="x-${key}" name="${key}">${
  options.map(([v, text]) => `<option value="${esc(v)}" ${v === value ? 'selected' : ''}>${esc(text)}</option>`).join('')}</select></div>`;
const check = (key, label, on) => `<label class="check full"><input type="checkbox" name="${key}" ${on ? 'checked' : ''}><span>${esc(t(label))}</span></label>`;

function openEditor(kind, item) {
  editing = { kind, item, removePhoto: false };
  $('dialog-title').textContent = item ? pick(item.name ?? item.title) : t(kind === 'services' ? 'addService' : 'addProject');
  $('editor').innerHTML = (kind === 'services'
    ? texts('name', 'name', item?.name) + texts('description', 'description', item?.description, true) + check('visible', 'visible', item?.visible ?? true)
    : texts('title', 'title', item?.title)
      + select('serviceId', 'service', data.services.map((s) => [s.id, pick(s.name)]), item?.serviceId)
      + select('model', 'carModel', MODELS.map((m) => [m, t(m)]), item?.model)
      + `<div class="field"><label for="x-color">${esc(t('color'))}</label><input type="color" id="x-color" name="color" value="${esc(item?.color ?? '#4b5058')}"></div>`
      + select('finish', 'finish', ['gloss', 'satin', 'matte'].map((f) => [f, t(f)]), item?.finish)
      + `<div class="field full"><label for="x-photo">${esc(t('photoFile'))}</label><input type="file" id="x-photo" name="photo" accept="image/*">
         ${item?.photo ? `<label class="check"><input type="checkbox" name="removePhoto"><span>${esc(t('removePhoto'))}</span></label>` : ''}</div>`
      + check('tint', 'tint', item?.tint) + check('example', 'isExample', item?.example ?? false))
    + `<p class="error full" id="editor-error" role="alert" hidden></p>
       <div class="actions full"><button type="button" class="button quiet" id="cancel">${esc(t('cancel'))}</button><button class="button">${esc(t('save'))}</button></div>`;
  $('cancel').addEventListener('click', () => $('dialog').close());
  $('dialog').showModal();
}

$('editor').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const group = (key) => Object.fromEntries(LANGS.map((l) => [l, f.get(`${key}.${l}`)]));
  const { kind, item } = editing;
  const save = e.submitter;
  if (save) save.disabled = true;
  try {
    let body;
    if (kind === 'services') body = { name: group('name'), description: group('description'), visible: f.has('visible') };
    else {
      body = { title: group('title'), serviceId: f.get('serviceId'), model: f.get('model'), color: f.get('color'), finish: f.get('finish'), tint: f.has('tint'), example: f.has('example') };
      const file = f.get('photo');
      if (f.has('removePhoto')) body.photo = null;
      if (file?.size) {
        try { body.photo = (await loadScaled(file, 1400)).toDataURL('image/jpeg', 0.85); }
        catch { throw Object.assign(new Error('photo'), { fields: ['photo'] }); }
      }
    }
    await api(item ? 'PUT' : 'POST', `/admin/${kind}${item ? '/' + item.id : ''}`, body);
    $('dialog').close();
    await load();
  } catch (err) {
    const key = err.fields?.includes('photo') ? 'photoError' : err.fields?.length ? 'badForm' : 'offline';
    $('editor-error').textContent = t(key);
    $('editor-error').hidden = false;
  } finally { if (save) save.disabled = false; }
});

setupLanguage($('langs'), draw);
draw();
attempt(async () => {});
