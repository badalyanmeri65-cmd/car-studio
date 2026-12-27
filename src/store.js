import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { migrate, seed } from './seed.js';

// Keeps everything in one JSON file. Enough for one studio on one computer.
export function openStore(dataDir) {
  const file = join(dataDir, 'db.json');
  const uploads = join(dataDir, 'uploads'); // gallery photos, shown on the site
  const privateDir = join(dataDir, 'private'); // photos of Customers, only for the admin panel
  for (const dir of [uploads, privateDir]) mkdirSync(dir, { recursive: true });

  const write = (next) => {
    writeFileSync(file + '.tmp', JSON.stringify(next, null, 2));
    renameSync(file + '.tmp', file);
  };
  if (!existsSync(file)) write(seed());
  let db = JSON.parse(readFileSync(file, 'utf8'));
  if (migrate(db)) write(db);

  const save = (dir, prefix) => ({ bytes, ext }) => {
    const name = `${randomUUID()}.${ext}`;
    writeFileSync(join(dir, name), bytes);
    return prefix + name;
  };
  return {
    uploads,
    privateDir,
    get: () => db,
    // The change is applied to a copy, so a failed save never leaves half a change in memory.
    change(fn) {
      const next = structuredClone(db);
      const result = fn(next);
      write(next);
      db = next;
      return result;
    },
    savePhoto: save(uploads, '/uploads/'),
    savePrivatePhoto: save(privateDir, '/private/'),
    removePhoto(url) {
      if (url) rmSync(join(url.startsWith('/private/') ? privateDir : uploads, basename(url)), { force: true });
    },
  };
}
