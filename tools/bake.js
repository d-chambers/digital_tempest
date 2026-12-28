// Draws the machines of src/art/models to files that the game loads, so players need not wait for it.
//   node tools/bake.js [ids...]        bake these, or every machine whose drawing code has changed
//   node tools/bake.js --check         only say which are out of date; exit code 1 if any
//   --out <folder>                     instead of assets/sprites
// Needs an installed Chrome or Chromium: set CHROME to its path if it is not found.
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { models } from '../src/art/models/index.js';
import { ROOT, inChrome } from './chrome.js';

const ART = path.join(ROOT, 'src/art');
const args = process.argv.slice(2), check = args.includes('--check'), outAt = args.indexOf('--out');
const OUT = outAt < 0 ? path.join(ROOT, 'assets/sprites') : path.resolve(args[outAt + 1]);
const asked = args.filter((a, i) => !a.startsWith('--') && (outAt < 0 || i !== outAt + 1));

/** A mark of everything that decides how a machine's file comes out. */
async function hashOf(id) {
  const files = new Set(['sprites.js', 'pack.js', 'bake.js', 'gl.js', 'glsl.js', 'view.js']), queue = [`models/${id}.js`], hash = createHash('sha256');
  while (queue.length) { const file = queue.pop(); if (files.has(file)) continue; files.add(file); for (const [, to] of (await readFile(path.join(ART, file), 'utf8')).matchAll(/from '(\.[^']+)'/g)) queue.push(path.posix.join(path.posix.dirname(file), to)); }
  for (const file of [...files].sort()) hash.update(file).update(await readFile(path.join(ART, file)));
  return hash.digest('hex').slice(0, 16);
}

const indexFile = path.join(OUT, 'index.json'), index = existsSync(indexFile) ? JSON.parse(await readFile(indexFile, 'utf8')) : {};
const hashes = Object.fromEntries(await Promise.all(Object.keys(models).map(async (id) => [id, await hashOf(id)])));
const stale = Object.keys(models).filter((id) => index[id]?.hash !== hashes[id] || !existsSync(path.join(OUT, `${id}.bin`)));
if (check) { console.log(stale.length ? `Out of date: ${stale.join(', ')}` : 'All sprites are up to date.'); process.exit(stale.length ? 1 : 0); }
const ids = asked.length ? asked : stale;
for (const id of ids) if (!models[id]) throw new Error(`No model called ${id}`);
if (!ids.length) { console.log('All sprites are up to date.'); process.exit(0); }
await mkdir(OUT, { recursive: true });

const parts = new Map(), started = Date.now();

async function store(id, name, body) {
  if (!parts.has(id)) parts.set(id, []);
  const chunks = parts.get(id);
  if (name !== 'head') { chunks[Number(name)] = gzipSync(body, { level: 9 }); return; }
  let at = 0;
  const table = chunks.map((c) => { const entry = [at, c.length]; at += c.length; return entry; });
  const head = Buffer.from(JSON.stringify({ ...JSON.parse(body), chunks: table })), size = Buffer.alloc(4);
  size.writeUInt32LE(head.length);
  const file = Buffer.concat([size, head, ...chunks]);
  parts.delete(id);
  await writeFile(path.join(OUT, `${id}.bin`), file);
  index[id] = { bytes: file.length, hash: hashes[id] };
  await writeFile(indexFile, `${JSON.stringify(Object.fromEntries(Object.keys(models).filter((k) => index[k]).map((k) => [k, index[k]])), null, 1)}\n`);
  console.log(`${id.padEnd(12)} ${(file.length / 1e6).toFixed(2)} MB   ${((Date.now() - started) / 1000).toFixed(0)} s`);
}

await inChrome("import '/src/art/bake.js';", ids, store);
console.log(`${ids.length} baked; all files together ${(Object.values(index).reduce((n, m) => n + m.bytes, 0) / 1e6).toFixed(1)} MB in ${path.relative(process.cwd(), OUT) || OUT}`);
