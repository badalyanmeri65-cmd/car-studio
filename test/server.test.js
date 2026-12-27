import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { request } from 'node:http';
import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../src/server.js';
import { openStore } from '../src/store.js';
import { localDate } from '../src/validate.js';

const dataDir = mkdtempSync(join(tmpdir(), 'car-studio-'));
let app, base;
before(async () => {
  app = createApp({ dataDir });
  await new Promise((r) => app.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${app.address().port}`;
});
after(() => { app.closeAllConnections(); app.close(); rmSync(dataDir, { recursive: true, force: true }); });

const call = async (method, path, body, headers = {}) => {
  const res = await fetch(base + path, {
    method, headers: { ...(body && { 'Content-Type': 'application/json' }), ...headers }, body: body && JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
};
const valid = () => ({ name: 'Test Customer', phone: '+374 00 000000', serviceId: 'color-wrap', date: localDate() });
const project = () => ({ title: { en: 'Test' }, serviceId: 'color-wrap', model: 'suv', color: '#112233', finish: 'matte' });

test('a Customer sends an Appointment Request and the studio confirms it', async () => {
  const look = { model: 'coupe', color: '#A3161F', finish: 'gloss', tint: true };
  const sent = await call('POST', '/api/requests', { ...valid(), look });
  assert.equal(sent.status, 201);
  assert.equal(sent.body.status, 'new');
  const [saved] = (await call('GET', '/api/admin/requests')).body;
  assert.deepEqual(saved.look, { ...look, color: '#a3161f' });
  await call('PATCH', `/api/admin/requests/${saved.id}`, { status: 'confirmed' });
  assert.equal(openStore(dataDir).get().requests[0].status, 'confirmed', 'survives a restart');
  assert.equal((await call('PATCH', `/api/admin/requests/${saved.id}`, { status: 'x' })).status, 400);
});

test('wrong fields are named in the answer', async () => {
  const bad = await call('POST', '/api/requests', { name: ' ', phone: 'abc', serviceId: 'nope', date: '2020-01-01', message: 'x'.repeat(1001) });
  assert.equal(bad.status, 400);
  assert.deepEqual(bad.body.fields, ['name', 'phone', 'serviceId', 'date', 'message']);
  assert.deepEqual((await call('POST', '/api/requests', { ...valid(), date: '2099-02-31' })).body.fields, ['date']);
  assert.equal((await call('POST', '/api/requests', null)).status, 415);
});

test('a hidden Service disappears for Customers, and a used one cannot be deleted', async () => {
  const s = (await call('GET', '/api/admin/services')).body.find((x) => x.id === 'window-tinting');
  await call('PUT', `/api/admin/services/${s.id}`, { ...s, visible: false });
  assert.ok(!(await call('GET', '/api/services')).body.some((x) => x.id === s.id));
  assert.ok(!(await call('GET', '/api/gallery')).body.some((x) => x.serviceId === s.id));
  assert.deepEqual((await call('POST', '/api/requests', { ...valid(), serviceId: s.id })).body.fields, ['serviceId']);
  assert.equal((await call('DELETE', `/api/admin/services/${s.id}`)).status, 409);
  const added = await call('POST', '/api/admin/services', { name: { en: 'New' }, description: { en: 'Text' } });
  assert.equal((await call('DELETE', `/api/admin/services/${added.body.id}`)).status, 200);
});

test('Gallery Project photos are saved, kept, replaced and removed', async () => {
  const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const { body: p } = await call('POST', '/api/admin/gallery', { ...project(), photo: png });
  assert.equal((await fetch(base + p.photo)).headers.get('content-type'), 'image/png');
  assert.equal((await call('PUT', `/api/admin/gallery/${p.id}`, project())).body.photo, p.photo);
  assert.equal((await call('PUT', `/api/admin/gallery/${p.id}`, { ...project(), photo: null })).body.photo, null);
  assert.equal(readdirSync(join(dataDir, 'uploads')).length, 0);
  const fake = 'data:image/png;base64,' + Buffer.from('<script>').toString('base64');
  assert.deepEqual((await call('POST', '/api/admin/gallery', { ...project(), photo: fake })).body.fields, ['photo']);
  assert.equal((await call('DELETE', `/api/admin/gallery/${p.id}`)).status, 200);
  assert.equal((await call('DELETE', `/api/admin/gallery/${p.id}`)).status, 404);
});

test('a Customer attaches car photos, and they are deleted with the request', async () => {
  const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const uploads = () => readdirSync(join(dataDir, 'private')).length;
  const fake = 'data:image/png;base64,' + Buffer.from('<script>').toString('base64');
  for (const photos of [[png, fake], Array(5).fill(png), 'x', [null]]) {
    assert.deepEqual((await call('POST', '/api/requests', { ...valid(), photos })).body.fields, ['photos']);
  }
  assert.equal(uploads(), 0, 'nothing is saved from a refused request');
  const { body } = await call('POST', '/api/requests', { ...valid(), date: '', car: 'BMW X5', photos: [png, png], result: png,
    look: { model: 'photo', color: '#00a99d', finish: 'pearl', film: 'Lagoon' } });
  const saved = (await call('GET', '/api/admin/requests')).body.find((r) => r.id === body.id);
  assert.equal(saved.photos.length, 2);
  assert.equal(saved.car, 'BMW X5');
  assert.equal(saved.look.film, 'Lagoon');
  assert.equal(uploads(), 3);
  assert.equal(readdirSync(join(dataDir, 'uploads')).length, 0, 'photos of Customers are kept apart from the gallery');
  const photo = await fetch(base + saved.result);
  assert.equal(photo.headers.get('content-type'), 'image/png');
  assert.equal(photo.headers.get('cache-control'), 'no-store');
  await call('DELETE', `/api/admin/requests/${body.id}`);
  assert.equal(uploads(), 0);
});

test('other websites and other hosts are refused', async () => {
  assert.equal((await call('POST', '/api/requests', valid(), { Origin: 'http://evil.example' })).status, 403);
  const status = await new Promise((resolve, reject) => {
    request(base + '/api/admin/requests', { headers: { Host: 'evil.example' } }, (r) => { r.resume(); resolve(r.statusCode); }).on('error', reject).end();
  });
  assert.equal(status, 403);
});

test('the AI connection is optional and its mask reaches the browser', async () => {
  const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  assert.deepEqual((await call('GET', '/api/config')).body, { ai: false });
  assert.equal((await call('POST', '/api/segment', { photo: png })).status, 501);
  const dir = mkdtempSync(join(tmpdir(), 'car-studio-ai-'));
  const smart = createApp({ dataDir: dir, segment: async ({ bytes }) => bytes });
  await new Promise((r) => smart.listen(0, '127.0.0.1', r));
  try {
    const url = `http://127.0.0.1:${smart.address().port}/api/`;
    assert.deepEqual(await (await fetch(url + 'config')).json(), { ai: true });
    const res = await fetch(url + 'segment', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ photo: png }) });
    assert.deepEqual(await res.json(), { mask: png });
  } finally { smart.closeAllConnections(); smart.close(); rmSync(dir, { recursive: true, force: true }); }
});

test('data saved by the first version gets the new services and keeps its own content', () => {
  const dir = mkdtempSync(join(tmpdir(), 'car-studio-old-'));
  try {
    const mine = { id: 'own', visible: true, name: { hy: '', ru: '', en: 'Own' }, description: { en: 'Text' } };
    const old = { id: 'color-wrap', visible: false, name: { hy: 'Գունային պատում', ru: 'x', en: 'x' }, description: { hy: 'Իմ տեքստը' } };
    writeFileSync(join(dir, 'db.json'), JSON.stringify({ requests: [{ id: 'r1' }], services: [old, mine], gallery: [] }));
    const db = openStore(dir).get();
    assert.equal(db.services.length, 7);
    const color = db.services.find((s) => s.id === 'color-wrap');
    assert.deepEqual([color.visible, color.description.hy], [false, 'Իմ տեքստը']);
    assert.deepEqual(db.services.at(-1), mine);
    assert.equal(db.requests.length, 1);
    assert.deepEqual(openStore(dir).get(), db, 'runs only once');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('pages open, files outside the site do not', async () => {
  for (const p of ['/', '/admin', '/catalog/', '/catalog/protective-film/', '/works/', '/about/', '/contacts/', '/studio/']) assert.equal((await fetch(base + p)).status, 200, p);
  const moved = await fetch(base + '/contacts?service=color-wrap', { redirect: 'manual' });
  assert.deepEqual([moved.status, moved.headers.get('location')], [301, '/contacts/?service=color-wrap']);
  const missing = await fetch(base + '/catalog/nothing/');
  assert.deepEqual([missing.status, missing.headers.get('content-type')], [404, 'text/html; charset=utf-8']);
  for (const p of ['/..%2fpackage.json', '/uploads/..%2fdb.json', '/%E0%A4%A']) assert.ok((await fetch(base + p)).status >= 400, p);
  assert.ok(existsSync(join(dataDir, 'db.json')));
});

test('the body detection files are served with their types, may be cached, and the pages may run WebAssembly', async () => {
  const head = async (p) => { const res = await fetch(base + p, { method: 'HEAD' }); return [res.status, res.headers.get('content-type'), res.headers.get('cache-control')]; };
  const week = 'public, max-age=604800';
  assert.deepEqual(await head('/vendor/body/ort-wasm-simd-threaded.wasm'), [200, 'application/wasm', week]);
  assert.deepEqual(await head('/vendor/body/ort.wasm.min.mjs'), [200, 'text/javascript; charset=utf-8', week]);
  assert.deepEqual(await head('/vendor/body/sam-encoder.onnx'), [200, 'application/octet-stream', week]);
  assert.equal((await head('/vendor/body/..%2F..%2F..%2Fsrc%2Fserver.js'))[0], 404);
  const csp = (await fetch(base + '/studio/')).headers.get('content-security-policy');
  assert.match(csp, /script-src 'self' 'wasm-unsafe-eval'/);
  assert.doesNotMatch(csp, /'unsafe-eval'|script-src[^;]*http/);
});
