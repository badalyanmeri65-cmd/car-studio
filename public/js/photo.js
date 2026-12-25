// Recolors the Customer's own photo inside the browser. The photo is never uploaded.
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

export function photoPainter(canvas) {
  const ctx = canvas.getContext('2d');
  let source, mask, history = [];
  let look = { color: '#a3161f', finish: 'gloss' };
  let tool = 'area', tolerance = 28, brush = 40, last = null;

  function render() {
    if (!source) return;
    const out = new ImageData(new Uint8ClampedArray(source.data), source.width, source.height);
    const d = out.data;
    const lum = (i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    let sum = 0, n = 0;
    for (let p = 0; p < mask.length; p++) if (mask[p]) { sum += lum(p * 4); n++; }
    if (n) {
      const mean = Math.max(sum / n, 12);
      const rgb = [1, 3, 5].map((i) => parseInt(look.color.slice(i, i + 2), 16));
      const shine = { gloss: 1, satin: 0.55, matte: 0.2 }[look.finish];
      for (let p = 0; p < mask.length; p++) {
        if (!mask[p]) continue;
        const i = p * 4;
        const l = lum(i);
        // Darker than average keeps the shadow, lighter than average becomes a reflection.
        const shade = Math.min(1, l / mean);
        const light = l > mean ? ((l - mean) / (255 - mean + 1)) * shine : 0;
        for (let c = 0; c < 3; c++) { const v = rgb[c] * shade; d[i + c] = v + (255 - v) * light; }
      }
    }
    ctx.putImageData(out, 0, 0);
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
      mask[p] = 1;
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
        if ((xx - x) ** 2 + (yy - y) ** 2 <= r * r) mask[yy * w + xx] = tool === 'eraser' ? 0 : 1;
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
    if (!source || e.button !== 0) return;
    history.push(mask.slice());
    if (history.length > 15) history.shift();
    const p = point(e);
    if (tool === 'area') fill(p.x, p.y);
    else { canvas.setPointerCapture(e.pointerId); last = p; dab(p.x, p.y); }
    renderSoon();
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
    setTolerance(n) { tolerance = n; },
    setBrush(n) { brush = n; },
    undo() { if (history.length) { mask = history.pop(); render(); } },
    clear() { if (mask) { history.push(mask.slice()); mask.fill(0); render(); } },
  };
}
