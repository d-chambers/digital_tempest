// Finds the pictures for a chassis: drawn ahead of time if they have been baked, drawn now if there is
// only a model, and a plain stand-in if there is neither.
import { models } from './models/index.js';
import { standin } from './models/standin.js';
import { createSprites } from './sprites.js';

/** Pixels per world unit that sprites are drawn at: a hex is then 200 pixels wide. */
export const SPRITE_PPU = 200 / 11;

export function createMachines(gl, { ppu = SPRITE_PPU } = {}) {
  const sets = new Map();
  return {
    ppu,
    of(chassis) {
      const model = models[chassis] ?? standin;
      if (!sets.has(model.id)) sets.set(model.id, createSprites(gl, model, { ppu }));
      return sets.get(model.id);
    },
    stats: () => Object.fromEntries([...sets].map(([id, s]) => [id, { ...s.stats }])),
    free() { for (const s of sets.values()) s.free(); sets.clear(); },
  };
}
