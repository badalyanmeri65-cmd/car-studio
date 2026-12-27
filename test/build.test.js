import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { build } from '../src/build.js';
import { DETAILS } from '../src/content.js';
import { FINISHES as FILM_TYPES, FILMS } from '../public/js/films.js';
import { FINISHES } from '../src/validate.js';
import { seed } from '../src/seed.js';

const work = mkdtempSync(join(tmpdir(), 'car-studio-build-'));
const dist = join(work, 'dist');
before(() => build(dist));
after(() => rmSync(work, { recursive: true, force: true }));

const files = (dir) => readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile())
  .map((e) => join(e.parentPath, e.name).slice(dir.length + 1).replaceAll('\\', '/'))
  .sort();
const read = (name) => readFileSync(join(dist, name), 'utf8');
const pages = () => files(dist).filter((f) => f.endsWith('.html'));

test('every section and every service has its own page, and the admin panel is not published', () => {
  const ids = seed().services.map((s) => s.id);
  assert.equal(ids.length, 6);
  assert.deepEqual(pages(), ['index.html', 'catalog/index.html', 'works/index.html', 'about/index.html', 'contacts/index.html', 'studio/index.html',
    ...ids.map((id) => `catalog/${id}/index.html`)].sort());
  assert.ok(ids.every((id) => DETAILS[id]), 'every service has details');
  assert.ok(!files(dist).some((f) => /admin|request|db\.json|private|uploads/.test(f)));
  for (const p of pages()) assert.doesNotMatch(read(p), /href="[^"]*admin/, p);
});

test('pages have their own title, a description, one main heading and texts in three languages', () => {
  const titles = new Set();
  for (const p of pages()) {
    const html = read(p);
    titles.add(html.match(/<title[^>]*>([^<]+)</)[1]);
    assert.match(html, /<meta name="description" content="[^"]+"/, p);
    assert.equal(html.match(/<h1[ >]/g).length, 1, p);
    assert.doesNotMatch(html, /undefined|\[object|NaN/, p);
    for (const [, data] of html.matchAll(/data-i(?:-label|-alt)?="([^"]*)"/g)) {
      const texts = JSON.parse(data.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)));
      assert.ok(texts.length === 3 && texts.every(Boolean), `${p}: ${data}`);
    }
  }
  assert.equal(titles.size, pages().length);
});

test('no URL starts at the server root, and every link leads to a file in the build', () => {
  const refs = [];
  for (const p of pages()) for (const m of read(p).matchAll(/\b(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)) {
    if (!/^https:\/\/www\.openstreetmap\.org\//.test(m[1])) refs.push([p, m[1]]);
  }
  for (const file of files(dist).filter((f) => f.endsWith('.js') && !f.startsWith('vendor/'))) {
    for (const m of read(file).matchAll(/(?:\bfrom\s+|\bimport\s*\(?\s*)'([^']+)'/g)) refs.push([file, m[1]]);
    assert.doesNotMatch(read(file).replace(/^\s*\/\/.*$/gm, ''), /(?:fetch\(|from |import\(|URL\()\s*['"`]\//, file);
  }
  assert.ok(refs.length > 100);
  for (const [from, ref] of refs) {
    assert.ok(!ref.startsWith('/'), `${from}: ${ref}`);
    const target = new URL(ref, 'http://host/car-studio/' + from).pathname;
    assert.ok(target.startsWith('/car-studio/'), `${from}: ${ref}`);
    const name = target.slice('/car-studio/'.length).replace(/(^|\/)$/, '$1index.html');
    assert.ok(files(dist).includes(name), `${from} points to missing ${name}`);
  }
});

test('a hidden service has no page and its work is not shown', () => {
  const content = seed();
  content.services.find((s) => s.id === 'window-tinting').visible = false;
  content.requests.push({ name: 'Must not be published' });
  const out = join(work, 'hidden');
  build(out, content);
  assert.ok(!files(out).includes('catalog/window-tinting/index.html'));
  for (const p of files(out).filter((f) => f.endsWith('.html'))) assert.doesNotMatch(readFileSync(join(out, p), 'utf8'), /window-tinting|Must not be published/, p);
});

test('the demo forms are locked and say that requests are not accepted', () => {
  for (const p of ['contacts/index.html', 'studio/index.html']) {
    const html = read(p);
    const form = html.match(/<form [\s\S]*?<\/form>/)[0];
    const controls = form.match(/<(input|select|textarea|button)\b[^>]*>/g);
    assert.ok(controls.length >= 5);
    for (const control of controls) assert.match(control, /\sdisabled\b/, p);
    assert.match(html, /data-demo-note/);
  }
});

test('the demo sends nothing', async () => {
  writeFileSync(join(work, 'package.json'), '{"type":"module"}');
  globalThis.localStorage = { getItem: () => null, setItem: () => assert.fail('nothing is stored') };
  const realFetch = globalThis.fetch;
  globalThis.fetch = () => assert.fail('no network');
  try {
    const { api } = await import(pathToFileURL(join(dist, 'js/i18n.js')).href);
    await assert.rejects(api('POST', '/requests', { name: 'Test Customer' }), /demo/);
  } finally { globalThis.fetch = realFetch; delete globalThis.localStorage; }
});

test('the film palette matches what the server accepts', () => {
  assert.deepEqual([...FILM_TYPES].sort(), [...FINISHES].sort());
  for (const list of Object.values(FILMS)) for (const [name, hex] of list) assert.ok(name && /^#[0-9a-f]{6}$/.test(hex), name);
});

test('the demo can find the car body by itself: the models and the engine are in the build, each small enough for GitHub', () => {
  const built = files(dist);
  for (const name of ['js/body.js', 'js/body-core.js', 'js/body-worker.js', 'vendor/body/ort.wasm.min.mjs', 'vendor/body/ort-wasm-simd-threaded.mjs',
    'vendor/body/ort-wasm-simd-threaded.wasm', 'vendor/body/car-detector.onnx', 'vendor/body/sam-encoder.onnx', 'vendor/body/sam-decoder.onnx',
    'vendor/body/clip-vision.onnx', 'vendor/body/classifier.json', 'vendor/body/README.md', 'vendor/body/LICENSE-Apache-2.0.txt', 'vendor/body/LICENSE-MIT.txt']) assert.ok(built.includes(name), name);
  for (const name of built) assert.ok(statSync(join(dist, name)).size < 95e6, name);
  // Every listed file is the one the README vouches for.
  const readme = read('vendor/body/README.md');
  for (const name of built.filter((f) => /^vendor\/body\/.*\.(onnx|wasm|mjs)$/.test(f))) {
    assert.ok(readme.includes(createHash('sha256').update(readFileSync(join(dist, name))).digest('hex')), name);
  }
});

test('marking by hand is only an optional correction, closed and below the palette', () => {
  const html = read('studio/index.html');
  assert.ok(html.indexOf('id="correct"') > html.indexOf('id="palette"'));
  assert.doesNotMatch(html.match(/<details[^>]*id="correct"[^>]*>/)[0], /\bopen\b/);
  assert.ok(html.indexOf('id="tools"') > html.indexOf('id="correct"') && html.indexOf('id="ai"') > html.indexOf('id="correct"'));
  assert.match(html, /role="status"[^>]*id="body-status"|id="body-status"[^>]*role="status"/);
});
