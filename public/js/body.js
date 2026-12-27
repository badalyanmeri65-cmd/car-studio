// Automatic detection of the car body. The models run in a worker in this browser; the photo is sent nowhere.
let worker = null, next = 0;
const jobs = new Map(); // id -> { done, fail, progress }

function start() {
  if (worker) return worker;
  worker = new Worker(new URL('./body-worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data: { id, stage, done, mask, error } }) => {
    const job = jobs.get(id);
    if (!job) return;
    if (stage) return job.progress(stage, done);
    jobs.delete(id);
    if (error) job.fail(new Error(error));
    else job.done(mask);
  };
  // The worker could not start or died: fail the waiting photos and try afresh next time.
  worker.onerror = (e) => {
    e.preventDefault();
    for (const job of jobs.values()) job.fail(new Error(e.message || 'body worker failed'));
    jobs.clear();
    worker.terminate();
    worker = null;
  };
  return worker;
}

/** Starts loading the models, so the first photo is answered sooner. */
export function warmUp() { start().postMessage({ warm: true }); }

/**
 * Mask of the painted body of the car in `image` (ImageData or canvas): one byte per pixel, 0..255.
 * null when no car is found. `onProgress(stage, share)` gets 'load' and 'find'.
 * Asking about a new photo abandons the earlier one, whose answer is undefined.
 */
export function findBody(image, onProgress = () => {}) {
  const { data, width, height } = image.getContext ? image.getContext('2d').getImageData(0, 0, image.width, image.height) : image;
  for (const job of jobs.values()) job.done(undefined);
  jobs.clear();
  const id = ++next;
  return new Promise((done, fail) => {
    jobs.set(id, { done, fail, progress: onProgress });
    start().postMessage({ id, data, width, height });
  });
}
