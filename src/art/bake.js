// Draws the pictures a machine needs and sends them to tools/bake.js, which opens this in a browser.
import { SPRITE_PPU } from './machines.js';
import { models } from './models/index.js';
import { packFrame } from './pack.js';
import { SHADOW_SIZE, createSprites } from './sprites.js';

const gl = document.createElement('canvas').getContext('webgl2');
gl.getExtension('EXT_color_buffer_float');

function read(target, count, w, h, format, size) {
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, target.fb);
  return Array.from({ length: count }, (_, i) => { const px = new Uint8Array(w * h * size); gl.readBuffer(gl.COLOR_ATTACHMENT0 + i); gl.pixelStorei(gl.PACK_ALIGNMENT, 1); gl.readPixels(0, 0, w, h, format, gl.UNSIGNED_BYTE, px); return px; });
}

/** Pictures that are wanted together share a chunk: a pose through the turns by the eighth, or all of one facing's moves. */
const chunkOf = (part, turn, pose) => (pose === 'stand' || pose === 'recoil' ? `${part} ${pose} ${Math.floor(turn / 6)}` : `${part} moves ${turn}`);

async function bake(id) {
  const model = models[id], sprites = createSprites(gl, model, { ppu: SPRITE_PPU }), chunks = new Map();
  for (const [part, turn, pose] of model.prepare()) {
    const s = sprites.get(part, turn, pose), [pictures, shade] = s.targets;
    const tex = read(pictures, 3, s.w, s.h, gl.RGBA, 4), [rgba] = read(shade, 1, SHADOW_SIZE, SHADOW_SIZE, gl.RGBA, 4), name = chunkOf(part, turn, pose);
    if (!chunks.has(name)) chunks.set(name, { frames: {}, parts: [], bytes: 0 });
    const chunk = chunks.get(name), bytes = packFrame({ w: s.w, h: s.h, tex, shadow: Uint8Array.from({ length: SHADOW_SIZE ** 2 }, (_, i) => rgba[i * 4]) });
    chunk.frames[`${part}|${turn}|${pose}`] = [chunk.bytes, s.x, s.y, s.w, s.h];
    chunk.parts.push(bytes);
    chunk.bytes += bytes.length;
  }
  let n = 0;
  const frames = {};
  for (const chunk of chunks.values()) {
    for (const [key, frame] of Object.entries(chunk.frames)) frames[key] = [n, ...frame];
    await fetch(`/bake/${id}/${n++}`, { method: 'PUT', body: new Blob(chunk.parts) });
  }
  await fetch(`/bake/${id}/head`, { method: 'PUT', body: JSON.stringify({ ppu: SPRITE_PPU, frames }) });
  sprites.free();
}

try {
  for (const id of new URLSearchParams(location.search).get('ids').split(',')) await bake(id);
  await fetch('/bake/done', { method: 'PUT' });
} catch (e) { await fetch('/bake/failed', { method: 'PUT', body: String(e.stack ?? e) }); }
