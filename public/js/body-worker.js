// Runs the body detection models (ONNX, WebAssembly, one thread) away from the page, so the page stays responsive.
import * as ort from '../vendor/body/ort.wasm.min.mjs';
import { findCarBody } from './body-core.js';

const VENDOR = new URL('../vendor/body/', import.meta.url);
ort.env.wasm.wasmPaths = VENDOR.href;
ort.env.wasm.numThreads = 1; // several threads need special server headers, which GitHub Pages cannot send

const MODELS = ['car-detector.onnx', 'sam-encoder.onnx', 'sam-decoder.onnx', 'clip-vision.onnx'];
let current = 0; // the newest photo; work on older ones stops

let ready = null, loaded = 0, report = () => {};
async function download(name) {
  const res = await fetch(new URL(name, VENDOR));
  if (!res.ok) throw new Error(`${name}: ${res.status}`);
  const chunks = [];
  for (const reader = res.body.getReader(); ;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    report();
  }
  return new Uint8Array(await new Blob(chunks).arrayBuffer());
}

async function open() {
  const [classifier, ...files] = await Promise.all([fetch(new URL('classifier.json', VENDOR)).then((r) => r.json()), ...MODELS.map(download)]);
  const sessions = [];
  for (const bytes of files) sessions.push(await ort.InferenceSession.create(bytes, { executionProviders: ['wasm'] }));
  const [detector, encoder, decoder, clip] = sessions;
  const tensor = (data, dims) => new ort.Tensor('float32', data, dims);
  const pause = () => new Promise((r) => setTimeout(r)); // lets a newer photo's message arrive
  return {
    classifier,
    async detect(x) {
      const o = await detector.run({ pixel_values: tensor(x, [1, 3, 312, 312]) });
      return { logits: o.logits.data, boxes: o.pred_boxes.data, queries: o.logits.dims[1], classes: o.logits.dims[2], masks: o.pred_masks.data, mh: o.pred_masks.dims[2], mw: o.pred_masks.dims[3] };
    },
    encode: (x) => encoder.run({ pixel_values: tensor(x, [1, 3, 1024, 1024]) }),
    async decode(embedding, point) {
      await pause();
      const o = await decoder.run({ ...embedding, input_points: tensor(Float32Array.from(point), [1, 1, 1, 2]), input_labels: new ort.Tensor('int64', BigInt64Array.of(1n), [1, 1, 1]) });
      return { iou: o.iou_scores.data, masks: o.pred_masks.data };
    },
    async see(x) {
      await pause();
      return (await clip.run({ pixel_values: tensor(x, [1, 3, 224, 224]) }, ['image_embeds'])).image_embeds.data;
    },
  };
}
const models = () => (ready ??= open().catch((err) => { ready = null; loaded = 0; throw err; }));

// About what has to arrive, for the percentage on the page.
const TOTAL = 55.4e6;
let queue = Promise.resolve(); // one photo at a time: the models cannot run twice at once
onmessage = ({ data: { warm, id, data, width, height } }) => {
  if (warm) return models().catch(() => {});
  current = id;
  queue = queue.then(async () => {
    if (id !== current) return;
    const progress = (stage, done) => {
      if (id !== current) throw new Error('superseded');
      postMessage({ id, stage, done });
    };
    try {
      report = () => id === current && postMessage({ id, stage: 'load', done: Math.min(1, loaded / TOTAL) });
      const net = await models();
      report = () => {};
      const mask = await findCarBody({ data, width, height }, net, (_, done) => progress('find', done));
      postMessage({ id, mask }, mask ? [mask.buffer] : []);
    } catch (err) {
      if (id === current) postMessage({ id, error: String(err?.message ?? err) });
    }
  });
};
