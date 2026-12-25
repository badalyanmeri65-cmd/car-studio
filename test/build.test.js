import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from '../src/build.js';
import { createApp } from '../src/server.js';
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

test('the build holds the Customer site and nothing of the admin panel', () => {
  assert.deepEqual(files(dist), [
    'css/style.css', 'data/gallery.json', 'data/services.json', 'icon.svg', 'index.html',
    'js/car3d.js', 'js/cars.js', 'js/config.js', 'js/i18n.js', 'js/photo.js', 'js/site.js',
    'vendor/three-LICENSE.txt', 'vendor/three.core.js', 'vendor/three.module.js',
  ]);
  assert.doesNotMatch(read('index.html'), /href="[^"]*admin/);
});

test('no URL starts at the server root, and every referenced file is in the build', () => {
  const refs = [];
  for (const m of read('index.html').matchAll(/\b(?:href|src)="([^"#]+)"/g)) refs.push(['index.html', m[1]]);
  for (const file of files(dist).filter((f) => f.endsWith('.js') && !f.startsWith('vendor/'))) {
    for (const m of read(file).matchAll(/(?:\bfrom\s+|\bimport\s*\(?\s*)'([^']+)'/g)) refs.push([file, m[1]]);
    assert.doesNotMatch(read(file).replace(/^\s*\/\/.*$/gm, ''), /(?:fetch\(|from |import\(|URL\()\s*['"`]\//, file);
  }
  for (const m of read('css/style.css').matchAll(/url\(\s*['"]?([^'")]+)/g)) refs.push(['css/style.css', m[1]]);
  assert.ok(refs.length > 8);
  for (const [from, ref] of refs) {
    assert.ok(!ref.startsWith('/'), `${from}: ${ref}`);
    const target = new URL(ref, 'http://host/car-studio/' + from).pathname;
    assert.ok(target.startsWith('/car-studio/'), `${from}: ${ref}`);
    const name = target.slice('/car-studio/'.length) || 'index.html';
    assert.ok(files(dist).includes(name), `${from} points to missing ${name}`);
  }
});

test('the demo data follows the visibility rules of the server', () => {
  const content = seed();
  content.services.find((s) => s.id === 'window-tinting').visible = false;
  content.requests.push({ name: 'Must not be published' });
  const out = join(work, 'hidden');
  build(out, content);
  const data = (name) => JSON.parse(readFileSync(join(out, 'data', name), 'utf8'));
  assert.deepEqual(data('services.json').map((s) => s.id), ['color-wrap', 'protective-film']);
  assert.deepEqual(data('gallery.json').map((p) => p.id), ['example-1', 'example-2', 'example-3']);
  assert.ok(!files(out).some((f) => /request|db\.json/.test(f)));
});

test('the demo data has the same shape as the server API', async () => {
  const app = createApp({ dataDir: join(work, 'server-data') });
  await new Promise((r) => app.listen(0, '127.0.0.1', r));
  try {
    for (const name of ['services', 'gallery']) {
      const res = await fetch(`http://127.0.0.1:${app.address().port}/api/${name}`);
      assert.deepEqual(JSON.parse(read(`data/${name}.json`)), await res.json(), name);
    }
  } finally { app.closeAllConnections(); app.close(); }
});

test('the demo reads the static data and sends nothing', async () => {
  writeFileSync(join(work, 'package.json'), '{"type":"module"}');
  const calls = [];
  globalThis.localStorage = { getItem: () => null, setItem: () => assert.fail('nothing is stored') };
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    calls.push([String(url), options?.method ?? 'GET']);
    return new Response(readFileSync(fileURLToPath(url)));
  };
  try {
    const { api } = await import(pathToFileURL(join(dist, 'js/i18n.js')).href);
    assert.equal((await api('GET', '/services'))[0].id, 'color-wrap');
    assert.equal((await api('GET', '/gallery'))[0].id, 'example-1');
    await assert.rejects(api('POST', '/requests', { name: 'Test Customer' }), /demo/);
    assert.deepEqual(calls, ['services', 'gallery'].map((n) => [pathToFileURL(join(dist, 'data', `${n}.json`)).href, 'GET']));
  } finally { globalThis.fetch = realFetch; delete globalThis.localStorage; }
});

test('the demo form is locked and says in three languages that requests are not accepted', async () => {
  const html = read('index.html');
  const form = html.match(/<form id="request-form"[\s\S]*?<\/form>/)[0];
  const controls = form.match(/<(input|select|textarea|button)\b[^>]*>/g);
  assert.equal(controls.length, 6);
  for (const control of controls) assert.match(control, /\sdisabled\b/);
  assert.match(html, /data-t="demoNote"/);
  assert.doesNotMatch(html, /data-t="testNote"/, 'no request to type made-up contacts into a locked form');

  let lang;
  globalThis.localStorage = { getItem: () => lang };
  try {
    const notice = async (l) => {
      lang = l;
      return (await import(`${pathToFileURL(join(dist, 'js/i18n.js')).href}?${l}`)).t('demoNote');
    };
    assert.match(await notice('hy'), /դեմո.*չեն ընդունվում/);
    assert.match(await notice('ru'), /демо.*не принимаются/i);
    assert.match(await notice('en'), /demo.*not accepted/i);
  } finally { delete globalThis.localStorage; }
});
