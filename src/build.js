// Builds the static demo of the Customer site into dist/ (for GitHub Pages).
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { visibleGallery, visibleServices } from './catalog.js';
import { seed } from './seed.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = join(ROOT, 'public');

// An explicit list, so the admin panel (or anything new) is never published by accident.
const COPIED = [
  'icon.svg', 'css/style.css',
  'js/site.js', 'js/i18n.js', 'js/cars.js', 'js/car3d.js', 'js/photo.js',
  'vendor/three.module.js', 'vendor/three.core.js', 'vendor/three-LICENSE.txt',
];

// The content is the seed, never data/, which may hold real Appointment Requests.
export function build(out, content = seed()) {
  rmSync(out, { recursive: true, force: true });
  const write = (name, content) => {
    mkdirSync(dirname(join(out, name)), { recursive: true });
    writeFileSync(join(out, name), content);
  };
  for (const name of COPIED) {
    mkdirSync(dirname(join(out, name)), { recursive: true });
    copyFileSync(join(PUBLIC, name), join(out, name));
  }
  write('data/services.json', JSON.stringify(visibleServices(content)));
  write('data/gallery.json', JSON.stringify(visibleGallery(content)));
  write('js/config.js', 'export const DEMO = true;\n');
  const html = readFileSync(join(PUBLIC, 'index.html'), 'utf8');
  // The form is locked in the HTML itself, so nothing can be typed or sent even before scripts load.
  write('index.html', html
    .replace(/<a href="[^"]*admin"[^>]*><\/a>/, '')
    .replace('data-t="testNote"', 'data-t="demoNote"')
    .replace(/<form id="request-form"[\s\S]*?<\/form>/, (form) => form.replace(/<(input|select|textarea|button)\b/g, '<$1 disabled')));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) build(join(ROOT, 'dist'));
