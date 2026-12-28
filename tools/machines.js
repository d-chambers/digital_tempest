// Paints a picture of each machine to assets/machines, for the menus.
//   node tools/machines.js [ids...]   paint these, or all that a player can own
// Needs an installed Chrome or Chromium: set CHROME to its path if it is not found.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { content } from '../src/data/index.js';
import { ROOT, inChrome } from './chrome.js';

const OUT = path.join(ROOT, 'assets/machines'), asked = process.argv.slice(2);
const ids = asked.length ? asked : Object.values(content.chassis).filter((type) => type.faction && !type.building).map((type) => type.id);
for (const id of ids) if (!content.chassis[id] || content.chassis[id].building) throw new Error(`No machine called ${id}`);
await mkdir(OUT, { recursive: true });

const script = `
  import { paintMachines } from '/src/art/title/paint.js';
  await paintMachines({ ids: new URLSearchParams(location.search).get('ids').split(','), width: 1080, height: 608, samples: 6,
    store: async (id, canvas) => fetch('/bake/' + id + '/webp', { method: 'PUT', body: await canvas.convertToBlob({ type: 'image/webp', quality: 0.86 }) }) });
  await fetch('/bake/done', { method: 'PUT' });`;
await inChrome(script, ids, async (id, name, body) => {
  await writeFile(path.join(OUT, `${id}.${name}`), body);
  console.log(`${id.padEnd(12)} ${(body.length / 1024).toFixed(0)} kB`);
});
