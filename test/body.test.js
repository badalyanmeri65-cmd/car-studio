// Mask post-processing of the automatic body detection. No model runs here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { composeBody, dropSpecks, findCarBody, judge, partScore, pickCar, refineEdges, toTensor } from '../public/js/body-core.js';
import { recolor } from '../public/js/photo.js';

// A 10x10 drawing: rows of characters, '#' is inside.
const grid = (rows) => Uint8Array.from(rows.join(''), (c) => (c === '#' ? 1 : 0));
const block = (x0, y0, x1, y1) => Uint8Array.from({ length: 100 }, (_, p) => (p % 10 >= x0 && p % 10 < x1 && p / 10 >= y0 && Math.floor(p / 10) < y1 ? 1 : 0));

test('the biggest central car is picked, and a photo without a car gives none', () => {
  // Detector rows: class logits (0 none, 1 person, 2 bicycle, 3 car) and boxes as centre x, centre y, width, height.
  const det = (...rows) => ({ logits: Float32Array.from(rows.flatMap((r) => r.scores)), boxes: Float32Array.from(rows.flatMap((r) => r.box)), queries: rows.length, classes: 9 });
  const row = (label, box) => ({ scores: Array.from({ length: 9 }, (_, i) => (i === label ? 3 : -8)), box });
  const person = row(1, [0.5, 0.5, 0.9, 0.9]), small = row(3, [0.1, 0.1, 0.1, 0.1]), big = row(3, [0.5, 0.55, 0.6, 0.4]);
  assert.equal(pickCar(det(person, small, big)).query, 2);
  assert.equal(pickCar(det(person)), null);
  assert.equal(pickCar(det(row(3, [0.5, 0.5, 0.05, 0.05]))), null, 'a tiny car far away is not the Customer\'s car');
});

test('windows and wheels are cut out of the car, and a small painted part inside them stays', () => {
  const car = block(0, 2, 10, 9);
  const body = composeBody(car, [
    { bits: block(3, 3, 6, 5), part: true }, // window
    { bits: block(4, 4, 5, 5), part: false }, // painted pillar in the window
    { bits: block(0, 0, 2, 4), part: false }, // paint never goes outside the car
  ]);
  assert.equal(body[3 * 10 + 3], 0);
  assert.equal(body[4 * 10 + 4], 1);
  assert.equal(body[0], 0);
  assert.equal(body[6 * 10 + 6], 1);
});

test('a segment as big as the whole car says nothing about its parts', () => {
  const car = block(0, 0, 10, 10);
  assert.equal(composeBody(car, [{ bits: car, part: true }]).reduce((a, b) => a + b), 100);
});

test('small specks are removed and the large areas stay', () => {
  const mask = grid(['#.........', '..........', '..#####...', '..#####...', '..##.##...', '..#####...', '..#####...', '..........', '..........', '.........#']);
  const clean = dropSpecks(mask, 10, 10, 4);
  assert.equal(clean[0], 0);
  assert.equal(clean[99], 0);
  assert.equal(clean[2 * 10 + 2], 1);
  assert.equal(clean[4 * 10 + 4], 1, 'a pinhole inside the paint is filled');
});

test('a photo is squeezed into a normalized planar tensor', () => {
  const rgba = Uint8ClampedArray.from([255, 0, 0, 255, 255, 0, 0, 255, 0, 0, 255, 255, 0, 0, 255, 255]); // 4x1: red, red, blue, blue
  const x = toTensor({ data: rgba, width: 4, height: 1 }, 2, [0, 0, 0], [1, 1, 1]);
  assert.deepEqual([...x], [1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1]);
});

// Recoloring with the soft mask: a row of gray pixels of the given brightness.
const row = (...values) => Uint8ClampedArray.from(values.flatMap((v) => [v, v, v, 255]));
const red = { color: '#c00000', finish: 'gloss' };

test('pixels outside the mask keep their look, and soft edges mix the two', () => {
  const [out, edge, inside] = [0, 128, 255].map((a) => [...recolor(row(100), Uint8Array.of(a), red).slice(0, 3)]);
  assert.deepEqual(out, [100, 100, 100]);
  assert.ok(inside[0] > 150 && inside[1] < 30, `${inside}`);
  assert.ok(Math.abs(edge[0] - (100 + inside[0]) / 2) <= 2 && Math.abs(edge[1] - (100 + inside[1]) / 2) <= 2, `${edge}`);
});

test('a black car turns into a clear white one, and keeps its light and shade', () => {
  const body = row(8, 20, 24, 24, 28, 90);
  const d = recolor(body, new Uint8Array(6).fill(255), { color: '#f4f4f4', finish: 'gloss' });
  const lum = [0, 1, 2, 3, 4, 5].map((p) => d[p * 4]);
  assert.ok(lum[2] > 215, `the usual paint is white: ${lum}`);
  assert.ok(lum[0] > 120 && lum[0] < lum[2] - 30, `the shadow stays a shadow: ${lum}`);
});

test('a white car turns into a black one that still shows its reflections', () => {
  const body = row(140, 195, 205, 210, 215, 250);
  const d = recolor(body, new Uint8Array(6).fill(255), { color: '#111214', finish: 'gloss' });
  const lum = [0, 1, 2, 3, 4, 5].map((p) => d[p * 4]);
  assert.ok(lum[2] < 45, `the usual paint is black: ${lum}`);
  assert.ok(lum[5] > lum[2] + 50, `the reflection stays: ${lum}`);
});

test('a segment is judged by its picture and its shape together', () => {
  const classifier = { embedding: [2, -2], shape: [1], bias: 0 };
  assert.equal(partScore([5, 0], [0], classifier).toFixed(3), '0.881'); // only the direction of the picture vector counts
  assert.equal(partScore([0, 3], [2], classifier), 0.5);
});

test('a mask that spills over the edge of the car is pulled back to the edge in the photo', () => {
  // The photo is dark on the left of column 20 and light from it on; the mask reaches 3 pixels too far.
  const image = { width: 40, height: 10, data: Uint8ClampedArray.from({ length: 1600 }, (_, i) => (i % 4 === 3 || (i >> 2) % 40 >= 20 ? 230 : 30)) };
  const rough = Uint8Array.from({ length: 400 }, (_, p) => (p % 40 < 23 ? 255 : 0));
  const out = refineEdges(rough, image, 5);
  const at = (x) => out[5 * 40 + x];
  assert.equal(at(3), 255);
  assert.equal(at(36), 0);
  assert.ok(at(18) > 230, `paint side ${at(18)}`);
  assert.ok(at(21) < 100, `spill ${at(21)}`);
});

test('for a large segment high on the car the window judge decides when it is sure', () => {
  assert.equal(judge(0.1, 0.9), 0.9, 'a windshield that reflects the sky looks painted to the first judge');
  assert.equal(judge(0.8, 0.1), 0.1, 'a roof the first judge doubted stays painted');
  assert.equal(judge(0.2, 0.5), 0.2);
  assert.equal(judge(0.2), 0.2);
});

test('the part finder is asked with plain [x, y] points, which is all the worker accepts', async () => {
  const asked = [];
  const net = {
    classifier: { embedding: [0, 0], shape: [], bias: 0 },
    detect: async () => ({
      queries: 1, classes: 9, mh: 4, mw: 4,
      logits: Float32Array.from({ length: 9 }, (_, c) => (c === 3 ? 5 : -5)),
      boxes: Float32Array.of(0.5, 0.5, 0.5, 0.5),
      masks: Float32Array.from({ length: 16 }, (_, p) => ([5, 6, 9, 10].includes(p) ? 5 : -5)),
    }),
    encode: async () => ({}),
    decode: async (_, point) => {
      asked.push(point);
      return { iou: [0, 0, 0], masks: new Float32Array(3 * 256 * 256) };
    },
    see: async () => new Float32Array(2),
  };
  const image = { data: new Uint8ClampedArray(64 * 64 * 4).fill(128), width: 64, height: 64 };
  await findCarBody(image, net, () => {});
  assert.ok(asked.length > 0);
  for (const point of asked) assert.ok(Array.isArray(point) && point.length === 2 && point.every(Number.isFinite), JSON.stringify(point));
});
