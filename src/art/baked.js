// Sprites read from a baked file. A chunk is unpacked when one of its pictures is first wanted; until
// it is there, the nearest picture that is ready stands in. The least recently used leave the graphics card.
import { texture } from './gl.js';
import { frameBytes, unpackFrame } from './pack.js';
import { SHADOW_SIZE, TURNS, createSprites } from './sprites.js';

const HOME = new URL('../../assets/sprites/', import.meta.url);
/** Fetches and reads a file, and asks again when the connection fails: drawing a machine from its model instead is far slower. */
async function get(url, read, tries = 4) {
  for (let i = 1; ; i++) {
    try { const r = await fetch(url); if (!r.ok) throw new Error(`${r.status} for ${url}`); return await read(r); } catch (error) { if (i >= tries) throw error; }
    await new Promise((resolve) => { setTimeout(resolve, 400 * 2 ** i); });
  }
}
/** Which machines are baked: { id: { bytes, hash } }. Empty when nothing is. */
export const index = await get(new URL('index.json', HOME), (r) => r.json()).catch(() => ({}));

/** What all baked sprites of one view may keep on the graphics card. */
export const createBudget = (limit = 192e6) => ({ limit, bytes: 0, live: new Set() });

/** @param ppu the scale to draw at from the model, should the file be missing or damaged */
export function createBaked(gl, model, budget, ppu) {
  const chunks = new Map(), sprites = new Map(), stats = { count: 0, bytes: 0, file: index[model.id].bytes };
  let file = null, head = null, busy = 0, freed = false, drawn = null;
  const idle = [];
  const track = (promise) => { busy++; return promise.finally(() => { if (--busy === 0) idle.splice(0).forEach((f) => f()); }); };

  const fail = (error) => { if (freed || drawn) return; console.warn(`Drawing ${model.id} from its model:`, error.message); drawn = createSprites(gl, model, { ppu }); };

  track(get(new URL(`${model.id}.bin`, HOME), (r) => r.arrayBuffer()).then((b) => {
    const n = new DataView(b).getUint32(0, true);
    head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
    file = new Uint8Array(b, 4 + n);
  }).catch(fail));

  function want(chunk) {
    if (chunks.has(chunk)) return chunks.get(chunk);
    chunks.set(chunk, null);
    const [start, size] = head.chunks[chunk];
    track(new Response(new Blob([file.subarray(start, start + size)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer().then((b) => { chunks.set(chunk, new Uint8Array(b)); }).catch(fail));
    return null;
  }

  function make(key) {
    const frame = head.frames[key], bytes = frame && want(frame[0]);
    if (!bytes || freed) return null;
    const [, offset, x, y, w, h] = frame, { tex, shadow } = unpackFrame(bytes, offset, w, h), { half, centre } = model.parts[key.split('|')[0]];
    const pictures = tex.map((data) => texture(gl, w, h, 'rgba8', { data })), dark = texture(gl, SHADOW_SIZE, SHADOW_SIZE, 'r8', { data: shadow }), cost = frameBytes(w, h);
    const s = { ppu: head.ppu, x, y, w, h, half, centre, tex: pictures, shadow: dark, used: 0, free() { [...pictures, dark].forEach((t) => gl.deleteTexture(t)); sprites.delete(key); budget.live.delete(s); budget.bytes -= cost; stats.count--; stats.bytes -= cost; } };
    sprites.set(key, s);
    budget.live.add(s);
    budget.bytes += cost;
    stats.count++;
    stats.bytes += cost;
    // The oldest are first in the set. Never one that this frame may still need.
    for (const old of budget.live) { if (budget.bytes < budget.limit || performance.now() - old.used < 1000) break; if (old !== s) old.free(); }
    return s;
  }
  const at = (key) => {
    const s = sprites.get(key) ?? make(key);
    if (s && performance.now() - s.used > 500) { s.used = performance.now(); budget.live.delete(s); budget.live.add(s); }
    return s;
  };

  return {
    model, stats,
    /** The sprite, or the closest one ready, or null while the file is still loading. */
    get(part, turn, pose) {
      if (drawn) return drawn.get(part, turn, pose);
      if (!head) return null;
      const exact = at(`${part}|${turn}|${pose}`);
      if (exact) return exact;
      let best = null, near = Infinity;
      for (const [key, s] of sprites) { const [p, t, name] = key.split('|'), d = Math.abs(((t - turn + 1.5 * TURNS) % TURNS) - TURNS / 2) + (name === pose ? 0 : 3); if (p === part && d < near) { near = d; best = s; } }
      return best ?? at(`${part}|${Math.round(turn / 2) * 2 % TURNS}|stand`);
    },
    /** Resolves when nothing asked for so far is still on its way. */
    ready: () => (busy ? new Promise((resolve) => { idle.push(resolve); }) : Promise.resolve()),
    free() { freed = true; drawn?.free(); [...sprites.values()].forEach((s) => s.free()); chunks.clear(); },
  };
}
