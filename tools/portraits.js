// Draws the pilots of src/art/portraits to assets/portraits.
//   node tools/portraits.js [ids...]   draw these, such as `wick` or `caldian-3`, or all of them
// Needs an installed Chrome or Chromium: set CHROME to its path if it is not found.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ordinary, portraits } from '../src/art/portraits/index.js';
import { ROOT, inChrome } from './chrome.js';

const OUT = path.join(ROOT, 'assets/portraits'), all = { ...portraits, ...ordinary }, asked = process.argv.slice(2), ids = asked.length ? asked : Object.keys(all);
for (const id of ids) if (!all[id]) throw new Error(`No portrait called ${id}`);
await mkdir(OUT, { recursive: true });

// Drawn at twice the size and scaled down, which smooths the edges.
const script = `
  import { ordinary, portraits, drawPortrait } from '/src/art/portraits/index.js';
  const large = new OffscreenCanvas(1280, 1600), small = new OffscreenCanvas(640, 800);
  const gl = large.getContext('webgl2', { preserveDrawingBuffer: true }), to = small.getContext('2d');
  to.imageSmoothingQuality = 'high';
  for (const id of new URLSearchParams(location.search).get('ids').split(',')) {
    drawPortrait(gl, portraits[id] ?? ordinary[id]);
    to.drawImage(large, 0, 0, 640, 800);
    await fetch('/bake/' + id + '/webp', { method: 'PUT', body: await small.convertToBlob({ type: 'image/webp', quality: 0.88 }) });
  }
  await fetch('/bake/done', { method: 'PUT' });`;
await inChrome(script, ids, async (id, name, body) => {
  await writeFile(path.join(OUT, `${id}.${name}`), body);
  console.log(`${id.padEnd(18)} ${(body.length / 1024).toFixed(0)} kB`);
});
