// The request form, used on the contacts page and in the Virtual Car Wrap Studio.
import { api, esc, t } from './i18n.js';
import { checkFile, loadScaled } from './photo.js';

const MAX_PHOTOS = 4; // the same number is in src/validate.js

/** `extra()` returns what is sent in addition to the fields, for example the chosen look. */
export function bindForm(form, extra = () => ({})) {
  const box = form.parentElement;
  const get = (name) => box.querySelector(`[data-${name}]`);
  const send = get('send'), sent = get('sent'), formError = get('form-error');
  const drop = get('drop'), input = get('photos');
  let photos = [], failed = [], photoError = null, generalError = null;

  function draw() {
    for (const p of form.querySelectorAll('[data-error]')) {
      const name = p.dataset.error, bad = failed.includes(name), field = form.elements[name];
      p.hidden = !bad;
      p.id = `${form.id}-${name}-error`;
      p.textContent = bad ? t('e_' + name) : '';
      field.setAttribute('aria-invalid', bad);
      field.setAttribute('aria-describedby', p.id);
    }
    formError.hidden = !generalError;
    formError.textContent = generalError ? t(generalError) : '';
    if (!drop) return;
    get('photo-error').hidden = !photoError;
    get('photo-error').textContent = photoError ? t(photoError) : '';
    get('thumbs').innerHTML = photos.map((src, i) => `<div class="thumb-item"><img src="${src}" alt="${esc(t('carPhoto'))} ${i + 1}">
      <button type="button" data-remove="${i}" aria-label="${esc(`${t('removePhoto')} ${i + 1}`)}">×</button></div>`).join('');
  }
  document.addEventListener('lang', draw);

  async function add(files) {
    photoError = null;
    for (const file of files) {
      if (photos.length >= MAX_PHOTOS) { photoError = 'photoMax'; break; }
      const problem = checkFile(file);
      if (problem) { photoError = problem; continue; }
      try {
        const src = (await loadScaled(file, 1280)).toDataURL('image/jpeg', 0.8);
        if (photos.length < MAX_PHOTOS) photos.push(src);
      } catch { photoError = 'photoError'; }
    }
    draw();
  }
  if (drop) {
    input.addEventListener('change', () => { const files = [...input.files]; input.value = ''; add(files); });
    for (const type of ['dragenter', 'dragover', 'dragleave', 'drop']) drop.addEventListener(type, (e) => {
      e.preventDefault();
      drop.classList.toggle('over', type === 'dragenter' || type === 'dragover');
      if (type === 'drop' && !input.disabled) add([...e.dataTransfer.files]);
    });
    get('thumbs').addEventListener('click', (e) => {
      const i = e.target.closest('[data-remove]')?.dataset.remove;
      if (i === undefined) return;
      photos.splice(+i, 1);
      photoError = null;
      draw();
      input.focus({ preventScroll: true });
    });
  }

  form.addEventListener('input', (e) => { failed = failed.filter((f) => f !== e.target.name); draw(); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (send.disabled) return;
    const label = send.textContent;
    send.disabled = true;
    send.textContent = t('sending');
    failed = []; generalError = null;
    try {
      await api('POST', '/requests', { ...Object.fromEntries(new FormData(form)), photos, ...extra() });
      form.reset();
      photos = []; photoError = null;
      form.hidden = true;
      sent.hidden = false;
      sent.focus();
    } catch (err) {
      failed = (err.fields ?? []).filter((f) => form.querySelector(`[data-error="${f}"]`));
      if (!failed.length) generalError = err.fields?.includes('photos') ? 'photoError' : err.status === 413 ? 'photoBig' : 'offline';
    }
    draw();
    if (failed.length) form.elements[failed[0]].focus();
    send.disabled = false;
    send.textContent = label;
  });
  const reset = () => { form.hidden = false; sent.hidden = true; failed = []; generalError = null; draw(); };
  get('again').addEventListener('click', () => { reset(); form.elements.name.focus(); });
  return { reset };
}
