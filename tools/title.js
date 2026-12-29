// Paints the title screen's pictures to assets/title.
//   node tools/title.js                all of them
//   node tools/title.js --draft        small and rough
//   node tools/title.js --only name    only the name, or only the scene
//   node tools/title.js --out <folder> somewhere else
// The scene is drawn in Blender by tools/blender/title.py. The name needs an installed Chrome or Chromium: set CHROME to its path if it is not found.
import { mkdir, readdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { APART, EYE, FADE, LAYERS, NEAR, RANGE, WINDOW } from '../src/art/title/stage.js';
import { drawTitle } from './blender.js';
import { ROOT, inChrome } from './chrome.js';

const { values } = parseArgs({ options: { draft: { type: 'boolean' }, only: { type: 'string' }, out: { type: 'string' } } });
const out = path.resolve(values.out ?? path.join(ROOT, 'assets/title'));
await mkdir(out, { recursive: true });

// Who stands where: x to the right, y up and z toward the viewer. `turn` is in 48ths, and 0 faces the viewer. `size` makes room for what the picture would cut off.
const CAST = [
  { id: 'foreman', at: [-APART, 0, 0], turn: 4, size: 0.86 },
  { id: 'dirge', at: [-0.5, -0.3, 2], turn: 5, size: 0.8 },
  { id: 'arcus', at: [APART, 0.8, 0], turn: 45 },
  { id: 'drover', at: [-30, 0, -15], turn: 6 },
  { id: 'lampman', at: [-12, 0, -32], turn: 4 },
  { id: 'gnash', at: [-7, -0.2, -13], turn: 46 },
  { id: 'retch', at: [9.5, -0.2, -20], turn: 2 },
  { id: 'tick', at: [4.5, -0.1, -34], turn: 2 },
  { id: 'tick', at: [-3.5, -0.1, -40], turn: 46 },
  { id: 'virga', at: [30, 0.6, -15], turn: 43 },
  { id: 'scud', at: [27, 11, -34], turn: 44 },
  { id: 'scud', at: [38, 15, -46], turn: 45 },
  { id: 'cirrus', at: [15, 1, -46], turn: 46 },
];

if (values.only !== 'name') {
  await drawTitle({ cast: CAST, eye: EYE, window: WINDOW, layers: LAYERS, range: RANGE, near: NEAR, fade: FADE }, out, ['--width', values.draft ? '960' : '2880', '--samples', values.draft ? '24' : '192']);
}
if (values.only !== 'scene') {
  await inChrome(`
    import { paintName } from '/src/art/title/paint.js';
    await paintName({ width: 1600, store: async (name, canvas) => fetch('/bake/title/' + name, { method: 'PUT', body: await canvas.convertToBlob({ type: 'image/webp', quality: 0.86 }) }) });
    await fetch('/bake/done', { method: 'PUT' });`, ['title'], (id, name, body) => writeFile(path.join(out, `${name}.webp`), body));
}
for (const name of await readdir(out)) console.log(`${name.padEnd(12)} ${((await stat(path.join(out, name))).size / 1024).toFixed(0)} kB`);
