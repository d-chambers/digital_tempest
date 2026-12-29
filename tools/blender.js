// Draws machines in Blender. Each is a Python file in tools/blender/machines that builds it from its faction's kit.
//   node tools/blender.js <id> <out.png> [--width 960] [--samples 64] [--turn 7] [--close 2.5] [--aim x y]
//   node tools/blender.js <id> --fit    says how much room its sprites need
// make one picture to look at while working on it, or check its sizes. tools/bake.js draws its battle sprites and tools/machines.js its
// picture for the menus. Needs Blender 5: set BLENDER to its path if it is not found.
import { spawn } from 'node:child_process';
import { existsSync, globSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createChunks } from '../src/art/chunks.js';
import { SHADOW_SIZE } from '../src/art/sprites.js';

const HERE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'blender'), PPU = 200 / 11;
/** How sprites are drawn. tools/bake.js draws them again when this changes. */
export const SPRITES = { ppu: PPU, samples: 56 };
const file = (id) => path.join(HERE, 'machines', `${id}.py`);
/** Is this machine built in Blender? */
export const forged = (id) => existsSync(file(id));
/** The file of a pilot's portrait, if they are built in Blender: their own, or the one their faction's ordinary pilots share. */
export const portraitFile = (id) => [`${id}.py`, `${id.split('-')[0]}_ordinary.py`].find((name) => existsSync(path.join(HERE, 'portraits', name)));

/** Every Python file that decides how a machine looks. */
export async function pythonFiles(id) {
  const files = new Set([path.join(HERE, 'run.py'), path.join(HERE, 'sprites.py')]), queue = [file(id)];
  while (queue.length) { const next = queue.pop(); if (files.has(next)) continue; files.add(next); for (const [, name] of (await readFile(next, 'utf8')).matchAll(/^\s*from (\w+) import/gm)) { const to = path.join(HERE, `${name}.py`); if (existsSync(to)) queue.push(to); } }
  return [...files].sort();
}

function program() {
  const found = [process.env.BLENDER, ...globSync(path.join(os.homedir(), '.local/opt/blender/*/blender')).sort().reverse(), '/usr/bin/blender', '/Applications/Blender.app/Contents/MacOS/Blender'].find((p) => p && existsSync(p));
  if (!found) throw new Error('No Blender found. Set BLENDER to its path.');
  return found;
}

/** Runs one machine's file. What the game already knows of it, its sizes, poses and steps, goes along as a file. */
const run = (model, folder, args) => start({ id: model.id, file: `machines/${model.id}.py`, ppu: PPU, gait: model.gait, poses: model.poses, frames: [...model.prepare()], parts: Object.fromEntries(Object.entries(model.parts).map(([name, { centre, half }]) => [name, { centre, half }])) }, folder, args);

async function start(work, folder, args, tries = 5) {
  const job = path.join(folder, `job-${work.id}.json`);
  await writeFile(job, JSON.stringify(work));
  const child = spawn(program(), ['-b', '--factory-startup', '--python-exit-code', '1', '-P', path.join(HERE, 'run.py'), '--', ...args, '--job', job]);
  let log = '';
  for (const stream of [child.stdout, child.stderr]) stream.on('data', (text) => { log += text; });
  const code = await new Promise((resolve, reject) => { child.on('error', reject); child.on('close', resolve); });
  if (code !== 0 && tries > 1 && /out of (GPU )?memory/i.test(log)) { await new Promise((done) => { setTimeout(done, 20000); }); return start(work, folder, args, tries - 1); } // another program has the graphics card
  if (code !== 0) throw new Error(`Blender could not draw ${work.id}:\n${log.split('\n').filter((l) => l.trim() && !/HIP|Deprecat/.test(l)).slice(-25).join('\n')}`);
  for (const line of log.split('\n')) if (line.startsWith('! ')) console.warn(`${work.id}: ${line.slice(2)}`);
}
const inFolder = async (work) => { const folder = await mkdtemp(path.join(os.tmpdir(), 'blender-')); try { return await work(folder); } finally { await rm(folder, { recursive: true, force: true }); } };

/** One picture of a machine standing on the plain. */
export const drawPicture = (model, out, args = []) => inFolder((folder) => run(model, folder, [out, ...args]));

/** A pilot's portrait. */
export const drawPortrait = (id, out, args = []) => inFolder((folder) => start({ id, file: `portraits/${portraitFile(id)}` }, folder, [out, '--width', '640', '--samples', '96', ...args]));
/** The title picture under each of its lights, and what hides the sky, as <name>.webp in the folder `out`. */
export const drawTitle = ({ cast, ...scene }, out, args = []) => inFolder(async (folder) => {
  const { models } = await import('../src/art/models/index.js'), ids = [...new Set(cast.map(({ id }) => id))], stored = (id) => path.join(folder, `${id}.blend`);
  await Promise.all([0, 1, 2, 3].map(async (lane) => { for (const id of ids.filter((_, i) => i % 4 === lane)) { const own = path.join(folder, `job-${id}`); await mkdir(own); await run(models[id], own, [stored(id), '--store']); } }));
  await start({ id: 'title', file: 'title.py', ...scene, cast: cast.map((who) => ({ ...who, file: stored(who.id) })) }, folder, [out, ...args]);
});

/** The pictures of a pilot's loop, shared between a few Blenders; use(folder) may read them there as 000.png, 001.png and so on. */
export const drawLoop = (id, use, { together = 2, args = [] } = {}) => inFolder(async (folder) => {
  await Promise.all(Array.from({ length: together }, async (_, i) => { const own = path.join(folder, `job${i}`); await mkdir(own); await start({ id, file: `portraits/${portraitFile(id)}` }, own, [folder, '--loop', '--part', `${i}/${together}`, '--width', '480', '--samples', '24', ...args]); }));
  return use(folder);
});

/** All its battle sprites, shared between a few Blenders. @returns { bodies, head } for a sprite file */
export const drawSprites = (model, { together = 2 } = {}) => inFolder(async (folder) => {
  const drawn = new Map(), chunks = createChunks();
  await Promise.all(Array.from({ length: together }, async (_, i) => {
    const out = path.join(folder, `${i}`);
    await run(model, folder, [out, '--sprites', '--samples', `${SPRITES.samples}`, '--part', `${i}/${together}`]);
    const raw = await readFile(path.join(out, 'frames.bin'));
    for (const [key, [at, x, y, w, h]] of Object.entries(JSON.parse(await readFile(path.join(out, 'frames.json'))))) { const n = w * h * 4, bytes = (from, size) => new Uint8Array(raw.subarray(from, from + size)); drawn.set(key, { x, y, w, h, tex: [0, 1, 2].map((t) => bytes(at + t * n, n)), shadow: bytes(at + 3 * n, SHADOW_SIZE ** 2) }); }
  }));
  for (const [part, turn, pose] of model.prepare()) chunks.add(part, turn, pose, drawn.get(`${part}|${turn}|${pose}`));
  return { bodies: chunks.bodies(), head: { ppu: PPU, frames: chunks.frames() } };
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [id, out, ...args] = process.argv.slice(2), { models } = await import('../src/art/models/index.js');
  if (id && forged(id) && out === '--fit') { await inFolder((folder) => run(models[id], folder, [folder, '--fit'])); process.exit(0); }
  if (!id || !out || !forged(id)) throw new Error('Usage: node tools/blender.js <a machine in tools/blender/machines> <out.png>');
  await drawPicture(models[id], path.resolve(out), args);
}
