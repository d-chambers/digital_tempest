// Draws a picture of each machine to assets/machines, for the menus.
//   node tools/machines.js [ids...]   draw these, or all that a player can own
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { models } from '../src/art/models/index.js';
import { content } from '../src/data/index.js';
import { drawPicture } from './blender.js';
import { ROOT } from './chrome.js';

const OUT = path.join(ROOT, 'assets/machines'), asked = process.argv.slice(2);
const ids = asked.length ? asked : Object.values(content.chassis).filter((type) => type.faction && !type.building).map((type) => type.id);
for (const id of ids) if (!content.chassis[id] || content.chassis[id].building) throw new Error(`No machine called ${id}`);
await mkdir(OUT, { recursive: true });
for (const id of ids) {
  const out = path.join(OUT, `${id}.webp`);
  await drawPicture(models[id], out, ['--width', '1080', '--samples', '160']);
  console.log(`${id.padEnd(12)} ${((await stat(out)).size / 1024).toFixed(0)} kB`);
}
