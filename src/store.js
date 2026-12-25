import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { seed } from './seed.js';

// Keeps everything in one JSON file. Enough for one studio on one computer.
export function openStore(dataDir) {
  const file = join(dataDir, 'db.json');
  const uploads = join(dataDir, 'uploads');
  mkdirSync(uploads, { recursive: true });

  const write = (next) => {
    writeFileSync(file + '.tmp', JSON.stringify(next, null, 2));
    renameSync(file + '.tmp', file);
  };
  if (!existsSync(file)) write(seed());
  let db = JSON.parse(readFileSync(file, 'utf8'));

  return {
    uploads,
    get: () => db,
    // The change is applied to a copy, so a failed save never leaves half a change in memory.
    change(fn) {
      const next = structuredClone(db);
      const result = fn(next);
      write(next);
      db = next;
      return result;
    },
    savePhoto({ bytes, ext }) {
      const name = `${randomUUID()}.${ext}`;
      writeFileSync(join(uploads, name), bytes);
      return `/uploads/${name}`;
    },
    removePhoto(url) {
      if (url) rmSync(join(uploads, basename(url)), { force: true });
    },
  };
}
