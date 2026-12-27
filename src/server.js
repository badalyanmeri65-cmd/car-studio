import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { openStore } from './store.js';
import { visibleGallery, visibleServices } from './catalog.js';
import { renderNotFound, renderPage } from './pages.js';
import { segmenterFromEnv } from './ai.js';
import { parsePhoto, parseProject, parseRequest, parseService, STATUSES, ValidationError } from './validate.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = join(ROOT, 'public');
const MAX_BODY = 8 * 1024 * 1024; // room for a request with several photos
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm', '.onnx': 'application/octet-stream',
  '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
};

class HttpError extends Error {
  constructor(status, code) { super(code); this.status = status; }
}

async function readJson(req) {
  if (!req.headers['content-type']?.startsWith('application/json')) throw new HttpError(415, 'json-only');
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw new HttpError(413, 'too-large');
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new HttpError(400, 'bad-json'); }
}

// There is no login in phase 1, so only pages opened on this computer may talk to the server.
function checkLocal(req) {
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/;
  if (!local.test(req.headers.host ?? '')) throw new HttpError(403, 'local-only');
  const { origin } = req.headers;
  if (origin && origin !== `http://${req.headers.host}`) throw new HttpError(403, 'local-only');
}

const find = (list, id) => {
  const item = list.find((x) => x.id === id);
  if (!item) throw new HttpError(404, 'not-found');
  return item;
};
const remove = (list, id) => list.splice(list.indexOf(find(list, id)), 1)[0];

async function api(req, path, store, segment) {
  const db = store.get();
  const [, , area, kind, id] = path.split('/');
  const { method } = req;
  const route = `${method} ${path}`;

  if (route === 'GET /api/services') return visibleServices(db);
  if (route === 'GET /api/gallery') return visibleGallery(db);
  if (route === 'GET /api/config') return { ai: Boolean(segment) };
  if (route === 'POST /api/segment') {
    const photo = parsePhoto((await readJson(req))?.photo);
    if (!segment) throw new HttpError(501, 'ai-not-configured');
    try { return { mask: 'data:image/png;base64,' + Buffer.from(await segment(photo)).toString('base64') }; }
    catch (err) { console.error(err.message); throw new HttpError(502, 'ai-failed'); }
  }
  if (route === 'POST /api/requests') {
    const visible = visibleServices(db).map((s) => s.id);
    const { photos, result, ...data } = parseRequest(await readJson(req), visible);
    const item = {
      id: randomUUID(), status: 'new', createdAt: new Date().toISOString(), ...data,
      photos: photos.map((p) => store.savePrivatePhoto(p)), result: result && store.savePrivatePhoto(result),
    };
    store.change((d) => d.requests.unshift(item));
    return { id: item.id, status: item.status };
  }
  if (area !== 'admin' || !['requests', 'services', 'gallery'].includes(kind)) throw new HttpError(404, 'not-found');
  if (method === 'GET' && !id) return db[kind];

  if (kind === 'requests') {
    if (method === 'PATCH') {
      const { status } = await readJson(req);
      if (!STATUSES.includes(status)) throw new ValidationError(['status']);
      return store.change((d) => Object.assign(find(d.requests, id), { status }));
    }
    if (method === 'DELETE') {
      const gone = store.change((d) => remove(d.requests, id));
      for (const photo of [...(gone.photos ?? []), gone.result]) store.removePhoto(photo);
      return gone;
    }
  }

  if (kind === 'services') {
    if (method === 'POST' && !id) {
      const item = { id: randomUUID(), ...parseService(await readJson(req)) };
      store.change((d) => d.services.push(item));
      return item;
    }
    if (method === 'PUT') {
      const data = parseService(await readJson(req));
      return store.change((d) => Object.assign(find(d.services, id), data));
    }
    if (method === 'DELETE') {
      return store.change((d) => {
        if ([...d.gallery, ...d.requests].some((x) => x.serviceId === id)) throw new HttpError(409, 'service-in-use');
        return remove(d.services, id);
      });
    }
  }

  if (kind === 'gallery') {
    if ((method === 'POST' && !id) || method === 'PUT') {
      const body = await readJson(req);
      const data = parseProject(body, store.get().services.map((s) => s.id));
      const old = method === 'PUT' ? find(store.get().gallery, id) : null;
      // photo: a new data URL replaces it, null removes it, a missing field keeps it.
      let photo = old?.photo ?? null;
      if (body.photo === null) photo = null;
      else if (body.photo?.startsWith?.('data:')) photo = store.savePhoto(parsePhoto(body.photo));
      const saved = store.change((d) => {
        if (old) return Object.assign(find(d.gallery, id), data, { photo });
        const item = { id: randomUUID(), ...data, photo };
        d.gallery.unshift(item);
        return item;
      });
      if (old?.photo && old.photo !== photo) store.removePhoto(old.photo);
      return saved;
    }
    if (method === 'DELETE') {
      const gone = store.change((d) => remove(d.gallery, id));
      store.removePhoto(gone.photo);
      return gone;
    }
  }
  throw new HttpError(405, 'method-not-allowed');
}

async function sendFile(res, base, name, cache = 'no-cache') {
  const full = normalize(join(base, name));
  if (!full.startsWith(base + sep) || !TYPES[extname(full)]) throw new HttpError(404, 'not-found');
  let bytes;
  try { bytes = await readFile(full); } catch { throw new HttpError(404, 'not-found'); }
  res.writeHead(200, { 'Content-Type': TYPES[extname(full)], 'Cache-Control': cache }).end(bytes);
}
const sendHtml = (res, status, html) =>
  res.writeHead(status, { 'Content-Type': TYPES['.html'], 'Cache-Control': 'no-cache' }).end(html);

export function createApp({ dataDir, segment = null }) {
  const store = openStore(dataDir);
  return createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; frame-src https://www.openstreetmap.org; frame-ancestors 'none'; base-uri 'none'");
    const json = (status, body) =>
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }).end(JSON.stringify(body));
    try {
      checkLocal(req);
      let path;
      try { path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
      catch { throw new HttpError(400, 'bad-url'); }
      if (path.startsWith('/api/')) return json(req.method === 'POST' ? 201 : 200, await api(req, path, store, segment));
      if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'method-not-allowed');
      if (path.startsWith('/uploads/')) return await sendFile(res, store.uploads, path.slice(9));
      if (path.startsWith('/private/')) return await sendFile(res, store.privateDir, path.slice(9), 'no-store');
      if (path === '/admin') return await sendFile(res, PUBLIC, 'admin.html');
      // The body detection models are large and do not change, so the browser may keep them.
      const cache = normalize(path).startsWith(join(sep, 'vendor', 'body', sep)) ? 'public, max-age=604800' : 'no-cache';
      if (extname(path)) return await sendFile(res, PUBLIC, path.slice(1), cache);

      // Links inside the pages are relative, so every page address ends with a slash.
      const html = renderPage(path.endsWith('/') ? path : path + '/', store.get());
      if (!html) return sendHtml(res, 404, renderNotFound(store.get()));
      if (!path.endsWith('/')) return res.writeHead(301, { Location: encodeURI(path) + '/' + new URL(req.url, 'http://localhost').search }).end();
      sendHtml(res, 200, html);
    } catch (err) {
      if (err instanceof ValidationError) return json(400, { error: 'invalid', fields: err.fields });
      if (err instanceof HttpError) return json(err.status, { error: err.message });
      console.error(err);
      json(500, { error: 'server-error' });
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 3000;
  const app = createApp({ dataDir: process.env.DATA_DIR || join(ROOT, 'data'), segment: segmenterFromEnv(process.env) });
  app.on('error', (err) => {
    console.error(err.code === 'EADDRINUSE' ? `Port ${port} is busy. Is Car Studio already running?` : err);
    process.exit(1);
  });
  app.listen(port, '127.0.0.1', () => {
    console.log(`Car Studio: http://localhost:${port}`);
    console.log(`Admin panel: http://localhost:${port}/admin`);
  });
}
