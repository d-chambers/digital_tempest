// Finds the pictures for a chassis: baked ones if there are any, drawn now if there is only a model,
// and a plain stand-in if there is neither.
import { createBaked, createBudget, index } from './baked.js';
import { models } from './models/index.js';
import { standin } from './models/standin.js';
import { createSprites } from './sprites.js';

/** Pixels per world unit that sprites are drawn at: a hex is then 200 pixels wide. */
export const SPRITE_PPU = 200 / 11;

/** @param live draw every picture now, from the models: for work on a model, and for close views */
export function createMachines(gl, { ppu = SPRITE_PPU, live = ppu !== SPRITE_PPU } = {}) {
  const sets = new Map(), budget = createBudget();
  return {
    ppu,
    of(chassis) {
      const model = models[chassis] ?? standin;
      if (!sets.has(model.id)) sets.set(model.id, !live && index[model.id] ? createBaked(gl, model, budget, ppu) : createSprites(gl, model, { ppu }));
      return sets.get(model.id);
    },
    /** Lets go of every machine that is not one of these chassis. */
    keep(kinds) {
      const ids = new Set([...kinds].map((chassis) => (models[chassis] ?? standin).id));
      for (const [id, s] of sets) if (!ids.has(id)) { s.free(); sets.delete(id); }
    },
    /** Resolves when every picture asked for so far is there. */
    ready: () => Promise.all([...sets.values()].map((s) => s.ready())),
    stats: () => Object.fromEntries([...sets].map(([id, s]) => [id, { ...s.stats }])),
    free() { for (const s of sets.values()) s.free(); sets.clear(); },
  };
}
