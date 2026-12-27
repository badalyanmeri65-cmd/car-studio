// Recolors the Customer's own photo inside the browser. Nothing here sends the photo anywhere.
const MAX_SIDE = 1200;

export async function loadScaled(file, max = MAX_SIDE) {
  const bitmap = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * k));
  canvas.height = Math.max(1, Math.round(bitmap.height * k));
  canvas.getContext('2d', { willReadFrequently: true }).drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
}

/** Name of the problem with a chosen file, or null when it can be used. */
export function checkFile(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return 'photoError';
  return file.size > 15 * 1024 * 1024 ? 'photoBig' : null;
}

/**
 * A copy of the RGBA picture with the film on it. `mask` has one byte per pixel: 0 keeps the photo, 255 is painted body.
 * The photo's own light stays: the film takes the shadows and reflections of the paint under it.
 */
export function recolor(source, mask, look) {
  const d = new Uint8ClampedArray(source);
  const lum = (i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  const seen = new Uint32Array(256);
  let n = 0;
  for (let p = 0; p < mask.length; p++) if (mask[p] > 127) { seen[Math.round(lum(p * 4))]++; n++; }
  if (!n) return d;
  const level = (part) => { let v = 0; for (let sum = seen[0]; sum < n * part && v < 255; sum += seen[++v]); return v; };
  // The usual brightness of this paint and of its strongest reflections.
  const usual = Math.max(level(0.5), 12), bright = level(0.98);
  // Dark paint has its shadows lifted, or a light film would turn into noise on it.
  const depth = Math.min(1.1, Math.max(0.4, usual / 140));
  const shine = { gloss: 1, satin: 0.55, matte: 0.2, metallic: 0.85, pearl: 0.9, special: 0.9 }[look.finish];
  // Pearl and special films shift toward another tone in the light.
  const glow = { pearl: [255, 244, 250], special: [150, 120, 255], metallic: [235, 240, 245] }[look.finish] ?? [255, 255, 255];
  const rgb = [1, 3, 5].map((i) => parseInt(look.color.slice(i, i + 2), 16));
  for (let p = 0; p < mask.length; p++) {
    const a = mask[p] / 255;
    if (!a) continue;
    const i = p * 4;
    const l = lum(i);
    const shade = l < usual ? (l / usual) ** depth : 1;
    const light = Math.min(1, Math.max(0, (l - usual) / Math.max(bright - usual, 45))) ** 1.5 * shine * 0.85;
    for (let c = 0; c < 3; c++) {
      const film = rgb[c] * shade;
      d[i + c] += (film + (glow[c] - film) * light - d[i + c]) * a;
    }
  }
  return d;
}

/** `onChange` is called after the marked area changes. */
export function photoPainter(canvas, onChange = () => {}) {
  const ctx = canvas.getContext('2d');
  let source, mask, history = [], split = 0;
  let look = { color: '#a3161f', finish: 'gloss' };
  let tool = 'brush', tolerance = 28, brush = 40, last = null, editing = false;

  function render() {
    if (!source) return;
    ctx.putImageData(new ImageData(recolor(source.data, mask, look), source.width, source.height), 0, 0);
    const left = Math.round(source.width * split);
    if (left) ctx.putImageData(source, 0, 0, 0, 0, left, source.height);
  }
  // A picture of the whole photo with the divider at the given place.
  function snapshot(at) {
    const kept = split;
    split = at; render();
    const url = canvas.toDataURL('image/jpeg', 0.85);
    split = kept; render();
    return url;
  }

  function fill(x, y) {
    const { width: w, height: h, data: d } = source;
    const start = y * w + x;
    const ref = [d[start * 4], d[start * 4 + 1], d[start * 4 + 2]];
    const limit = (tolerance * 2.2) ** 2;
    const seen = new Uint8Array(w * h);
    const stack = [start];
    seen[start] = 1;
    while (stack.length) {
      const p = stack.pop();
      mask[p] = 255;
      const px = p % w;
      for (const q of [px > 0 ? p - 1 : -1, px < w - 1 ? p + 1 : -1, p - w, p + w]) {
        if (q < 0 || q >= w * h || seen[q]) continue;
        seen[q] = 1;
        const i = q * 4;
        if ((d[i] - ref[0]) ** 2 + (d[i + 1] - ref[1]) ** 2 + (d[i + 2] - ref[2]) ** 2 <= limit) stack.push(q);
      }
    }
  }

  function dab(x, y) {
    const { width: w, height: h } = source;
    const r = brush / 2;
    for (let yy = Math.max(0, Math.ceil(y - r)); yy <= Math.min(h - 1, y + r); yy++)
      for (let xx = Math.max(0, Math.ceil(x - r)); xx <= Math.min(w - 1, x + r); xx++)
        if ((xx - x) ** 2 + (yy - y) ** 2 <= r * r) mask[yy * w + xx] = tool === 'eraser' ? 0 : 255;
  }

  function stroke(from, to) {
    const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / Math.max(1, brush / 6)));
    for (let i = 0; i <= steps; i++) dab(from.x + ((to.x - from.x) * i) / steps, from.y + ((to.y - from.y) * i) / steps);
  }

  const point = (e) => {
    const box = canvas.getBoundingClientRect();
    return {
      x: Math.min(canvas.width - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * canvas.width))),
      y: Math.min(canvas.height - 1, Math.max(0, Math.floor(((e.clientY - box.top) / box.height) * canvas.height))),
    };
  };
  let queued = false;
  const renderSoon = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; render(); });
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (!source || !editing || e.button !== 0) return; // a touch on the photo changes nothing otherwise
    history.push(mask.slice());
    if (history.length > 15) history.shift();
    const p = point(e);
    if (tool === 'area') fill(p.x, p.y);
    else { canvas.setPointerCapture(e.pointerId); last = p; dab(p.x, p.y); }
    renderSoon();
    onChange();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!last) return;
    const p = point(e);
    stroke(last, p);
    last = p;
    renderSoon();
  });
  for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { last = null; });

  return {
    async open(file) {
      const scaled = await loadScaled(file);
      canvas.width = scaled.width;
      canvas.height = scaled.height;
      source = scaled.getContext('2d').getImageData(0, 0, scaled.width, scaled.height);
      mask = new Uint8Array(scaled.width * scaled.height);
      history = [];
      render();
    },
    setLook(next) { look = next; renderSoon(); },
    setTool(next) { tool = next; },
    /** Correcting by hand is on only while its panel is open. */
    setEditing(on) { editing = on; last = null; canvas.classList.toggle('editing', on); },
    setTolerance(n) { tolerance = n; },
    setBrush(n) { brush = n; },
    setSplit(n) { split = n; renderSoon(); },
    marked: () => Boolean(mask?.some(Boolean)),
    /** The open photo, for the automatic body detection. */
    photo: () => source,
    /** A mask with soft edges from the automatic detection, one byte per pixel. */
    setAlpha(alpha) { history.push(mask.slice()); mask.set(alpha); render(); onChange(); },
    original: () => snapshot(1),
    result: () => snapshot(0),
    undo() { if (history.length) { mask = history.pop(); render(); onChange(); } },
    clear() { if (mask) { history.push(mask.slice()); mask.fill(0); render(); onChange(); } },
    /** Takes a black and white PNG from the AI service: white is the car body. */
    async setMask(url) {
      const img = new Image();
      img.src = url;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = source.width; c.height = source.height;
      const g = c.getContext('2d');
      g.drawImage(img, 0, 0, c.width, c.height);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      history.push(mask.slice());
      for (let p = 0; p < mask.length; p++) mask[p] = d[p * 4] > 127 && d[p * 4 + 3] > 127 ? 255 : 0;
      render(); onChange();
    },
  };
}
