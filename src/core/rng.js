// Seeded random numbers (mulberry32). The generator is a plain object, `{ s: uint32 }`,
// so it can live inside saved state. Every function advances the generator it is given.

/** @param {number} seed */
export function createRng(seed) {
  return { s: seed >>> 0 };
}

/** A float in [0, 1). */
export function random(rng) {
  rng.s = (rng.s + 0x6d2b79f5) >>> 0;
  let t = rng.s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** An integer from min to max, both included. */
export function randomInt(rng, min, max) {
  return min + Math.floor(random(rng) * (max - min + 1));
}

/** True `percent` times in 100. */
export function chance(rng, percent) {
  return random(rng) * 100 < percent;
}
