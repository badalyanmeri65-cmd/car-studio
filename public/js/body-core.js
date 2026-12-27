// Finds the painted body of a car in a photo. Plain arithmetic only: the models are passed in as `net`,
// so this file runs the same in the browser worker and in Node tests.
const SIDE = 256; // working grid of the masks, the whole photo squeezed into a square
const CARS = [3, 6, 8]; // COCO: car, bus, truck

/** The Customer's car among the detector's answers: large and near the middle. */
export function pickCar({ logits, boxes, queries, classes }) {
  let best = null;
  for (let q = 0; q < queries; q++) for (const c of CARS) {
    const p = 1 / (1 + Math.exp(-logits[q * classes + c]));
    const [cx, cy, w, h] = boxes.subarray(q * 4, q * 4 + 4);
    if (p < 0.4 || w * h < 0.02) continue;
    const score = p * w * h * (1 - 0.6 * Math.hypot(cx - 0.5, cy - 0.5));
    if (!best || score > best.score) best = { query: q, score, box: [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2] };
  }
  return best;
}

const count = (mask) => { let n = 0; for (let p = 0; p < mask.length; p++) n += mask[p]; return n; };

/** The car silhouette minus windows, wheels, lamps and so on. A smaller segment wins over a larger one. */
export function composeBody(car, segments) {
  const out = Uint8Array.from(car);
  const size = count(car);
  for (const s of segments.map((s) => ({ ...s, n: count(s.bits) })).filter((s) => s.n <= size / 2).sort((a, b) => b.n - a.n))
    for (let p = 0; p < out.length; p++) if (car[p] && s.bits[p]) out[p] = s.part ? 0 : 1;
  return out;
}

/** Removes islands and fills holes smaller than `min` pixels. */
export function dropSpecks(mask, width, height, min) {
  const out = Uint8Array.from(mask);
  const seen = new Uint8Array(mask.length);
  for (let start = 0; start < mask.length; start++) {
    if (seen[start]) continue;
    const value = mask[start], area = [start];
    seen[start] = 1;
    for (let k = 0; k < area.length; k++) {
      const p = area[k], x = p % width;
      for (const q of [x > 0 ? p - 1 : -1, x < width - 1 ? p + 1 : -1, p - width, p + width]) {
        if (q < 0 || q >= mask.length || seen[q] || mask[q] !== value) continue;
        seen[q] = 1;
        area.push(q);
      }
    }
    if (area.length < min) for (const p of area) out[p] = value ? 0 : 1;
  }
  return out;
}

/** Averages a region of an RGBA picture into a `side` x `side` planar tensor. */
export function toTensor({ data, width, height }, side, mean, std, region = [0, 0, width, height], weight = null) {
  const [x0, y0, rw, rh] = region;
  const out = new Float32Array(3 * side * side);
  for (let j = 0; j < side; j++) {
    const top = y0 + (j * rh) / side, bottom = Math.max(top + 1, y0 + ((j + 1) * rh) / side);
    for (let i = 0; i < side; i++) {
      const left = x0 + (i * rw) / side, right = Math.max(left + 1, x0 + ((i + 1) * rw) / side);
      let r = 0, g = 0, b = 0, n = 0;
      for (let y = Math.floor(top); y < Math.ceil(bottom - 1e-6); y++) for (let x = Math.floor(left); x < Math.ceil(right - 1e-6); x++) {
        const inside = x >= 0 && y >= 0 && x < width && y < height;
        const k = weight ? (inside ? weight(x, y) : 0) : 1;
        const p = (Math.min(height - 1, Math.max(0, y)) * width + Math.min(width - 1, Math.max(0, x))) * 4;
        // Outside the wanted part the picture fades to gray.
        r += data[p] * k + 122 * (1 - k); g += data[p + 1] * k + 116 * (1 - k); b += data[p + 2] * k + 104 * (1 - k); n++;
      }
      const at = j * side + i;
      out[at] = (r / n / 255 - mean[0]) / std[0];
      out[at + side * side] = (g / n / 255 - mean[1]) / std[1];
      out[at + 2 * side * side] = (b / n / 255 - mean[2]) / std[2];
    }
  }
  return out;
}

const bilinear = (grid, side, u, v) => { // u, v in 0..1
  const x = Math.min(side - 1, Math.max(0, u * side - 0.5)), y = Math.min(side - 1, Math.max(0, v * side - 0.5));
  const x0 = Math.floor(x), y0 = Math.floor(y), x1 = Math.min(side - 1, x0 + 1), y1 = Math.min(side - 1, y0 + 1);
  const fx = x - x0, fy = y - y0;
  return (grid[y0 * side + x0] * (1 - fx) + grid[y0 * side + x1] * fx) * (1 - fy) + (grid[y1 * side + x0] * (1 - fx) + grid[y1 * side + x1] * fx) * fy;
};
const overlap = (a, b) => {
  let both = 0, any = 0;
  for (let p = 0; p < a.length; p++) { both += a[p] & b[p]; any += a[p] | b[p]; }
  return any ? both / any : 0;
};

// Share of a mask that does not depend on where exactly its border is drawn. Low for noisy guesses.
const steady = (logits, k) => {
  let sure = 0, loose = 0;
  for (let p = k * SIDE * SIDE; p < (k + 1) * SIDE * SIDE; p++) { sure += logits[p] > 1; loose += logits[p] > -1; }
  return loose ? sure / loose : 0;
};

// Mean of each pixel's square neighborhood, with running sums.
function blur(values, width, height, radius) {
  const pass = (from, to, lines, length, step, stride) => {
    for (let line = 0; line < lines; line++) {
      const at = (i) => from[line * stride + Math.min(length - 1, Math.max(0, i)) * step];
      let sum = 0;
      for (let i = -radius; i <= radius; i++) sum += at(i);
      for (let i = 0; i < length; i++) { to[line * stride + i * step] = sum / (2 * radius + 1); sum += at(i + radius + 1) - at(i - radius); }
    }
  };
  const rows = new Float32Array(values.length), out = new Float32Array(values.length);
  pass(values, rows, height, width, 1, width);
  pass(rows, out, width, height, width, 1);
  return out;
}

/**
 * Moves the border of a rough alpha mask onto the edges seen in the photo (a "guided filter"),
 * and turns the stairs of the coarse mask grid into a smooth, soft border.
 */
export function refineEdges(alpha, image, radius) {
  return follow(follow(alpha, image, radius), image, radius); // the second pass finishes what the first one starts
}
function follow(alpha, { data, width, height }, radius) {
  const n = width * height;
  const guide = new Float32Array(n), mask = new Float32Array(n), product = new Float32Array(n), square = new Float32Array(n);
  for (let p = 0; p < n; p++) {
    guide[p] = (0.299 * data[p * 4] + 0.587 * data[p * 4 + 1] + 0.114 * data[p * 4 + 2]) / 255;
    mask[p] = alpha[p] / 255;
    product[p] = guide[p] * mask[p];
    square[p] = guide[p] * guide[p];
  }
  const meanI = blur(guide, width, height, radius), meanM = blur(mask, width, height, radius);
  const meanIM = blur(product, width, height, radius), meanII = blur(square, width, height, radius);
  for (let p = 0; p < n; p++) {
    const slope = (meanIM[p] - meanI[p] * meanM[p]) / (meanII[p] - meanI[p] * meanI[p] + 0.001);
    product[p] = slope;
    square[p] = meanM[p] - slope * meanI[p];
  }
  const a = blur(product, width, height, radius), b = blur(square, width, height, radius);
  // A little contrast, so the border stays narrow.
  return Uint8Array.from(alpha, (_, p) => Math.round(255 * Math.min(1, Math.max(0, (a[p] * guide[p] + b[p] - 0.5) * 1.6 + 0.5))));
}

/** How likely a segment is something that is not painted, from its picture (CLIP) and its shape, place and color. */
export function partScore(embedding, shape, { embedding: we, shape: ws, bias }) {
  const length = Math.hypot(...embedding) || 1;
  let z = bias;
  for (let i = 0; i < we.length; i++) z += (we[i] * embedding[i]) / length;
  for (let i = 0; i < ws.length; i++) z += ws[i] * shape[i];
  return 1 / (1 + Math.exp(-z));
}

/** Glass mirrors the sky, so large segments high on the car get a second look, on their own. */
export const judge = (general, window) => (window > 0.7 || window < 0.3 ? window : general);

const light = (d, p) => 0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2];
const median = (list) => (list.length ? list.sort((a, b) => a - b)[list.length >> 1] : 0);

/**
 * For each segment of one car: its picture for CLIP (a square around it, everything else faded) and
 * numbers about where it sits on the car and how its color differs from the car's usual paint.
 */
export function describer(image, body) {
  const { data, width: w, height: h } = image;
  const pixel = (p) => (Math.floor((((p / SIDE) | 0) + 0.5) * (h / SIDE)) * w + Math.floor(((p % SIDE) + 0.5) * (w / SIDE))) * 4;
  const box = (bits) => {
    let x0 = SIDE, y0 = SIDE, x1 = 0, y1 = 0;
    for (let p = 0; p < bits.length; p++) if (bits[p]) {
      const x = p % SIDE, y = (p / SIDE) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return [x0, y0, x1, y1];
  };
  // Usual light, its spread and color of the pixels under a mask.
  const stats = (bits) => {
    const l = [], r = [], g = [];
    for (let p = 0; p < bits.length; p++) if (bits[p]) {
      const i = pixel(p), sum = data[i] + data[i + 1] + data[i + 2] + 30;
      l.push(light(data, i)); r.push((data[i] + 10) / sum); g.push((data[i + 1] + 10) / sum);
    }
    const mid = median(l);
    return { n: l.length, light: mid, spread: median(l.map((v) => Math.abs(v - mid))), r: median(r), g: median(g) };
  };
  const whole = stats(body), frame = box(body);
  const cw = frame[2] - frame[0] || 1, ch = frame[3] - frame[1] || 1;

  // Top and bottom of the car in every column, to tell how high up on it a segment sits.
  const top = new Int16Array(SIDE).fill(SIDE), bottom = new Int16Array(SIDE);
  for (let p = 0; p < body.length; p++) if (body[p]) {
    const x = p % SIDE, y = (p / SIDE) | 0;
    top[x] = Math.min(top[x], y); bottom[x] = Math.max(bottom[x], y + 1);
  }
  const depth = (bits) => {
    const list = [];
    for (let p = 0; p < bits.length; p++) if (bits[p] && body[p]) { const x = p % SIDE; list.push((((p / SIDE) | 0) - top[x]) / (bottom[x] - top[x])); }
    return median(list);
  };
  const colorful = (s) => 10 * Math.hypot(s.r - 1 / 3, s.g - 1 / 3);

  return (bits) => {
    const [x0, y0, x1, y1] = box(bits), s = stats(bits), low = depth(bits);
    const cx = ((x0 + x1) / 2 - frame[0]) / cw, cy = ((y0 + y1) / 2 - frame[1]) / ch;
    const shape = [
      Math.sqrt(s.n / whole.n), cy, Math.abs(cx - 0.5), (x1 - x0) / cw, (y1 - y0) / ch,
      s.n / ((x1 - x0) * (y1 - y0) || 1),
      Math.log((s.light + 8) / (whole.light + 8)), Math.abs(s.light - whole.light) / 128, s.light / 255,
      s.spread / 64, whole.spread / 64,
      10 * Math.hypot(s.r - whole.r, s.g - whole.g), colorful(whole),
      colorful(s), Math.max(0, colorful(whole) - colorful(s)), low, Math.max(0, 0.45 - low) * Math.sqrt(s.n / whole.n) * 8,
    ];
    // A picture of the segment for CLIP: a square `margin` times its size, the rest faded to `rest`.
    const picture = (margin, rest) => {
      const size = Math.max(((x1 - x0) * w) / SIDE, ((y1 - y0) * h) / SIDE) * margin;
      const region = [((x0 + x1) * w) / SIDE / 2 - size / 2, ((y0 + y1) * h) / SIDE / 2 - size / 2, size, size];
      const weight = (x, y) => (bits[Math.floor((y * SIDE) / h) * SIDE + Math.floor((x * SIDE) / w)] ? 1 : rest);
      return toTensor(image, 224, [0.48145466, 0.4578275, 0.40821073], [0.26862954, 0.26130258, 0.27577711], region, weight);
    };
    const high = low < 0.45 && s.n > whole.n * 0.04;
    return { pixels: picture(1.25, 0.3), alone: high ? () => picture(1.05, 0) : null, shape };
  };
}

const IMAGENET = [[0.485, 0.456, 0.406], [0.229, 0.224, 0.225]];

/**
 * Alpha mask (0..255, one byte per pixel) of the painted body, or null when there is no car.
 * `image` is RGBA like ImageData. `trace` receives the found segments, for tuning.
 */
export async function findCarBody(image, net, onStage = () => {}, trace = null) {
  onStage('car', 0);
  const found = await net.detect(toTensor(image, 312, ...IMAGENET));
  const car = pickCar(found);
  if (!car) return null;
  const { mh, mw } = found;
  const rough = found.masks.subarray(car.query * mh * mw, (car.query + 1) * mh * mw);
  const silhouette = Float32Array.from({ length: SIDE * SIDE }, (_, p) => bilinear(rough, mh, ((p % SIDE) + 0.5) / SIDE, (((p / SIDE) | 0) + 0.5) / SIDE));

  onStage('parts', 0.1);
  const emb = await net.encode(toTensor(image, 1024, ...IMAGENET));
  const bitsOf = (logits, k) => Uint8Array.from({ length: SIDE * SIDE }, (_, p) => (logits[k * SIDE * SIDE + p] > 0 ? 1 : 0));
  const body = Uint8Array.from(silhouette, (v) => (v > 0 ? 1 : 0));
  const size = count(body);

  // Points on a grid over the car. A point already inside a small segment is skipped.
  const [x0, y0, x1, y1] = car.box, G = 10, points = [];
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / G, y = y0 + ((y1 - y0) * (j + 0.5)) / G;
    const at = Math.floor(y * SIDE) * SIDE + Math.floor(x * SIDE);
    if (x > 0 && x < 1 && y > 0 && y < 1 && body[at]) points.push({ x, y, at, order: ((i * 3 + j * 7) % 10) * 10 + ((i + j * 3) % 10) });
  }
  points.sort((a, b) => a.order - b.order);
  const segments = [], covered = new Uint8Array(SIDE * SIDE);
  let asked = 0;
  for (const [k, point] of points.entries()) {
    if (covered[point.at] || asked >= 40) continue;
    asked++;
    const r = await net.decode(emb, [point.x * 1024, point.y * 1024]);
    for (let m = 0; m < 3; m++) {
      if (r.iou[m] < 0.55 || steady(r.masks, m) < 0.75) continue;
      const bits = bitsOf(r.masks, m);
      const n = count(bits);
      let inside = 0;
      for (let p = 0; p < bits.length; p++) inside += bits[p] & body[p];
      if (n < 25 || inside < n * 0.7 || n > size * 0.5 || segments.some((s) => overlap(s.bits, bits) > 0.8)) continue;
      segments.push({ bits, n, iou: r.iou[m] });
      if (n < size * 0.25) for (let p = 0; p < bits.length; p++) covered[p] |= bits[p];
    }
    onStage('parts', 0.2 + (0.5 * (k + 1)) / points.length);
  }

  const describe = describer(image, body);
  for (const [k, s] of segments.entries()) {
    const { pixels, shape, alone } = describe(s.bits);
    s.score = partScore(await net.see(pixels), shape, net.classifier);
    if (alone) s.score = judge(s.score, partScore(await net.see(alone()), [], net.classifier.window));
    s.part = s.score > 0.5;
    onStage('parts', 0.7 + (0.3 * (k + 1)) / segments.length);
  }
  trace?.({ body, segments, box: car.box });
  const sure = segments.filter((s) => s.score > 0.6 || s.score < 0.4);
  const painted = dropSpecks(composeBody(body, sure), SIDE, SIDE, 30);
  return refineEdges(toAlpha(image, painted, silhouette), image, Math.max(2, Math.round(Math.max(image.width, image.height) / 200)));
}

// The mask grid stretched to the photo with soft edges.
function toAlpha({ width: w, height: h }, painted, logits) {
  const signed = Float32Array.from(painted, (v, p) => (v ? Math.max(1, logits[p]) : Math.min(-1, logits[p])));
  const alpha = new Uint8Array(w * h);
  const soft = Math.max(1, Math.max(w, h) / SIDE / 2);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = bilinear(signed, SIDE, (x + 0.5) / w, (y + 0.5) / h);
    alpha[y * w + x] = Math.round(255 * Math.min(1, Math.max(0, 0.5 + (v * soft) / 2)));
  }
  return alpha;
}
