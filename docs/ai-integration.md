# AI car body detection

The Virtual Car Wrap Studio recolors a Customer's photo inside the browser. It needs a mask: which pixels are the car body.
The mask is made **automatically in the Customer's browser**. No account, no key, no payment, and the photo is sent nowhere.

## How it works
`public/js/body.js` starts a background task (web worker, `body-worker.js`) that runs open models with ONNX Runtime Web.
The logic is in `body-core.js`.

1. RF-DETR Seg Nano finds the Customer's car and its outline.
2. SlimSAM cuts the car into parts (doors, windows, wheels, lamps and so on).
3. TinyCLIP and our small classifier decide which parts are painted.
4. The painted parts become a mask with soft edges, and `photo.js` puts the film on it, keeping the photo's light and shadows.

Models, licenses, versions and checksums: `public/vendor/body/README.md`.

## What to expect
- First photo: the browser downloads about 70 MB once, then keeps it (one week).
- Finding the body takes about 20 seconds on a desktop computer, longer on a phone. Later color changes are instant.
- It is not perfect. Small mistakes can be fixed in the optional panel "Correct the area" with the brush and eraser.

If you replace a model, give the folder or the file a new name, or browsers may keep the old copy for a week.

## Optional external AI service
An external service can still be connected. Set two environment variables on the server, never in code or in `public/`:
- `AI_SEGMENT_URL`: address of the segmentation endpoint.
- `AI_SEGMENT_KEY`: secret key.

The browser sends `POST /api/segment` with `{ "photo": "data:image/jpeg;base64,..." }`, `src/ai.js` forwards the image,
and the service answers with a PNG mask: white is painted body, black is the rest.
If the chosen provider has another request format, change only `src/ai.js`.
When both variables are set, a button appears inside "Correct the area". The static GitHub Pages demo has no server, so it does not work there.

## Privacy
The automatic detection keeps the photo on the Customer's device. Only with the external service, and only when its button is pressed,
the photo leaves the computer and goes to the provider. The page says so next to the button.
