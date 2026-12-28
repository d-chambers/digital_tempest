// How baked sprites are stored. Each number of a pixel is a plane of its own, cut to the bits it needs,
// and written as the difference from a guess made from its neighbours, which gzip then packs well.
//
// A file is: four bytes, the length of a JSON head; the head; then gzipped chunks.
//   head  { ppu, chunks: [[start, bytes]], frames: { 'part|turn|pose': [chunk, offset, x, y, w, h] } }
import { SHADOW_SIZE } from './sprites.js';

// [picture, channel, bits kept, kept as the difference from the plane before] in the order they are
// stored; alpha first, since empty pixels are skipped.
const PLANES = [[0, 3, 4], [0, 0, 6], [0, 1, 6, true], [0, 2, 6, true], [1, 0, 6], [1, 1, 6], [1, 2, 3], [1, 3, 4], [2, 0, 3], [2, 1, 5]];
const DEPTH_BITS = 11, SHADOW_BITS = 7;

const guess = (a, b, c) => (c >= Math.max(a, b) ? Math.min(a, b) : c <= Math.min(a, b) ? Math.max(a, b) : a + b - c);
/** Walks a plane with the guess for each pixel; step(i, guess) returns the value there. */
function walk(v, w, h, step) {
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const a = x ? v[i - 1] : y ? v[i - w] : 0, b = y ? v[i - w] : a, c = x && y ? v[i - w - 1] : b;
    v[i] = step(i, guess(a, b, c));
  }
}
const stretch = (q, bits) => Math.round((q * 255) / ((1 << bits) - 1));
/** Values from 128 up mean something else than those below, so rounding must not cross over. */
const cut = (v, bits) => Math.min((1 << bits) - 1, bits === 5 ? v >> 3 : Math.round((v * ((1 << bits) - 1)) / 255));
const grow = (q, bits) => (bits === 5 ? (q === 0 ? 0 : q === 16 ? 128 : q < 16 ? Math.min(127, (q << 3) + 5) : Math.min(255, (q << 3) + 7)) : stretch(q, bits));

export const frameBytes = (w, h) => w * h * (PLANES.length + 2) + SHADOW_SIZE * SHADOW_SIZE;

/** @param tex three RGBA byte arrays @param shadow one byte a pixel @returns bytes, ready for gzip */
export function packFrame({ w, h, tex, shadow }) {
  const n = w * h, out = new Uint8Array(frameBytes(w, h)), v = new Int32Array(n), last = new Int32Array(n), solid = new Uint8Array(n);
  let at = 0;
  for (const [t, c, bits, less] of PLANES) {
    walk(v, w, h, (i, g) => {
      let q = g;
      if (at === 0 || solid[i]) { const value = cut(tex[t][i * 4 + c], bits); q = less ? value - last[i] : value; last[i] = value; }
      out[at + i] = q - g;
      return q;
    });
    if (at === 0) for (let i = 0; i < n; i++) solid[i] = v[i] ? 1 : 0;
    at += n;
  }
  walk(v, w, h, (i, g) => { const q = solid[i] ? (tex[2][i * 4 + 2] * 256 + tex[2][i * 4 + 3]) >> (16 - DEPTH_BITS) : g, d = q - g; out[at + i] = d; out[at + n + i] = d >> 8; return q; });
  at += 2 * n;
  const s = new Int32Array(shadow.length);
  walk(s, SHADOW_SIZE, SHADOW_SIZE, (i, g) => { const q = shadow[i] ? Math.max(1, shadow[i] >> (8 - SHADOW_BITS)) : 0; out[at + i] = q - g; return q; });
  return out;
}

export function unpackFrame(bytes, offset, w, h) {
  const n = w * h, tex = [0, 1, 2].map(() => new Uint8Array(n * 4)), v = new Int32Array(n), last = new Int32Array(n), shadow = new Uint8Array(SHADOW_SIZE * SHADOW_SIZE), signed = (i) => (bytes[i] << 24) >> 24;
  let at = offset;
  for (const [t, c, bits, less] of PLANES) {
    const to = tex[t], table = Uint8Array.from({ length: 1 << bits }, (_, q) => grow(q, bits));
    walk(v, w, h, (i, g) => { const q = g + signed(at + i); last[i] = less ? q + last[i] : q; to[i * 4 + c] = table[last[i]]; return q; });
    at += n;
  }
  walk(v, w, h, (i, g) => { const q = g + (signed(at + n + i) << 8 | bytes[at + i]), d = (q << (16 - DEPTH_BITS)) + 16; tex[2][i * 4 + 2] = d >> 8; tex[2][i * 4 + 3] = d; return q; });
  at += 2 * n;
  walk(new Int32Array(shadow.length), SHADOW_SIZE, SHADOW_SIZE, (i, g) => { const q = g + signed(at + i); shadow[i] = q ? (q << (8 - SHADOW_BITS)) + 1 : 0; return q; });
  return { tex, shadow };
}
