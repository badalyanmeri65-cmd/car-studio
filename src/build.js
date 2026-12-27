// Builds the static demo of the Customer site into dist/ (for GitHub Pages).
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listPages, photoFiles, renderPage } from './pages.js';
import { seed } from './seed.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = join(ROOT, 'public');

// An explicit list, so the admin panel (or anything new) is never published by accident.
const COPIED = [
  'icon.svg', 'css/style.css',
  'js/site.js', 'js/studio.js', 'js/form.js', 'js/films.js', 'js/i18n.js', 'js/cars.js', 'js/car3d.js', 'js/photo.js', 'js/body.js', 'js/body-core.js', 'js/body-worker.js',
  ...['ort.wasm.min.mjs', 'ort-wasm-simd-threaded.mjs', 'ort-wasm-simd-threaded.wasm', 'car-detector.onnx', 'sam-encoder.onnx', 'sam-decoder.onnx',
    'clip-vision.onnx', 'classifier.json', 'README.md', 'LICENSE-Apache-2.0.txt', 'LICENSE-MIT.txt'].map((f) => 'vendor/body/' + f),
  'vendor/three.module.js', 'vendor/three.core.js', 'vendor/three-LICENSE.txt',
];

// The content is the seed, never data/, which may hold real Appointment Requests.
export function build(out, content = seed()) {
  rmSync(out, { recursive: true, force: true });
  const target = (name) => {
    mkdirSync(dirname(join(out, name)), { recursive: true });
    return join(out, name);
  };
  for (const name of [...COPIED, ...photoFiles().map((f) => 'photos/' + f)]) copyFileSync(join(PUBLIC, name), target(name));
  writeFileSync(target('js/config.js'), 'export const DEMO = true;\n');
  // In the demo the forms are locked in the HTML itself, so nothing can be sent even before scripts load.
  for (const path of listPages(content)) writeFileSync(target(path.slice(1) + 'index.html'), renderPage(path, content, { demo: true }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) build(join(ROOT, 'dist'));
