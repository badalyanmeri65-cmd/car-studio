// Connection point for an AI service that finds the car body in a photo. See docs/ai-integration.md.
// The key stays on the server: the browser only talks to /api/segment.
export function segmenterFromEnv(env) {
  const { AI_SEGMENT_URL: url, AI_SEGMENT_KEY: key } = env;
  if (!url || !key) return null;
  /** Gets { bytes, ext }, returns PNG bytes: white is the car body, black is everything else. */
  return async ({ bytes, ext }) => {
    const res = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': `image/${ext === 'jpg' ? 'jpeg' : ext}`, Accept: 'image/png' },
      body: bytes,
      signal: AbortSignal.timeout(60_000),
    });
    if (!res.ok) throw new Error(`AI service answered ${res.status}`);
    const mask = Buffer.from(await res.arrayBuffer());
    if (mask.subarray(1, 4).toString('latin1') !== 'PNG') throw new Error('AI service did not return a PNG mask');
    return mask;
  };
}
