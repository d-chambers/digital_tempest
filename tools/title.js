// Paints the title screen's pictures to assets/title.
//   node tools/title.js                all of them, a minute or two
//   node tools/title.js --draft        half size and rough
//   node tools/title.js --only name    only the name, or only the scene
//   node tools/title.js --out <folder> somewhere else
// Needs an installed Chrome or Chromium: set CHROME to its path if it is not found.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { ROOT, inChrome } from './chrome.js';

const { values } = parseArgs({ options: { draft: { type: 'boolean' }, only: { type: 'string' }, out: { type: 'string' } } });
const out = path.resolve(values.out ?? path.join(ROOT, 'assets/title'));
await mkdir(out, { recursive: true });

const script = `
  import { paintName, paintScene } from '/src/art/title/paint.js';
  const store = async (name, canvas) => fetch('/bake/title/' + name, { method: 'PUT', body: await canvas.convertToBlob({ type: 'image/webp', quality: 0.86 }) });
  ${values.only === 'scene' ? '' : 'await paintName({ width: 1600, store });'}
  ${values.only === 'name' ? '' : `await paintScene({ width: ${values.draft ? 1440 : 2880}, samples: ${values.draft ? 1 : 8}, store });`}
  await fetch('/bake/done', { method: 'PUT' });`;
await inChrome(script, ['title'], async (id, name, body) => {
  await writeFile(path.join(out, `${name}.webp`), body);
  console.log(`${name.padEnd(8)} ${(body.length / 1024).toFixed(0)} kB`);
});
