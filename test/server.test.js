import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { request } from 'node:http';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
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

test('other websites and other hosts are refused', async () => {
  assert.equal((await call('POST', '/api/requests', valid(), { Origin: 'http://evil.example' })).status, 403);
  const status = await new Promise((resolve, reject) => {
    request(base + '/api/admin/requests', { headers: { Host: 'evil.example' } }, (r) => { r.resume(); resolve(r.statusCode); }).on('error', reject).end();
  });
  assert.equal(status, 403);
});

test('pages open, files outside the site do not', async () => {
  for (const p of ['/', '/admin']) assert.equal((await fetch(base + p)).status, 200, p);
  for (const p of ['/..%2fpackage.json', '/uploads/..%2fdb.json', '/%E0%A4%A']) assert.ok((await fetch(base + p)).status >= 400, p);
  assert.ok(existsSync(join(dataDir, 'db.json')));
});
