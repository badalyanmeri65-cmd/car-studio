export const LANGS = ['hy', 'ru', 'en'];
export const MODELS = ['sedan', 'suv', 'coupe'];
export const FINISHES = ['gloss', 'matte', 'satin', 'metallic', 'pearl', 'special'];
export const STATUSES = ['new', 'confirmed', 'declined'];
export const MAX_PHOTOS = 4; // the same number is in public/js/form.js

export class ValidationError extends Error {
  constructor(fields) {
    super('Invalid fields: ' + fields.join(', '));
    this.fields = fields;
  }
}

const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max + 1) : '');
const isColor = (v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);

function finish(errors, value) {
  if (errors.length) throw new ValidationError(errors);
  return value;
}

function translated(v, max) {
  const out = Object.fromEntries(LANGS.map((l) => [l, text(v?.[l], max)]));
  const filled = Object.values(out).filter(Boolean);
  return { out, ok: filled.length > 0 && filled.every((s) => s.length <= max) };
}

export function localDate(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function isRealDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s);
}

export function parseRequest(body, visibleServiceIds) {
  const errors = [];
  const name = text(body?.name, 80);
  const phone = text(body?.phone, 24);
  const date = text(body?.date, 10);
  const message = text(body?.message, 1000);
  if (!name || name.length > 80) errors.push('name');
  if (!/^\+?[\d\s()-]{6,24}$/.test(phone) || phone.replace(/\D/g, '').length < 6) errors.push('phone');
  if (!visibleServiceIds.includes(body?.serviceId)) errors.push('serviceId');
  if (date && (!isRealDate(date) || date < localDate())) errors.push('date');
  if (message.length > 1000) errors.push('message');
  const car = text(body?.car, 80);
  if (car.length > 80) errors.push('car');

  let look = null;
  if (body?.look) {
    const l = body.look;
    if (![...MODELS, 'photo'].includes(l.model) || !isColor(l.color) || !FINISHES.includes(l.finish)) errors.push('look');
    else {
      look = { model: l.model, color: l.color.toLowerCase(), finish: l.finish, tint: l.tint === true };
      const film = text(l.film, 60).slice(0, 60);
      if (film) look.film = film;
    }
  }

  // Photos of the Customer's own car, already decoded; the caller saves them.
  let photos = [];
  if (body?.photos !== undefined) {
    if (!Array.isArray(body.photos) || body.photos.length > MAX_PHOTOS) errors.push('photos');
    else {
      try { photos = body.photos.map((p) => parsePhoto(p)); }
      catch { errors.push('photos'); }
    }
  }
  // The picture of the chosen color from the Virtual Car Wrap Studio.
  let result = null;
  if (body?.result) {
    try { result = parsePhoto(body.result); } catch { errors.push('photos'); }
  }
  return finish([...new Set(errors)], { name, phone, car, serviceId: body?.serviceId, date, message, look, photos, result });
}

export function parseService(body) {
  const errors = [];
  const name = translated(body?.name, 80);
  const description = translated(body?.description, 600);
  if (!name.ok) errors.push('name');
  if (!description.ok) errors.push('description');
  return finish(errors, { name: name.out, description: description.out, visible: body?.visible !== false });
}

export function parseProject(body, serviceIds) {
  const errors = [];
  const title = translated(body?.title, 120);
  if (!title.ok) errors.push('title');
  if (!serviceIds.includes(body?.serviceId)) errors.push('serviceId');
  if (!MODELS.includes(body?.model)) errors.push('model');
  if (!isColor(body?.color)) errors.push('color');
  if (!FINISHES.includes(body?.finish)) errors.push('finish');
  return finish(errors, {
    title: title.out, serviceId: body?.serviceId, model: body?.model, color: body?.color,
    finish: body?.finish, tint: body?.tint === true, example: body?.example === true,
  });
}

// Checks the real file signature, not only the type the browser claims.
export function parsePhoto(dataUrl) {
  const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl ?? '');
  if (!m) throw new ValidationError(['photo']);
  const bytes = Buffer.from(m[2], 'base64');
  const ok = {
    jpeg: bytes[0] === 0xff && bytes[1] === 0xd8,
    png: bytes.subarray(1, 4).toString('latin1') === 'PNG',
    webp: bytes.subarray(8, 12).toString('latin1') === 'WEBP',
  }[m[1]];
  if (!ok) throw new ValidationError(['photo']);
  return { bytes, ext: m[1] === 'jpeg' ? 'jpg' : m[1] };
}
